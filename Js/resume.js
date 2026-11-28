// Resume page extras: scroll reveal, count-up numbers, and the numbers,
// client logos and quotes managed in the team portal.
(() => {
  const d = document, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // backup reveal, so content never stays hidden even if another script stops early
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
  }), { threshold: .12 });
  d.querySelectorAll('.reveal').forEach(el => rio.observe(el));
  setTimeout(() => d.querySelectorAll('.reveal').forEach(el => el.classList.add('in')), 3500);

  const startCount = el => {
    const end = +el.dataset.count || 0;
    if (still) { el.textContent = String(end); return; }
    const t0 = performance.now();
    el.textContent = '0';
    const tick = t => {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const cio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    startCount(e.target);
  }), { threshold: .6 }) : null;

  const watchCounts = (scope, animate) => (scope || d).querySelectorAll('[data-count]').forEach(el => {
    if (!animate || still) { el.textContent = String(+el.dataset.count || 0); return; }
    if (cio) cio.observe(el); else startCount(el);
  });

  watchCounts(d, true);

  /* ------------------------------------------------------- portal content */

  const BTEAM = () => window.BTEAM || {};
  const base = () => String(BTEAM().portalBase || '').replace(/\/?$/, '/');
  const isFa = () => BTEAM().lang && BTEAM().lang.current === 'fa';
  const pick = (en, fa) => (
    isFa() && typeof fa === 'string' && fa.trim() ? fa.trim() : String(en || '').trim()
  );

  const el = (tag, cls, text) => {
    const node = d.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  const safeUrl = value => {
    if (!value || typeof value !== 'string') return '';
    try {
      const url = new URL(value, location.href);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (e) {
      return '';
    }
  };

  const listOf = value => (Array.isArray(value) ? value.filter(Boolean) : []);

  const statsBox = d.getElementById('resume-stats');
  const logosBox = d.getElementById('resume-logos');
  const bigBox = d.getElementById('resume-quote-big');
  const smallBox = d.getElementById('resume-quotes');
  if (!statsBox && !logosBox && !bigBox) return;

  const state = { data: null };

  const renderStats = (stats, animate) => {
    if (!statsBox) return;
    const fragment = d.createDocumentFragment();
    stats.forEach(item => {
      const card = el('div', 'stat reveal in');
      const number = el('b');
      number.dataset.count = String(item.value || 0);
      number.textContent = number.dataset.count;
      card.appendChild(number);
      card.appendChild(el('span', null, pick(item.label, item.label_fa)));
      fragment.appendChild(card);
    });
    statsBox.replaceChildren(fragment);
    statsBox.hidden = !stats.length;
    watchCounts(statsBox, animate);
  };

  const renderLogos = logos => {
    if (!logosBox) return;
    const fragment = d.createDocumentFragment();
    logos.forEach(item => {
      const image = safeUrl(item.image);
      if (!image) return;
      const li = el('li');
      const img = el('img');
      img.src = image;
      img.alt = pick(item.name, item.name_fa);
      img.height = 36;
      img.loading = 'lazy';
      const link = safeUrl(item.url);
      if (link) {
        const a = el('a');
        a.href = link;
        a.target = '_blank';
        a.rel = 'noopener';
        a.appendChild(img);
        li.appendChild(a);
      } else {
        li.appendChild(img);
      }
      fragment.appendChild(li);
    });
    logosBox.replaceChildren(fragment);
    logosBox.hidden = !logosBox.childElementCount;
  };

  const buildQuote = (item, size) => {
    const figure = el('figure', 'quote ' + size + ' reveal in');
    figure.appendChild(el('blockquote', null, pick(item.quote, item.quote_fa)));
    const caption = el('figcaption');
    const photo = safeUrl(item.photo);
    if (photo) {
      const img = el('img');
      img.src = photo;
      img.alt = String(item.author || '');
      img.width = 48;
      img.height = 48;
      img.loading = 'lazy';
      caption.appendChild(img);
    }
    const who = el('div');
    who.appendChild(el('strong', null, String(item.author || '')));
    const role = pick(item.role, item.role_fa);
    if (role) who.appendChild(el('span', null, role));
    caption.appendChild(who);
    figure.appendChild(caption);
    return figure;
  };

  const renderQuotes = quotes => {
    if (!bigBox) return;
    const usable = quotes.filter(item => String(item.quote || item.quote_fa || '').trim());
    if (!usable.length) {
      bigBox.hidden = true;
      if (smallBox) smallBox.hidden = true;
      return;
    }
    const featured = usable.find(item => item.featured) || usable[0];
    const rest = usable.filter(item => item !== featured).slice(0, 2);

    const big = buildQuote(featured, 'big');
    bigBox.replaceChildren(...Array.from(big.children));
    bigBox.hidden = false;

    if (smallBox) {
      const fragment = d.createDocumentFragment();
      rest.forEach(item => fragment.appendChild(buildQuote(item, 'sm')));
      smallBox.replaceChildren(fragment);
      smallBox.hidden = !rest.length;
    }
  };

  const paint = animate => {
    if (!state.data) return;
    renderStats(listOf(state.data.stats), animate);
    renderLogos(listOf(state.data.logos));
    renderQuotes(listOf(state.data.quotes));
  };

  const load = async () => {
    try {
      const response = await fetch(base() + 'api/resume/', {
        headers: { Accept: 'application/json' },
        mode: 'cors',
        cache: 'no-cache'
      });
      if (!response.ok) return;
      const data = await response.json();
      state.data = data && typeof data === 'object' ? data : {};
      paint(true);
    } catch (e) {
      /* The built-in placeholders stay in view until the portal answers. */
    }
  };

  addEventListener('bteam:lang', () => paint(false));
  load();
})();
