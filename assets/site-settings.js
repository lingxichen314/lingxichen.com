(() => {
  const THEME_KEY = 'lingxi-theme';
  const LANG_KEY = 'lingxi-lang';
  const themes = window.SITE_THEMES || [];
  const languages = window.SITE_LANGUAGES || [];
  const translations = window.SITE_TRANSLATIONS || {};

  const validThemes = new Set(themes.map(t => t.id));
  const validLangs = new Set(languages.map(l => l.id));

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }

  function writeStorage(key, value) {
    try { window.localStorage.setItem(key, value); } catch {}
  }

  function getSavedTheme() {
    const saved = readStorage(THEME_KEY);
    return validThemes.has(saved) ? saved : 'blue';
  }

  function getSavedLang() {
    const saved = readStorage(LANG_KEY);
    return validLangs.has(saved) ? saved : 'en';
  }

  const originals = new Map();
  const originalTitle = document.title;
  const pageTitleKey = document.documentElement.dataset.pageTitleKey || 'page.title.home';

  function captureOriginals() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (!originals.has(el)) originals.set(el, { type: 'text', value: el.textContent });
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      if (!originals.has(el)) originals.set(el, { type: 'html', value: el.innerHTML });
    });
  }

  function translateKey(lang, key, fallback) {
    if (lang === 'en') return fallback;
    const dict = translations[lang];
    return (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : fallback;
  }

  function applyTheme(themeId, persist = true) {
    const resolved = validThemes.has(themeId) ? themeId : 'blue';
    if (resolved === 'blue') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', resolved);
    }

    const themeObj = themes.find(t => t.id === resolved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && themeObj) {
      metaTheme.setAttribute('content', themeObj.themeColor);
    }

    document.querySelectorAll('.theme-swatch-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === resolved));
    });

    if (persist) writeStorage(THEME_KEY, resolved);
  }

  function applyLanguage(langId, persist = true) {
    const resolved = validLangs.has(langId) ? langId : 'en';
    const langObj = languages.find(l => l.id === resolved) || languages[0];
    if (langObj) document.documentElement.lang = langObj.htmlLang;

    const dict = resolved === 'en' ? null : (translations[resolved] || null);

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      } else if (originals.has(el)) {
        el.textContent = originals.get(el).value;
      }
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.dataset.i18nHtml;
      if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.innerHTML = dict[key];
      } else if (originals.has(el)) {
        el.innerHTML = originals.get(el).value;
      }
    });

    document.title = translateKey(resolved, pageTitleKey, originalTitle);

    const closeBtn = document.getElementById('settings-close');
    if (closeBtn) {
      closeBtn.setAttribute('aria-label', translateKey(resolved, 'settings.close', 'Close settings'));
    }

    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langChoice === resolved));
    });

    if (persist) writeStorage(LANG_KEY, resolved);
  }

  function buildSettingsPanel() {
    const anchor = document.getElementById('settings-anchor');
    const button = document.getElementById('settings-button');
    if (!anchor || !button) return;

    const panel = document.createElement('div');
    panel.id = 'settings-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'settings-heading');
    panel.className = 'hidden absolute right-0 top-full z-[60] mt-3 w-[min(21rem,calc(100vw-2.5rem))] rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_65px_-25px_rgba(15,23,42,.35)]';

    const themeButtonsHtml = themes.map(t => `
      <button
        type="button"
        class="theme-swatch-btn flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        data-theme-choice="${t.id}"
        aria-pressed="false"
      >
        <span class="h-4 w-4 shrink-0 rounded-full border border-slate-900/10" style="background:${t.swatch};box-shadow:0 0 0 3px ${t.ring};" aria-hidden="true"></span>
        <span data-i18n="${t.labelKey}">${t.en}</span>
      </button>
    `).join('');

    const langButtonsHtml = languages.map(l => `
      <button
        type="button"
        class="lang-btn rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        data-lang-choice="${l.id}"
        aria-pressed="false"
      >${l.label}</button>
    `).join('');

    panel.innerHTML = `
      <div class="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 id="settings-heading" class="font-serif text-lg font-semibold text-slate-900" data-i18n="settings.title">Settings</h2>
        <button id="settings-close" type="button" class="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy" aria-label="Close settings">
          <span aria-hidden="true" class="text-lg leading-none">&times;</span>
        </button>
      </div>
      <div class="mt-4">
        <p class="text-[11px] font-bold uppercase tracking-[.16em] text-blue-700" data-i18n="settings.theme">Color Theme</p>
        <div class="mt-2.5 grid grid-cols-2 gap-2">${themeButtonsHtml}</div>
      </div>
      <div class="mt-5 border-t border-slate-100 pt-4">
        <p class="text-[11px] font-bold uppercase tracking-[.16em] text-blue-700" data-i18n="settings.language">Display Language</p>
        <div class="mt-2.5 grid grid-cols-3 gap-2">${langButtonsHtml}</div>
      </div>
    `;

    anchor.appendChild(panel);

    function openPanel() {
      panel.classList.remove('hidden');
      button.setAttribute('aria-expanded', 'true');
    }

    function closePanel() {
      panel.classList.add('hidden');
      button.setAttribute('aria-expanded', 'false');
    }

    button.addEventListener('click', event => {
      event.stopPropagation();
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      if (isOpen) closePanel(); else openPanel();
    });

    panel.querySelector('#settings-close').addEventListener('click', closePanel);

    panel.querySelectorAll('.theme-swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice));
    });

    panel.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.langChoice));
    });

    document.addEventListener('click', event => {
      if (!panel.classList.contains('hidden') && !anchor.contains(event.target)) {
        closePanel();
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.classList.contains('hidden')) {
        closePanel();
        button.focus();
      }
    });
  }

  function init() {
    buildSettingsPanel();
    captureOriginals();
    applyTheme(getSavedTheme(), false);
    applyLanguage(getSavedLang(), false);

    window.addEventListener('storage', event => {
      if (event.key === THEME_KEY) applyTheme(getSavedTheme(), false);
      if (event.key === LANG_KEY) applyLanguage(getSavedLang(), false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
