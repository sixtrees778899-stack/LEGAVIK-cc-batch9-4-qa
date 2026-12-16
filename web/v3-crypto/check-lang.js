// CHECK-02 (20, 12-17): the self-check is English only, so /check opens in English unless ?lang= is given.
(()=>{const url=new URL(location.href);if(!url.searchParams.has('lang')){url.searchParams.set('lang','en');location.replace(url.href);}})();
