// Project page: a decorative sculpture that follows the project's tags.
// A website project gets a code window, photography a camera, design a pen
// nib, branding a gold seal; anything untagged keeps the code window.
// three.js is fetched only after the page is idle, so the text and pictures
// always load first.
(() => {
  const box = document.getElementById('project-stage3d');
  if (!box) return;

  const SRC = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const LABELS = {
    website: {
      en: 'A golden code window sculpture, decorative',
      fa: 'مجسمه طلایی پنجره کد، تزئینی'
    },
    photography: {
      en: 'A golden camera sculpture, decorative',
      fa: 'مجسمه طلایی دوربین، تزئینی'
    },
    design: {
      en: 'A golden pen nib drawing a curved path, decorative',
      fa: 'قلم طلایی طراحی روی مسیر منحنی، تزئینی'
    },
    branding: {
      en: 'A golden brand seal with a B monogram and colour swatches, decorative',
      fa: 'مهر طلایی برند با مونوگرام B و نمونه‌های رنگ، تزئینی'
    }
  };
  const MATCHERS = [
    ['photography', /photo|camera|lens|عکاس|دوربین/],
    ['branding', /brand|identity|logo|seal|monogram|برند|هویت|لوگو|مونوگرام/],
    ['website', /web|site|develop|program|coding|وب|سایت|توسعه|برنامه/],
    ['design', /design|graphic|illustrat|typograph|طراح|گرافیک|تایپوگرافی/]
  ];

  /* Tags win over services, so a "Photography" tag is enough on its own.
     The studio's primary label is checked first, so it decides the model. */
  const kindOf = text => {
    const value = String(text || '').toLowerCase();
    const hit = MATCHERS.find(([, pattern]) => pattern.test(value));
    return hit ? hit[0] : '';
  };

  const pickKind = project => {
    if (!project) return 'website';
    const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
    const primary = tags.find(tag => tag.primary);
    if (primary) {
      const chosen = kindOf([primary.name, primary.name_fa].join(' '));
      if (chosen) return chosen;
    }
    const names = [];
    tags.forEach(tag => {
      if (tag.name) names.push(tag.name);
      if (tag.name_fa) names.push(tag.name_fa);
    });
    (Array.isArray(project.services) ? project.services : []).forEach(name => names.push(name));
    (Array.isArray(project.services_fa) ? project.services_fa : []).forEach(name => names.push(name));
    const text = names.join(' ').toLowerCase();
    const hit = MATCHERS.find(([, pattern]) => pattern.test(text));
    return hit ? hit[0] : 'website';
  };

  let detail = (window.BTEAM && window.BTEAM.project) || null;
  let kind = pickKind(detail);
  let started = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let sculpt = null;
  let update = null;
  let visible = true;
  let frame = 0;
  let clock = 0;
  const pointer = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };

  const label = () => {
    const lang = (window.BTEAM && BTEAM.lang && BTEAM.lang.current) || 'en';
    const set = LABELS[kind] || LABELS.website;
    box.dataset.kind = kind;
    box.setAttribute('aria-label', set[lang] || set.en);
  };
  label();
  addEventListener('bteam:lang', label);

  const metal = (T, color, metalness, roughness) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });

  /* ------------------------------------------------------------- website */

  const buildWebsite = (T, group) => {
    const gold = metal(T, 0xc08b2e, 0.68, 0.28);
    const light = metal(T, 0xe0ad4a, 0.62, 0.24);
    const ivory = metal(T, 0xece1e2, 0.22, 0.42);

    // An open browser window in gold: tab, title dots, lines of code and
    // a pair of angle brackets. Readable as "the web" at a glance.
    const win = new T.Group();
    group.add(win);

    const bar = 0.11;
    const depth = 0.16;
    const width = 3.2;
    const height = 2.2;

    const panel = (w, h, x, y) => {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, depth), gold);
      mesh.position.set(x, y, 0);
      win.add(mesh);
    };
    panel(width, bar, 0, height / 2 - bar / 2);
    panel(width, bar, 0, -height / 2 + bar / 2);
    panel(bar, height - bar * 2, -width / 2 + bar / 2, 0);
    panel(bar, height - bar * 2, width / 2 - bar / 2, 0);

    const tab = new T.Mesh(new T.BoxGeometry(0.62, 0.2, depth), light);
    tab.position.set(-0.92, height / 2 + 0.1, 0);
    win.add(tab);

    const rule = new T.Mesh(new T.BoxGeometry(width - bar * 2, 0.018, 0.02), light);
    rule.position.set(0, height / 2 - 0.3, depth / 2);
    win.add(rule);

    [-1.34, -1.16, -0.98].forEach((x, index) => {
      const dot = new T.Mesh(new T.SphereGeometry(0.045, 10, 10), index ? light : ivory);
      dot.position.set(x, height / 2 - 0.3, depth / 2 + 0.02);
      win.add(dot);
    });

    const rows = [
      [1.3, 0, gold],
      [0.85, 0.34, light],
      [1.5, 0.34, ivory],
      [0.62, 0.68, light],
      [1.05, 0.68, gold],
      [0.9, 0.34, ivory],
      [1.4, 0, light]
    ];
    const codeLines = rows.map(([length, indent, material], index) => {
      const line = new T.Mesh(new T.BoxGeometry(length, 0.05, 0.05), material);
      line.position.set(-1.36 + indent + length / 2, 0.56 - index * 0.23, 0.04);
      line.userData.baseY = line.position.y;
      win.add(line);
      return line;
    });

    const cursor = new T.Mesh(new T.BoxGeometry(0.055, 0.15, 0.05), light);
    cursor.position.set(0.16, -0.82, 0.04);
    win.add(cursor);

    const chevron = direction => {
      const shape = new T.Shape();
      shape.moveTo(0, 0.2);
      shape.lineTo(direction * 0.34, 0);
      shape.lineTo(0, -0.2);
      shape.lineTo(0, -0.08);
      shape.lineTo(direction * 0.2, 0);
      shape.lineTo(0, 0.08);
      shape.closePath();
      const geometry = new T.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
      geometry.translate(0, 0, -0.025);
      return new T.Mesh(geometry, direction > 0 ? light : gold);
    };
    const code = new T.Group();
    const left = chevron(-1);
    left.position.x = -0.3;
    const slash = new T.Mesh(new T.BoxGeometry(0.05, 0.34, 0.05), ivory);
    slash.rotation.z = 0.42;
    const right = chevron(1);
    right.position.x = 0.3;
    code.add(left, slash, right);
    code.position.set(1.72, -1.52, 0.62);
    code.rotation.set(0.1, -0.35, 0);
    code.scale.setScalar(1.18);
    group.add(code);

    win.rotation.set(-0.04, -0.22, 0);
    win.scale.setScalar(1.18);

    const ringA = new T.Mesh(new T.TorusGeometry(2.55, 0.012, 8, 220), light);
    ringA.rotation.set(1.2, 0.24, 0.1);
    group.add(ringA);
    const ringB = new T.Mesh(
      new T.TorusGeometry(2.08, 0.008, 8, 200),
      new T.MeshBasicMaterial({ color: 0xece1e2, transparent: true, opacity: 0.34 })
    );
    ringB.rotation.set(-0.95, -0.4, 0.5);
    group.add(ringB);

    const dust = new T.BufferGeometry();
    const points = [];
    for (let i = 0; i < 80; i += 1) {
      const angle = i * 2.39996;
      const radius = 2.1 + (i % 7) * 0.32;
      points.push(Math.cos(angle) * radius, ((i % 11) - 5) * 0.42, Math.sin(angle) * radius * 0.75);
    }
    dust.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    group.add(
      new T.Points(
        dust,
        new T.PointsMaterial({ color: 0xece1e2, size: 0.035, transparent: true, opacity: 0.42 })
      )
    );

    return (t, p) => {
      group.rotation.y = p.x * 0.26;
      group.rotation.x = p.y * 0.12;
      group.position.y = Math.sin(t * 0.8) * 0.09;
      win.rotation.y = -0.22 + Math.sin(t * 0.32) * 0.2 + p.x * 0.12;
      win.rotation.x = -0.04 + Math.sin(t * 0.44) * 0.04 + p.y * 0.08;
      ringA.rotation.z = t * 0.05;
      code.position.y = -1.52 + Math.sin(t * 0.75) * 0.06;
      code.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.12;
      cursor.scale.y = 0.55 + Math.abs(Math.sin(t * 1.5)) * 0.45;
      codeLines.forEach((line, index) => {
        line.position.y = line.userData.baseY + Math.sin(t * 0.7 + index * 0.9) * 0.012;
      });
    };
  };

  /* --------------------------------------------------------- photography */

  const buildPhotography = (T, group) => {
    const gold = metal(T, 0xc08b2e, 0.72, 0.3);
    const light = metal(T, 0xe0ad4a, 0.62, 0.24);
    const ivory = metal(T, 0xece1e2, 0.22, 0.42);
    const body = metal(T, 0x332b37, 0.5, 0.45);
    const dark = metal(T, 0x17131a, 0.38, 0.6);
    const flat = (color, opacity) =>
      new T.MeshBasicMaterial(
        opacity === undefined
          ? { color }
          : { color, transparent: true, opacity }
      );

    const cam = new T.Group();
    group.add(cam);

    // Every face sits at least a few millimetres inside or outside its
    // neighbour: coplanar faces are what made the body shimmer.
    cam.add(new T.Mesh(new T.BoxGeometry(2.3, 1.32, 0.72), body));
    const grip = new T.Mesh(new T.BoxGeometry(0.34, 1.2, 0.8), dark);
    grip.position.set(1.02, 0, 0.02);
    cam.add(grip);
    const panel = new T.Mesh(new T.BoxGeometry(2.04, 1.08, 0.06), dark);
    panel.position.set(0, 0, 0.375);
    cam.add(panel);
    const trim = new T.Mesh(new T.BoxGeometry(2.1, 0.05, 0.05), gold);
    trim.position.set(0, 0.58, 0.415);
    cam.add(trim);

    const hump = new T.Mesh(new T.BoxGeometry(0.96, 0.3, 0.52), body);
    hump.position.set(-0.12, 0.8, 0);
    cam.add(hump);
    const finder = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.3), dark);
    finder.position.set(-0.12, 0.97, 0);
    cam.add(finder);

    const shutter = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.1, 18), light);
    shutter.position.set(0.86, 0.72, 0.14);
    cam.add(shutter);
    const dial = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.1, 18), gold);
    dial.position.set(-0.86, 0.72, 0.14);
    cam.add(dial);

    // The lens mirrors the contact page camera: barrels, then a stack of
    // flat rings 2-4 mm apart so nothing shares a plane.
    const barrel = new T.Mesh(new T.CylinderGeometry(0.52, 0.56, 0.42, 48), body);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0.18, -0.02, 0.56);
    cam.add(barrel);
    const barrel2 = new T.Mesh(new T.CylinderGeometry(0.47, 0.5, 0.34, 48), dark);
    barrel2.rotation.x = Math.PI / 2;
    barrel2.position.set(0.18, -0.02, 0.93);
    cam.add(barrel2);
    const lensRing = new T.Mesh(new T.TorusGeometry(0.42, 0.05, 14, 64), gold);
    lensRing.position.set(0.18, -0.02, 1.1);
    cam.add(lensRing);

    const glass = new T.Group();
    glass.position.set(0.18, -0.02, 0);
    cam.add(glass);
    const lensFace = (geometry, material, z, x, y) => {
      const disc = new T.Mesh(geometry, material);
      disc.position.set(x || 0, y || 0, z);
      glass.add(disc);
      return disc;
    };
    lensFace(new T.CircleGeometry(0.355, 56), flat(0x140d16), 1.112);
    lensFace(new T.RingGeometry(0.185, 0.265, 56), flat(0xaa791e), 1.115);
    lensFace(new T.RingGeometry(0.265, 0.3, 56), flat(0xe0ad4a), 1.117);
    lensFace(new T.CircleGeometry(0.15, 40), flat(0x07050a), 1.119);
    lensFace(new T.CircleGeometry(0.045, 20), flat(0xffffff, 0.85), 1.122, 0.1, 0.11);

    [-1, 1].forEach(side => {
      const lug = new T.Mesh(new T.TorusGeometry(0.1, 0.028, 8, 24), gold);
      lug.position.set(side * 1.2, 0.46, 0);
      cam.add(lug);
    });

    cam.position.set(0, 0.1, 0);
    cam.rotation.set(-0.08, -0.36, 0);

    const ringA = new T.Mesh(new T.TorusGeometry(2.45, 0.012, 8, 200), light);
    ringA.rotation.set(1.32, 0.18, 0.06);
    group.add(ringA);

    const blades = [0, 1, 2, 3].map(index => {
      const blade = new T.Mesh(new T.ConeGeometry(0.08, 0.2, 3), index % 2 ? ivory : light);
      const angle = index * (Math.PI / 2) + 0.6;
      blade.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 1.65, 0.2);
      blade.rotation.z = angle;
      blade.userData.phase = index * 1.4;
      blade.userData.baseY = blade.position.y;
      group.add(blade);
      return blade;
    });

    const dust = new T.BufferGeometry();
    const points = [];
    for (let i = 0; i < 60; i += 1) {
      const angle = i * 2.39996;
      const radius = 1.9 + (i % 6) * 0.38;
      points.push(Math.cos(angle) * radius, ((i % 9) - 4) * 0.4, Math.sin(angle) * radius * 0.7);
    }
    dust.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    group.add(
      new T.Points(
        dust,
        new T.PointsMaterial({ color: 0xece1e2, size: 0.03, transparent: true, opacity: 0.38 })
      )
    );

    return (t, p) => {
      group.rotation.x = 0.06 + p.y * 0.1;
      group.rotation.y = p.x * 0.26;
      group.position.y = Math.sin(t * 0.75) * 0.08;
      cam.rotation.y = -0.36 + Math.sin(t * 0.35) * 0.28 + p.x * 0.12;
      cam.rotation.x = -0.08 + Math.sin(t * 0.5) * 0.045 + p.y * 0.08;
      ringA.rotation.z = t * 0.06;
      blades.forEach(blade => {
        const phase = t * 0.6 + blade.userData.phase;
        blade.rotation.y = phase;
        blade.position.y = blade.userData.baseY + Math.sin(phase) * 0.06;
      });
    };
  };

  /* -------------------------------------------------------------- design */

  const buildDesign = (T, group) => {
    const gold = metal(T, 0xc08b2e, 0.7, 0.3);
    const light = metal(T, 0xe0ad4a, 0.62, 0.24);
    const ivory = metal(T, 0xece1e2, 0.22, 0.42);

    // A pen nib with a curve running out of its point: the tool everybody
    // reads as design before reading a single word.
    const nibShape = new T.Shape();
    nibShape.moveTo(0, -1.06);
    nibShape.bezierCurveTo(-0.3, -0.8, -0.44, -0.3, -0.44, 0.3);
    nibShape.quadraticCurveTo(-0.44, 0.82, 0, 0.82);
    nibShape.quadraticCurveTo(0.44, 0.82, 0.44, 0.3);
    nibShape.bezierCurveTo(0.44, -0.3, 0.3, -0.8, 0, -1.06);
    const hole = new T.Path();
    hole.absarc(0, 0.04, 0.105, 0, Math.PI * 2, true);
    nibShape.holes.push(hole);
    const nibGeometry = new T.ExtrudeGeometry(nibShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 28
    });
    nibGeometry.center();

    const nib = new T.Mesh(nibGeometry, gold);
    nib.position.set(-0.92, 0.06, 0.12);
    nib.rotation.set(0.06, -0.34, 0.16);
    nib.scale.setScalar(1.46);
    group.add(nib);

    const slit = new T.Mesh(new T.BoxGeometry(0.028, 1.02, 0.02), light);
    slit.position.set(0, -0.46, 0.115);
    nib.add(slit);

    // The curve the nib is drawing, with its anchors and one handle.
    const curve = new T.CubicBezierCurve3(
      new T.Vector3(-1.12, -1.34, 0.32),
      new T.Vector3(0.62, -0.56, 0.46),
      new T.Vector3(0.34, 1.14, 0.46),
      new T.Vector3(1.38, 1.16, 0.32)
    );
    group.add(
      new T.Mesh(
        new T.TubeGeometry(curve, 72, 0.026, 8, false),
        light
      )
    );

    const end = curve.getPoint(1);
    const anchor = new T.Mesh(new T.BoxGeometry(0.17, 0.17, 0.06), ivory);
    anchor.position.copy(end);
    group.add(anchor);

    const mid = curve.getPoint(0.5);
    const midDot = new T.Mesh(new T.SphereGeometry(0.062, 14, 14), light);
    midDot.position.copy(mid);
    group.add(midDot);

    const handle = [curve.getPoint(1), new T.Vector3(0.3, 1.02, 0.46)];
    group.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(handle),
        new T.LineBasicMaterial({ color: 0xe0ad4a, transparent: true, opacity: 0.5 })
      )
    );

    const ring = new T.Mesh(new T.TorusGeometry(2.5, 0.01, 8, 210), light);
    ring.rotation.set(1.34, -0.1, 0.12);
    group.add(ring);

    const dust = new T.BufferGeometry();
    const dustPoints = [];
    for (let i = 0; i < 50; i += 1) {
      const angle = i * 2.39996;
      const radius = 2 + (i % 6) * 0.36;
      dustPoints.push(
        Math.cos(angle) * radius,
        ((i % 9) - 4) * 0.38,
        Math.sin(angle) * radius * 0.72
      );
    }
    dust.setAttribute('position', new T.Float32BufferAttribute(dustPoints, 3));
    group.add(
      new T.Points(
        dust,
        new T.PointsMaterial({ color: 0xece1e2, size: 0.032, transparent: true, opacity: 0.4 })
      )
    );

    return (t, p) => {
      group.rotation.y = p.x * 0.26;
      group.rotation.x = p.y * 0.12;
      group.position.y = Math.sin(t * 0.8) * 0.08;
      nib.rotation.z = 0.16 + Math.sin(t * 0.7) * 0.05;
      nib.rotation.y = -0.34 + Math.sin(t * 0.5) * 0.1 + p.x * 0.08;
      nib.position.y = 0.08 + Math.sin(t * 0.9) * 0.05;
      anchor.scale.setScalar(1 + Math.sin(t * 1.3) * 0.07);
      midDot.scale.setScalar(1 + Math.sin(t * 1.1 + 1) * 0.08);
      ring.rotation.z = t * 0.07;
    };
  };

  /* ------------------------------------------------------------ branding */

  const buildBranding = (T, group) => {
    const gold = metal(T, 0xc08b2e, 0.7, 0.3);
    const light = metal(T, 0xe0ad4a, 0.62, 0.24);
    const ivory = metal(T, 0xece1e2, 0.22, 0.42);
    const mist = metal(T, 0x2a2229, 0.45, 0.5);

    // A brand seal: a gold ring around a B cut from extruded shapes, with the
    // identity's colour chips laid out underneath.
    const seal = new T.Group();
    group.add(seal);

    const rim = new T.Mesh(new T.TorusGeometry(1.18, 0.085, 22, 150), gold);
    seal.add(rim);
    const innerRim = new T.Mesh(new T.TorusGeometry(0.99, 0.016, 10, 140), light);
    innerRim.position.z = 0.04;
    seal.add(innerRim);

    const extrude = shape => {
      const geometry = new T.ExtrudeGeometry(shape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 2,
        curveSegments: 30
      });
      geometry.translate(0, 0, -0.08);
      return new T.Mesh(geometry, gold);
    };

    // A right-hand half ring: the bowl of a B, flat on its left edge.
    const bowl = (outer, inner, y) => {
      const shape = new T.Shape();
      shape.absarc(0, y, outer, -Math.PI / 2, Math.PI / 2, false);
      shape.absarc(0, y, inner, Math.PI / 2, -Math.PI / 2, true);
      shape.closePath();
      return extrude(shape);
    };

    const mark = new T.Group();
    seal.add(mark);

    const stem = new T.Mesh(new T.BoxGeometry(0.34, 1.93, 0.16), gold);
    stem.position.set(-0.4, -0.085, 0);
    mark.add(stem);
    const top = bowl(0.48, 0.14, 0.37);
    top.position.set(-0.23, 0, 0);
    mark.add(top);
    const bottom = bowl(0.56, 0.22, -0.49);
    bottom.position.set(-0.23, 0, 0);
    mark.add(bottom);
    mark.scale.setScalar(0.92);
    mark.position.set(0.11, 0.07, 0.03);

    // The swatch strip of the identity, fanned under the seal.
    const chips = [
      [-0.54, -1.36, -0.07, ivory],
      [0, -1.42, 0, light],
      [0.54, -1.36, 0.07, mist]
    ].map(([x, y, tilt, material], index) => {
      const chip = new T.Mesh(new T.BoxGeometry(0.44, 0.6, 0.05), material);
      chip.position.set(x, y, 0.16);
      chip.rotation.set(0.04, -0.12, tilt);
      chip.userData.baseY = y;
      chip.userData.tilt = tilt;
      chip.userData.phase = index * 1.1;
      group.add(chip);
      return chip;
    });

    const ring = new T.Mesh(new T.TorusGeometry(2.5, 0.01, 8, 210), light);
    ring.rotation.set(1.36, 0.08, 0.1);
    group.add(ring);

    const dust = new T.BufferGeometry();
    const dustPoints = [];
    for (let i = 0; i < 50; i += 1) {
      const angle = i * 2.39996;
      const radius = 2 + (i % 6) * 0.36;
      dustPoints.push(
        Math.cos(angle) * radius,
        ((i % 9) - 4) * 0.38,
        Math.sin(angle) * radius * 0.72
      );
    }
    dust.setAttribute('position', new T.Float32BufferAttribute(dustPoints, 3));
    group.add(
      new T.Points(
        dust,
        new T.PointsMaterial({ color: 0xece1e2, size: 0.032, transparent: true, opacity: 0.4 })
      )
    );

    return (t, p) => {
      group.rotation.y = p.x * 0.26;
      group.rotation.x = p.y * 0.12;
      group.position.y = Math.sin(t * 0.75) * 0.08;
      seal.rotation.y = -0.1 + Math.sin(t * 0.4) * 0.09 + p.x * 0.06;
      seal.rotation.z = Math.sin(t * 0.55) * 0.03;
      mark.rotation.z = Math.sin(t * 0.5) * 0.015;
      chips.forEach((chip, index) => {
        chip.position.y = chip.userData.baseY + Math.sin(t * 0.65 + chip.userData.phase) * 0.04;
        chip.rotation.z = chip.userData.tilt + Math.sin(t * 0.4 + index) * 0.03;
      });
      ring.rotation.z = t * 0.07;
    };
  };

  const BUILDERS = {
    website: buildWebsite,
    photography: buildPhotography,
    design: buildDesign,
    branding: buildBranding
  };

  /* ------------------------------------------------------------- runtime */

  const draw = now => {
    const t = (now - clock) / 1000;
    current.x += (pointer.x - current.x) * 0.05;
    current.y += (pointer.y - current.y) * 0.05;
    if (update) update(t, current);
    renderer.render(scene, camera);
  };

  const build = () => {
    const T = window.THREE;
    if (!T || !scene) return;
    if (sculpt) {
      scene.remove(sculpt);
      sculpt.traverse(node => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          (Array.isArray(node.material) ? node.material : [node.material]).forEach(material =>
            material.dispose()
          );
        }
      });
    }
    sculpt = new T.Group();
    scene.add(sculpt);
    update = BUILDERS[kind](T, sculpt);
    box.dataset.kind = kind;
    label();
    if (reduced) draw(performance.now());
  };

  const init = () => {
    const T = window.THREE;
    if (!T) return;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch (error) {
      box.classList.add('no3d');
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    scene = new T.Scene();
    camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 9.6);

    scene.add(new T.HemisphereLight(0xece1e2, 0x2a2229, 0.85));
    const key = new T.DirectionalLight(0xfff3df, 1.25);
    key.position.set(4, 6, 7);
    scene.add(key);
    const goldLight = new T.PointLight(0xe0ad4a, 1.3, 30);
    goldLight.position.set(-5, 1, 4);
    scene.add(goldLight);
    const rim = new T.PointLight(0xece1e2, 0.9, 26);
    rim.position.set(4, -3, -5);
    scene.add(rim);

    build();

    const size = () => {
      const width = box.clientWidth || 300;
      renderer.setSize(width, width, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      draw(performance.now());
    };

    clock = performance.now();
    new ResizeObserver(size).observe(box);
    size();
    box.classList.add('has3d');

    if (reduced) return;

    const loop = now => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const play = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Same feel as the contact page: the sculpture leans with the cursor
    // wherever it is on the page, not only when it is over the canvas.
    addEventListener(
      'pointermove',
      event => {
        pointer.x = (event.clientX / innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) play();
      else stop();
    }).observe(box);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));

    play();
  };

  addEventListener('bteam:project', event => {
    detail = event.detail || null;
    const next = pickKind(detail);
    if (next === kind) return;
    kind = next;
    if (renderer) build();
    else label();
  });

  const start = () => {
    if (started) return;
    started = true;
    if (window.THREE) return init();
    const script = document.createElement('script');
    script.src = SRC;
    script.async = true;
    script.onload = init;
    script.onerror = () => box.classList.add('no3d');
    document.head.appendChild(script);
  };

  // Give the text and pictures a head start, then mount the sculpture.
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1300 });
  else setTimeout(start, 700);
})();
