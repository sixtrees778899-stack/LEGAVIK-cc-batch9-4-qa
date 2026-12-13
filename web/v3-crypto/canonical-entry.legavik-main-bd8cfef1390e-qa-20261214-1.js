(()=>{
  const main=document.querySelector('#main'),gate=globalThis.SKREK_RUNTIME_GATE;
  if(!gate){main.dataset.runtimeState='FAILED';main.innerHTML='<section role="alert" class="runtime-failure"><p>LEGAVIK</p><h1>页面加载未完成</h1><p>请重新打开当前页面。</p></section>';return;}
  gate.boot({
    rootId:'main',
    canonicalPath:'/web/v3-crypto/index.html',
    bundleMarker:'productBundleRelease',
    scripts:[
      {src:'../account/public-config.legavik-main-bd8cfef1390e-qa-20261214-1.js'},
      {src:'./modules/account-nav-bridge.legavik-main-bd8cfef1390e-qa-20261214-1.bundle.js',type:'module'},
      {src:'./product-v1.legavik-main-bd8cfef1390e-qa-20261214-1.bundle.js',type:'module',id:'legavik-product-app'},
      {src:'../support/crisp-loader.js',type:'module'}
    ]
  });
})();
