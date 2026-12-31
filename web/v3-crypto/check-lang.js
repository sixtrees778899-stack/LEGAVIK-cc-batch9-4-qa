// URL first, then the language cookie, then English. Avoid a second page load.
(()=>{
 const url=new URL(location.href);
 if(!url.searchParams.has('lang')){
  let zh=false;
  try{zh=/(?:^|; *)legavik_lang=zh(?:;|$)/.test(document.cookie);}catch{}
  url.searchParams.set('lang',zh?'zh':'en');
  history.replaceState(history.state,'',url.href);
 }
 // SEO-CANON-01
 if(!document.head)return;
 const page='https://www.legavik.com'+location.pathname+'?lang=';
 const lang=url.searchParams.get('lang')==='zh'?'zh':'en';
 for(const [rel,code,value] of [
  ['canonical',null,lang],['alternate','zh','zh'],
  ['alternate','en-AU','en'],['alternate','x-default','en']
 ]){
  const link=document.createElement('link');
  link.rel=rel;
  if(code)link.hreflang=code;
  link.href=page+value;
  document.head.append(link);
 }
})();
