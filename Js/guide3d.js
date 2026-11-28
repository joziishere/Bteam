// Guidance page: a golden "guide" sculpture. A faceted core, two orbit rings
// and three satellites that grow with the plan's mix. It leans with the
// cursor and can be dragged. three.js loads after the page is idle.
(() => {
  const box = document.getElementById('guide-stage');
  if (!box) return;

  const SRC = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const INTEGRITY = 'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LABELS = {
    en: 'An interactive golden guidance sculpture with three orbiting pieces for website, design and photography',
    fa: 'مجسمه طلایی تعاملی راهنما با سه قطعه در مدار برای وب‌سایت، طراحی و عکاسی'
  };

  let T = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let root = null;
  let core = null;
  let ringA = null;
  let ringB = null;
  let dust = null;
  const sats = [];
  let started = false;
  let visible = true;
  let frame = 0;
  let clock = 0;

  let mode = 'idle';
  let mix = { web: 34, design: 33, photo: 33 };
  let pulse = 0;
  let thinking = 0;

  let spinX = 0.08;
  let spinY = 0.5;
  let velX = 0;
  let velY = 0;
  let drag = null;

  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };

  const isFa = () =>
    Boolean(window.BTEAM && window.BTEAM.lang && window.BTEAM.lang.current === 'fa');

  const label = () => {
    box.setAttribute('aria-label', isFa() ? LABELS.fa : LABELS.en);
  };
  label();
  addEventListener('bteam:lang', label);

  const metal = (color, metalness, roughness, emissive) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      emissive: emissive || 0x000000,
      emissiveIntensity: emissive ? 0.25 : 0,
      flatShading: true
    });

  const build = () => {
    const T3 = T;
    scene = new T3.Scene();

    camera = new T3.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.25, 8.3);

    scene.add(new T3.HemisphereLight(0xece1e2, 0x2a2229, 0.9));
    const key = new T3.DirectionalLight(0xfff3df, 1.3);
    key.position.set(4, 6, 7);
    scene.add(key);
    const goldLight = new T3.PointLight(0xe0ad4a, 1.5, 30);
    goldLight.position.set(-5, 1, 4);
    scene.add(goldLight);
    const rim = new T3.PointLight(0xece1e2, 0.85, 26);
    rim.position.set(4, -3, -5);
    scene.add(rim);

    root = new T3.Group();
    scene.add(root);

    const gold = metal(0xc08b2e, 0.72, 0.26);
    const brightGold = metal(0xe0ad4a, 0.66, 0.22);
    const ivory = metal(0xece1e2, 0.2, 0.4);

    core = new T3.Mesh(new T3.IcosahedronGeometry(1.22, 1), gold);
    root.add(core);

    const wire = new T3.LineSegments(
      new T3.EdgesGeometry(core.geometry),
      new T3.LineBasicMaterial({ color: 0xf4d998, transparent: true, opacity: 0.38 })
    );
    core.add(wire);

    const facet = new T3.Mesh(new T3.IcosahedronGeometry(0.62, 0), brightGold);
    facet.rotation.set(0.6, 0.3, 0.2);
    core.add(facet);

    ringA = new T3.Mesh(new T3.TorusGeometry(1.72, 0.022, 10, 170), brightGold);
    ringA.rotation.set(Math.PI / 2.35, 0.28, 0);
    root.add(ringA);
    const beadA = new T3.Mesh(new T3.SphereGeometry(0.055, 12, 12), ivory);
    beadA.position.x = 1.72;
    ringA.add(beadA);

    ringB = new T3.Mesh(new T3.TorusGeometry(2.06, 0.013, 8, 190), ivory);
    ringB.rotation.set(Math.PI / 1.75, -0.4, 0.55);
    root.add(ringB);
    const beadB = new T3.Mesh(new T3.SphereGeometry(0.045, 10, 10), brightGold);
    beadB.position.x = 2.06;
    ringB.add(beadB);

    const defs = [
      { key: 'web', color: 0xe0ad4a, glow: 0x6a4a0f, base: 0.2, radius: 1.92, speed: 0.55, tiltX: 0.5, tiltZ: -0.25 },
      { key: 'design', color: 0xc3a8e8, glow: 0x3f2d5c, base: 0.17, radius: 2.2, speed: -0.42, tiltX: -0.62, tiltZ: 0.42 },
      { key: 'photo', color: 0x9cc5e8, glow: 0x1e3e55, base: 0.18, radius: 2.46, speed: 0.33, tiltX: 0.16, tiltZ: 0.95 }
    ];
    defs.forEach(def => {
      const orbit = new T3.Group();
      orbit.rotation.set(def.tiltX, 0, def.tiltZ);
      root.add(orbit);
      const mesh = new T3.Mesh(
        new T3.OctahedronGeometry(1, 0),
        metal(def.color, 0.4, 0.3, def.glow)
      );
      mesh.position.x = def.radius;
      mesh.scale.setScalar((0.62 + ((mix[def.key] || 33) / 100) * 1.9) * def.base);
      orbit.add(mesh);
      sats.push({ ...def, mesh, orbit });
    });

    const count = 140;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 2.5 + Math.random() * 1.3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.7;
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const geometry = new T3.BufferGeometry();
    geometry.setAttribute('position', new T3.BufferAttribute(positions, 3));
    dust = new T3.Points(
      geometry,
      new T3.PointsMaterial({
        color: 0xe0ad4a,
        size: 0.035,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        sizeAttenuation: true
      })
    );
    scene.add(dust);

    size();
  };

  const draw = now => {
    if (!renderer || !scene) return;
    const t = (now - clock) / 1000;
    const time = reduced ? 0 : t;

    lean.x += (pointer.x - lean.x) * 0.05;
    lean.y += (pointer.y - lean.y) * 0.05;

    spinX += velX;
    spinY += velY;
    velX *= 0.93;
    velY *= 0.93;

    const targetThink = mode === 'thinking' ? 1 : 0;
    thinking += (targetThink - thinking) * 0.08;
    pulse *= 0.955;

    if (root) {
      root.rotation.x = -0.06 + lean.y * 0.16 + spinX + Math.sin(time * 0.35) * 0.04;
      root.rotation.y = lean.x * 0.22 + spinY + time * 0.12 * (1 + thinking * 2.6);
      const breathe = 1 + Math.sin(time * 1.15) * 0.02 + pulse * 0.055 + thinking * 0.02 * Math.sin(time * 7);
      if (core) core.scale.setScalar(breathe);
    }

    if (ringA) ringA.rotation.z = time * (0.28 + thinking * 1.4);
    if (ringB) ringB.rotation.z = -time * (0.2 + thinking * 1);

    sats.forEach((sat, index) => {
      const share = (mix[sat.key] || 33) / 100;
      const target = (0.62 + share * 1.9) * sat.base;
      sat.mesh.scale.x += (target - sat.mesh.scale.x) * 0.09;
      sat.mesh.scale.y = sat.mesh.scale.z = sat.mesh.scale.x;
      sat.orbit.rotation.y = time * sat.speed * (1 + thinking * 2.2) + index * 2.1;
      sat.mesh.rotation.x = time * 0.5 + index;
      sat.mesh.rotation.y = time * 0.65 + index * 0.7;
      sat.mesh.material.emissiveIntensity = 0.18 + share * 0.5 + pulse * 0.5;
    });

    if (dust) {
      dust.rotation.y = -time * 0.04;
      dust.rotation.x = Math.sin(time * 0.12) * 0.08;
    }

    renderer.render(scene, camera);
  };

  const size = () => {
    if (!renderer) return;
    const width = box.clientWidth || 300;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(width, width, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    draw(performance.now());
  };

  const apply = state => {
    if (!state) return;
    const next = state.mode || 'idle';
    if (state.mix) mix = state.mix;
    if (next === 'answer') {
      pulse = 1;
      mode = 'idle';
    } else {
      mode = next;
    }
    if (reduced) draw(performance.now());
  };

  addEventListener('bteam:guide', event => apply(event.detail));
  if (window.BTEAM && window.BTEAM.guideState) apply(window.BTEAM.guideState);

  const init = () => {
    if (!window.THREE) {
      box.classList.add('no3d');
      return;
    }
    T = window.THREE;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch (error) {
      box.classList.add('no3d');
      return;
    }
    renderer.domElement.setAttribute('aria-hidden', 'true');
    box.appendChild(renderer.domElement);

    clock = performance.now();
    build();
    box.classList.add('has3d');

    new ResizeObserver(size).observe(box);
    draw(performance.now());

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

    addEventListener(
      'pointermove',
      event => {
        pointer.x = (event.clientX / innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    const canvas = renderer.domElement;
    canvas.addEventListener('pointerdown', event => {
      drag = { x: event.clientX, y: event.clientY, moved: 0 };
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (error) {}
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      velY += dx * 0.0026;
      velX += dy * 0.0018;
    });
    const release = () => {
      if (drag && drag.moved < 8) pulse = 1;
      drag = null;
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', () => {
      drag = null;
    });

    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) play();
      else stop();
    }).observe(box);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));

    play();
  };

  const start = () => {
    if (started) return;
    started = true;
    if (window.THREE) return init();
    const script = document.createElement('script');
    script.src = SRC;
    script.integrity = INTEGRITY;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = init;
    script.onerror = () => box.classList.add('no3d');
    document.head.appendChild(script);
  };

  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1400 });
  else setTimeout(start, 800);
})();
