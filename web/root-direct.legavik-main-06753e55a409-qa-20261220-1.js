for(const l of document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]'))l.href=l.href;
history.replaceState(history.state,'','./web/v3-crypto/index.html'+location.search+(location.hash||'#home'));
