// LEGAL-LANG-01 (12-18): same language rule as the site (src/i18n/locale.js, EN-DEFAULT-01):
// ?lang=zh|en, then the legavik_lang cookie, then English. Links between legal pages keep the language.
const asked = new URLSearchParams(location.search).get('lang');
const saved = (document.cookie || '').split(';').map((part) => part.trim()).find((part) => part.startsWith('legavik_lang='))?.slice('legavik_lang='.length);
const choice = asked === 'zh' || asked === 'en' ? asked : asked === null && (saved === 'zh' || saved === 'en') ? saved : 'en';
const language = choice === 'zh' ? 'zh-CN' : 'en';
document.documentElement.lang = language;
for (const article of document.querySelectorAll('main > article[lang]')) {
  article.hidden = article.lang !== language;
  if (!article.hidden) document.title = article.dataset.title;
  for (const link of article.querySelectorAll?.('a[href]') ?? []) {
    const href = link.getAttribute('href');
    if (!/^(?:\?|[\w-]+\.html(?:[?#]|$))/.test(href) || /[?&]lang=/.test(href)) continue;
    const target = (link.getAttribute('lang') || article.lang) === 'en' ? 'en' : 'zh';
    const [path, hash = ''] = href.split('#');
    link.setAttribute('href', `${path}${path.includes('?') ? '&' : '?'}lang=${target}${hash ? '#' + hash : ''}`);
  }
}
// SEO-CANON-01 (12-21): one canonical address per language (English = no ?lang, Chinese = ?lang=zh), so Google
// does not see the default page and ?lang=en as duplicates with no chosen canonical.
if (document.head && document.createElement) {
  const page = `https://www.legavik.com${location.pathname}`;
  const head = document.head;
  head.querySelectorAll('link[rel="canonical"],link[hreflang]').forEach((node) => node.remove());
  for (const [rel, lang, href] of [['canonical', null, choice === 'zh' ? `${page}?lang=zh` : page], ['alternate', 'zh', `${page}?lang=zh`], ['alternate', 'en-AU', page], ['alternate', 'x-default', page]]) {
    const link = document.createElement('link');
    link.rel = rel;
    if (lang) link.hreflang = lang;
    link.href = href;
    head.append(link);
  }
}
