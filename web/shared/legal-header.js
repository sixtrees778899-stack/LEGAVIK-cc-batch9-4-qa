// legal.js has already selected the document language, including the cookie fallback.
(() => {
  const header = document.querySelector('#site-header');
  const lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  const template = header.querySelector('template');
  header.replaceChildren(template.content.querySelector(`[data-prerender="${lang}"] .bh-in`));
  for (const link of header.querySelectorAll('a')) {
    const url = new URL(link.href);
    url.searchParams.set('lang', lang);
    link.href = url.href;
  }

  const burger = header.querySelector('.bh-burger');
  const actions = header.querySelector('.bh-actions');
  const dropdown = header.querySelector('.lang-dd');
  const toggle = dropdown.querySelector('[data-lang-toggle]');
  function menu(open) {
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  function languages(open) {
    dropdown.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  // Keep the same language control accessible even when the nav is collapsed.
  function positionLanguage() {
    if (getComputedStyle(burger).display === 'none') actions.append(dropdown);
    else burger.before(dropdown);
  }
  positionLanguage();
  window.addEventListener('resize', positionLanguage);
  document.addEventListener('click', event => {
    const option = event.target.closest('#site-header [data-locale]');
    if (option) {
      const url = new URL(location.href);
      url.searchParams.set('lang', option.dataset.locale);
      location.assign(url);
      return;
    }
    languages(toggle.contains(event.target) && !dropdown.classList.contains('open'));
    menu(burger.contains(event.target) && !header.classList.contains('menu-open'));
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (dropdown.classList.contains('open')) toggle.focus();
    else if (header.classList.contains('menu-open')) burger.focus();
    languages(false);
    menu(false);
  });
})();
