// Apply the saved choice before first paint. Without a choice, follow the OS.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'portfolio-theme';
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Storage may be disabled. */ }

  function applyTheme() {
    const dark = choice ? choice === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('.theme-toggle')?.setAttribute('aria-pressed', dark);
  }
  applyTheme();
  system.addEventListener('change', applyTheme);
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    choice = event.newValue;
    applyTheme();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const page = location.pathname.split('/').pop() || 'index.html';
    const links = [
      ['index.html', 'Mahima Shah'],
      ['work.html', 'Work'],
      ['creative-work.html', 'Creative'],
      ['about.html', 'About']
    ];
    const nav = document.createElement('nav');
    nav.className = 'site-nav';
    nav.setAttribute('aria-label', 'Main');
    for (const [path, title] of links) {
      const link = document.createElement('a');
      link.href = path;
      link.textContent = title;
      if (page === path) link.setAttribute('aria-current', 'page');
      nav.append(link);
    }
    const toggle = document.createElement('button');
    toggle.className = 'theme-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Dark mode');
    toggle.innerHTML = `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
      <path class="moon" d="M20.8 13A9 9 0 1 1 11 3.2 7.5 7.5 0 0 0 20.8 13Z"/>
      <g class="sun"><circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>
      </g></svg>`;
    toggle.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      try { localStorage.setItem(key, choice); } catch { /* Keep the in-page choice. */ }
    });
    nav.append(toggle);
    document.body.prepend(nav);
    applyTheme();
    document.querySelector('#contact').innerHTML = `
      <a href="mailto:mahima@mahimashah.xyz">mahima@mahimashah.xyz</a>
      <a href="#top">Back to top ↑</a>`;
  });
})();

// GoatCounter's /count API. Keep all outgoing labels independent of page content.
(() => {
  const origin = 'https://mahimashah.xyz';
  if (location.origin !== origin || window.top !== window.self ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      window.doNotTrack === '1' || navigator.webdriver) return;

  const pages = ['index', 'work', 'creative-work', 'about', 'a2b', 'sweet-creations',
    'a2ventures', 'vibenote', 'icu-mortality', 'dog-breed-classification',
    'creative', 'graphic-design', 'zines', 'podcasts', 'redpen', 'rag-reliability',
    'legal-lens', 'search-engine', 'instagram-clone', 'personal-prints'];
  const page = location.pathname === '/' ? 'index' :
    pages.find(slug => location.pathname === '/' + slug + '.html');
  if (!page) return;

  // Only recognized public sources. Never forward a visitor's original referrer.
  function source() {
    if (!document.referrer) return '';
    try {
      const { hostname, protocol } = new URL(document.referrer);
      if (protocol !== 'https:') return '';
      const domains = ['google.com', 'bing.com', 'duckduckgo.com', 'github.com',
        'linkedin.com', 'youtube.com', 'x.com', 't.co'];
      const known = domains.find(d => hostname === d || hostname === 'www.' + d);
      return known ? 'https://' + known + '/' : '';
    } catch { return ''; }
  }

  function send(path, event = false) {
    const url = new URL('https://mahimashah.goatcounter.com/count');
    url.searchParams.set('p', path);
    if (event) url.searchParams.set('e', '1');
    else {
      const referrer = source();
      if (referrer) url.searchParams.set('r', referrer);
    }
    fetch(url, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer',
      cache: 'no-store', keepalive: true
    }).catch(() => {}); // A blocker or connection failure must never interrupt navigation.
  }

  function count(name) {
    send(name + '/' + page, true);
  }

  const demos = {
    a2b: {
      directory: '#directory .choices button',
      gps: '#gps .scenarios button, #gps input[type=range]',
      architecture: '#system button',
      journey: '#journey .choices button'
    },
    'sweet-creations': { order: '.simulation .step button, .simulation input[type=range]' },
    a2ventures: { explorer: '.choices button' },
    vibenote: { watch: '.watch-slot .targets button' },
    'icu-mortality': { features: '#extract button', matrix: '#matrix td button' },
    'dog-breed-classification': { experiment: '.options button, #breeds button, #position' },
    creative: { artwork: '.play, .modes button, .frame canvas' },
    'graphic-design': { animation: '#play, #replay, .playback input[type=range]' }
  };
  const engaged = new Set();
  function demo(target) {
    for (const [name, selector] of Object.entries(demos[page] || {})) {
      if (engaged.has(name) || !target.closest(selector)) continue;
      engaged.add(name);
      count('demo/' + name);
    }
  }

  function linkClick(link) {
    if (link.closest('#contact, .hero-social') && link.protocol === 'mailto:') {
      count('contact/email');
      return;
    }
    if (link.protocol !== 'https:' || link.origin === origin) return;
    const social = link.closest('.hero-social');
    if (!social && !link.closest('.case-study')) return;
    const services = new Map([
      ['github.com', 'github'], ['www.figma.com', 'figma'], ['youtu.be', 'youtube'],
      ['www.youtube.com', 'youtube'], ['snap.berkeley.edu', 'snap'],
      ['www.linkedin.com', 'linkedin'], ['x.com', 'x']
    ]);
    const service = services.get(link.hostname);
    if (service) count((social ? 'contact/' : 'external/') + service);
  }

  function activate(event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const target = event.target;
    const link = target.closest('a[href]');
    if (link) return linkClick(link);
    if (target.closest('.reading-modes [aria-controls="deep-dive"][aria-pressed="false"]')) {
      count('deep-dive');
    } else if (page === 'podcasts' && target.closest('.player button')) {
      const episode = ['serial', 'semester', 'museum'].find(id => target.closest('#' + id));
      if (episode) count('player/' + episode);
    } else if (page === 'zines' && target.closest('.reader .expand')) {
      const reader = target.closest('.reader');
      const issue = ['perzine', 'locked', 'monsoon'].find(id => reader.closest('#sec-' + id));
      // The reader moves into the dialog only when its page-turn engine is ready.
      if (issue) setTimeout(() => {
        if (reader.closest('dialog[open]')) count('expand/' + issue);
      }, 0);
    } else if (!target.closest('input, textarea, [contenteditable]')) {
      demo(target);
    }
  }

  function start() {
    send(page === 'index' ? '/' : '/' + page + '.html');
    // Capture before a player replaces its button or a reader moves into a dialog.
    const scope = page === 'about' ? document.getElementById('contact') : document;
    scope?.addEventListener('click', activate, true);
    if (page === 'creative') document.addEventListener('keydown', event => {
      if (event.isTrusted && event.target.matches('canvas') && [' ', 'Enter', '1', '2', '3'].includes(event.key)) {
        demo(event.target);
      }
    });
    if (demos[page]) document.addEventListener('change', event => {
      if (event.isTrusted && event.target.matches('input[type=range]')) demo(event.target);
    });
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true });
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
