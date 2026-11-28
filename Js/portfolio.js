/* Public portfolio: fills the resume grid and the single project page
   from the Django portal's read-only portfolio API. */
(() => {
  const d = document;
  const page = d.body && d.body.dataset.page;
  const grid = d.getElementById('portfolio-grid');
  const isDetail = page === 'project';
  if (!grid && !isDetail) return;

  const BTEAM = () => window.BTEAM || {};
  const base = () => String(BTEAM().portalBase || '').replace(/\/?$/, '/');
  const lang = () => (BTEAM().lang && BTEAM().lang.current === 'fa' ? 'fa' : 'en');

  const COPY = {
    en: {
      project: 'Project',
      client: 'Client',
      year: 'Year',
      services: 'Services',
      featured: 'Featured',
      yes: 'Yes',
      back: 'Back to the resume',
      open: 'View project',
      newWork: 'New work is on its way.',
      galleryLead: 'Pictures from the project, with notes on what you are seeing.',
      galleryCount: n => `${n} picture${n === 1 ? '' : 's'} from this project.`,
      galleryEmpty: 'Pictures for this project are coming soon.',
      storyEmpty: 'The full story for this project is on its way.',
      notFound: 'This project is not available.',
      notFoundLead: 'It may have been removed, or the link is out of date.',
      loadError: 'We couldn’t load this project right now. Please try again in a moment.',
      viewer: 'Picture viewer',
      prevPicture: 'Previous picture',
      nextPicture: 'Next picture',
      sampleNote: 'These three sample projects open here now. Live projects replace them as soon as the portal is connected.',
      s1Title: 'Dot Caffee',
      s1Summary: 'A one-page café site with the menu, the story and the address, built to open quickly on a phone.',
      s1Story: 'Dot Caffee needed a small site that feels like the room: warm, calm and easy to read. The home page carries the menu, the story of the café and a map, with large type and big tap targets for phones.',
      s1Story2: 'Photography does most of the work. The page keeps the interface quiet, puts the pictures first and loads in a single pass.',
      s1Cap1: 'Homepage',
      s1Cap2: 'Menu photography',
      s2Title: 'Dot Caffee identity',
      s2Summary: 'The mark, colour and typography behind the café, from the cup to the website.',
      s2Story: 'The identity started from the cup: a simple mark that works at signage size and at favicon size. A warm palette and a serif for the menu carry the same voice across print and screen.',
      s2Story2: 'Everything ships as a small set of rules so new menus and seasonal posters can be made without redrawing the brand.',
      s2Cap1: 'Primary mark',
      s2Cap2: 'Mark on light',
      s3Title: 'B Team photography',
      s3Summary: 'A photography set for the studio site, shot in natural light with room for captions under every frame.',
      s3Story: 'The set was made for the website: quiet still lifes, real textures and a consistent light, so the images sit together in a grid without fighting each other.',
      s3Story2: 'Each frame has a short caption, which keeps the gallery readable for people who want the story, not just the picture.',
      s3Cap1: 'Natural-light still life',
      s3Cap2: 'Studio detail',
      serviceWebsite: 'Website',
      serviceDesign: 'Design',
      servicePhotography: 'Photography'
    },
    fa: {
      project: 'پروژه',
      client: 'مشتری',
      year: 'سال',
      services: 'خدمات',
      featured: 'ویژه',
      yes: 'بله',
      back: 'بازگشت به رزومه',
      open: 'دیدن پروژه',
      newWork: 'کارهای تازه در راه است.',
      galleryLead: 'تصاویری از پروژه، همراه با توضیح آنچه می‌بینید.',
      galleryCount: n => `${n} تصویر از این پروژه.`,
      galleryEmpty: 'تصاویر این پروژه به‌زودی اضافه می‌شوند.',
      storyEmpty: 'داستان کامل این پروژه به‌زودی اینجا قرار می‌گیرد.',
      notFound: 'این پروژه در دسترس نیست.',
      notFoundLead: 'شاید حذف شده باشد یا لینک قدیمی باشد.',
      loadError: 'همین حالا نتوانستیم این پروژه را بارگذاری کنیم. لطفاً کمی بعد دوباره تلاش کنید.',
      viewer: 'نمایش تصویر',
      prevPicture: 'تصویر قبلی',
      nextPicture: 'تصویر بعدی',
      sampleNote: 'این سه پروژه نمونه همین حالا باز می‌شوند. به‌محض اتصال پنل، پروژه‌های واقعی جای آن‌ها را می‌گیرند.',
      s1Title: 'دات کافه',
      s1Summary: 'سایت تک‌صفحه‌ای کافه با منو، داستان و نشانی، ساخته‌شده برای باز شدن سریع روی گوشی.',
      s1Story: 'دات کافه یک سایت کوچک می‌خواست که حس همان فضا را بدهد: گرم، آرام و خوانا. صفحه اصلی منو، داستان کافه و نقشه را در خود دارد، با فونت درشت و دکمه‌های بزرگ برای گوشی.',
      s1Story2: 'عکاسی بیشترِ کار را انجام می‌دهد. رابط ساکت می‌ماند، تصویرها اول دیده می‌شوند و صفحه در یک مرحله بارگذاری می‌شود.',
      s1Cap1: 'صفحه اصلی',
      s1Cap2: 'عکاسی منو',
      s2Title: 'هویت دات کافه',
      s2Summary: 'نشان، رنگ و تایپوگرافی کافه، از فنجان تا وب‌سایت.',
      s2Story: 'هویت از فنجان شروع شد: نشانی ساده که هم در اندازه تابلو کار کند و هم در اندازه فاوآیکون. پالت گرم و فونت سریف منو همان لحن را از چاپ تا صفحه حفظ می‌کنند.',
      s2Story2: 'همه‌چیز در قالب چند قاعده کوچک تحویل شد تا منوهای تازه و پوسترهای فصلی بدون طراحی دوباره ساخته شوند.',
      s2Cap1: 'نشان اصلی',
      s2Cap2: 'نشان روی زمینه روشن',
      s3Title: 'عکاسی بی‌تیم',
      s3Summary: 'مجموعه عکاسی برای سایت استودیو، با نور طبیعی و جای توضیح زیر هر تصویر.',
      s3Story: 'این مجموعه برای وب‌سایت ساخته شد: طبیعت بی‌جان آرام، بافت‌های واقعی و نوری یکدست، تا تصویرها در کنار هم بنشینند و با هم رقابت نکنند.',
      s3Story2: 'زیر هر تصویر یک توضیح کوتاه هست، تا گالری برای کسانی که داستان را می‌خواهند، نه فقط تصویر، خوانا بماند.',
      s3Cap1: 'طبیعت بی‌جان با نور طبیعی',
      s3Cap2: 'جزئیات استودیو',
      serviceWebsite: 'وب‌سایت',
      serviceDesign: 'طراحی',
      servicePhotography: 'عکاسی'
    }
  };

  const t = (key, arg) => {
    const dict = COPY[lang()] || COPY.en;
    const value = dict[key] !== undefined ? dict[key] : COPY.en[key];
    return typeof value === 'function' ? value(arg) : value;
  };

  const el = (tag, cls, text) => {
    const node = d.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  /* Only http(s) URLs are accepted; the portal returns absolute media URLs. */
  const safeUrl = value => {
    if (!value || typeof value !== 'string') return '';
    try {
      const url = new URL(value, location.href);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (e) {
      return '';
    }
  };

  /* Sample assets stay relative when the page is opened from disk. */
  const mediaUrl = value => {
    if (!value || typeof value !== 'string') return '';
    if (value.indexOf('../') === 0) return value;
    return safeUrl(value);
  };

  const listOf = value => (Array.isArray(value) ? value.filter(Boolean) : []);

  /* The portal stores a Persian version next to every English public text.
     Fall back to English whenever a Persian string is missing or empty. */
  const isFa = () => lang() === 'fa';
  const pickFa = (en, fa) => (isFa() && typeof fa === 'string' && fa.trim() ? fa.trim() : en);
  const tagName = tag => {
    if (typeof tag === 'string') return tag;
    if (!tag) return '';
    return pickFa(tag.name || '', tag.name_fa || '');
  };
  const serviceNames = project => {
    const faList = listOf(project.services_fa);
    return listOf(project.services).map((name, i) => pickFa(name, faList[i]));
  };

  /* The sculpture on the project page follows the project's tags. */
  const publishProject = project => {
    if (window.BTEAM) window.BTEAM.project = project;
    dispatchEvent(new CustomEvent('bteam:project', { detail: project }));
  };

  const fetchJson = async (path, limit = 5000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), limit);
    try {
      const response = await fetch(base() + path, {
        headers: { Accept: 'application/json' },
        mode: 'cors',
        cache: 'no-cache',
        signal: controller.signal
      });
      if (!response.ok) {
        const error = new Error('Request failed');
        error.status = response.status;
        throw error;
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  };

  const cacheKey = key => 'bteam:portfolio:' + key;
  const readCache = key => {
    try {
      const raw = sessionStorage.getItem(cacheKey(key));
      if (!raw) return null;
      const entry = JSON.parse(raw);
      if (!entry || Date.now() - entry.at > 120000) return null;
      return entry.value;
    } catch (e) {
      return null;
    }
  };
  const writeCache = (key, value) => {
    try {
      sessionStorage.setItem(cacheKey(key), JSON.stringify({ at: Date.now(), value }));
    } catch (e) {}
  };
  const warming = new Set();

  const state = { list: null, detail: null, shots: [], error: null, note: '' };
  let usingSamples = false;

  const sampleProjects = () => {
    const picture = (path, caption) => {
      let url = path;
      try {
        const absolute = new URL(path, location.href);
        if (absolute.protocol === 'http:' || absolute.protocol === 'https:') url = absolute.href;
      } catch (e) {}
      return { url, caption, alt: caption };
    };
    const cafeHome = picture('../Images/Dot Cafee Resume.jpg', t('s1Cap1'));
    const cafeMenu = picture('../Images/Bteam photography.png', t('s1Cap2'));
    const brandRed = picture('../Images/b team logo red.png', t('s2Cap1'));
    const brandLight = picture('../Images/Bteam logo.png', t('s2Cap2'));
    const studioLight = picture('../Images/Bteam photography.png', t('s3Cap1'));
    const studioDetail = picture('../Images/b team logo red.png', t('s3Cap2'));

    return [
      {
        slug: 'dot-cafe',
        title: t('s1Title'),
        summary: t('s1Summary'),
        story: [t('s1Story'), t('s1Story2')].join('\n\n'),
        services: [t('serviceWebsite')],
        tags: [{ name: t('serviceWebsite'), color: 'gold' }],
        year: '',
        client: '',
        featured: false,
        images: [cafeHome, cafeMenu],
        cover: cafeHome
      },
      {
        slug: 'bteam-brand',
        title: t('s2Title'),
        summary: t('s2Summary'),
        story: [t('s2Story'), t('s2Story2')].join('\n\n'),
        services: [t('serviceDesign')],
        tags: [{ name: t('serviceDesign'), color: 'violet' }],
        year: '',
        client: '',
        featured: false,
        images: [brandRed, brandLight],
        cover: brandRed
      },
      {
        slug: 'bteam-photography',
        title: t('s3Title'),
        summary: t('s3Summary'),
        story: [t('s3Story'), t('s3Story2')].join('\n\n'),
        services: [t('servicePhotography')],
        tags: [{ name: t('servicePhotography'), color: 'sky' }],
        year: '',
        client: '',
        featured: false,
        images: [studioLight, studioDetail],
        cover: studioLight
      }
    ];
  };

  const sampleDetail = slug => sampleProjects().find(project => project.slug === slug) || null;

  /* ---------------------------------------------------------------- resume */

  const note = d.getElementById('portfolio-note');
  const setNote = text => {
    state.note = text || '';
    if (!note) return;
    note.textContent = state.note;
    note.hidden = !state.note;
  };

  const SAMPLE_SLUGS = ['dot-cafe', 'bteam-brand', 'bteam-photography'];
  const prefetchOne = slug => {
    if (!slug || SAMPLE_SLUGS.indexOf(slug) !== -1 || warming.has(slug) || readCache('detail:' + slug)) return;
    warming.add(slug);
    fetchJson('api/portfolio/' + encodeURIComponent(slug) + '/')
      .then(value => writeCache('detail:' + slug, value))
      .catch(() => {})
      .then(() => warming.delete(slug));
  };

  const warmList = projects => {
    const run = () => projects.slice(0, 12).forEach(project => prefetchOne(project && project.slug));
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 700);
  };

  const renderList = projects => {
    if (!grid || !projects.length) return false;
    const fragment = d.createDocumentFragment();

    projects.forEach(project => {
      const title = project.title || t('project');
      const link = el('a', 'work-card reveal in');
      link.href = 'portfolio.html?slug=' + encodeURIComponent(project.slug || '');
      link.setAttribute('aria-label', title + ', ' + t('open'));
      const warm = () => prefetchOne(project.slug);
      link.addEventListener('pointerenter', warm, { once: true });
      link.addEventListener('focus', warm, { once: true });

      const figure = el('figure');
      const cover = project.cover && mediaUrl(project.cover.url);
      if (cover) {
        const img = el('img');
        img.src = cover;
        img.alt = (project.cover.alt || title);
        img.loading = 'lazy';
        figure.appendChild(img);
      } else {
        const blank = el('div', 'work-blank');
        blank.setAttribute('aria-hidden', 'true');
        figure.appendChild(blank);
      }

      const caption = el('figcaption');
      caption.appendChild(el('strong', null, title));
      const tags = listOf(project.tags);
      if (tags.length) {
        const row = el('div', 'work-tags');
        tags.slice(0, 3).forEach(tag => {
          const name = tagName(tag);
          if (!name) return;
          const chip = el('span', 'tag-chip', name);
          if (tag && tag.color) chip.dataset.color = tag.color;
          row.appendChild(chip);
        });
        caption.appendChild(row);
      } else {
        const services = serviceNames(project);
        const pill = services[0] || (project.year ? String(project.year) : '');
        if (pill) caption.appendChild(el('span', null, pill));
      }
      figure.appendChild(caption);

      link.appendChild(figure);
      fragment.appendChild(link);
    });

    grid.replaceChildren(fragment);
    return true;
  };

  const renderSampleList = () => {
    const projects = sampleProjects();
    state.list = projects;
    usingSamples = true;
    renderList(projects);
    setNote(t('sampleNote'));
  };

  const loadList = async () => {
    const cached = readCache('list');
    if (cached && cached.length) {
      state.list = cached;
      usingSamples = false;
      renderList(cached);
      setNote('');
      warmList(cached);
    }
    try {
      const data = await fetchJson('api/portfolio/', 6000);
      const projects = listOf(data && data.projects);
      writeCache('list', projects);
      state.list = projects;
      usingSamples = false;
      if (projects.length) {
        renderList(projects);
        setNote('');
        warmList(projects);
      } else {
        if (grid) grid.replaceChildren();
        setNote(t('newWork'));
      }
    } catch (e) {
      /* Sample projects keep the resume usable until the portal is connected. */
      if (!(cached && cached.length)) renderSampleList();
    }
  };

  /* ---------------------------------------------------------------- project */

  const meta = selector => d.querySelector(selector);
  const setMeta = (selector, value) => {
    const node = meta(selector);
    if (node && value) node.setAttribute('content', value);
  };

  const gallery = d.getElementById('project-gallery');
  const lightbox = d.getElementById('lightbox');
  const lightboxImg = lightbox && lightbox.querySelector('img');
  const lightboxCaption = d.getElementById('lightbox-caption');
  const lightboxCount = d.getElementById('lightbox-count');
  const prevButton = lightbox && lightbox.querySelector('.lightbox-prev');
  const nextButton = lightbox && lightbox.querySelector('.lightbox-next');
  let shotIndex = 0;

  const syncViewerLabels = () => {
    if (!lightbox) return;
    lightbox.setAttribute('aria-label', t('viewer'));
    if (prevButton) prevButton.setAttribute('aria-label', t('prevPicture'));
    if (nextButton) nextButton.setAttribute('aria-label', t('nextPicture'));
  };

  const showShot = index => {
    const shots = state.shots;
    if (!lightbox || !lightboxImg || !shots.length) return;
    shotIndex = (index + shots.length) % shots.length;
    const image = shots[shotIndex];
    const src = mediaUrl(image.url);
    if (!src) return;
    lightboxImg.src = src;
    lightboxImg.alt = image.alt || image.caption || '';
    if (lightboxCaption) lightboxCaption.textContent = image.caption || image.alt || '';
    if (lightboxCount) lightboxCount.textContent = `${shotIndex + 1} / ${shots.length}`;
    lightbox.classList.toggle('is-single', shots.length < 2);
    syncViewerLabels();
  };

  const openShot = index => {
    if (!lightbox) return;
    showShot(index);
    if (!lightboxImg || !lightboxImg.src) return;
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
    else lightbox.setAttribute('open', '');
  };

  const closeShot = () => {
    if (!lightbox) return;
    if (typeof lightbox.close === 'function' && lightbox.open) lightbox.close();
    else lightbox.removeAttribute('open');
  };

  syncViewerLabels();

  if (gallery) {
    gallery.addEventListener('click', event => {
      const button = event.target.closest('button[data-shot]');
      if (!button) return;
      openShot(Number(button.dataset.shot));
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) closeShot();
    });
    if (prevButton) prevButton.addEventListener('click', () => showShot(shotIndex - 1));
    if (nextButton) nextButton.addEventListener('click', () => showShot(shotIndex + 1));
    lightbox.addEventListener('keydown', event => {
      if (!lightbox.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showShot(shotIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showShot(shotIndex + 1);
      }
    });
  }

  const renderCover = project => {
    const block = d.getElementById('cover-block');
    const image = d.getElementById('cover-image');
    const caption = d.getElementById('cover-caption');
    const media = block && block.closest('.project-hero-media');
    if (!block || !image) return;

    const images = listOf(project.images).filter(entry => entry && mediaUrl(entry.url));
    const cover = project.cover && mediaUrl(project.cover.url) ? project.cover : images[0];
    const src = cover ? mediaUrl(cover.url) : '';
    if (!src) {
      block.hidden = true;
      if (media) media.classList.add('no-cover');
      return;
    }

    block.hidden = false;
    if (media) media.classList.remove('no-cover');
    image.src = src;
    image.alt = (cover.alt || cover.caption || project.title || '').trim();
    if (caption) {
      const text = (cover.caption || '').trim();
      caption.textContent = text;
      caption.hidden = !text;
    }
  };

  const renderGallery = project => {
    if (!gallery) return;
    gallery.replaceChildren();
    state.shots = listOf(project.images).filter(image => mediaUrl(image.url));

    if (!state.shots.length) {
      gallery.appendChild(el('p', 'gallery-empty', t('galleryEmpty')));
      return;
    }

    state.shots.forEach((image, index) => {
      const figure = el('figure', 'shot');
      const button = el('button');
      button.type = 'button';
      button.dataset.shot = String(index);
      button.setAttribute('aria-label', image.caption || image.alt || `${t('project')} ${index + 1}`);

      const img = el('img');
      img.src = mediaUrl(image.url);
      img.alt = image.alt || image.caption || '';
      img.loading = 'lazy';
      button.appendChild(img);
      figure.appendChild(button);

      const caption = (image.caption || '').trim();
      const alt = (image.alt || '').trim();
      const altIsUseful = alt && alt !== caption && alt !== 'B Team project picture';
      if (caption || altIsUseful) {
        const cap = el('figcaption');
        if (caption) cap.appendChild(el('strong', null, caption));
        if (altIsUseful) cap.appendChild(el('span', null, alt));
        figure.appendChild(cap);
      }

      gallery.appendChild(figure);
    });
  };

  const renderDetail = project => {
    const title = project.title || t('project');
    const year = project.year ? String(project.year) : '';
    const services = serviceNames(project);
    const summary = pickFa((project.summary || '').trim(), project.summary_fa);
    const story = pickFa((project.story || '').trim(), project.story_fa);

    const pageTitle = (project.seo_title || '').trim() || title + ' | B Team';
    const pageDescription = (project.seo_description || '').trim() || summary || story;
    d.title = pageTitle;
    setMeta('meta[name="description"]', pageDescription);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', pageDescription);
    setMeta('meta[property="og:url"]', location.href);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', pageDescription);
    const cover = project.cover && safeUrl(project.cover.url);
    setMeta('meta[property="og:image"]', cover);
    setMeta('meta[name="twitter:image"]', cover);

    const eyebrow = d.getElementById('project-eyebrow');
    if (eyebrow) eyebrow.textContent = [t('project'), year].filter(Boolean).join(' · ');

    const titleEl = d.getElementById('project-title');
    if (titleEl) titleEl.textContent = title;

    const summaryEl = d.getElementById('project-summary');
    if (summaryEl) {
      summaryEl.textContent = summary;
      summaryEl.hidden = !summary;
    }

    const chips = d.getElementById('project-chips');
    if (chips) {
      chips.replaceChildren();
      const tags = listOf(project.tags);
      const labelled = new Set();
      tags.forEach(tag => {
        const name = tagName(tag);
        if (!name) return;
        const chip = el('span', 'tag-chip', name);
        if (tag && tag.color) chip.dataset.color = tag.color;
        chips.appendChild(chip);
        labelled.add(name);
      });
      services
        .filter(service => !labelled.has(service))
        .forEach(service => chips.appendChild(el('span', null, service)));
      if (year) chips.appendChild(el('span', null, year));
      chips.hidden = !chips.childElementCount;
    }

    const storyEl = d.getElementById('project-story');
    if (storyEl) {
      storyEl.replaceChildren();
      story.split(/\n\s*\n/).forEach(part => {
        const text = part.trim();
        if (text) storyEl.appendChild(el('p', null, text));
      });
      if (!storyEl.childElementCount) {
        storyEl.appendChild(el('p', 'project-status', t('storyEmpty')));
      }
    }

    const facts = d.getElementById('project-facts');
    if (facts) {
      facts.replaceChildren();
      const rows = [];
      if ((project.client || '').trim()) rows.push([t('client'), project.client.trim()]);
      if (year) rows.push([t('year'), year]);
      if (services.length) rows.push([t('services'), services.join(' · ')]);
      if (project.featured) rows.push([t('featured'), t('yes')]);
      rows.forEach(([label, value]) => {
        const row = el('div');
        row.appendChild(el('dt', null, label));
        row.appendChild(el('dd', null, value));
        facts.appendChild(row);
      });
      facts.hidden = !rows.length;
    }

    renderCover(project);
    renderGallery(project);

    const lead = d.getElementById('project-gallery-lead');
    if (lead) {
      lead.textContent = state.shots.length ? t('galleryCount', state.shots.length) : t('galleryLead');
    }

    publishProject(project);
  };

  const renderError = kind => {
    state.error = kind;
    const message = kind === 'notfound' ? t('notFound') : t('loadError');

    d.title = message + ' | B Team';
    setMeta('meta[name="description"]', kind === 'notfound' ? t('notFoundLead') : message);

    const eyebrow = d.getElementById('project-eyebrow');
    if (eyebrow) eyebrow.textContent = t('project');

    const titleEl = d.getElementById('project-title');
    if (titleEl) titleEl.textContent = message;

    const summaryEl = d.getElementById('project-summary');
    if (summaryEl) {
      summaryEl.textContent = kind === 'notfound' ? t('notFoundLead') : '';
      summaryEl.hidden = kind !== 'notfound';
    }

    const chips = d.getElementById('project-chips');
    if (chips) {
      chips.replaceChildren();
      chips.hidden = true;
    }

    const storyEl = d.getElementById('project-story');
    if (storyEl) {
      storyEl.replaceChildren();
      if (kind !== 'notfound') {
        storyEl.appendChild(el('p', 'project-status is-error', message));
      }
      const back = el('p', 'project-back');
      const link = el('a', 'btn btn-line', t('back'));
      link.href = 'resume.html';
      back.appendChild(link);
      storyEl.appendChild(back);
    }

    const facts = d.getElementById('project-facts');
    if (facts) {
      facts.replaceChildren();
      facts.hidden = true;
    }

    const block = d.getElementById('cover-block');
    if (block) {
      block.hidden = true;
      const media = block.closest('.project-hero-media');
      if (media) media.classList.add('no-cover');
    }

    if (gallery) {
      gallery.replaceChildren();
      gallery.appendChild(el('p', 'gallery-empty', t('galleryEmpty')));
    }

    const lead = d.getElementById('project-gallery-lead');
    if (lead) lead.textContent = t('galleryLead');
  };

  const loadDetail = async () => {
    const slug = new URLSearchParams(location.search).get('slug');
    if (!slug) {
      renderError('notfound');
      return;
    }

    const cached = readCache('detail:' + slug);
    if (cached) {
      state.detail = cached;
      state.error = null;
      usingSamples = false;
      renderDetail(cached);
      return;
    }

    const sample = sampleDetail(slug);
    if (sample) {
      state.detail = sample;
      state.error = null;
      usingSamples = true;
      renderDetail(sample);
      return;
    }

    try {
      const project = await fetchJson('api/portfolio/' + encodeURIComponent(slug) + '/', 4000);
      writeCache('detail:' + slug, project);
      state.detail = project;
      state.error = null;
      usingSamples = false;
      renderDetail(project);
    } catch (error) {
      state.detail = null;
      renderError(error && error.status === 404 ? 'notfound' : 'failed');
    }
  };

  /* ---------------------------------------------------------------- wiring */

  addEventListener('bteam:lang', () => {
    syncViewerLabels();
    if (isDetail) {
      if (state.detail) {
        const fresh = usingSamples && state.detail.slug ? sampleDetail(state.detail.slug) : null;
        if (fresh) state.detail = fresh;
        renderDetail(state.detail);
      } else if (state.error) {
        renderError(state.error);
      }
      if (lightbox && lightbox.open && state.shots.length) showShot(shotIndex);
      return;
    }
    if (usingSamples) {
      renderSampleList();
      return;
    }
    if (state.list && state.list.length) renderList(state.list);
    else if (state.list) setNote(t('newWork'));
    else if (state.note) setNote(state.note);
  });

  if (isDetail) {
    loadDetail();
  } else {
    loadList();
  }
})();
