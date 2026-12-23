/**
 * İlk boyamadan ÖNCE çalışan küçük betik (www/public/assets/site-boot.js).
 *
 * Dil kuralı:
 *  - Adreste dili belli olan sayfa (/de/, /tr/privacy) ve kök altındaki sayfalar (/privacy) OLDUĞU GİBİ açılır.
 *  - Yalnız kök adres (/) yönlendirir: ziyaretçinin kendi seçimi, o yoksa tarayıcısının dili.
 *  Ülke/IP'ye bakılmaz: paylaşılan bağlantılar ve arama motorları istedikleri dili görebilmeli.
 */
export function bootJs(siteLangs) {
  return `
if(location.hostname==='enard52.github.io'){
  var p=location.pathname;
  if(p.endsWith('/index.html')) p=p.slice(0,-10);
  else if(p.endsWith('.html')) p=p.slice(0,-5);
  location.replace('https://nexus-smarthome.pages.dev'+p+location.search+location.hash);
}
(function(){
  try{
    var L=location, p=L.pathname, SITE=${JSON.stringify(siteLangs)};
    var find=function(code){
      var low=String(code||'').toLowerCase();
      for(var i=0;i<SITE.length;i++){ if(SITE[i].toLowerCase()===low) return SITE[i]; }
      return null;
    };
    var q=find(new URLSearchParams(L.search).get('lang'));
    if(q){
      try{localStorage.setItem('nx-lang',q);localStorage.setItem('nx-lang-manual','1');}catch(e){}
    }

    var navLangs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language]).filter(Boolean);
    var turkic=/^(tr|az|kk|uz|ky|tk|tt|ba|crh|gag)$/;
    var alias={pt:'pt-BR',zh:'zh-Hans','zh-cn':'zh-Hans','zh-sg':'zh-Hans','zh-tw':'zh-Hant','zh-hk':'zh-Hant','zh-mo':'zh-Hant',no:'nb',nn:'nb',tl:'fil',iw:'he','in':'id'};
    var fromBrowser=function(){
      for(var i=0;i<navLangs.length;i++){
        var tag=String(navLangs[i]).toLowerCase().replace('_','-'), bits=tag.split('-');
        var hit=find(tag)||find(alias[tag])||(bits.length>2&&find(bits[0]+'-'+bits[1]))||find(bits[0])||find(alias[bits[0]]);
        if(hit) return hit;
        if(turkic.test(bits[0])) return find('tr');
      }
      return null;
    };
    var browserLang=fromBrowser();
    if(browserLang==='tr') document.documentElement.setAttribute('data-home-lang','tr');

    var isProd=(L.hostname==='nexus-smarthome.pages.dev'||L.hostname==='enard52.github.io');
    if(isProd && !q && (p==='/'||p==='/index.html')){
      var manual=false, saved=null;
      try{manual=localStorage.getItem('nx-lang-manual')==='1';saved=find(localStorage.getItem('nx-lang'));}catch(e){}
      var target=(manual&&saved)?saved:browserLang;
      if(target&&target!=='en') L.replace('/'+target+'/'+L.search+L.hash);
    }
  }catch(e){}
  /* Scroll-reveal etiketi: ilk boyamadan ÖNCE eklenir (parlama olmasın). site.js
     yüklenmezse içerik görünmez kalmasın diye güvenlik ağı: 2.5 sn içinde
     __nxSiteReady işareti gelmezse etiket geri çekilir ve her şey görünür kalır. */
  try{
    var noMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!noMotion&&'IntersectionObserver' in window){
      document.documentElement.classList.add('nx-io');
      setTimeout(function(){
        if(!window.__nxSiteReady) document.documentElement.classList.remove('nx-io');
      },2500);
    }
  }catch(e){}
})();`.trim();
}
