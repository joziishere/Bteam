// BETA, the B Team project guide. A small on-page assistant: it reads plain
// words, asks two more questions, then fills the plan panel with a project
// mix, phases and first steps. It also reads the portal's public guidance
// data (plans, prices, extra answers) when the portal is reachable.
(() => {
  const d = document;
  const logEl = d.getElementById('guide-log');
  if (!logEl) return;

  const form = d.getElementById('guide-form');
  const input = d.getElementById('guide-input');
  const chipsEl = d.getElementById('guide-chips');
  const planEl = d.getElementById('guide-plan');
  const planTitle = d.getElementById('plan-title');
  const planEmpty = d.getElementById('plan-empty');
  const planBody = d.getElementById('plan-body');
  const planSteps = d.getElementById('plan-steps');
  const planWeeks = d.getElementById('plan-weeks');
  const planRecList = d.getElementById('plan-rec-list');
  const planContact = d.getElementById('plan-contact');
  const planReset = d.getElementById('plan-reset');
  const gaugeEl = d.getElementById('plan-gauge');
  const scoreEl = d.getElementById('plan-score');
  const shareEl = d.getElementById('mix-share');
  const nameEl = d.getElementById('mix-name');
  const donutSvg = d.querySelector('.g-donut svg');
  const statusEl = d.getElementById('guide-status');
  const sourceEl = d.getElementById('guide-source');
  const segEls = {
    web: d.getElementById('mix-web'),
    design: d.getElementById('mix-design'),
    photo: d.getElementById('mix-photo')
  };
  const valEls = {
    web: d.getElementById('mix-web-v'),
    design: d.getElementById('mix-design-v'),
    photo: d.getElementById('mix-photo-v')
  };
  const priorityBtns = [...d.querySelectorAll('.g-mini-chips button')];

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFa = () => Boolean(window.BTEAM && window.BTEAM.lang && window.BTEAM.lang.current === 'fa');
  const L = (en, fa) => (isFa() ? fa : en);

  const GAUGE_LEN = 2 * Math.PI * 52;
  const DONUT_LEN = 2 * Math.PI * 46;

  const state = {
    step: 'project',
    project: null,
    priority: null,
    timing: null,
    score: 0,
    mix: null,
    busy: false,
    greeted: false,
    history: [],
    data: null,
    replyLang: '',
    strikes: { project: 0, priority: 0, timing: 0 }
  };

  const CRAFT_NAME = {
    web: { en: 'website', fa: 'وب‌سایت' },
    design: { en: 'design', fa: 'طراحی' },
    photo: { en: 'photography', fa: 'عکاسی' }
  };

  const TXT = {
    greeting: {
      en: 'Hi, I’m BETA, the project guide at B Team. Tell me a little about what you’re building and I’ll help you work out what it needs, in plain words. This is free, there’s nothing to sign up for, and nothing you type leaves this page. So, what are you working on?',
      fa: 'سلام، من BETA هستم، راهنمای پروژه در B Team. کمی از آنچه می‌سازی بگو تا با زبان ساده کمکت کنم بفهمی چه چیزی لازم دارد. این کار رایگان است، ثبت‌نام ندارد و هرچه بنویسی از این صفحه بیرون نمی‌رود. خب، چه چیزی می‌سازی؟'
    },
    waiting: { en: 'Your plan will appear here', fa: 'برنامه‌ات اینجا ساخته می‌شود' },
    human: { en: 'Talk to a person', fa: 'گفتگو با یک انسان' },
    project: { en: 'Start a project with this plan', fa: 'شروع پروژه با این برنامه' },
    repromptProject: {
      en: 'I can help with websites, brand and identity, or photography. Which one is closest? Tap an option below or just say it in your own words.',
      fa: 'می‌توانم در وب‌سایت، برند و هویت، یا عکاسی کمک کنم. کدام نزدیک‌تر است؟ یکی را پایین انتخاب کن یا با زبان خودت بگو.'
    },
    repromptPriority: {
      en: 'What matters most to you: how it looks, how fast it launches, or the story it tells? Pick one below or say it your way.',
      fa: 'مهم‌ترین چیز برایت چیست: ظاهر، سرعت رسیدن به لانچ، یا داستانی که تعریف می‌کند؟ یکی را پایین انتخاب کن یا با زبان خودت بگو.'
    },
    repromptTiming: {
      en: 'And when would you like it live? Soon, this quarter, or still exploring. There’s no wrong answer.',
      fa: 'و چه زمانی دوست داری آماده شود؟ به‌زودی، همین فصل، یا هنوز در حال بررسی. پاسخ اشتباهی وجود ندارد.'
    },
    priorityDefaultLook: {
      en: 'Alright, let’s not get stuck on this. I’ll start with the look, since that’s what people notice first, and you can change it later. And when would you like it live: soon, this quarter, or still exploring?',
      fa: 'باشه، گیر نکنیم. با ظاهر شروع می‌کنم، چون اول از همه به چشم می‌آید و بعداً می‌توانی عوضش کنی. و چه زمانی دوست داری آماده شود: به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    priorityDefaultStory: {
      en: 'No problem, let’s keep moving. For photography I’ll start with the story, since the photos are there to say something, and you can change it later. And when would you like it live: soon, this quarter, or still exploring?',
      fa: 'مشکلی نیست، ادامه بدهیم. برای عکاسی با روایت شروع می‌کنم، چون عکس‌ها برای گفتن چیزی هستند و بعداً می‌توانی عوضش کنی. و چه زمانی دوست داری آماده شود: به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    greetingBack: {
      en: 'Hi there. Good to see you. I’m here whenever you’re ready, and there’s no rush.',
      fa: 'سلام. خوشحالم که هستی. هر وقت آماده بودی همین‌جام، عجله‌ای نیست.'
    },
    greetingBackDone: {
      en: 'Hi again. Your plan is still on the side. Ask me about prices, timing, or what’s included, or tap “Talk to a person” whenever you like.',
      fa: 'دوباره سلام. برنامه‌ات همان کنار است. درباره قیمت، زمان یا چیزهایی که شامل می‌شود بپرس، یا هر وقت خواستی «گفتگو با یک انسان» را بزن.'
    },
    humanReply: {
      en: 'Of course. The contact page reaches a real person at B Team, and they’ll take it from there. Tell them BETA sent you.',
      fa: 'حتماً. صفحه تماس به یک آدم واقعی در B Team می‌رسد و از همان‌جا پیگیری می‌کند. بگو BETA فرستادت.'
    },
    priceReply: {
      en: 'The guidance is free, and it stays free. If you decide to build with us, we agree the scope first, then you get a clear written quote before any work starts. No surprises.',
      fa: 'راهنمایی رایگان است و رایگان می‌ماند. اگر تصمیم بگیری با ما بسازی، اول محدوده کار را توافق می‌کنیم و بعد پیش از شروع کار، قیمت روشن و کتبی می‌گیری. بدون غافلگیری.'
    },
    countReply: {
      en: 'We keep the packages small on purpose: website, identity, photography and ongoing care. Ask me about prices, or the contact page lists everything.',
      fa: 'بسته‌ها را عمداً کم و روشن نگه می‌داریم: وب‌سایت، هویت، عکاسی و پشتیبانی مستمر. درباره قیمت‌ها بپرس، یا فهرست کامل در صفحه تماس است.'
    },
    includesReply: {
      en: 'Every package spells out what’s included, down to the revisions. Tell me whether the site, the brand or the photos matter most and I’ll point you to the right one.',
      fa: 'هر بسته دقیقاً می‌گوید چه چیزی شاملش است، تا سطح اصلاحات. بگو سایت، برند یا عکس مهم‌تر است تا به بسته درست راهنمایی‌ات کنم.'
    },
    availabilityReply: {
      en: 'We take on a few projects at a time so each one gets proper attention. Send a note from the contact page and we’ll tell you the next open slot.',
      fa: 'هر بار تعداد محدودی پروژه می‌گیریم تا هر کدام توجه لازم را بگیرد. از صفحه تماس پیام بده تا زمان آزاد بعدی را بگوییم.'
    },
    thanksReply: {
      en: 'You’re very welcome. The plan is yours to keep, and there’s no obligation. If you’d like, send it to the team and we can talk it through.',
      fa: 'خواهش می‌کنم. برنامه مال خودت است و هیچ اجباری نیست. اگر خواستی، برای تیم بفرست تا با هم درباره‌اش صحبت کنیم.'
    },
    planReply: {
      en: 'It’s in the panel on the side: the mix, the phases and the first moves. You can change what matters most there anytime.',
      fa: 'در پنل کنار صفحه است: ترکیب، مرحله‌ها و قدم‌های اول. هر وقت خواستی اولویت را همان‌جا عوض کن.'
    },
    frustrationReply: {
      en: 'Fair enough. I’m a simple guide, so I don’t always get it right. If you want, tap “Start over” and we’ll try again, or tap “Talk to a person” and a real human takes it from here.',
      fa: 'حق داری. من یک راهنمای ساده‌ام و همیشه درست متوجه نمی‌شوم. اگر خواستی «از نو» را بزن تا دوباره امتحان کنیم، یا «گفتگو با یک انسان» را بزن تا یک آدم واقعی کار را بگیرد.'
    },
    opinionProject: {
      en: 'If you ask me, a small business does best with the website and a light identity pass together. The site needs a logo, type and colours that feel like you, and the identity needs somewhere to live. So I’d lean toward a mix. Which is closest: website, brand and identity, or a mix of them?',
      fa: 'اگر از من بپرسی، یک کسب‌وکار کوچک با وب‌سایت و یک بازبینی سبک هویت با هم بهتر نتیجه می‌گیرد. سایت به لوگو، فونت و رنگ نیاز دارد که شبیه خودت باشد، و هویت هم جایی برای دیده شدن می‌خواهد. پس من به ترکیب نزدیک‌ترم. کدام نزدیک‌تر است: وب‌سایت، برند و هویت، یا ترکیبی از آن‌ها؟'
    },
    opinionLook: {
      en: 'My honest opinion: put the look first. People decide in seconds whether they trust a business, and that comes from real photos, calm type and a clear, premium feel. Speed matters, but a site that looks right is what turns a visitor into an enquiry. So I’d start with the look. And when would you like it live: soon, this quarter, or still exploring?',
      fa: 'نظر صادقانه‌ام: ظاهر را اول بگذار. آدم‌ها در چند ثانیه تصمیم می‌گیرند به یک کسب‌وکار اعتماد کنند یا نه، و این از عکس‌های واقعی، تایپوگرافی آرام و حس روشن و باکلاس می‌آید. سرعت مهم است، اما سایتی که درست دیده شود همان چیزی است که بازدیدکننده را به سفارش می‌رساند. پس من با ظاهر شروع می‌کنم. و چه زمانی دوست داری آماده شود: به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    opinionLookJewel: {
      en: 'My honest opinion: put the look first. For gold and jewellery, people decide in seconds whether they trust a shop. That comes from large real photos, calm type and a premium feel. Speed matters, but a site that looks right is what turns a visitor into an enquiry. So I’d start with the look. And when would you like it live: soon, this quarter, or still exploring?',
      fa: 'نظر صادقانه‌ام: ظاهر را اول بگذار. برای طلا و جواهر، آدم‌ها در چند ثانیه تصمیم می‌گیرند به یک فروشگاه اعتماد کنند یا نه. این از عکس‌های بزرگ و واقعی، تایپوگرافی آرام و حس لوکس می‌آید. سرعت مهم است، اما سایتی که درست دیده شود همان چیزی است که بازدیدکننده را به سفارش می‌رساند. پس من با ظاهر شروع می‌کنم. و چه زمانی دوست داری آماده شود: به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    opinionStory: {
      en: 'My honest opinion: start with the story. With photography, the photos are the product, so first decide what they should say and where they will live. Once that is clear, the shoot and edits fall into place. So I’d put the story first. And when would you like it live: soon, this quarter, or still exploring?',
      fa: 'نظر صادقانه‌ام: با روایت شروع کن. در عکاسی، خود عکس‌ها محصول‌اند، پس اول تصمیم بگیر چه چیزی باید بگویند و کجا استفاده شوند. وقتی این روشن شد، عکاسی و ویرایش هم جا می‌افتد. پس من روایت را اول می‌گذارم. و چه زمانی دوست داری آماده شود: به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    opinionTiming: {
      en: 'If you want my honest read: most people choose this quarter. It is soon enough to matter and realistic enough to do properly. If it is urgent, we can talk about a smaller first version that goes live sooner. Which fits you: soon, this quarter, or still exploring?',
      fa: 'اگر نظر صادقانه‌ام را بخواهی: بیشتر آدم‌ها «همین فصل» را انتخاب می‌کنند. به‌اندازه‌ای زود است که به کار بیاید و به‌اندازه‌ای واقعی است که درست انجام شود. اگر عجله داری، می‌توانیم درباره نسخه اول کوچک‌تر حرف بزنیم که زودتر لانچ شود. کدام به تو می‌خورد: به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    opinionDone: {
      en: 'For a site like this, I’d keep the look first. The plan on the side already leans that way, and you can change it with the buttons there. If you want a second opinion from a real person, the contact page reaches the team.',
      fa: 'برای سایتی مثل این، من ظاهر را اول نگه می‌دارم. برنامه کنار صفحه هم به همین سمت می‌رود و با دکمه‌های همان‌جا می‌توانی عوضش کنی. اگر نظر یک آدم واقعی را هم می‌خواهی، صفحه تماس به تیم می‌رسد.'
    }
  };

  /* ----------------------------------------------------------- live data */

  const DATA_TIMEOUT = 6000;
  let livePromise = null;

  const paintSource = () => {
    if (!sourceEl) return;
    if (!state.data) {
      sourceEl.hidden = true;
      sourceEl.textContent = '';
      return;
    }
    sourceEl.hidden = false;
    sourceEl.textContent = L('Live prices from B Team', 'قیمت‌های زنده از B Team');
  };

  const loadLive = () => {
    if (livePromise) return livePromise;
    livePromise = new Promise(resolve => {
      const base = (window.BTEAM && window.BTEAM.portalBase) || '';
      if (!base || typeof fetch !== 'function') return resolve(null);
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), DATA_TIMEOUT) : null;
      fetch(base + 'api/guidance/', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        cache: 'no-cache',
        signal: controller ? controller.signal : undefined
      })
        .then(response => (response.ok ? response.json() : null))
        .then(body => {
          if (!body || !body.enabled || !Array.isArray(body.plans) || !body.plans.length) return;
          state.data = body;
          paintSource();
        })
        .catch(() => {})
        .finally(() => {
          if (timer) clearTimeout(timer);
          resolve(state.data);
        });
    });
    return livePromise;
  };

  const pairText = (item, enKey, faKey) => ({
    en: item && item[enKey] ? String(item[enKey]).trim() : '',
    fa: item && (item[faKey] || item[enKey]) ? String(item[faKey] || item[enKey]).trim() : ''
  });

  const planName = plan => pairText(plan, 'name', 'name_fa');
  const planTimeline = plan => pairText(plan, 'timeline', 'timeline_fa');

  const planIncludes = plan => {
    const source = isFa() && Array.isArray(plan.includes_fa) && plan.includes_fa.length
      ? plan.includes_fa
      : plan.includes;
    return Array.isArray(source) ? source : [];
  };

  const currency = () => {
    const profile = state.data && state.data.profile;
    return profile ? String(profile.currency || '').trim() : '';
  };

  const money = amount => {
    if (amount == null || amount === '') return '';
    const value = currency();
    if (!value) return '';
    const digits = Number(String(amount).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(digits) || digits <= 0) return '';
    const number = digits.toLocaleString('en-US');
    return /^[\$€£¥]$/.test(value) ? value + number : value + ' ' + number;
  };

  const trackForProject = () =>
    ({ website: 'website', brand: 'brand', photo: 'photo' }[state.project] || '');

  const projectPlan = () => {
    const track = trackForProject();
    if (!track || !state.data) return null;
    return (state.data.plans || []).find(plan => plan.track === track) || null;
  };

  const matchPlans = () => {
    const all = state.data && Array.isArray(state.data.plans) ? state.data.plans : [];
    if (!all.length) return [];
    const track = trackForProject();
    const pool = track ? all.filter(plan => plan.track === track) : all;
    return (pool.length ? pool : all).slice(0, 4);
  };

  const livePriceReply = () => {
    const profile = state.data && state.data.profile;
    const plans = matchPlans().filter(plan => money(plan.price_from));
    if (!plans.length) return null;
    const line = (plan, fa) => {
      const name = fa ? planName(plan).fa : planName(plan).en;
      const when = fa ? planTimeline(plan).fa : planTimeline(plan).en;
      const price = money(plan.price_from);
      return fa
        ? `${name} از ${price} شروع می‌شود` + (when ? `، حدود ${when}` : '')
        : `${name} starts from ${price}` + (when ? `, about ${when}` : '');
    };
    const note = pairText(profile, 'price_note', 'price_note_fa');
    return {
      en: `The guidance itself is always free. Here’s what we publish for projects right now: ${plans.map(plan => line(plan, false)).join('; ')}.` + (note.en ? ` ${note.en}` : ''),
      fa: `خود راهنمایی همیشه رایگان است. اینها قیمت‌های منتشرشده پروژه‌ها الان است: ${plans.map(plan => line(plan, true)).join('؛ ')}.` + (note.fa ? ` ${note.fa}` : '')
    };
  };

  const liveCountReply = () => {
    const data = state.data;
    if (!data || !data.count) return null;
    const names = plans => plans.map(plan => planName(plan).en).filter(Boolean).join(', ');
    const namesFa = plans => plans.map(plan => planName(plan).fa).filter(Boolean).join('، ');
    const cheapest = data.plans
      .filter(plan => money(plan.price_from))
      .sort((a, b) => a.price_from - b.price_from)[0];
    return {
      en: `There are ${data.count} live package${data.count === 1 ? '' : 's'} right now: ${names(data.plans)}.` + (cheapest ? ` Prices start at ${money(cheapest.price_from)}.` : ''),
      fa: `همین حالا ${data.count} بسته فعال داریم: ${namesFa(data.plans)}.` + (cheapest ? ` قیمت‌ها از ${money(cheapest.price_from)} شروع می‌شود.` : '')
    };
  };

  const liveTimelineReply = weeks => {
    const plan = projectPlan();
    if (!plan) return null;
    const when = planTimeline(plan);
    if (!when.en) return null;
    const word = TIMING_WORD[state.timing] || TIMING_WORD.quarter;
    return {
      en: `You said ${word.en}, so the plan shows about ${weeks} weeks. Our ${planName(plan).en} package is published at ${when.en}. That is a working estimate, not a promise.`,
      fa: `گفتی ${word.fa}، پس برنامه حدود ${weeks} هفته نشان می‌دهد. بسته ${planName(plan).fa} با زمان ${when.fa || when.en} منتشر شده است. این یک برآورد کاری است، نه تعهد.`
    };
  };

  const liveIncludesReply = () => {
    const plan = projectPlan();
    if (!plan) return null;
    const items = planIncludes(plan);
    if (!items.length) return null;
    const price = money(plan.price_from);
    return {
      en: `${planName(plan).en} includes: ${items.join(', ')}.` + (price ? ` From ${price}.` : ''),
      fa: `${planName(plan).fa} شامل ${items.join('، ')} است.` + (price ? ` شروع از ${price}.` : '')
    };
  };

  const liveAvailabilityReply = () => {
    const profile = state.data && state.data.profile;
    if (!profile) return null;
    const note = pairText(profile, 'availability', 'availability_fa');
    const timing = pairText(profile, 'response_time', 'response_time_fa');
    return {
      en: [note.en, timing.en].filter(Boolean).join(' '),
      fa: [note.fa, timing.fa].filter(Boolean).join(' ')
    };
  };

  const liveHumanReply = () => {
    const profile = state.data && state.data.profile;
    const email = profile ? String(profile.contact_email || '').trim() : '';
    const timing = pairText(profile || {}, 'response_time', 'response_time_fa');
    const tailEn = timing.en ? ` Typical reply time: ${timing.en}.` : '';
    const tailFa = timing.fa ? ` زمان پاسخ معمول: ${timing.fa}.` : '';
    if (!email) {
      return {
        en: TXT.humanReply.en + tailEn,
        fa: TXT.humanReply.fa + tailFa
      };
    }
    return {
      en: `Of course. Write to ${email} or use the contact page, and a real person at B Team will take it from there.${tailEn} Tell them BETA sent you.`,
      fa: `حتماً. به ${email} بنویس یا از صفحه تماس استفاده کن؛ یک آدم واقعی در B Team پیگیری می‌کند.${tailFa} بگو BETA فرستادت.`
    };
  };

  const liveAnswer = norm => {
    const answers = state.data && Array.isArray(state.data.answers) ? state.data.answers : [];
    const hit = answers.find(entry =>
      (entry.keywords || []).some(word => word.length > 2 && norm.includes(word))
    );
    if (!hit) return null;
    return { en: hit.answer, fa: hit.answer_fa || hit.answer };
  };

  const PRICE_RE = /price|cost|fee|charge|money|free|هزینه|قیمت|پول|تعرفه|رایگان/;
  const COUNT_RE = /how many|number of|count of|how much.*(plan|package)|packages|بسته|پکیج|چند (بسته|پلن|طرح)/;
  const INCLUDE_RE = /include|included|comes with|what do i get|what.*get|شامل|چه چیزی.*می‌گیرم/;
  const AVAIL_RE = /availab|slot|capacity|busy|start date|when can (we|you) start|وقت|ظرفیت|آزاد|چه زمانی.*شروع|کی شروع/;
  const HUMAN_RE = /\bhuman\b|\bperson\b|\bpeople\b|\bcall\b|\bcontact\b|\btalk\b|\bteam\b|انسان|تماس|تیم|صحبت|آدم/;
  const TIME_RE = /time|week|deadline|how long|duration|زمان|هفته|مهلت|چقدر|طول/;
  const PLAN_RE = /plan|result|show|برنامه|نتیجه|نشان/;
  const THANKS_RE = /thank|مرسی|ممنون|سپاس/;
  const START_RE = /^(reset|start over|restart|begin again|fresh start|from the beginning|از نو|دوباره شروع|شروع تازه)/;
  const UNSURE_RE = /not sure|no idea|don['’]?t know|do not know|unsure|dunno|\bidk\b|no clue|whatever|doesn['’]?t matter|you (choose|decide|pick)|\bbruh\b|come on|seriously|\bugh\b|مطمئن نیستم|نمی.?دانم|نمی.?دونم|فرقی ندارد|هرچی|تو انتخاب/;
  const GREET_RE = /^(hi|hello|hey|hiya|yo|salam|سلام|درود)( there)?( beta| b.?team)?[\s!.,،؟?]*$/i;
  const FRUSTRATION_RE = /\bbruh\b|come on|seriously|\bugh\b|this is stupid|you.?re (stupid|dumb|useless)|idiot|useless/;
  const OPINION_RE = /your opinion|what do you think|what would you (choose|pick|do|recommend)|which (one )?(would|do) you|any advice|advise me|what.?s your (advice|take|read|opinion)|نظرت|نظر شما|پیشنهادت|توصیه/;
  const JEWEL_RE = /\bjew|\bjuw|\bgold\b|طلا|جواهر|زیورآلات/;

  // Everything the visitor has typed so far, so a short follow-up like
  // "what's your opinion" can still use the context from their first message.
  const visitorText = () =>
    state.history
      .filter(item => item.who === 'user')
      .map(item => item.en)
      .join(' ')
      .toLowerCase();

  const opinionLookLine = () =>
    (JEWEL_RE.test(visitorText()) ? TXT.opinionLookJewel : TXT.opinionLook);
  const RECOMMEND_RE = /recommend|which (plan|package)|what.*(suit|fit)|best for|closest|پیشنهاد|کدام بسته|مناسب|نزدیک.?ترین/;

  const BUDGET_RE = /budget|afford|expensive|cheap|too much money|بودجه|گران|ارزان|پول کافی/;
  const PROCESS_RE = /process|how (do|does|will) (you|it|this) work|how it works|steps|stages|what happens|مراحل|روند|چطور کار|چه اتفاق/;
  const PAY_RE = /payment|deposit|invoice|installment|پرداخت|بیعانه|فاکتور|قسط/;
  const REVISION_RE = /revision|changes|edits|اصلاح|تغییرات|ویرایش/;
  const HOST_RE = /hosting|host|domain|maintenance|backup|care plan|هاست|دامنه|پشتیبانی|نگهداری|بکاپ/;
  const OWN_RE = /ownership|own the|who owns|handover|source files|مالکیت|صاحب|فایل.?ها|تحویل/;
  const STARTNOW_RE = /get started|getting started|start a project|begin|next step|what do you need|brief|شروع کنم|قدم بعد|چه چیزی لازم/;
  const WORRY_RE = /worried|nervous|overwhelm|confus|stress|scared|too much|نگران|استرس|گیج|سردرگم|سخت/;
  const EXAMPLES_RE = /example|portfolio|previous work|case stud|نمونه|کارهای قبلی|پروژه.?های قبلی/;
  const WHY_RE = /why b team|about you|who are you|experience|چرا b team|درباره شما|تجربه/;
  const GUARANTEE_RE = /guarantee|promise|refund|risk|تضمین|تعهد|بازگشت پول|ریسک/;
  const AI_RE = /are you (a |an )?(bot|robot|ai)|is (this|that) (a |an )?(bot|ai)|chatbot|هوش مصنوعی|ربات|چت.?بات/;

  const LOCAL_ANSWERS = [
    {
      re: AI_RE,
      en: 'I’m a small guide built by the B Team, so think of me as a friendly signpost rather than a chatbot. I can help with plans, prices and timing. For anything bigger, a real person can take over anytime.',
      fa: 'من یک راهنمای کوچک هستم که تیم B Team ساخته، پس مرا بیشتر یک راهنمای دوستانه بدان تا یک ربات. می‌توانم در برنامه، قیمت و زمان کمک کنم. برای هر چیز بزرگ‌تر، یک آدم واقعی هر وقت بخواهی کار را می‌گیرد.'
    },
    {
      re: WORRY_RE,
      en: 'That’s completely normal, and you’re not alone in feeling it. Most people arrive with a rough idea and a lot of questions. Nothing is decided here, the guidance is free, and we can take it one small step at a time. What feels least clear right now?',
      fa: 'این کاملاً طبیعی است و فقط تو این‌طور نیستی. بیشتر آدم‌ها با یک ایده کلی و کلی سؤال می‌آیند. اینجا هیچ‌چیز قطعی نمی‌شود، راهنمایی رایگان است و می‌توانیم قدم‌به‌قدم پیش برویم. الان کدام بخش برایت کم‌وضوح‌تر است؟'
    },
    {
      re: BUDGET_RE,
      en: 'Budget is the question everyone worries about first. The honest answer is that it depends on scope, which is why we agree it in writing before anything starts. Tell me what you’re building and I’ll point you to the closest package so you have a real number to work from.',
      fa: 'بودجه اولین چیزی است که همه نگرانش هستند. پاسخ صادقانه این است که به محدوده کار بستگی دارد و برای همین قبل از شروع، همه‌چیز را کتبی توافق می‌کنیم. بگو چه چیزی می‌سازی تا نزدیک‌ترین بسته را نشانت بدهم و با یک عدد واقعی جلو بروی.'
    },
    {
      re: PROCESS_RE,
      en: 'The process is simple. First a short conversation about the goal. Then design, then build, then launch. You see progress at each stage and you can ask questions any time. Most people say the first conversation is the part that makes everything feel clear.',
      fa: 'مسیر ساده است. اول یک گفت‌وگوی کوتاه درباره هدف. بعد طراحی، بعد ساخت و بعد لانچ. در هر مرحله پیشرفت را می‌بینی و هر وقت بخواهی سؤال می‌پرسی. بیشتر آدم‌ها می‌گویند همان گفت‌وگوی اول همه‌چیز را روشن می‌کند.'
    },
    {
      re: PAY_RE,
      en: 'Payment is agreed up front along with the scope, so you know exactly what is due and when before work begins. Nothing is charged before that agreement.',
      fa: 'پرداخت همراه با محدوده کار و از قبل توافق می‌شود، تا دقیقاً بدانی چه مبلغی و چه زمانی باید پرداخت شود. پیش از آن توافق، هیچ مبلغی دریافت نمی‌شود.'
    },
    {
      re: REVISION_RE,
      en: 'Every package includes a set number of revisions, and it’s written into the quote so there’s no guessing. If something needs another pass, we talk it through first and agree it together.',
      fa: 'هر بسته تعداد مشخصی اصلاح دارد که در قیمت نوشته می‌شود، تا حدس و گمانی نماند. اگر چیزی به دور دیگر نیاز داشت، اول با هم صحبت می‌کنیم و توافق می‌کنیم.'
    },
    {
      re: HOST_RE,
      en: 'We can set up hosting and the domain for you, or work with what you already have. Ongoing care is optional, and it covers updates, backups and small changes so the site keeps running smoothly.',
      fa: 'می‌توانیم هاست و دامنه را برایت راه بیندازیم، یا با همان چیزی که داری کار کنیم. پشتیبانی مستمر اختیاری است و به‌روزرسانی‌ها، بکاپ و تغییرات کوچک را پوشش می‌دهد تا سایت بی‌دردسر بماند.'
    },
    {
      re: OWN_RE,
      en: 'The site, the domain and your content stay yours. When the project ends, everything is handed over, and we’re still here if you need a hand later.',
      fa: 'سایت، دامنه و محتوای تو مال خودت می‌ماند. وقتی پروژه تمام شد همه‌چیز تحویل داده می‌شود و اگر بعداً کمکی خواستی، ما هستیم.'
    },
    {
      re: STARTNOW_RE,
      en: 'To start, I only need three things: what you’re building, roughly when you’d like it live, and a way to reach you. The contact page takes it from there, and there’s no cost to ask.',
      fa: 'برای شروع فقط سه چیز لازم دارم: چه چیزی می‌سازی، تقریباً چه زمانی آماده‌اش می‌خواهی، و راهی برای تماس. صفحه تماس از همان‌جا ادامه می‌دهد و پرسیدن هیچ هزینه‌ای ندارد.'
    },
    {
      re: EXAMPLES_RE,
      en: 'The B Team Resume page has the work we’ve delivered, and each project opens into its full story. If you tell me what you’re building, I can also point you to the closest example.',
      fa: 'صفحه رزومه B Team کارهای تحویل‌شده را دارد و هر پروژه با داستان کاملش باز می‌شود. اگر بگویی چه چیزی می‌سازی، نزدیک‌ترین نمونه را هم نشانت می‌دهم.'
    },
    {
      re: WHY_RE,
      en: 'We’re a small team, so you talk to the people doing the work. Websites, identity and photography sit together here, which keeps the result consistent from the first page to the last photo.',
      fa: 'ما تیم کوچکی هستیم، پس با همان کسانی حرف می‌زنی که کار را انجام می‌دهند. وب‌سایت، هویت و عکاسی کنار هم هستند و همین نتیجه را از اولین صفحه تا آخرین عکس یکدست نگه می‌دارد.'
    },
    {
      re: GUARANTEE_RE,
      en: 'We don’t promise magic, but we do promise a clear scope, honest timelines and no surprises on the invoice. If something changes, we talk about it before it becomes a problem.',
      fa: 'وعده معجزه نمی‌دهیم، اما محدوده روشن، زمان‌بندی صادقانه و صورت‌حساب بدون غافلگیری را وعده می‌دهیم. اگر چیزی عوض شد، قبل از اینکه مشکل شود درباره‌اش حرف می‌زنیم.'
    }
  ];

  const localAnswer = norm => {
    const hit = LOCAL_ANSWERS.find(entry => entry.re.test(norm));
    return hit ? { en: hit.en, fa: hit.fa } : null;
  };

  const liveRecommendReply = norm => {
    const plans = state.data && Array.isArray(state.data.plans) ? state.data.plans : [];
    if (!plans.length) return null;
    const said = parseProject(norm);
    const track = said && said !== 'mix' && said !== 'unsure' ? said : trackForProject();
    let pick = null;
    if (track) {
      pick = plans.find(plan => plan.track === track) || null;
    }
    if (!pick) {
      pick = plans.find(plan =>
        (plan.keywords || []).some(word =>
          word && String(word).length > 2 && norm.includes(String(word).toLowerCase())
        )
      ) || null;
    }
    if (!pick) return null;
    const name = isFa() ? planName(pick).fa : planName(pick).en;
    const summary = isFa() ? (pick.summary_fa || pick.summary || '') : (pick.summary || '');
    const when = isFa() ? planTimeline(pick).fa : planTimeline(pick).en;
    const price = money(pick.price_from);
    const bits = [];
    if (summary) bits.push(String(summary).replace(/\.$/, ''));
    if (price) bits.push(isFa() ? `از ${price} شروع می‌شود` : `starts from ${price}`);
    if (when) bits.push(isFa() ? `حدود ${when}` : `about ${when}`);
    const body = bits.join(isFa() ? '، ' : ', ');
    return {
      en: `${name} sounds like the closest fit. ${body}. If you tell me a bit more, I can be more precise.`,
      fa: `${name} نزدیک‌ترین گزینه به نظر می‌رسد. ${body}. اگر کمی بیشتر بگویی، دقیق‌تر راهنمایی می‌کنم.`
    };
  };

  const sideReply = norm => {
    if (GREET_RE.test(norm)) {
      return state.step === 'done' ? TXT.greetingBackDone : TXT.greetingBack;
    }
    if (PRICE_RE.test(norm)) return livePriceReply();
    if (COUNT_RE.test(norm)) return liveCountReply();
    if (INCLUDE_RE.test(norm)) return liveIncludesReply();
    if (AVAIL_RE.test(norm)) return liveAvailabilityReply();
    return liveAnswer(norm) || localAnswer(norm);
  };

  const fallbackSide = norm => {
    if (PRICE_RE.test(norm)) return TXT.priceReply;
    if (COUNT_RE.test(norm)) return TXT.countReply;
    if (INCLUDE_RE.test(norm)) return TXT.includesReply;
    if (AVAIL_RE.test(norm)) return TXT.availabilityReply;
    return null;
  };

  const asideOrReprompt = (norm, text, reprompt) => {
    const aside = sideReply(norm) || fallbackSide(norm);
    if (!aside || (!aside.en && !aside.fa)) return false;
    push('user', text, text);
    say(aside.en, aside.fa).then(() => say(reprompt.en, reprompt.fa));
    return true;
  };

  const PROJECT_REPLY = {
    website: {
      en: 'A website. Good, this is familiar ground for us: fast pages, a clear structure, and the search basics in place from day one. What matters most to you here: how it looks, how fast it can launch, or the story it tells?',
      fa: 'وب‌سایت. خوب است، این حوزه اصلی ماست: صفحه‌های سریع، ساختار روشن و پایه‌های سئو از روز اول. مهم‌ترین چیز برایت چیست: ظاهر آن، سرعت رسیدن به لانچ، یا داستانی که تعریف می‌کند؟'
    },
    brand: {
      en: 'A brand. I like this stage. We’d start with how it should look and feel, then carry that through every page and post. What matters most: the look, the speed to launch, or the story?',
      fa: 'برند. این مرحله را دوست دارم. از ظاهر و حس آن شروع می‌کنیم و بعد همان را روی همه صفحه‌ها و پست‌ها می‌بریم. مهم‌ترین چیز چیست: ظاهر، سرعت رسیدن به لانچ، یا داستان؟'
    },
    photo: {
      en: 'Photography. Nice. We’d plan the shots, the light and the edit around where the photos will actually live. What matters most: the look, the speed, or the story they tell?',
      fa: 'عکاسی. خوب است. عکس‌ها، نور و ویرایش را بر اساس جایی که عکس‌ها استفاده می‌شوند برنامه‌ریزی می‌کنیم. مهم‌ترین چیز چیست: ظاهر، سرعت، یا داستانی که تعریف می‌کنند؟'
    },
    mix: {
      en: 'A mix. That’s most projects, honestly. The trick is getting the order right so nothing gets done twice. What matters most: the look, the speed to launch, or the story?',
      fa: 'ترکیبی. راستش بیشتر پروژه‌ها همین‌طورند. هنر کار در ترتیب درست است تا هیچ کاری دو بار انجام نشود. مهم‌ترین چیز چیست: ظاهر، سرعت رسیدن به لانچ، یا داستان؟'
    },
    unsure: {
      en: 'No problem at all. That’s exactly what I’m here for, and most people start here too. What matters most to you: the look, the speed to launch, or the story it tells?',
      fa: 'هیچ مشکلی نیست. دقیقاً برای همین اینجا هستم و بیشتر آدم‌ها هم از همین‌جا شروع می‌کنند. مهم‌ترین چیز برایت چیست: ظاهر، سرعت رسیدن به لانچ، یا داستانی که تعریف می‌کند؟'
    }
  };

  const PRIORITY_REPLY = {
    look: {
      en: 'Looks first. So design leads, and the build follows it closely. One last thing: when would you like it live? Soon, this quarter, or still exploring?',
      fa: 'ظاهر اول. پس طراحی جلو می‌رود و ساخت دقیقاً دنبالش می‌آید. یک سؤال آخر: چه زمانی دوست داری آماده شود؟ به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    speed: {
      en: 'Speed first. We’d keep the first version tight and ship early, then grow it from there. Last thing: when would you like it live? Soon, this quarter, or still exploring?',
      fa: 'سرعت اول. نسخه اول را جمع‌وجور نگه می‌داریم و زود منتشر می‌کنیم، بعد از همان‌جا بزرگش می‌کنیم. آخرین سؤال: چه زمانی دوست داری آماده شود؟ به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    },
    story: {
      en: 'Story first. So photography and narrative lead, and the site gives them room. Last thing: when would you like it live? Soon, this quarter, or still exploring?',
      fa: 'روایت اول. پس عکاسی و داستان جلو می‌روند و سایت به آن‌ها جا می‌دهد. آخرین سؤال: چه زمانی دوست داری آماده شود؟ به‌زودی، همین فصل، یا هنوز در حال بررسی؟'
    }
  };

  const TIMING_WORD = {
    soon: { en: 'soon', fa: 'به‌زودی' },
    quarter: { en: 'this quarter', fa: 'همین فصل' },
    explore: { en: 'when you’re ready', fa: 'هر زمان که آماده بودی' }
  };

  const TITLES = {
    website: { en: 'A website, built to launch', fa: 'یک وب‌سایت، آماده برای شروع' },
    brand: { en: 'A brand you can build on', fa: 'برندی که می‌شود رویش ساخت' },
    photo: { en: 'Photography that does a job', fa: 'عکاسی که کار می‌کند' },
    mix: { en: 'A mixed project, in the right order', fa: 'یک پروژه ترکیبی، به ترتیب درست' },
    unsure: { en: 'A first plan, before you commit', fa: 'یک برنامه اولیه، پیش از تصمیم' }
  };

  const BASES = {
    website: { web: 60, design: 25, photo: 15 },
    brand: { web: 25, design: 60, photo: 15 },
    photo: { web: 15, design: 15, photo: 70 },
    mix: { web: 40, design: 35, photo: 25 },
    unsure: { web: 40, design: 30, photo: 30 }
  };

  const PRIORITY_WEIGHT = {
    look: { web: -8, design: 16, photo: 8 },
    speed: { web: 12, design: -4, photo: -8 },
    story: { web: -6, design: 4, photo: 18 }
  };

  const TIMING_PLAN = {
    soon: { scale: 0.72 },
    quarter: { scale: 1 },
    explore: { scale: 1.2 }
  };

  const PHASES = {
    website: [
      [{ en: 'Discover', fa: 'کشف' }, 1],
      [{ en: 'Design', fa: 'طراحی' }, 2],
      [{ en: 'Build', fa: 'ساخت' }, 3],
      [{ en: 'Launch', fa: 'راه‌اندازی' }, 1]
    ],
    brand: [
      [{ en: 'Discover', fa: 'کشف' }, 1],
      [{ en: 'Moodboard', fa: 'مودبورد' }, 1],
      [{ en: 'Concepts', fa: 'ایده‌ها' }, 2],
      [{ en: 'Identity', fa: 'هویت' }, 2],
      [{ en: 'Handover', fa: 'تحویل' }, 1]
    ],
    photo: [
      [{ en: 'Brief', fa: 'بریف' }, 1],
      [{ en: 'Shoot', fa: 'عکاسی' }, 1],
      [{ en: 'Edit', fa: 'ویرایش' }, 1],
      [{ en: 'Deliver', fa: 'تحویل' }, 1]
    ],
    mix: [
      [{ en: 'Discover', fa: 'کشف' }, 1],
      [{ en: 'Brand', fa: 'برند' }, 2],
      [{ en: 'Build', fa: 'ساخت' }, 3],
      [{ en: 'Shoot', fa: 'عکاسی' }, 1],
      [{ en: 'Launch', fa: 'راه‌اندازی' }, 1]
    ]
  };
  PHASES.unsure = PHASES.mix;

  const RECS = {
    website: [
      { craft: 'web', title: { en: 'Website build', fa: 'ساخت وب‌سایت' }, sub: { en: 'Fast, responsive pages with the search basics done right.', fa: 'صفحات سریع و واکنش‌گرا با پایه‌های درست سئو.' } },
      { craft: 'design', title: { en: 'Light brand pass', fa: 'بازبینی سبک برند' }, sub: { en: 'Type, colour and a logo check so the site looks like one brand.', fa: 'تایپوگرافی، رنگ و بررسی لوگو تا سایت یکدست دیده شود.' } },
      { craft: 'photo', title: { en: 'Product photography', fa: 'عکاسی محصول' }, sub: { en: 'Real photos beat stock on a site people buy from.', fa: 'روی سایتی که از آن خرید می‌کنند، عکس واقعی بهتر از عکس آماده است.' } }
    ],
    brand: [
      { craft: 'design', title: { en: 'Identity sprint', fa: 'اسپرینت هویت' }, sub: { en: 'Logo, type and colour delivered as a small, usable system.', fa: 'لوگو، تایپوگرافی و رنگ، به‌صورت یک سیستم کوچک و کاربردی.' } },
      { craft: 'web', title: { en: 'One-page site', fa: 'سایت تک‌صفحه‌ای' }, sub: { en: 'A sharp page that shows the new identity in context.', fa: 'یک صفحه دقیق که هویت جدید را در بافت واقعی نشان می‌دهد.' } },
      { craft: 'photo', title: { en: 'Brand shoot', fa: 'عکاسی برند' }, sub: { en: 'Photos that match the identity, ready for site and social.', fa: 'عکس‌هایی هم‌راستا با هویت، آماده برای سایت و شبکه‌های اجتماعی.' } }
    ],
    photo: [
      { craft: 'photo', title: { en: 'Shot plan', fa: 'برنامه عکاسی' }, sub: { en: 'A simple list of the images you need and where they go.', fa: 'فهرستی ساده از عکس‌هایی که لازم داری و جای استفاده‌شان.' } },
      { craft: 'photo', title: { en: 'Shoot day', fa: 'روز عکاسی' }, sub: { en: 'Half or full day, with direction, light and backup.', fa: 'نیم‌روز یا یک روز کامل، با کارگردانی، نور و نسخه پشتیبان.' } },
      { craft: 'web', title: { en: 'Gallery page', fa: 'صفحه گالری' }, sub: { en: 'A fast page that lets the photos do the talking.', fa: 'صفحه‌ای سریع که می‌گذارد عکس‌ها حرف بزنند.' } }
    ],
    mix: [
      { craft: 'design', title: { en: 'Discovery sprint', fa: 'اسپرینت کشف' }, sub: { en: 'One short session to agree the order and cut the waste.', fa: 'یک جلسه کوتاه برای توافق روی ترتیب کار و حذف کارهای اضافه.' } },
      { craft: 'web', title: { en: 'Website + identity', fa: 'وب‌سایت و هویت' }, sub: { en: 'The new look and the site it lives on, made together.', fa: 'ظاهر جدید و سایتی که در آن زندگی می‌کند، با هم ساخته می‌شوند.' } },
      { craft: 'photo', title: { en: 'Photo set', fa: 'مجموعه عکس' }, sub: { en: 'A small, strong set of images for the launch.', fa: 'یک مجموعه کوچک و قوی از تصاویر برای لانچ.' } }
    ]
  };
  RECS.unsure = RECS.mix;

  const CHIPS = {
    project: [
      { value: 'website', en: 'Website', fa: 'وب‌سایت' },
      { value: 'brand', en: 'Brand & identity', fa: 'برند و هویت' },
      { value: 'photo', en: 'Photography', fa: 'عکاسی' },
      { value: 'mix', en: 'A mix of them', fa: 'ترکیبی از همه' },
      { value: 'unsure', en: 'Not sure yet', fa: 'هنوز مطمئن نیستم' }
    ],
    priority: [
      { value: 'look', en: 'Looks first', fa: 'ظاهر اول' },
      { value: 'speed', en: 'Speed first', fa: 'سرعت اول' },
      { value: 'story', en: 'Story first', fa: 'روایت اول' }
    ],
    timing: [
      { value: 'soon', en: 'Soon', fa: 'به‌زودی' },
      { value: 'quarter', en: 'This quarter', fa: 'همین فصل' },
      { value: 'explore', en: 'Still exploring', fa: 'هنوز در حال بررسی' }
    ],
    done: [
      { action: 'plan', en: 'Show my plan', fa: 'برنامه‌ام را نشان بده' },
      { href: 'contact.html', en: 'Talk to a person', fa: 'گفتگو با یک انسان' },
      { action: 'reset', en: 'Start over', fa: 'از نو' }
    ]
  };

  /* ------------------------------------------------------------ chatting */

  const scrollLog = () => {
    try {
      logEl.scrollTo({ top: logEl.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    } catch (error) {
      logEl.scrollTop = logEl.scrollHeight;
    }
  };

  const bubble = (who, text) => {
    const row = d.createElement('div');
    row.className = 'g-msg ' + who;
    const p = d.createElement('p');
    p.textContent = text;
    row.appendChild(p);
    return row;
  };

  let rebuilding = false;
  const push = (who, en, fa, lang) => {
    state.history.push({ who, en, fa, lang });
    const text = (lang || (isFa() ? 'fa' : 'en')) === 'fa' ? fa : en;
    const row = bubble(who, text);
    if (rebuilding) row.style.animation = 'none';
    logEl.appendChild(row);
    scrollLog();
  };

  const rebuildLog = () => {
    rebuilding = true;
    logEl.innerHTML = '';
    state.history.forEach(item => {
      const lang = item.lang || (isFa() ? 'fa' : 'en');
      const row = bubble(item.who, lang === 'fa' ? item.fa : item.en);
      row.style.animation = 'none';
      logEl.appendChild(row);
    });
    rebuilding = false;
    scrollLog();
  };

  const setChipsEnabled = on => {
    chipsEl.querySelectorAll('.g-chip').forEach(chip => {
      if (chip.tagName === 'BUTTON') chip.disabled = !on;
      else chip.setAttribute('aria-disabled', String(!on));
    });
  };

  const detectLang = text => {
    if (/[\u0600-\u06FF]/.test(text)) return 'fa';
    if (/[a-z]/i.test(text)) return 'en';
    return '';
  };

  const say = (en, fa) => new Promise(resolve => {
    state.busy = true;
    const pageLang = isFa() ? 'fa' : 'en';
    const lang = state.replyLang || pageLang;
    // Only pin the bubble's language when it mirrors what the visitor typed.
    // Everything else keeps following the page toggle.
    const mirror = lang !== pageLang ? lang : null;
    sync3d('thinking');
    setChipsEnabled(false);
    const row = d.createElement('div');
    row.className = 'g-msg bot';
    const dots = d.createElement('p');
    dots.className = 'g-typing';
    dots.innerHTML = '<i></i><i></i><i></i>';
    row.appendChild(dots);
    logEl.appendChild(row);
    scrollLog();
    const wait = reduced ? 90 : Math.min(820, 300 + Math.round((en || '').length * 2));
    setTimeout(() => {
      row.remove();
      push('bot', en, fa, mirror);
      state.busy = false;
      setChipsEnabled(true);
      sync3d('idle');
      resolve();
    }, wait);
  });

  /* ------------------------------------------------------------- answers */

  const parseProject = text => {
    const web = /web|site|shop|store|menu|booking|landing|\bapp\b|ecommerce|e-commerce|online store|redesign|سایت|وب|فروشگاه|رستوران|منو|رزرو|طراحی مجدد/.test(text);
    const design = /brand|logo|identity|graphic|visual|guideline|packaging|rebrand|برند|لوگو|هویت|گرافیک|بسته.?بندی/.test(text);
    const photo = /photo|camera|lens|shoot|picture|image|headshot|product shot|عکس|عکاس|دوربین|تصویر/.test(text);
    if ([web, design, photo].filter(Boolean).length > 1) return 'mix';
    if (web) return 'website';
    if (design) return 'brand';
    if (photo) return 'photo';
    if (/mix|both|everything|all of|ترکیب|همه/.test(text)) return 'mix';
    if (/not sure|unsure|no idea|don['’]?t know|dunno|\bidk\b|no clue|مطمئن نیستم|نمی.?دانم|نمی.?دونم|نمیدونم/.test(text)) return 'unsure';
    return '';
  };

  const parsePriority = text => {
    if (/look|appear|beaut|premium|polish|style|aesthetic|design|ظاهر|زیبا|استایل|شکل|لوکس|باکلاس/.test(text)) return 'look';
    if (/speed|fast|quick|launch|soon|ship|deadline|سرعت|سریع|زود|لانچ|موعد/.test(text)) return 'speed';
    if (/story|photo|narrat|content|copy|message|feel|داستان|روایت|محتوا|متن|عکس|حس/.test(text)) return 'story';
    return '';
  };

  const parseTiming = text => {
    if (/soon|asap|\bnow\b|this month|next month|two weeks|2 weeks|week|به.?زودی|زود|سریع|همین حالا|هفته|این ماه|ماه بعد/.test(text)) return 'soon';
    if (/quarter|three months|3 months|this season|فصل|سه ماه/.test(text)) return 'quarter';
    if (/explor|not sure|no rush|later|next year|don['’]?t know|do not know|dunno|\bidk\b|no idea|بررسی|بعدا|عجله|عجله.?ای ندارم|سال بعد|نمی.?دانم|نمی.?دونم|فرقی ندارد/.test(text)) return 'explore';
    return '';
  };

  const composeMix = () => {
    const base = BASES[state.project] || BASES.unsure;
    const shift = PRIORITY_WEIGHT[state.priority] || { web: 0, design: 0, photo: 0 };
    const raw = {
      web: Math.max(8, base.web + shift.web),
      design: Math.max(8, base.design + shift.design),
      photo: Math.max(8, base.photo + shift.photo)
    };
    const total = raw.web + raw.design + raw.photo;
    const mix = {
      web: Math.round((raw.web / total) * 100),
      design: Math.round((raw.design / total) * 100),
      photo: Math.round((raw.photo / total) * 100)
    };
    const diff = 100 - (mix.web + mix.design + mix.photo);
    const top = Object.keys(mix).sort((a, b) => mix[b] - mix[a])[0];
    mix[top] += diff;
    return mix;
  };

  const composeScore = () => {
    let score = 52;
    score += state.project === 'unsure' ? 12 : 16;
    if (state.priority) score += 8;
    if (state.timing) score += 8;
    return Math.min(96, score);
  };

  const topCraft = mix => Object.keys(mix).sort((a, b) => mix[b] - mix[a])[0];

  const doneMessage = () => {
    const m = state.mix;
    const minutes = TIMING_WORD[state.timing] || TIMING_WORD.quarter;
    return {
      en: `That’s everything I need. Your starter plan is ready on the side: ${m.web}% website, ${m.design}% design, ${m.photo}% photography, and ${state.score}% brief readiness. You told me you’d like it live ${minutes.en}. Everything here is free, and you can change what matters most whenever you like.`,
      fa: `همین کافی است. برنامه اولیه‌ات کنار صفحه آماده است: ${m.web}% وب‌سایت، ${m.design}% طراحی، ${m.photo}% عکاسی، و ${state.score}% آمادگی بریف. گفتی ${minutes.fa} آماده‌اش می‌خواهی. همه‌چیز اینجا رایگان است و هر وقت خواستی می‌توانی اولویت را عوض کنی.`
    };
  };

  const answer = async (value, labelEn, labelFa, lang) => {
    if (state.busy || !value) return;
    state.replyLang = lang || (isFa() ? 'fa' : 'en');
    push('user', labelEn, labelFa);
    chipsEl.innerHTML = '';

    if (state.step === 'project') {
      state.project = value;
      const reply = PROJECT_REPLY[value] || PROJECT_REPLY.unsure;
      await say(reply.en, reply.fa);
      state.step = 'priority';
      renderChips();
      return;
    }

    if (state.step === 'priority') {
      state.priority = value;
      const reply = PRIORITY_REPLY[value] || PRIORITY_REPLY.look;
      await say(reply.en, reply.fa);
      state.step = 'timing';
      renderChips();
      return;
    }

    if (state.step === 'timing') {
      state.timing = value;
      state.mix = composeMix();
      state.score = composeScore();
      const reply = doneMessage();
      await say(reply.en, reply.fa);
      state.step = 'done';
      renderChips();
      renderPlan();
      sync3d('answer');
      announcePlan();
      if (matchMedia('(max-width:980px)').matches) {
        setTimeout(() => planEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 450);
      }
    }
  };

  const QUESTION_RE = /(\?|؟)|^(how|what|do|does|can|could|is|are|when|where|which|why|who|price|cost|قیمت|هزینه|چقدر|چند|آیا|چه|کی|کجا)/i;

  const answerText = text => {
    if (state.busy) return;
    const norm = text.toLowerCase();
    const said = detectLang(text);
    if (said) state.replyLang = said;
    const question = QUESTION_RE.test(norm);

    if (state.step === 'project') {
      if (question && asideOrReprompt(norm, text, TXT.repromptProject)) return;
      if (OPINION_RE.test(norm)) {
        state.strikes.project = 0;
        push('user', text, text);
        say(TXT.opinionProject.en, TXT.opinionProject.fa);
        return;
      }
      const value = parseProject(norm);
      if (value) {
        state.strikes.project = 0;
        return answer(value, text, text, state.replyLang);
      }
      if (UNSURE_RE.test(norm)) {
        state.strikes.project = 0;
        return answer('unsure', text, text, state.replyLang);
      }
      if (asideOrReprompt(norm, text, TXT.repromptProject)) return;
      state.strikes.project += 1;
      if (state.strikes.project >= 2) {
        state.strikes.project = 0;
        return answer('unsure', text, text, state.replyLang);
      }
      push('user', text, text);
      say(TXT.repromptProject.en, TXT.repromptProject.fa);
      return;
    }

    if (state.step === 'priority') {
      if (question && asideOrReprompt(norm, text, TXT.repromptPriority)) return;
      if (OPINION_RE.test(norm)) {
        state.strikes.priority = 0;
        push('user', text, text);
        const fallback = state.project === 'photo' ? 'story' : 'look';
        state.priority = fallback;
        const line = fallback === 'story' ? TXT.opinionStory : opinionLookLine();
        say(line.en, line.fa).then(() => {
          state.step = 'timing';
          renderChips();
        });
        return;
      }
      const value = parsePriority(norm);
      if (value) {
        state.strikes.priority = 0;
        return answer(value, text, text, state.replyLang);
      }
      if (UNSURE_RE.test(norm) || state.strikes.priority >= 1) {
        state.strikes.priority = 0;
        push('user', text, text);
        const fallback = state.project === 'photo' ? 'story' : 'look';
        state.priority = fallback;
        const line = fallback === 'story' ? TXT.priorityDefaultStory : TXT.priorityDefaultLook;
        say(line.en, line.fa).then(() => {
          state.step = 'timing';
          renderChips();
        });
        return;
      }
      if (asideOrReprompt(norm, text, TXT.repromptPriority)) return;
      state.strikes.priority += 1;
      push('user', text, text);
      say(TXT.repromptPriority.en, TXT.repromptPriority.fa);
      return;
    }

    if (state.step === 'timing') {
      if (question && asideOrReprompt(norm, text, TXT.repromptTiming)) return;
      if (OPINION_RE.test(norm)) {
        state.strikes.timing = 0;
        push('user', text, text);
        say(TXT.opinionTiming.en, TXT.opinionTiming.fa);
        return;
      }
      const value = parseTiming(norm);
      if (value) {
        state.strikes.timing = 0;
        return answer(value, text, text, state.replyLang);
      }
      if (UNSURE_RE.test(norm) || state.strikes.timing >= 1) {
        state.strikes.timing = 0;
        return answer('explore', text, text, state.replyLang);
      }
      if (asideOrReprompt(norm, text, TXT.repromptTiming)) return;
      state.strikes.timing += 1;
      push('user', text, text);
      say(TXT.repromptTiming.en, TXT.repromptTiming.fa);
      return;
    }

    // After the plan: prefer the portal's live data, then fall back.
    push('user', text, text);
    if (GREET_RE.test(norm)) {
      say(TXT.greetingBackDone.en, TXT.greetingBackDone.fa);
    } else if (PRICE_RE.test(norm)) {
      const live = livePriceReply();
      const reply = live || TXT.priceReply;
      say(reply.en, reply.fa);
    } else if (COUNT_RE.test(norm)) {
      const reply = liveCountReply() || TXT.countReply;
      say(reply.en, reply.fa);
    } else if (INCLUDE_RE.test(norm)) {
      const reply = liveIncludesReply() || TXT.includesReply;
      say(reply.en, reply.fa);
    } else if (AVAIL_RE.test(norm)) {
      const live = liveAvailabilityReply();
      const reply = live && (live.en || live.fa) ? live : TXT.availabilityReply;
      say(reply.en, reply.fa);
    } else if (HUMAN_RE.test(norm)) {
      const reply = liveHumanReply();
      say(reply.en, reply.fa);
    } else if (TIME_RE.test(norm)) {
      const word = TIMING_WORD[state.timing] || TIMING_WORD.quarter;
      const phases = PHASES[state.project] || PHASES.mix;
      const scale = (TIMING_PLAN[state.timing] || TIMING_PLAN.quarter).scale;
      const weeks = Math.round(phases.reduce((sum, [, w]) => sum + w, 0) * scale);
      const live = liveTimelineReply(weeks);
      if (live) {
        say(live.en, live.fa);
      } else {
        say(
          `You said ${word.en}, so the plan shows about ${weeks} weeks in total, starting with a short discovery. That is a working estimate, not a promise.`,
          `گفتی ${word.fa}، پس برنامه حدود ${weeks} هفته در کل نشان می‌دهد و با یک کشف کوتاه شروع می‌شود. این یک برآورد کاری است، نه یک تعهد.`
        );
      }
    } else if (RECOMMEND_RE.test(norm)) {
      const live = liveRecommendReply(norm);
      const reply = live || TXT.planReply;
      say(reply.en, reply.fa);
      if (!live && matchMedia('(max-width:980px)').matches) {
        setTimeout(() => planEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 300);
      }
    } else if (PLAN_RE.test(norm)) {
      say(TXT.planReply.en, TXT.planReply.fa);
      if (matchMedia('(max-width:980px)').matches) {
        setTimeout(() => planEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 300);
      }
    } else if (THANKS_RE.test(norm)) {
      say(TXT.thanksReply.en, TXT.thanksReply.fa);
    } else if (OPINION_RE.test(norm)) {
      say(TXT.opinionDone.en, TXT.opinionDone.fa);
    } else if (FRUSTRATION_RE.test(norm)) {
      say(TXT.frustrationReply.en, TXT.frustrationReply.fa);
    } else if (START_RE.test(norm)) {
      reset();
    } else {
      const faq = liveAnswer(norm) || localAnswer(norm);
      if (faq) {
        say(faq.en, faq.fa);
        return;
      }
      const line = {
        website: { en: 'a fast site with clear pages and real photos to fill it', fa: 'یک سایت سریع با صفحه‌های روشن و عکس‌های واقعی' },
        brand: { en: 'a consistent identity, then a site that wears it well', fa: 'یک هویت یکدست، و بعد سایتی که آن را خوب روی تن می‌کند' },
        photo: { en: 'a shot plan and edits that work across your site and social', fa: 'یک برنامه عکاسی و ویرایشی که در سایت و شبکه‌های اجتماعی کار می‌کند' },
        mix: { en: 'a short discovery first, then the pieces in the right order', fa: 'اول یک کشف کوتاه، بعد اجزا به ترتیب درست' },
        unsure: { en: 'a short discovery first, then the pieces in the right order', fa: 'اول یک کشف کوتاه، بعد اجزا به ترتیب درست' }
      }[state.project] || { en: 'a short discovery first, then the pieces in the right order', fa: 'اول یک کشف کوتاه، بعد اجزا به ترتیب درست' };
      say(
        `I’m a small guide, so I can’t answer everything, but the short version for your project is this: ${line.en}. If you’d rather ask someone directly, tap “Talk to a person”.`,
        `من یک راهنمای کوچک هستم و به همه‌چیز جواب نمی‌دهم، اما نسخه کوتاه برای پروژه‌ات این است: ${line.fa}. اگر ترجیح می‌دهی مستقیم از یک انسان بپرسی، «گفتگو با یک انسان» را بزن.`
      );
    }
  };

  /* --------------------------------------------------------------- plan */

  const mixShare = () => {
    const m = state.mix || { web: 34, design: 33, photo: 33 };
    const top = topCraft(m);
    return { mix: m, top, value: m[top] };
  };

  const renderPlan = () => {
    const ready = state.step === 'done' && state.mix;
    planEmpty.hidden = Boolean(ready);
    planBody.hidden = !ready;

    if (!ready) {
      planTitle.textContent = L(TXT.waiting.en, TXT.waiting.fa);
      planContact.textContent = L(TXT.human.en, TXT.human.fa);
      planReset.hidden = true;
      priorityBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', 'false');
        btn.disabled = false;
      });
      return;
    }

    const { mix, top, value } = mixShare();
    planTitle.textContent = L(TITLES[state.project].en, TITLES[state.project].fa);

    gaugeEl.style.strokeDasharray = `${(GAUGE_LEN * state.score) / 100} ${GAUGE_LEN}`;
    scoreEl.textContent = state.score;

    let offset = 0;
    ['web', 'design', 'photo'].forEach(key => {
      const length = (DONUT_LEN * mix[key]) / 100;
      segEls[key].style.strokeDasharray = `${length} ${DONUT_LEN - length}`;
      segEls[key].style.strokeDashoffset = `${-offset}`;
      offset += length;
      valEls[key].textContent = `${mix[key]}%`;
    });

    shareEl.textContent = `${value}%`;
    nameEl.textContent = L(CRAFT_NAME[top].en, CRAFT_NAME[top].fa);
    if (donutSvg) {
      donutSvg.setAttribute(
        'aria-label',
        L(
          `Plan mix: ${mix.web}% website, ${mix.design}% design, ${mix.photo}% photography`,
          `ترکیب برنامه: ${mix.web}% وب‌سایت، ${mix.design}% طراحی، ${mix.photo}% عکاسی`
        )
      );
    }

    priorityBtns.forEach(btn => {
      const on = btn.dataset.priority === state.priority;
      btn.setAttribute('aria-pressed', String(on));
      btn.disabled = false;
    });

    const phases = PHASES[state.project] || PHASES.mix;
    const scale = (TIMING_PLAN[state.timing] || TIMING_PLAN.quarter).scale;
    const weeks = phases.map(([name, w]) => [name, Math.max(1, Math.round(w * scale))]);
    const total = weeks.reduce((sum, [, w]) => sum + w, 0);
    planWeeks.textContent = L(`~${total} weeks`, `~${total} هفته`);

    planSteps.innerHTML = '';
    const maxWeeks = Math.max(...weeks.map(([, w]) => w));
    weeks.forEach(([name, w], index) => {
      const item = d.createElement('li');
      const label = d.createElement('span');
      label.className = 'g-ph';
      label.textContent = L(name.en, name.fa);
      const bar = d.createElement('span');
      bar.className = 'g-bar';
      const fill = d.createElement('i');
      fill.style.transitionDelay = `${index * 70}ms`;
      bar.appendChild(fill);
      const wk = d.createElement('span');
      wk.className = 'g-wk';
      wk.textContent = `${w}w`;
      item.append(label, bar, wk);
      planSteps.appendChild(item);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fill.style.width = `${Math.round((w / maxWeeks) * 100)}%`;
      }));
    });

    planRecList.innerHTML = '';
    (RECS[state.project] || RECS.mix).forEach(rec => {
      const item = d.createElement('li');
      const dot = d.createElement('i');
      dot.className = rec.craft;
      const copy = d.createElement('div');
      const title = d.createElement('strong');
      title.textContent = L(rec.title.en, rec.title.fa);
      const sub = d.createElement('span');
      sub.textContent = L(rec.sub.en, rec.sub.fa);
      copy.append(title, sub);
      item.append(dot, copy);
      planRecList.appendChild(item);
    });

    planContact.textContent = L(TXT.project.en, TXT.project.fa);
    planReset.hidden = false;
  };

  const announcePlan = () => {
    if (!state.mix) return;
    const { mix } = mixShare();
    statusEl.textContent = L(
      `Your plan is ready: ${mix.web}% website, ${mix.design}% design, ${mix.photo}% photography, ${state.score}% brief readiness.`,
      `برنامه‌ات آماده است: ${mix.web}% وب‌سایت، ${mix.design}% طراحی، ${mix.photo}% عکاسی، ${state.score}% آمادگی بریف.`
    );
  };

  /* -------------------------------------------------------------- chips */

  const renderChips = () => {
    chipsEl.innerHTML = '';
    if (!state.greeted) return;
    (CHIPS[state.step] || []).forEach(chip => {
      if (chip.href) {
        const link = d.createElement('a');
        link.className = 'g-chip';
        link.href = chip.href;
        link.textContent = isFa() ? chip.fa : chip.en;
        chipsEl.appendChild(link);
        return;
      }
      const btn = d.createElement('button');
      btn.type = 'button';
      btn.className = 'g-chip';
      btn.textContent = isFa() ? chip.fa : chip.en;
      btn.addEventListener('click', () => {
        if (state.busy) return;
        if (chip.action === 'plan') {
          planEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        } else if (chip.action === 'reset') {
          reset();
        } else {
          answer(chip.value, chip.en, chip.fa);
        }
      });
      chipsEl.appendChild(btn);
    });
  };

  /* ----------------------------------------------------------------- 3D */

  const sync3d = mode => {
    if (!window.BTEAM) window.BTEAM = {};
    const payload = {
      mode,
      mix: state.mix || { web: 34, design: 33, photo: 33 }
    };
    window.BTEAM.guideState = payload;
    try {
      window.dispatchEvent(new CustomEvent('bteam:guide', { detail: payload }));
    } catch (error) {}
  };

  /* --------------------------------------------------------------- flow */

  const reset = async () => {
    if (state.busy) return;
    state.step = 'project';
    state.project = null;
    state.priority = null;
    state.timing = null;
    state.score = 0;
    state.mix = null;
    state.strikes = { project: 0, priority: 0, timing: 0 };
    state.replyLang = '';
    state.history = [];
    logEl.innerHTML = '';
    chipsEl.innerHTML = '';
    planTitle.textContent = L(TXT.waiting.en, TXT.waiting.fa);
    planEmpty.hidden = false;
    planBody.hidden = true;
    planReset.hidden = true;
    planContact.textContent = L(TXT.human.en, TXT.human.fa);
    sync3d('idle');
    push('bot', TXT.greeting.en, TXT.greeting.fa);
    state.step = 'project';
    renderChips();
    input.focus({ preventScroll: true });
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (state.busy) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    answerText(text);
  });

  priorityBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state.mix) return;
      state.priority = btn.dataset.priority;
      state.mix = composeMix();
      state.score = composeScore();
      renderPlan();
      sync3d('answer');
      announcePlan();
    });
  });

  planReset.addEventListener('click', reset);

  addEventListener('bteam:lang', () => {
    state.replyLang = '';
    rebuildLog();
    renderChips();
    renderPlan();
    paintSource();
  });

  /* boot */
  sync3d('idle');
  renderPlan();
  loadLive();
  setTimeout(() => {
    say(TXT.greeting.en, TXT.greeting.fa).then(() => {
      state.greeted = true;
      renderChips();
    });
  }, reduced ? 60 : 220);
})();
