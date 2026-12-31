window.nxU=window.nxU||function(k){var d=window.nxUi;return (d&&d[k])||k};
function nxSyncPhoneTheme(){
  var dark=document.documentElement.getAttribute('data-theme')==='dark';
  document.querySelectorAll('.shot-slide img[data-dark]').forEach(function(img){
    var target=dark?img.getAttribute('data-dark'):img.getAttribute('data-light');
    if(target && img.getAttribute('src')!==target) img.setAttribute('src',target);
  });
}
function nxToggleTheme(){
  var d=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',d);
  try{localStorage.setItem('nx-site-theme',d)}catch(e){}
  nxSyncPhoneTheme();
}

// Dil menüsü: konumu ekrana sığdırır, arama filtresi ve klavye gezinmesini yönetir
function nxFilterLangMenu(d, q){
  if(!d)return;
  var term=(q||'').trim().toLowerCase(),list=d.querySelector('.lang-list'),empty=d.querySelector('.lang-empty'),cnt=d.querySelector('.lang-menu-count'),clr=d.querySelector('.lang-search-clear');
  if(clr)clr.hidden=!term;
  if(!list)return;
  list.classList.toggle('searching',!!term);
  var btns=list.querySelectorAll('.lang-btn'),total=btns.length,shown=0;
  for(var i=0;i<total;i++){
    var b=btns[i],hay=b.getAttribute('data-q')||b.textContent.toLowerCase();
    var ok=!term||hay.indexOf(term)!==-1;
    b.hidden=!ok;
    if(ok)shown++;
  }
  if(cnt)cnt.textContent=term?(shown+' / '+total):String(total);
  var groups=list.querySelectorAll('.lang-group');
  for(var g=0;g<groups.length;g++){
    var gb=groups[g].querySelectorAll('.lang-btn'),any=false;
    for(var j=0;j<gb.length;j++){if(!gb[j].hidden){any=true;break}}
    groups[g].hidden=!any;
  }
  if(empty){empty.hidden=shown>0;if(!shown)empty.textContent='"'+q.trim()+'" — 0'}
}
document.addEventListener('toggle',function(ev){
  var d=ev.target;if(!d||!d.classList||!d.classList.contains('lang-switch'))return;
  document.documentElement.classList.toggle('nx-lang-open',!!d.open);
  var m=d.querySelector('.lang-menu'),inp=d.querySelector('.lang-search');
  if(!d.open){d.classList.remove('show-all');if(inp&&inp.value){inp.value='';nxFilterLangMenu(d,'')}return}
  if(m){
    if(innerWidth<=600){
      m.style.setProperty('--lang-shift','0px');
    }else{
      m.style.setProperty('--lang-shift','0px');
      var navc=d.closest('.nav-controls'),s=0;
      if(navc){
        var nr=navc.getBoundingClientRect(),mr=m.getBoundingClientRect();
        s=nr.right-mr.right;
      }
      var r=m.getBoundingClientRect();
      if(r.left+s<12)s=12-r.left;
      else if(r.right+s>innerWidth-12)s=innerWidth-12-r.right;
      m.style.setProperty('--lang-shift',Math.round(s)+'px');
    }
    var list=d.querySelector('.lang-list');if(list)list.scrollTop=0;
  }
  if(inp){inp.value='';nxFilterLangMenu(d,'');if(innerWidth>600)setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},20)}
},true);
document.addEventListener('input',function(ev){
  var inp=ev.target;if(!inp||!inp.classList||!inp.classList.contains('lang-search'))return;
  nxFilterLangMenu(inp.closest('.lang-switch'),inp.value);
});
// Dil menüsü: dışarı, kapat düğmesi, temizle düğmesi veya Esc/Enter ile kontrol edilir
document.addEventListener('click',function(ev){
  var clr=ev.target.closest?ev.target.closest('.lang-search-clear'):null;
  if(clr){
    var sw=clr.closest('.lang-switch'),inp=sw&&sw.querySelector('.lang-search');
    if(inp){inp.value='';nxFilterLangMenu(sw,'');inp.focus();}
    return;
  }
  var more=ev.target.closest?ev.target.closest('.lang-more'):null;
  if(more){
    var swm=more.closest('.lang-switch');
    if(swm){swm.classList.add('show-all');var nxt=swm.querySelector('.lang-rest .lang-btn');if(nxt)try{nxt.focus({preventScroll:true})}catch(e){}}
    return;
  }
  var cls=ev.target.closest?ev.target.closest('.lang-close,.lang-backdrop'):null;
  if(cls){
    var swc=cls.closest('.lang-switch');
    if(swc){swc.removeAttribute('open');var sm=swc.querySelector('summary');if(sm)sm.focus();}
    return;
  }
  var d=document.querySelector('.lang-switch[open]');if(d&&!d.contains(ev.target))d.removeAttribute('open');
});
document.addEventListener('keydown',function(ev){
  var d=document.querySelector('.lang-switch[open]');if(!d)return;
  var inp=d.querySelector('.lang-search');
  if(ev.key==='Enter'&&inp&&document.activeElement===inp){
    var first=d.querySelector('.lang-btn[href]:not([hidden])');
    if(first){ev.preventDefault();first.click()}
    return;
  }
  if(ev.key==='Escape'){
    if(inp&&document.activeElement===inp&&inp.value){ev.preventDefault();inp.value='';nxFilterLangMenu(d,'');return}
    d.removeAttribute('open');var s=d.querySelector('summary');if(s)s.focus();
  }
});

// Dil değiştirme: seçimi kaydet ve doğru sayfaya git
function nxSetLang(lang){
  try{localStorage.setItem('nx-lang',lang)}catch(e){}
  var p=location.pathname;
  var parts=p.split('/').filter(Boolean);
  if(parts.length>0&&parts[0]!=='assets'&&parts[0]!=='fonts'&&parts[0]!=='images'&&!parts[0].endsWith('.html')&&parts[0]!=='app-auth.html'){
    parts.shift();
  }
  var sub=parts.join('/');
  if(lang==='en'){
    location.href='/'+sub+(sub?'':'?lang=en')+location.hash;
  }else{
    location.href='/'+lang+'/'+sub+(sub?'':'?lang='+lang)+location.hash;
  }
}

// Modal açıkken sayfa kaymasın: gövde sabitlenir, tekerlek arka plana gitmez.
var nxScrollY=0;
var nxScrollLocked=false;
// Kilit sırasında kutusu piksele sabitlenen öğeler (gövde + sabit başlık).
// Kaydırma çubuğunun şeridi kilitte serbest kaldığı için sabit kutu genişler;
// bu öğeler eski genişliklerinde tutulmazsa navbar ve içerik kayar.
var nxPinned=[];
function nxPinBox(el,w){
  if(!el||!(w>0))return;
  el.style.left='0';
  el.style.right='auto';
  el.style.width=w+'px';
  nxPinned.push(el);
}
function nxUnpinBoxes(){
  while(nxPinned.length){
    var el=nxPinned.pop();
    el.style.left=''; el.style.right=''; el.style.width='';
  }
}
function nxGuardModalScroll(e){
  var node=e.target;
  while(node && node!==document.body){
    if(node.classList && (node.classList.contains('nx-modal-card') || node.classList.contains('nx-dialog-card'))){
      if(node.scrollHeight<=node.clientHeight+1){ e.preventDefault(); return; }
      if(e.touches) return;
      var dy=e.deltaY||0;
      if((dy<0 && node.scrollTop<=0) || (dy>0 && node.scrollTop+node.clientHeight>=node.scrollHeight-1)) e.preventDefault();
      return;
    }
    node=node.parentNode;
  }
  e.preventDefault();
}
function nxLockScroll(){
  // KİLİTLEMEDEN ÖNCE gövde ve başlığın gerçek genişliği ölçülür. Neden padding değil
  // de piksel genişlik: html overflow:hidden olunca kaydırma çubuğu VE ayırdığı şerit
  // kayboluyor (clientWidth 505 -> 520 ölçüldü). Sabit gövdenin containing block'u bu
  // şeridi zaten dışlıyor; üstüne bir de paddingRight=çubuk eklenince kutu iki kez
  // daralıyor ve margin:auto ile ortalanan içerik ~7.5px sola kayıyordu — sabit navbar
  // bundan etkilenmediği için kaymazdı, "sadece içerik kayıyor" görüntüsü buydu.
  // Şerit artık kilitte serbest (html.nx-modal-open{scrollbar-gutter:auto}), o yüzden
  // sabit kutu da genişliyor: gövde ve başlık kilit anındaki kutularına kilitlenir.
  var b=document.body;
  var nxBodyW=b.getBoundingClientRect().width;
  var nxHdr=document.querySelector('.hd');
  var nxHdrW=nxHdr?nxHdr.getBoundingClientRect().width:0;
  document.documentElement.classList.add('nx-modal-open');
  if(nxScrollLocked) return;
  nxScrollLocked=true;
  nxScrollY=window.scrollY||document.documentElement.scrollTop||0;
  b.style.position='fixed';
  b.style.top='-'+nxScrollY+'px';
  b.style.paddingRight='';
  nxPinBox(b,nxBodyW);
  nxPinBox(nxHdr,nxHdrW);
  document.addEventListener('wheel',nxGuardModalScroll,{passive:false,capture:true});
  document.addEventListener('touchmove',nxGuardModalScroll,{passive:false,capture:true});
}
function nxUnlockScroll(){
  var anyOpen=document.querySelectorAll('.nx-modal-backdrop.open,.nx-dialog-backdrop.open').length>0;
  if(anyOpen) return;
  document.documentElement.classList.remove('nx-modal-open');
  if(!nxScrollLocked) return;
  nxScrollLocked=false;
  document.removeEventListener('wheel',nxGuardModalScroll,true);
  document.removeEventListener('touchmove',nxGuardModalScroll,true);
  var b=document.body;
  b.style.position='';
  b.style.top='';
  b.style.paddingRight='';
  nxUnpinBoxes();
  // html{scroll-behavior:smooth} yüzünden bu geri yazma animasyonlu olurdu:
  // kapanışta istemsiz kaydırma animasyonu tetiklenmesin diye anında, sert geri yazılır.
  var de=document.documentElement;
  var prevBehavior=de.style.scrollBehavior;
  de.style.scrollBehavior='auto';
  window.scrollTo(0,nxScrollY);
  de.style.scrollBehavior=prevBehavior;
}

// İletişim & Destek Modülü Kontrolleri
function nxOpenContactModal(category){
  var m=document.getElementById('nxContactModal');
  if(!m)return;
  var form=document.getElementById('nxContactForm');
  var successEl=document.getElementById('nxContactSuccess');
  if(form)form.style.display='block';
  if(successEl)successEl.style.display='none';
  if(category){
    var sel=document.getElementById('nxContactCategory');
    if(sel)sel.value=category;
  }
  m.style.display='flex';
  setTimeout(function(){m.classList.add('open')},10);
  nxLockScroll();
}

// Mojibake Karakter Düzeltici & UTF-8 JWT Çözücü
function nxFixMojibake(str){
  if(!str)return '';
  try{
    if(/[Â-Å]/.test(str)){
      var bytes=new Uint8Array(str.length);
      for(var i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)&0xff;
      // NOTE: pageJs() is one big template literal. An unescaped hex escape would
      // be parsed at generation time into a REAL U+FFFD and land in site.js,
      // tripping the encoding guard. Doubling the backslash keeps it as text;
      // the browser parses the escape identically at runtime.
      var decoded=new TextDecoder('utf-8').decode(bytes);
      if(decoded && !decoded.includes('\uFFFD'))return decoded;
    }
  }catch(e){}
  return str;
}
function nxDecodeJwt(token){
  try{
    var base64Url=token.split('.')[1];
    var base64=base64Url.replace(/-/g,'+').replace(/_/g,'/');
    while(base64.length%4)base64+='=';
    var binary=atob(base64);
    var bytes=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    return JSON.parse(new TextDecoder('utf-8').decode(bytes));
  }catch(e){
    try{return JSON.parse(atob(token.split('.')[1]));}catch(err){return {};}
  }
}

function nxCloseContactModal(){
  var m=document.getElementById('nxContactModal');
  if(!m)return;
  m.classList.remove('open');
  setTimeout(function(){
    m.style.display='none';
    nxUnlockScroll();
  },250);
}

function nxSubmitContact(e){
  e.preventDefault();
  var form=document.getElementById('nxContactForm');
  var btn=document.getElementById('nxContactSubmitBtn');
  var successEl=document.getElementById('nxContactSuccess');
  if(!form||!btn)return;

  var name=(document.getElementById('nxContactName').value||'').trim();
  var email=(document.getElementById('nxContactEmail').value||'').trim();
  var cat=document.getElementById('nxContactCategory').value;
  var msg=(document.getElementById('nxContactMsg').value||'').trim();

  if(!name||!email||!msg)return;

  btn.disabled=true;
  var origText=btn.innerHTML;
  btn.innerHTML=form.getAttribute('data-sending')||'Gönderiliyor…';

  // Destek talebi artık kendi Supabase function'ımıza gider (formsubmit.co yok —
  // aktivasyon/spam sorunu kalkar). Talep önce veritabanına yazılır, sonra e-posta.
  var base=(window.NEXUS_CLOUD&&NEXUS_CLOUD.url)?String(NEXUS_CLOUD.url).replace(/[/]+$/,''):'';
  function fallback(){
    // Ağ/sunucu hatası: başarı GÖSTERME (house rule) — kullanıcıya honest alternatif sun.
    btn.disabled=false;
    btn.innerHTML=origText;
    var mailto='mailto:nexus.smarthome.app@gmail.com?subject='+encodeURIComponent('[NEXUS Destek] '+cat+' — '+name)+'&body='+encodeURIComponent('İsim: '+name+'\nE-posta: '+email+'\n\nMesaj:\n'+msg);
    location.href=mailto;
  }
  if(!base){fallback();return;}
  fetch(base+'/functions/v1/support-ticket',{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify({name:name,email:email,category:cat,message:msg})
  })
  .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{ok:r.ok&&!!d&&d.ok===true};});})
  .then(function(res){
    btn.disabled=false;
    btn.innerHTML=origText;
    if(res.ok){
      form.style.display='none';
      if(successEl)successEl.style.display='block';
    }else{
      fallback();
    }
  })
  .catch(function(err){fallback();});
}

// Auth & Giriş Kontrolleri
var nxAuthMode='login';
var nxDialogCallback=null;

// Özel NEXUS Dialog (Alert & Prompt) Fonksiyonları
function nxShowAlert(msg, title, type, onOk){
  var isTr=document.documentElement.lang==='tr';
  var dlg=document.getElementById('nxCustomDialog');
  if(!dlg)return;
  var iconEl=document.getElementById('nxDialogIcon');
  var titleEl=document.getElementById('nxDialogTitle');
  var msgEl=document.getElementById('nxDialogMsg');
  var inputWrap=document.getElementById('nxDialogInputWrap');
  var cancelBtn=document.getElementById('nxDialogCancelBtn');
  var confirmBtn=document.getElementById('nxDialogConfirmBtn');

  if(inputWrap)inputWrap.style.display='none';
  if(cancelBtn)cancelBtn.style.display='none';
  if(confirmBtn){
    confirmBtn.textContent = isTr ? 'Anladım' : nxU('Got it');
    confirmBtn.className = 'btn btn-primary w-full';
  }

  type = type || 'info';
  if(iconEl){
    iconEl.className = 'nx-dialog-icon ' + type;
    if(type==='success'){
      iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    }else if(type==='warning'){
      iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>';
    }else{
      iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>';
    }
  }

  if(titleEl)titleEl.textContent = title || (isTr ? 'Bilgilendirme' : nxU('Notice'));
  if(msgEl)msgEl.textContent = msg || '';

  nxDialogCallback = onOk || null;
  if(confirmBtn){
    confirmBtn.onclick = function(){
      nxCloseDialog();
      if(nxDialogCallback) nxDialogCallback();
    };
  }

  dlg.style.display='flex';
  setTimeout(function(){dlg.classList.add('open')},10);
  nxLockScroll();
}

function nxShowPrompt(title, msg, defaultValue, onConfirm){
  var isTr=document.documentElement.lang==='tr';
  var dlg=document.getElementById('nxCustomDialog');
  if(!dlg)return;
  var iconEl=document.getElementById('nxDialogIcon');
  var titleEl=document.getElementById('nxDialogTitle');
  var msgEl=document.getElementById('nxDialogMsg');
  var inputWrap=document.getElementById('nxDialogInputWrap');
  var input=document.getElementById('nxDialogInput');
  var cancelBtn=document.getElementById('nxDialogCancelBtn');
  var confirmBtn=document.getElementById('nxDialogConfirmBtn');

  if(inputWrap)inputWrap.style.display='block';
  if(input){
    input.value = defaultValue || '';
    setTimeout(function(){ input.focus(); input.select(); }, 100);
  }
  if(cancelBtn){
    cancelBtn.style.display='inline-flex';
    cancelBtn.textContent = isTr ? 'İptal' : nxU('Cancel');
  }
  if(confirmBtn){
    confirmBtn.textContent = isTr ? 'Kaydet' : nxU('Save');
    confirmBtn.className = 'btn btn-primary';
  }

  if(iconEl){
    iconEl.className = 'nx-dialog-icon edit';
    iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
  }

  if(titleEl)titleEl.textContent = title || '';
  if(msgEl)msgEl.textContent = msg || '';

  nxDialogCallback = onConfirm || null;
  if(confirmBtn){
    confirmBtn.onclick = function(){
      var val = input ? input.value.trim() : '';
      nxCloseDialog();
      if(nxDialogCallback) nxDialogCallback(val);
    };
  }

  dlg.style.display='flex';
  setTimeout(function(){dlg.classList.add('open')},10);
  nxLockScroll();
}

function nxCloseDialog(){
  var dlg=document.getElementById('nxCustomDialog');
  if(!dlg)return;
  dlg.classList.remove('open');
  setTimeout(function(){
    dlg.style.display='none';
    nxUnlockScroll();
  },200);
}

// Avatar ve Kullanıcı Rozeti Yardımcısı (Fotoğraf Varsa Fotoğraf, Yoksa Modern Standart İkon)
var nxUserSvgIcon = '<svg viewBox="0 0 24 24" class="nx-user-icon" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>';

function nxGetAvatarHtml(isLarge){
  var avatarUrl = null;
  try{ avatarUrl = localStorage.getItem('nexusUserAvatar'); }catch(e){}
  if(avatarUrl){
    /* Runtime fallback site-head.js capture-phase error listener tarafindan
       delegated edilir; error event bubble olmadigi icin capture=true sarttir.
       Inline onerror yeniden eklenmeyelidir: eski template literal kacisi iki kere
       kacislanmali (\') idi; tek kere yazilinca uretilen site.js'te syntax hatasi
       olusuyor ve sitedeki TUM JavaScript oliyordu (olculdu: canli
       nexus-smarthome.pages.dev/assets/site.js "Unexpected string"). */
    return '<img src="' + avatarUrl + '" alt="Avatar" class="nx-avatar-photo" data-nx-avatar-fallback>';
  }
  return nxUserSvgIcon;
}

// Uygulamada değiştirilen profil fotoğrafı (nexus_user_state → nexusAvatar) sitede de
// görünsün: giriş oturumu varsa hesabın senkronlu avatar değeri çekilir ve Google
// metadata avatarının önüne geçer. Uygulama ile aynı görünüm — avatar her yerde aynı.
// Satır yoksa (kullanıcı hiç uygulamadan giriş yapmadıysa) metadata avatarı kalır;
// satır varsa ve boşsa fotoğraf kaldırılmış demektir, varsayılan ikon gösterilir.
function nxFetchSyncedAvatar(){
  try{
    if(window.nxAvatarSaving) return; // yerel kayıt sürüyor: eski uzak değer geri çekilmesin
    var pending=null;
    try{ pending=localStorage.getItem('nxAvatarPending'); }catch(e){}
    if(pending){
      var pv='';
      try{ pv=(JSON.parse(pending)||{}).v; if(typeof pv!=='string') pv=''; }catch(e){}
      nxSiteSaveAvatar(pv); // önceki kayıt buluta gidemedi: önce onu tamamla
      return;
    }
    var s=nxCloudSession();
    if(!s||!s.accessToken||!s.userId) return;
    var cfg=nxCloudConfig();
    if(!cfg.url||!cfg.anonKey) return;
    var url=cfg.url+'/rest/v1/nexus_user_state?select=value&key=eq.nexusAvatar&user_id=eq.'+encodeURIComponent(s.userId);
    fetch(url,{headers:{apikey:cfg.anonKey,Authorization:'Bearer '+s.accessToken}})
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        var now=nxCloudSession();
        if(!now||!now.userId||now.userId!==s.userId) return; // çıkış yapıldı ya da başka hesaba geçildi
        if(!rows||!rows.length) return; // hiç senkronlanmamış: metadata avatarı geçerli
        var v=(rows[0]&&typeof rows[0].value==='string')?rows[0].value:'';
        var cur=null;
        try{ cur=localStorage.getItem('nexusUserAvatar'); }catch(e){}
        if(v===cur) return;
        try{ localStorage.setItem('nexusUserAvatar', v); }catch(e){}
        nxUpdateNavAuth();
        var profileWrap=document.getElementById('nxProfileAvatarWrap');
        if(profileWrap) profileWrap.innerHTML = nxGetAvatarHtml(true);
      })
      .catch(function(){ /* çevrimdışı / erişilemedi: metadata avatarı kalır */ });
  }catch(e){}
}

// --- Sitede avatar değiştirme (uygulamadaki akışın karşılığı) -----------------
// Seçilen dosya 256px JPEG'e sıkıştırılır, yerelde uygulanır ve nexus_user_state
// (key=nexusAvatar) satırına yazılır; uygulama aynı satırdan okuduğu için avatar
// her yerde değişmiş olur. Kayıt buluta gidemezse kuyrukta bekler ve
// nxFetchSyncedAvatar bir sonraki açılışta önce onu tamamlar.
function nxSitePickAvatar(){
  var inp=document.getElementById('nxAvatarFileInput');
  if(inp) inp.click();
}

function nxSiteAvatarFile(input){
  var file=input.files&&input.files[0];
  if(!file) return;
  var reader=new FileReader();
  reader.onload=function(e){
    var raw=e.target.result;
    var img=new Image();
    img.onload=function(){
      try{
        var canvas=document.createElement('canvas');
        var maxDim=256;
        var scale=Math.min(maxDim/img.width,maxDim/img.height,1);
        canvas.width=Math.round(img.width*scale);
        canvas.height=Math.round(img.height*scale);
        var ctx=canvas.getContext('2d');
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        nxSiteApplyAvatar(canvas.toDataURL('image/jpeg',0.85));
      }catch(err){ nxSiteApplyAvatar(raw); }
    };
    img.onerror=function(){ nxSiteApplyAvatar(raw); };
    img.src=raw;
  };
  reader.readAsDataURL(file);
  input.value='';
}

function nxSiteAvatarUpsert(val){
  try{
    var s=nxCloudSession();
    if(!s||!s.accessToken||!s.userId) return Promise.resolve(false);
    var cfg=nxCloudConfig();
    if(!cfg.url||!cfg.anonKey) return Promise.resolve(false);
    return fetch(cfg.url+'/rest/v1/nexus_user_state',{
      method:'POST',
      headers:{
        apikey:cfg.anonKey,
        Authorization:'Bearer '+s.accessToken,
        'Content-Type':'application/json',
        Prefer:'resolution=merge-duplicates'
      },
      body:JSON.stringify({user_id:s.userId,key:'nexusAvatar',value:val,updated_at:new Date().toISOString()})
    }).then(function(r){ return r.ok; },function(){ return false; });
  }catch(e){ return Promise.resolve(false); }
}

function nxSiteSaveAvatar(val){
  window.nxAvatarSaving=true;
  nxSiteAvatarUpsert(val).then(function(ok){
    window.nxAvatarSaving=false;
    try{
      if(ok) localStorage.removeItem('nxAvatarPending');
      else localStorage.setItem('nxAvatarPending', JSON.stringify({v:val}));
    }catch(e){}
  });
}

function nxSiteApplyAvatar(val){
  // "Google fotoğrafına dön" YALNIZCA Google girişinden gelen fotoğrafı saklar:
  // Google hesap avatarı her zaman googleusercontent.com'da barınır. Başka bir
  // https adresi (elle atanmış metadata vb.) geri dönüş kaynağı sayılmaz, böylece
  // seçenek e-posta ile giren kullanıcılara asla görünmez.
  var cur=null;
  try{ cur=localStorage.getItem('nexusUserAvatar'); }catch(e){}
  if(cur && cur.indexOf('data:')!==0 && cur!==val && /googleusercontent.com|ggpht.com/i.test(cur)){
    try{ localStorage.setItem('nexusUserGoogleAvatar', cur); }catch(e){}
  }
  try{ localStorage.setItem('nexusUserAvatar', val); }catch(e){}
  nxSiteSaveAvatar(val);
  nxUpdateNavAuth();
  var profileWrap=document.getElementById('nxProfileAvatarWrap');
  if(profileWrap) profileWrap.innerHTML = nxGetAvatarHtml(true);
  nxSiteAvatarActions();
}

function nxSiteRevertGoogleAvatar(){
  var g=null;
  try{ g=localStorage.getItem('nexusUserGoogleAvatar'); }catch(e){}
  if(g) nxSiteApplyAvatar(g);
}

function nxSiteRemoveAvatar(){
  nxSiteApplyAvatar('');
}

function nxSiteAvatarActions(){
  var cur='';
  try{ cur=localStorage.getItem('nexusUserAvatar')||''; }catch(e){}
  var g='';
  try{ g=localStorage.getItem('nexusUserGoogleAvatar')||''; }catch(e){}
  var rev=document.getElementById('nxAvatarRevertGoogle');
  var rm=document.getElementById('nxAvatarRemove');
  if(rev) { rev.style.display = (g && cur!==g) ? '' : 'none'; rev.classList.toggle('nx-site-hidden', !(g && cur!==g)); }
  if(rm) { rm.style.display = (cur.indexOf('data:')===0) ? '' : 'none'; rm.classList.toggle('nx-site-hidden', cur.indexOf('data:')!==0); }
}

// --- Hesap e-postası değiştirme ----------------------------------------------
// Supabase Auth: yeni adrese doğrulama bağlantısı gider; bağlantı onaylanana
// kadar giriş için eski adres geçerli kalır. Eski adres yerelde saklanmaya devam
// eder (oturum hâlâ o hesabın belirteciyle çalışır).
function nxChangeEmailPrompt(){
  var isTr=document.documentElement.lang==='tr';
  var s=nxCloudSession();
  var cfg=nxCloudConfig();
  if(!s||!s.accessToken||!cfg.url||!cfg.anonKey){ nxAuthUnavailable(); return; }
  var cur='';
  try{ cur=localStorage.getItem('nexusCurrentUser')||''; }catch(e){}
  nxShowPrompt(
    isTr?'E-posta Adresini Değiştir':nxU('Change Email Address'),
    isTr
      ? ('Mevcut adres: '+(cur||'—')+'. Yeni adrese bir doğrulama bağlantısı gönderilir; bağlantıyı onaylayana kadar girişte eski adres kullanılır.')
      : ('Current address: '+(cur||'—')+'. A confirmation link will be sent to the new address; the old one keeps working for sign-in until you confirm.'),
    '',
    nxSubmitEmailChange
  );
}

function nxSubmitEmailChange(val){
  var isTr=document.documentElement.lang==='tr';
  if(!val){ nxShowAlert(isTr?'Yeni e-posta adresini girin.':nxU('Enter the new email address.'),isTr?'Eksik bilgi':nxU('Missing info'),'warning'); return; }
  if(val.indexOf('@')<1 || !/^\S+@\S+\.\S+$/.test(val)){ nxShowAlert(isTr?'Geçerli bir e-posta adresi girin.':nxU('Enter a valid email address.'),isTr?'Geçersiz adres':nxU('Invalid address'),'warning'); return; }
  var s=nxCloudSession();
  var cfg=nxCloudConfig();
  if(!s||!s.accessToken||!cfg.url||!cfg.anonKey){ nxAuthUnavailable(); return; }
  fetch(cfg.url+'/auth/v1/user',{
    method:'PUT',
    headers:{
      'apikey':cfg.anonKey,
      'Authorization':'Bearer '+s.accessToken,
      'Content-Type':'application/json'
    },
    body:JSON.stringify({email:val})
  })
  .then(function(res){
    return res.json().then(function(data){
      if(!res.ok){ throw new Error(data.msg||data.message||data.error_description||(isTr?'E-posta değiştirilemedi.':nxU('Could not change the email.'))); }
      return data;
    });
  })
  .then(function(){
    nxShowAlert(
      isTr
        ? ('Doğrulama bağlantısı '+val+' adresine gönderildi. Bağlantıya tıkladığında adresin değişir; o zamana kadar girişte eski adres geçerli kalır.')
        : ('A confirmation link was sent to '+val+'. Your address changes once you click it; until then the old address keeps working for sign-in.'),
      isTr?'Bağlantı gönderildi':nxU('Link sent'),'success');
  })
  .catch(function(err){
    var msg=String((err&&err.message)||'');
    var text=msg;
    if(/already registered|already been registered|already exists|duplicate/i.test(msg)) text=isTr?'Bu e-posta zaten bir hesaba bağlı.':nxU('That email is already registered.');
    else if(/not allowed|not authorized/i.test(msg)) text=isTr?'Bu e-posta sağlayıcısıyla kayıt yapılamıyor.':nxU('Signups with this email provider are not allowed.');
    else if(/oturum/i.test(msg)) text=isTr?'Oturum bulunamadı. Çıkış yapıp tekrar giriş yap.':nxU('Session not found. Sign out and sign in again.');
    nxShowAlert(text,isTr?'Değiştirilemedi':nxU('Not changed'),'warning');
  });
}

function nxUpdateNavAuth(){
  var user=null;
  try{user=localStorage.getItem('nexusCurrentUser');}catch(e){}
  var btn=document.getElementById('nxNavAuthBtn');
  var label=document.getElementById('nxNavAuthLabel');
  var avatarWrap=document.getElementById('nxNavAuthAvatar');
  if(!btn||!label)return;
  var isTr=document.documentElement.lang==='tr';
  if(user){
    btn.classList.add('logged-in');
    var customName=null;
    try{
      customName=localStorage.getItem('nexusUserName');
      if(customName){
        var fixed=nxFixMojibake(customName);
        if(fixed!==customName){customName=fixed;localStorage.setItem('nexusUserName',fixed);}
      }
    }catch(e){}
    var displayName = customName || user.split('@')[0];
    label.textContent = displayName;
    label.title = displayName + ' (' + user + ')';
    if(avatarWrap){
      avatarWrap.innerHTML='<div class="nx-nav-avatar">' + nxGetAvatarHtml(false) + '<span class="dot-online"></span></div>';
    }
    // Uygulamada seçilen profil fotoğrafı sitede de görünsün (senkronlu avatar).
    nxFetchSyncedAvatar();
  }else{
    btn.classList.remove('logged-in');
    label.textContent = isTr ? 'Giriş Yap' : nxU('Sign In');
    label.title = '';
    if(avatarWrap){
      avatarWrap.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 21a8 8 0 0 0-16 0"/></svg>';
    }
  }
}

function nxOpenAuthModal(){
  var m=document.getElementById('nxAuthModal');
  if(!m)return;
  var user=null;
  try{user=localStorage.getItem('nexusCurrentUser');}catch(e){}
  var formView=document.getElementById('nxAuthFormView');
  var profileView=document.getElementById('nxAuthProfileView');
  var recoveryView=document.getElementById('nxAuthRecoveryView');
  var isTr=document.documentElement.lang==='tr';
  if(recoveryView)recoveryView.style.display='none';

  if(user){
    if(formView)formView.style.display='none';
    if(profileView)profileView.style.display='flex';
    var customName=null;
    try{
      customName=localStorage.getItem('nexusUserName');
      if(customName){
        var fixed=nxFixMojibake(customName);
        if(fixed!==customName){customName=fixed;localStorage.setItem('nexusUserName',fixed);}
      }
    }catch(e){}
    var displayName = customName || user.split('@')[0];
    
    var avatarWrap=document.getElementById('nxProfileAvatarWrap');
    var nameEl=document.getElementById('nxProfileNameDisplay');
    var emailEl=document.getElementById('nxProfileEmail');
    if(avatarWrap) avatarWrap.innerHTML = nxGetAvatarHtml(true);
    if(nameEl)nameEl.textContent = displayName;
    if(emailEl)emailEl.textContent = user;
    nxSiteAvatarActions();
    
    var plusPlan = '';
    try {
      plusPlan = localStorage.getItem('nexusPlusPlan') || '';
      if (!plusPlan && window.nexusGetItem) plusPlan = window.nexusGetItem('nexusPlusPlan') || '';
    } catch (e) {}
    var plusActive = plusPlan === 'Aylık' || plusPlan === 'Yıllık';
    if (!plusActive) {
      try { plusActive = localStorage.getItem('nexusPlusActive') === 'true'; } catch (e) {}
    }
    var planTag=document.getElementById('nxProfilePlanTag');
    if(planTag){
      planTag.classList.toggle('is-free', !plusActive);
      if(!plusActive) planTag.textContent = isTr ? 'Ücretsiz' : nxU('Free');
      else if(plusPlan === 'Yıllık') planTag.textContent = isTr ? 'NEXUS+ · Yıllık' : nxU('NEXUS+ · Yearly');
      else if(plusPlan === 'Aylık') planTag.textContent = isTr ? 'NEXUS+ · Aylık' : nxU('NEXUS+ · Monthly');
      else planTag.textContent = 'NEXUS+';
    }
    var perksFree=document.getElementById('nxProfilePerksFree');
    var perksPlus=document.getElementById('nxProfilePerksPlus');
    if(perksFree)perksFree.classList.toggle('is-hidden', plusActive);
    if(perksPlus)perksPlus.classList.toggle('is-hidden', !plusActive);
    var upgrade=document.getElementById('nxProfileUpgrade');
    if(upgrade)upgrade.classList.toggle('is-hidden', plusActive);
    m.classList.add('nx-account-open');
    m.setAttribute('aria-labelledby','nxProfileNameDisplay');
  }else{
    if(formView)formView.style.display='block';
    if(profileView)profileView.style.display='none';
    m.classList.remove('nx-account-open');
    m.setAttribute('aria-labelledby','nxAuthTitle');
    var alertEl=document.getElementById('nxAuthAlert');
    if(alertEl)alertEl.style.display='none';
  }

  m.style.display='flex';
  setTimeout(function(){m.classList.add('open')},10);
  nxLockScroll();
}

function nxEditProfileName(){
  var isTr=document.documentElement.lang==='tr';
  var curName='';
  try{curName=nxFixMojibake(localStorage.getItem('nexusUserName')||'');}catch(e){}
  nxShowPrompt(
    isTr ? 'İsmi Düzenle' : nxU('Edit Display Name'),
    isTr ? 'Hesabınız için görünecek yeni bir isim girin:' : nxU('Enter your new display name:'),
    curName,
    function(newName){
      if(!newName)return;
      try{localStorage.setItem('nexusUserName', nxFixMojibake(newName));}catch(e){}
      nxUpdateNavAuth();
      nxOpenAuthModal();
    }
  );
}

// cloud-config.js CI'da üretilir; değer yoksa ağa gitmek yerine nedeni söylenir.
/* Bulut adresi + anonim anahtar build çıktısına gömülmez; sayfa /assets/cloud-config.js
   üzerinden gelir (gitignore'dur, CI/site yayınıda üretilir). Yoksa auth 'unavailable' der. */
function nxCloudConfig(){
  var c = (typeof window !== 'undefined' && window.NEXUS_CLOUD) || {};
  return { url: c.url || '', anonKey: c.anonKey || '' };
}
function nxAuthUnavailableMsg(){
  var isTr=document.documentElement.lang==='tr';
  return isTr?'Hesap işlemleri bu sürümde kapalı (bulut yapılandırması yok). Uygulamayı indirip oradan giriş yapabilirsin.':nxU('Account actions are off in this build (no cloud config). Download the app and sign in there.');
}
function nxAuthUnavailable(){
  var isTr=document.documentElement.lang==='tr';
  nxShowAlert(nxAuthUnavailableMsg(),isTr?'Kullanımda değil':nxU('Not available'),'warning');
}

function nxSendPasswordReset(){
  var isTr=document.documentElement.lang==='tr';
  var user=null;
  try{user=localStorage.getItem('nexusCurrentUser');}catch(e){}
  if(!user)return;
  var SUPABASE_URL=nxCloudConfig().url;
  var SUPABASE_KEY=nxCloudConfig().anonKey;
  if(!SUPABASE_URL||!SUPABASE_KEY){nxAuthUnavailable();return;}
  return fetch(SUPABASE_URL+'/auth/v1/recover?redirect_to='+encodeURIComponent(window.location.origin+window.location.pathname),{
    method:'POST',
    headers:{'apikey':SUPABASE_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({email:user})
  })
  .then(function(res){
    if(!res.ok)throw new Error('Recovery email rejected');
    nxShowAlert(
      isTr ? 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi ('+user+').' : nxU('Password reset link sent to your email ({0}).').replace('{0}',user),
      isTr ? 'Bağlantı Gönderildi' : nxU('Reset Link Sent'),
      'success'
    );
  })
  .catch(function(){
    nxShowAlert(
      isTr ? 'Şifre sıfırlama e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin.' : nxU('Could not send reset email. Please try again later.'),
      isTr ? 'Hata' : nxU('Error'),
      'warning'
    );
  });
}

function nxCloseAuthModal(){
  var m=document.getElementById('nxAuthModal');
  if(!m)return;
  var recoveryView=document.getElementById('nxAuthRecoveryView');
  if(recoveryView && recoveryView.style.display!=='none'){
    recoveryView.style.display='none';
    nxRecoveryToken=null;nxRecoveryRefresh=null;nxRecoveryEmail='';nxRecoveryImage=null;nxRecoveryUserId='';
  }
  m.classList.remove('open');
  setTimeout(function(){
    m.style.display='none';
    nxUnlockScroll();
  },250);
}

function nxToggleAuthMode(){
  var isTr=document.documentElement.lang==='tr';
  var title=document.getElementById('nxAuthTitle');
  var sub=document.getElementById('nxAuthSubtitle');
  var submitBtn=document.getElementById('nxAuthSubmitBtn');
  var switchPrompt=document.getElementById('nxAuthSwitchPrompt');
  var alertEl=document.getElementById('nxAuthAlert');
  if(alertEl)alertEl.style.display='none';

  if(nxAuthMode==='login'){
    nxAuthMode='signup';
    if(title)title.textContent=isTr?'Yeni Hesap Oluştur':nxU('Create Account');
    if(sub)sub.textContent=isTr?'Evini tek merkezden yönetmek için hemen ücretsiz kaydol.':nxU('Sign up free to control your home with zero lock-in.');
    if(submitBtn)submitBtn.innerHTML='<span>'+(isTr?'Kayıt Ol':nxU('Sign Up'))+'</span>';
    if(switchPrompt)switchPrompt.textContent=isTr?'Zaten hesabınız var mı? Giriş Yap':nxU('Already have an account? Sign In');
  }else{
    nxAuthMode='login';
    if(title)title.textContent=isTr?'Tekrar Hoş Geldin':nxU('Welcome Back');
    if(sub)sub.textContent=isTr?'Evini tek merkezden yönetmek için giriş yap.':nxU('Sign in to manage your smart home.');
    if(submitBtn)submitBtn.innerHTML='<span>'+(isTr?'Giriş Yap':nxU('Sign In'))+'</span>';
    if(switchPrompt)switchPrompt.textContent=isTr?'Hesabın yok mu? Yeni Hesap Oluştur':nxU("Don't have an account? Sign up");
  }
}

function nxTogglePwVisible(){
  var input=document.getElementById('nxAuthPassword');
  var iconEl=document.getElementById('nxPwEyeIcon');
  if(!input||!iconEl)return;
  if(input.type==='password'){
    input.type='text';
    iconEl.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  }else{
    input.type='password';
    iconEl.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/></svg>';
  }
}

// Hosted site OAuth: app/Desktop akışından ayrı bu paket için de aynı fail-closed kuralları.
// JWT decode yalnızca cross-check'tir; oturum/parola yazmanın kanıtı exact Bearer GET sonucudur.
function nxOAuthError(code,message){
  var error=new Error(message||code);
  error.code=code;
  return error;
}
function nxOAuthRandomState(){
  try{
    var cryptoObj=(typeof window!=='undefined'&&window.crypto)||(typeof crypto!=='undefined'?crypto:null);
    if(!cryptoObj||typeof cryptoObj.getRandomValues!=='function'||typeof btoa!=='function')return '';
    var bytes=new Uint8Array(32);
    cryptoObj.getRandomValues(bytes);
    var binary='';
    for(var i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
    return btoa(binary).split('+').join('-').split('/').join('_').replace(/=+$/,'');
  }catch(e){return '';}
}
function nxOAuthStoreState(state){
  if(!state)return false;
  var raw=JSON.stringify({value:state,at:Date.now()});
  try{
    localStorage.setItem('nexusSiteOAuthState',raw);
    return localStorage.getItem('nexusSiteOAuthState')===raw;
  }catch(e){return false;}
}
// await ÖNCESİ synchronous read+remove: mismatch/replay de saklanan state'i tüketir.
function nxOAuthConsumeState(expected){
  var raw=null;
  try{
    raw=localStorage.getItem('nexusSiteOAuthState');
    localStorage.removeItem('nexusSiteOAuthState');
  }catch(e){return false;}
  if(!raw||!expected)return false;
  try{
    var record=JSON.parse(raw);
    var at=record&&Number(record.at);
    var age=Date.now()-at;
    return !!(record&&typeof record.value==='string'&&record.value===expected&&isFinite(at)&&age>=0&&age<=600000);
  }catch(e){return false;}
}
function nxOAuthUrlWithState(url,state){
  var value=String(url||'');
  var hashIdx=value.indexOf('#');
  var hash=hashIdx>=0?value.slice(hashIdx):'';
  var base=hashIdx>=0?value.slice(0,hashIdx):value;
  var queryIdx=base.indexOf('?');
  var path=queryIdx>=0?base.slice(0,queryIdx):base;
  var params=new URLSearchParams(queryIdx>=0?base.slice(queryIdx+1):'');
  params.delete('nx_state');
  params.append('nx_state',state);
  return path+'?'+params.toString()+hash;
}
function nxOAuthCallbackKeys(){
  return {
    access_token:1,refresh_token:1,expires_in:1,expires_at:1,token_type:1,
    provider_token:1,provider_refresh_token:1,type:1,code:1,error:1,error_code:1,
    error_description:1,nx_state:1
  };
}
function nxOAuthSecurityKeys(){
  return ['access_token','refresh_token','expires_in','expires_at','token_type','type','code','error','error_code','error_description','provider_token','provider_refresh_token','nx_state'];
}
function nxOAuthUnique(values){
  var out=[];
  for(var i=0;i<values.length;i++)if(out.indexOf(values[i])===-1)out.push(values[i]);
  return out;
}
function nxOAuthCallbackPresent(){
  // site.js her pazarlama sayfasında çalışır: sıradan type/code parametreleri OAuth sayılmaz.
  var markers=['access_token','error','error_description','error_code','nx_state'];
  var query=new URLSearchParams(String(window.location.search||'').replace(/^[?]/,''));
  var hash=new URLSearchParams(String(window.location.hash||'').replace(/^#/,''));
  for(var i=0;i<markers.length;i++){
    if(query.getAll(markers[i]).length||hash.getAll(markers[i]).length)return true;
  }
  return false;
}
function nxOAuthReadCallback(){
  var queryRaw=String(window.location.search||'').replace(/^[?]/,'');
  var hashRaw=String(window.location.hash||'').replace(/^#/,'');
  var query=new URLSearchParams(queryRaw);
  var hash=new URLSearchParams(hashRaw);
  var keys=nxOAuthSecurityKeys();
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    var values=query.getAll(key).concat(hash.getAll(key));
    if(nxOAuthUnique(values).length>1){
      throw nxOAuthError(key==='nx_state'?'oauth_state_invalid':'oauth_callback_invalid','Conflicting OAuth callback parameters');
    }
  }
  var merged=new URLSearchParams(queryRaw);
  hash.forEach(function(value,key){merged.append(key,value);});
  return {params:merged,query:query,hash:hash};
}
function nxOAuthCleanComponent(raw){
  var params=new URLSearchParams(String(raw||'').replace(/^[?#]/,''));
  var keys=nxOAuthCallbackKeys();
  Object.keys(keys).forEach(function(key){params.delete(key);});
  return params.toString();
}
function nxOAuthCleanLocation(){
  if(typeof history==='undefined'||!history.replaceState)return null;
  try{
    var search=nxOAuthCleanComponent(window.location.search);
    var hash=nxOAuthCleanComponent(window.location.hash);
    var url=String(window.location.pathname||'/')+(search?'?'+search:'')+(hash?'#'+hash:'');
    history.replaceState(null,'',url);
    return url;
  }catch(e){return null;}
}
function nxOAuthCaptureImage(){
  var keys=['nexusCurrentUser','nexus_cloud_session','nexusUserName','nexusUserAvatar'];
  var image=[];
  try{
    for(var i=0;i<keys.length;i++)image.push({key:keys[i],value:localStorage.getItem(keys[i])});
    return image;
  }catch(e){return null;}
}
function nxOAuthImageMatches(image){
  if(!image)return false;
  try{
    for(var i=0;i<image.length;i++){
      if(localStorage.getItem(image[i].key)!==image[i].value)return false;
    }
    return true;
  }catch(e){return false;}
}
function nxOAuthUserForToken(access,cfg){
  if(!access||!cfg||!cfg.url||!cfg.anonKey)return Promise.reject(nxOAuthError('oauth_identity_mismatch','OAuth cloud configuration is missing'));
  return fetch(cfg.url+'/auth/v1/user',{
    method:'GET',
    headers:{'apikey':cfg.anonKey,'Authorization':'Bearer '+access,'Accept':'application/json'}
  }).then(function(res){
    return res.json().catch(function(){return {};}).then(function(user){
      if(!res.ok||!user||!user.id)throw nxOAuthError('oauth_identity_mismatch','Bearer token was not accepted by the server');
      var claims=nxDecodeJwt(access);
      if(!claims||!claims.sub||String(claims.sub)!==String(user.id)){
        throw nxOAuthError('oauth_identity_mismatch','Bearer token identity does not match the server user');
      }
      return user;
    });
  });
}
// Önce entry image hâlâ güncel mi diye bakar; yazma hatasında yalnız kendi journal kayıtlarını
// best-effort geri alır. localStorage compare-and-set atomikliği ayrı bilinen platform sınırıdır.
function nxOAuthWriteSession(user,access,refresh,image,fallbackEmail){
  if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','OAuth session changed before the write');
  var meta=(user&&user.user_metadata)||{};
  var email=String((user&&user.email)||fallbackEmail||'');
  var name=String(meta.full_name||meta.name||'');
  var avatar=String(meta.avatar_url||meta.picture||'');
  var session=JSON.stringify({accessToken:access,refreshToken:refresh||'',userId:user.id,email:email});
  var writes=[
    {key:'nexusCurrentUser',value:email||null},
    {key:'nexusUserName',value:name?nxFixMojibake(name):null},
    {key:'nexusUserAvatar',value:avatar||null},
    {key:'nexus_cloud_session',value:session}
  ];
  var journal=[];
  try{
    for(var i=0;i<writes.length;i++){
      var item=writes[i];
      var record={key:item.key,before:localStorage.getItem(item.key),after:null};
      record.after=record.before;
      journal.push(record);
      if(item.value===null)localStorage.removeItem(item.key);
      else localStorage.setItem(item.key,item.value);
      record.after=localStorage.getItem(item.key);
      if(record.after!==item.value)throw nxOAuthError('oauth_storage_conflict','OAuth storage write could not be verified');
    }
  }catch(error){
    for(var j=journal.length-1;j>=0;j--){
      var entry=journal[j];
      try{
        if(localStorage.getItem(entry.key)!==entry.after)continue;
        if(entry.before===null)localStorage.removeItem(entry.key);
        else localStorage.setItem(entry.key,entry.before);
      }catch(ignore){}
    }
    throw error;
  }
  return JSON.parse(session);
}
function nxOAuthConfirm(type){
  var isTr=document.documentElement.lang==='tr';
  var message=isTr?'Bu e-posta bağlantısı doğrulanıp NEXUS hesabınızda işlem açacak. Bu bağlantıyı siz istediniz ve devam etmek istiyor musunuz?':nxU('This email link will be validated and open a NEXUS account action. Did you request this link and do you want to continue?');
  if(type==='invite')message=isTr?'Bu davet bağlantısı doğrulanıp zorunlu parola kurulumunu açacak. Devam etmek istiyor musunuz?':nxU('This invite link will be validated and open the required password setup. Do you want to continue?');
  else if(type==='recovery')message=isTr?'Bu bağlantı doğrulanıp parola sıfırlama ekranını açacak. Bu sıfırlamayı siz istediniz ve devam etmek istiyor musunuz?':nxU('This link will be validated and open password reset. Did you request this reset and do you want to continue?');
  else if(type==='email_change')message=isTr?'Bu bağlantı e-posta adresi değişikliğini onaylayıp NEXUS hesabında yeni bir oturum açacak. Devam etmek istiyor musunuz?':nxU('This link will confirm the email change and open a new NEXUS session. Do you want to continue?');
  try{return typeof window.confirm==='function'&&window.confirm(message)===true;}catch(e){return false;}
}
function nxOAuthShowError(error){
  var isTr=document.documentElement.lang==='tr';
  var code=String((error&&error.code)||'');
  var message=isTr?'Oturum bağlantısı doğrulanamadı. Lütfen yeniden deneyin.':nxU('The sign-in link could not be validated. Please try again.');
  if(code==='oauth_state_invalid'||code==='oauth_identity_mismatch')message=isTr?'Oturum bağlantısı geçersiz, süresi dolmuş veya zaten kullanılmış. Yeniden deneyin.':nxU('This sign-in link is invalid, expired or already used. Please try again.');
  else if(code==='oauth_state_conflict'||code==='oauth_storage_conflict')message=isTr?'Hesap oturumu başka bir sekmede değişti. Lütfen tekrar deneyin.':nxU('The account session changed in another tab. Please try again.');
  else if(code==='oauth_cleanup_failed')message=isTr?'Bağlantı adres çubuğundan temizlenemedi; oturum açılmadı. Sayfayı yenileyip tekrar deneyin.':nxU('The link could not be removed from the address bar, so no session was opened. Reload the page and try again.');
  nxShowAlert(message,isTr?'Hata':nxU('Error'),'warning');
}
function nxHandleOAuthCallback(){
  // Before-image state/confirm/cleanup ÖNCESİ entry'de alınır; response-first yeni hesap absorb edilmez.
  var image=nxOAuthCaptureImage();
  if(!nxOAuthCallbackPresent())return Promise.resolve(null);
  var callback;
  try{callback=nxOAuthReadCallback();}catch(error){
    nxOAuthConsumeState('');
    nxOAuthCleanLocation();
    nxOAuthShowError(error);
    return Promise.resolve(null);
  }
  var params=callback.params;
  if(!image){
    nxOAuthCleanLocation();
    nxOAuthShowError(nxOAuthError('oauth_storage_conflict','OAuth storage is unavailable'));
    return Promise.resolve(null);
  }
  var access=params.get('access_token')||'';
  if(!access){
    var callbackState=params.get('nx_state')||'';
    var hasError=!!(params.get('error_description')||params.get('error')||params.get('error_code'));
    if(callbackState&&!nxOAuthConsumeState(callbackState)){
      nxOAuthCleanLocation();
      nxOAuthShowError(nxOAuthError('oauth_state_invalid','OAuth error state is invalid or already used'));
      return Promise.resolve(null);
    }
    // State'siz hata pending provider state'i yakmaz; ham error metni genuine NEXUS dialogunda
    // saldırgan metni olarak yansıtılmaz. Yalnız lokalize genel hata gösterilir.
    nxOAuthCleanLocation();
    if(hasError||callbackState)nxOAuthShowError(nxOAuthError(hasError?'oauth_callback_invalid':'oauth_state_invalid','OAuth callback returned an error'));
    return Promise.resolve(null);
  }
  var type=String(params.get('type')||'').toLowerCase();
  var state=params.get('nx_state')||'';
  var refresh=params.get('refresh_token')||'';
  var stateless=['signup','magiclink','email','email_change','invite','recovery'].indexOf(type)>=0;
  if(state||!stateless){
    // Provider/no-type/unknown type state'siz kabul edilmez; consume karşılaştırmadan önce remove yapar.
    if(!nxOAuthConsumeState(state)){
      nxOAuthCleanLocation();
      nxOAuthShowError(nxOAuthError('oauth_state_invalid','OAuth state is invalid or already used'));
      return Promise.resolve(null);
    }
  }else if(!nxOAuthConfirm(type)){
    // Relabel edilmiş provider token'ı da type etiketiyle muaf tutulmaz; confirm zorunludur.
    nxOAuthCleanLocation();
    return Promise.resolve(null);
  }
  var cleaned=nxOAuthCleanLocation();
  if(cleaned===null){
    nxOAuthShowError(nxOAuthError('oauth_cleanup_failed','OAuth callback URL could not be cleaned'));
    return Promise.resolve(null);
  }
  if(!nxOAuthImageMatches(image)){
    nxOAuthShowError(nxOAuthError('oauth_state_conflict','OAuth session changed during callback cleanup'));
    return Promise.resolve(null);
  }
  var cfg=nxCloudConfig();
  if(!cfg.url||!cfg.anonKey){nxAuthUnavailable();return Promise.resolve(null);}
  if(type==='invite'||type==='recovery'){
    // Davet/kurtarma session YAZMAZ; exact Bearer GET + sub cross-check sonrası zorunlu parola formu açar.
    return nxOAuthUserForToken(access,cfg).then(function(user){
      if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','OAuth session changed during validation');
      nxRecoveryToken=access;
      nxRecoveryRefresh=refresh;
      nxRecoveryEmail=String(user.email||'');
      nxRecoveryImage=image;
      nxRecoveryUserId=String(user.id);
      nxShowRecovery();
      return null;
    }).catch(function(error){nxOAuthShowError(error);return null;});
  }
  return nxOAuthUserForToken(access,cfg).then(function(user){
    if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','OAuth session changed during validation');
    nxOAuthWriteSession(user,access,refresh,image,'');
    nxUpdateNavAuth();
    if(type==='signup'||type==='magiclink'||type==='email'||type==='email_change'){
      var isTr=document.documentElement.lang==='tr';
      nxShowAlert(isTr?'E-posta adresiniz doğrulandı ve giriş yapıldı.':nxU('Your email is verified and you are signed in.'),isTr?'Giriş Yapıldı':nxU('Sign In'),'success');
    }
    return user;
  }).catch(function(error){nxOAuthShowError(error);return null;});
}

function nxGoogleLogin(){
  var cfg=nxCloudConfig();
  if(!cfg.url||!cfg.anonKey){nxAuthUnavailable();return;}
  var state=nxOAuthRandomState();
  if(!state||!nxOAuthStoreState(state)){
    var isTr=document.documentElement.lang==='tr';
    nxShowAlert(isTr?'Güvenli oturum bu tarayıcıda başlatılamadı. Lütfen tekrar deneyin.':nxU('Secure sign-in could not be started in this browser. Please try again.'),isTr?'Hata':nxU('Error'),'warning');
    return;
  }
  var redir=nxOAuthUrlWithState(window.location.origin+window.location.pathname,state);
  window.location.href=cfg.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(redir);
}

function nxForgotPassword(){
  var isTr=document.documentElement.lang==='tr';
  var email=(document.getElementById('nxAuthEmail').value||'').trim();
  nxShowPrompt(
    isTr ? 'Şifremi Unuttum' : nxU('Forgot Password'),
    isTr ? 'Şifre sıfırlama bağlantısı gönderilecek e-posta adresinizi girin:' : nxU('Enter your email address to receive a password reset link:'),
    email,
    function(inputEmail){
      if(!inputEmail)return;
      var alertEl=document.getElementById('nxAuthAlert');
      var SUPABASE_URL=nxCloudConfig().url;
      var SUPABASE_KEY=nxCloudConfig().anonKey;
      if(!SUPABASE_URL||!SUPABASE_KEY){if(alertEl){alertEl.textContent=nxAuthUnavailableMsg();alertEl.style.display='block';}return;}
      return fetch(SUPABASE_URL+'/auth/v1/recover?redirect_to='+encodeURIComponent(window.location.origin+window.location.pathname),{
        method:'POST',
        headers:{'apikey':SUPABASE_KEY,'Content-Type':'application/json'},
        body:JSON.stringify({email:inputEmail})
      })
      .then(function(res){
        if(!res.ok)throw new Error('Recovery email rejected');
        nxShowAlert(
          isTr ? 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi ('+inputEmail+').' : nxU('Password reset link sent to your email ({0}).').replace('{0}',inputEmail),
          isTr ? 'Bağlantı Gönderildi' : nxU('Reset Link Sent'),
          'success'
        );
      })
      .catch(function(){
        nxShowAlert(
          isTr ? 'Şifre sıfırlama e-postası gönderilemedi.' : nxU('Could not send reset email.'),
          isTr ? 'Hata' : nxU('Error'),
          'warning'
        );
      });
    }
  );
}

/* ---------- Şifre sıfırlama bağlantısı (site köküne dönen recovery akışı) ----------
   Supabase bağlantısı #access_token=…&type=recovery ile döner. Token oturum olarak
   yazılmaz; kullanıcı yeni şifresini kaydedince oturum açılır. */
var nxRecoveryToken=null;
var nxRecoveryRefresh=null;
var nxRecoveryEmail='';
var nxRecoveryImage=null;
var nxRecoveryUserId='';

function nxShowRecovery(){
  var m=document.getElementById('nxAuthModal');
  var formView=document.getElementById('nxAuthFormView');
  var profileView=document.getElementById('nxAuthProfileView');
  var recoveryView=document.getElementById('nxAuthRecoveryView');
  if(!m||!recoveryView)return;
  if(formView)formView.style.display='none';
  if(profileView)profileView.style.display='none';
  recoveryView.style.display='block';
  m.classList.remove('nx-account-open');
  m.setAttribute('aria-labelledby','nxRecoveryTitle');
  var emailEl=document.getElementById('nxRecoveryEmail');
  if(emailEl)emailEl.textContent=nxRecoveryEmail||'';
  var alertEl=document.getElementById('nxRecoveryAlert');
  if(alertEl)alertEl.style.display='none';
  m.style.display='flex';
  setTimeout(function(){m.classList.add('open')},10);
  nxLockScroll();
}

function nxSubmitRecovery(e){
  e.preventDefault();
  var isTr=document.documentElement.lang==='tr';
  var a=(document.getElementById('nxRecoveryPassword')||{}).value||'';
  var b=(document.getElementById('nxRecoveryPassword2')||{}).value||'';
  var btn=document.getElementById('nxRecoverySubmitBtn');
  var alertEl=document.getElementById('nxRecoveryAlert');
  var cfg=nxCloudConfig();
  var token=nxRecoveryToken;
  var refresh=nxRecoveryRefresh;
  var image=nxRecoveryImage||nxOAuthCaptureImage();
  var expectedUserId=String(nxRecoveryUserId||'');

  function fail(msg){
    if(alertEl){alertEl.textContent=msg;alertEl.style.display='block';}
  }
  if(!token){fail(isTr?'Sıfırlama bağlantısı geçersiz. Yeni bir bağlantı isteyin.':nxU('This reset link is invalid. Please request a new one.'));return;}
  if(a.length<6){fail(isTr?'Şifre en az 6 karakter olmalıdır.':nxU('Password must be at least 6 characters.'));return;}
  if(a!==b){fail(isTr?'Şifreler eşleşmiyor.':nxU('Passwords do not match.'));return;}
  if(!cfg.url||!cfg.anonKey){fail(nxAuthUnavailableMsg());return;}
  if(!image){fail(isTr?'Oturum depolaması okunamıyor. Bağlantıyı yeniden açın.':nxU('The sign-in link could not be validated. Please try again.'));return;}

  var origText=btn?btn.innerHTML:'';
  if(btn){btn.disabled=true;btn.innerHTML=isTr?'Kaydediliyor…':nxU('Saving…');}
  if(alertEl)alertEl.style.display='none';
  var validatedUser=null;
  var putAttempted=false;
  var putRejected=false;
  var passwordUpdated=false;

  // Parola PUT ÖNCESİ exact Bearer GET + sub cross-check; session yazmadan ÖNCE PUT sonrası yeniden GET.
  return nxOAuthUserForToken(token,cfg).then(function(user){
    validatedUser=user;
    if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','Recovery session changed before password write');
    putAttempted=true;
    return fetch(cfg.url+'/auth/v1/user',{
      method:'PUT',
      headers:{
        'apikey':cfg.anonKey,
        'Authorization':'Bearer '+token,
        'Content-Type':'application/json'
      },
      body:JSON.stringify({password:a})
    });
  })
  .then(function(res){
    if(res.ok)passwordUpdated=true;
    else putRejected=true;
    return res.json().catch(function(){return {};}).then(function(data){
      if(!res.ok)throw new Error(data.msg||data.message||data.error_description||(isTr?'Şifre kaydedilemedi.':nxU('Could not save the password.')));
      return data;
    });
  })
  .then(function(){return nxOAuthUserForToken(token,cfg);})
  .then(function(user){
    if(validatedUser&&String(user.id)!==String(validatedUser.id))throw nxOAuthError('oauth_identity_mismatch','Recovery identity changed during password setup');
    if(expectedUserId&&String(user.id)!==expectedUserId)throw nxOAuthError('oauth_identity_mismatch','Recovery identity does not match the validated callback');
    nxOAuthWriteSession(user,token,refresh,image,nxRecoveryEmail);
    if(btn){btn.disabled=false;btn.innerHTML=origText;}
    nxRecoveryToken=null;nxRecoveryRefresh=null;nxRecoveryEmail='';nxRecoveryImage=null;nxRecoveryUserId='';
    nxCloseAuthModal();
    nxUpdateNavAuth();
    nxShowAlert(
      isTr?'Şifreniz güncellendi ve hesabınıza giriş yapıldı.':nxU('Your password has been updated and you are signed in.'),
      isTr?'Şifre Güncellendi':nxU('Password Updated'),
      'success'
    );
    return user;
  })
  .catch(function(err){
    if(btn){btn.disabled=false;btn.innerHTML=origText;}
    if(passwordUpdated){
      fail(isTr?'Şifreniz güncellendi; ancak oturum açılamadı. Lütfen yeni şifrenizle giriş yapın.':nxU('Your password was updated, but the session could not be opened. Please sign in with your new password.'));
      return null;
    }
    if(putAttempted&&!putRejected){
      fail(isTr?'Şifre güncellemesinin sonucu doğrulanamadı. Yeni şifrenizle giriş yapmayı deneyin; eski şifreniz hâlâ çalışıyorsa yeni bir bağlantı isteyin.':nxU('The password update result could not be confirmed. Try signing in with the new password; if the old password still works, request a new link.'));
      return null;
    }
    var code=String((err&&err.code)||'');
    var msg=String((err&&err.message)||'');
    if(code==='oauth_state_conflict'||code==='oauth_storage_conflict')msg=isTr?'Hesap oturumu başka bir sekmede değişti. Bağlantıyı yeniden açıp tekrar deneyin.':nxU('The account session changed in another tab. Please try again.');
    else if(code==='oauth_identity_mismatch')msg=isTr?'Bağlantı sunucudaki hesapla eşleşmiyor. Yeni bir bağlantı isteyin.':nxU('This sign-in link is invalid, expired or already used. Please try again.');
    else if(/expired|invalid|jwt/i.test(msg))msg=isTr?'Bağlantının süresi dolmuş. Yeni bir sıfırlama bağlantısı isteyin.':nxU('This link has expired. Please request a new reset link.');
    else if(/same|different/i.test(msg))msg=isTr?'Yeni şifre eskisinden farklı olmalı.':nxU('The new password must be different from the old one.');
    fail(msg||(isTr?'Şifre kaydedilemedi.':nxU('Could not save the password.')));
    return null;
  });
}

function nxSubmitAuth(e){
  e.preventDefault();
  var image=nxOAuthCaptureImage();
  var isTr=document.documentElement.lang==='tr';
  var email=(document.getElementById('nxAuthEmail').value||'').trim();
  var pass=document.getElementById('nxAuthPassword').value||'';
  var btn=document.getElementById('nxAuthSubmitBtn');
  var alertEl=document.getElementById('nxAuthAlert');

  if(!email||!pass)return;

  btn.disabled=true;
  var origText=btn.innerHTML;
  btn.innerHTML=isTr?'İşleniyor…':nxU('Processing…');
  if(alertEl)alertEl.style.display='none';

  var cfg=nxCloudConfig();
  var SUPABASE_URL=cfg.url;
  var SUPABASE_KEY=cfg.anonKey;
  if(!SUPABASE_URL||!SUPABASE_KEY){
    btn.disabled=false;btn.innerHTML=origText;
    if(alertEl){alertEl.textContent=nxAuthUnavailableMsg();alertEl.style.display='block';}
    return;
  }

  var endpoint=nxAuthMode==='signup'
    ? SUPABASE_URL+'/auth/v1/signup?redirect_to='+encodeURIComponent(window.location.origin+window.location.pathname)
    : SUPABASE_URL+'/auth/v1/token?grant_type=password';

  return fetch(endpoint,{
    method:'POST',
    headers:{
      'apikey':SUPABASE_KEY,
      'Content-Type':'application/json'
    },
    body:JSON.stringify({email:email,password:pass})
  })
  .then(function(res){
    return res.json().catch(function(){return {};}).then(function(data){
      if(!res.ok)throw new Error(data.error_description||data.msg||data.message||'İşlem başarısız');
      return data;
    });
  })
  .then(function(data){
    if(!data.access_token){
      /* E-posta doğrulaması açık: oturum yok. Kullanıcıyı giriş yapmış gibi
         göstermek yanıltıcıydı; doğrulama bağlantısına yönlendiriyoruz. */
      btn.disabled=false;btn.innerHTML=origText;
      nxShowAlert(
        isTr ? 'Kayıt alındı. Giriş yapabilmek için e-posta adresinize gönderilen doğrulama bağlantısına tıklayın.' : nxU('Account created. Click the verification link we sent to your email to sign in.'),
        isTr ? 'E-postanızı Kontrol Edin' : nxU('Check Your Email'),
        'success'
      );
      return null;
    }
    if(!image)throw nxOAuthError('oauth_storage_conflict','OAuth storage is unavailable');
    // Grant yanıtı tek başına yerel session kanıtı değildir: exact Bearer GET + sub cross-check.
    return nxOAuthUserForToken(data.access_token,cfg).then(function(user){
      nxOAuthWriteSession(user,data.access_token,data.refresh_token||'',image,email);
      btn.disabled=false;btn.innerHTML=origText;
      nxUpdateNavAuth();
      nxOpenAuthModal();
      return user;
    });
  })
  .catch(function(err){
    btn.disabled=false;
    btn.innerHTML=origText;
    if(alertEl){
      var code=String((err&&err.code)||'');
      var msg=String((err&&err.message)||'');
      if(code==='oauth_state_conflict'||code==='oauth_storage_conflict'){
        msg=isTr?'Hesap oturumu başka bir sekmede değişti. Lütfen tekrar deneyin.':nxU('The account session changed in another tab. Please try again.');
      }else if(code==='oauth_identity_mismatch'){
        msg=isTr?'Oturum belirteci sunucudaki hesapla eşleşmiyor. Lütfen tekrar giriş yapın.':nxU('This sign-in link is invalid, expired or already used. Please try again.');
      }else if(/invalid login credentials/i.test(msg)){
        msg=isTr?'E-posta adresi veya şifre hatalı.':nxU('Invalid email or password.');
      }else if(/already registered/i.test(msg)){
        msg=isTr?'Bu e-posta adresi zaten kayıtlı. Lütfen giriş yapın.':nxU('This email is already registered. Please sign in.');
      }else if(/Password should be at least/i.test(msg)){
        msg=isTr?'Şifre en az 6 karakter olmalıdır.':nxU('Password must be at least 6 characters.');
      }
      alertEl.textContent=msg;
      alertEl.style.display='block';
    }
    return null;
  });
}

function nxSignOut(){
  try{
    localStorage.removeItem('nexusCurrentUser');
    localStorage.removeItem('nexusUserName');
    localStorage.removeItem('nexusUserAvatar');
    localStorage.removeItem('nexus_cloud_session');
  }catch(e){}
  nxUpdateNavAuth();
  nxCloseAuthModal();
}

// Fiyatlandırma: Aylık / Yıllık geçişi
// Rakamlar ve indirim oranı build'de PRICES'tan enjekte edilir (tek kaynak cloud-sync.js);
// elle yazılan fiyatlar zam geldiğinde yalan söylüyordu. site.js tek dosya olduğu için
// para birimi sayfanın dilinden seçilir (TR → TL, diğerleri → USD; cloud-sync.js de öyle yapıyor).
var NX_BILLING = {"tr":{"price":{"monthly":"₺499,99","yearly":"₺3.999,99","perMonthOfYear":"₺333,33","familyYearly":"₺5.999,99"},"save":33},"en":{"price":{"monthly":"$11.99","yearly":"$89.99","perMonthOfYear":"$7.50","familyYearly":"$134.99"},"save":37}};
function nxSetBilling(period){
  var isYearly=period==='yearly';
  var btnM=document.getElementById('billingMonthly');
  var btnY=document.getElementById('billingYearly');
  if(btnM)btnM.classList.toggle('active',!isYearly);
  if(btnY)btnY.classList.toggle('active',isYearly);

  var isTr=document.documentElement.lang==='tr';
  var bundle=NX_BILLING[isTr?'tr':'en'];
  var priceVal=document.getElementById('planPriceVal');
  var periodVal=document.getElementById('planPeriodVal');
  var priceNote=document.getElementById('planPriceNote');
  var cta=document.getElementById('nexusPlusCta');

  if(isYearly){
    if(priceVal)priceVal.textContent=bundle.price.perMonthOfYear;
    if(periodVal)periodVal.textContent=isTr?'/ay, yıllık':nxU('/mo, billed yearly');
    if(priceNote)priceNote.textContent=isTr
      ? ('Yıllık ' + bundle.price.yearly + ' olarak faturalandırılır (%' + bundle.save + ' tasarruf)')
      : nxU('Billed as {0}/yr (Save {1}%)').replace('{0}', bundle.price.yearly).replace('{1}', bundle.save);
    if(cta){
      cta.dataset.plan=isYearly?cta.dataset.yearlyPlan:cta.dataset.monthlyPlan;
      if(cta.dataset.yearlyUrl && isYearly)cta.href=cta.dataset.yearlyUrl;
      if(cta.dataset.yearlyLabel && isYearly)cta.textContent=cta.dataset.yearlyLabel;
      if(cta.dataset.monthlyLabel && !isYearly)cta.textContent=cta.dataset.monthlyLabel;
    }
  }else{
    if(priceVal)priceVal.textContent=bundle.price.monthly;
    if(periodVal)periodVal.textContent=isTr?'/ay':nxU('/mo');
    if(priceNote)priceNote.textContent=isTr?'Aylık faturalandırma':nxU('Billed monthly');
    if(cta){
      cta.dataset.plan=cta.dataset.monthlyPlan;
      if(cta.dataset.monthlyUrl)cta.href=cta.dataset.monthlyUrl;
      if(cta.dataset.monthlyLabel)cta.textContent=cta.dataset.monthlyLabel;
    }
  }
}

function nxOpenCheckout(e){
  var cta=document.getElementById('nexusPlusCta');
  if(!cta) return true;
  var yearly=document.getElementById('billingYearly');
  var isYearly=yearly && yearly.classList.contains('active');
  var url = isYearly ? (cta.dataset.yearlyUrl || ('https://whop.com/checkout/' + cta.dataset.yearlyPlan))
                     : (cta.dataset.monthlyUrl || ('https://whop.com/checkout/' + (cta.dataset.plan || cta.dataset.monthlyPlan)));
  if(url){
    if(e && e.preventDefault) e.preventDefault();
    // Abonelik, ödemede yazılan e-postaya tanımlanır (whop-webhook → nexus_entitlements.email).
    // Hesapsız satın alma o e-postayla bir hesap açılana kadar hiçbir yerde görünmez; bu yüzden
    // önce giriş/kayıt istenir ve ödeme e-postası hesabınkiyle doldurulur.
    var sess = nxCloudSession();
    if(!sess || !sess.accessToken || !sess.email){
      nxRequireAccountForCheckout();
      return false;
    }
    var returnUrl = window.location.origin + window.location.pathname + '?payment=success';
    var sep = url.indexOf('?') >= 0 ? '&' : (url.endsWith('/') ? '?' : '/?');
    window.location.href = url + sep + 'email=' + encodeURIComponent(sess.email) + '&redirect_url=' + encodeURIComponent(returnUrl);
    return false;
  }
  return true;
}
function nxRequireAccountForCheckout(){
  var isTr=document.documentElement.lang==='tr';
  nxOpenAuthModal();
  if(nxAuthMode==='login') nxToggleAuthMode();
  // Bilgi, hata kutusuna değil alt başlığa yazılır (hata renkleri karışmasın); modu değiştirince eski metne döner.
  var sub=document.getElementById('nxAuthSubtitle');
  if(sub) sub.textContent=isTr
    ? 'NEXUS+ aboneliği hesabına tanımlanır. Önce ücretsiz hesap oluştur ya da giriş yap, sonra ödemeye geç.'
    : nxU('NEXUS+ is attached to your account. Create a free account or sign in first, then continue to checkout.');
}
function nxCloseCheckout(){
  var modal=document.getElementById('nxCheckoutModal');
  if(!modal) return;
  modal.classList.remove('open');
  setTimeout(function(){
    modal.style.display='none';
    var box=document.getElementById('nxCheckoutMount');
    if(box) box.innerHTML='';
    nxUnlockScroll();
  }, 220);
}
function nxCloudSession(){
  try { return JSON.parse(localStorage.getItem('nexus_cloud_session')||'null'); } catch(err){ return null; }
}
function nxOpenBilling(){
  var panel=document.getElementById('nxBillingPanel');
  if(panel) panel.style.display='block';
  nxLoadBilling('status');
}
function nxLoadBilling(action){
  var status=document.getElementById('nxBillingStatus');
  var pays=document.getElementById('nxBillingPays');
  var cancelBtn=document.getElementById('nxBillingCancel');
  var isTr=document.documentElement.lang==='tr';
  var session=nxCloudSession();
  var cfg=nxCloudConfig();
  if(!session||!session.accessToken||!cfg.url||!cfg.anonKey){
    if(status) status.textContent=isTr?'Aboneliği görmek için yeniden giriş yap.':nxU('Sign in again to see the subscription.');
    if(cancelBtn) cancelBtn.style.display='none';
    return;
  }
  if(status) status.textContent=isTr?'Yükleniyor…':nxU('Loading…');
  fetch(cfg.url+'/functions/v1/whop-account',{
    method:'POST',
    headers:{ Authorization:'Bearer '+session.accessToken, apikey:cfg.anonKey, 'Content-Type':'application/json' },
    body:JSON.stringify({ action: action==='cancel'?'cancel':'status' })
  }).then(function(r){
    return r.json().then(function(d){ return { ok:r.ok, d:d }; });
  }).then(function(res){
    if(!res.ok){
      if(status) status.textContent=isTr?'Abonelik bilgisi alınamadı.':nxU('Could not load the subscription.');
      if(cancelBtn) cancelBtn.style.display='none';
      return;
    }
    var m=res.d.membership;
    if(!m){
      if(status) status.textContent=isTr?'Bu hesapta NEXUS+ aboneliği yok.':nxU('This account has no NEXUS+ subscription.');
      if(cancelBtn) cancelBtn.style.display='none';
    }else{
      var when=m.periodEnd ? new Date(m.periodEnd).toLocaleDateString(isTr?'tr-TR':'en-US') : '';
      if(status) status.textContent=(m.plan||'NEXUS+')+(m.cancelAtPeriodEnd?(isTr?' · dönem sonunda bitecek':nxU(' · ends at period end')):'')+(when?(isTr?' · yenileme ':nxU(' · renews '))+when:'');
      if(cancelBtn) cancelBtn.style.display=m.cancelAtPeriodEnd?'none':'flex';
    }
    if(pays){
      pays.innerHTML='';
      (res.d.payments||[]).forEach(function(pmt){
        var li=document.createElement('li');
        li.textContent=[pmt.amount, pmt.currency, pmt.status].filter(Boolean).join(' · ');
        pays.appendChild(li);
      });
    }
  }).catch(function(){
    if(status) status.textContent=isTr?'Abonelik bilgisi alınamadı.':nxU('Could not load the subscription.');
  });
}

// SSS tek-açıklık davranışı
function nxToggleFaq(btn){
  var item=btn.closest('.faq-item');
  var isOpen=item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(function(el){
    el.classList.remove('open');
    var b=el.querySelector('.faq-q');
    if(b)b.setAttribute('aria-expanded','false');
  });
  if(!isOpen){item.classList.add('open');btn.setAttribute('aria-expanded','true');}
}

// Gerçekçi Akıllı Telefon Ön İzleme Kontrolleri
var nxCurrentShot=0;
var nxShotTimer=null;

function nxShowShot(idx){
  var slides=document.querySelectorAll('.shot-slide');
  var dots=document.querySelectorAll('.phone-dot');
  if(!slides.length)return;
  if(idx<0)idx=slides.length-1;
  if(idx>=slides.length)idx=0;
  nxCurrentShot=idx;

  slides.forEach(function(s,i){
    s.classList.toggle('active',i===idx);
  });
  dots.forEach(function(d,i){
    d.classList.toggle('active',i===idx);
    d.setAttribute('aria-selected',i===idx?'true':'false');
  });

  var titleEl=document.getElementById('phoneSlideTitle');
  var numEl=document.getElementById('phoneSlideNum');
  var activeSlide=slides[idx];
  if(activeSlide){
    var label=activeSlide.getAttribute('data-label')||activeSlide.getAttribute('data-shot')||'';
    if(titleEl)titleEl.textContent=label;
    if(numEl)numEl.textContent=(idx+1)+'/'+slides.length;
  }
}

function nxNextShot(){
  nxShowShot(nxCurrentShot+1);
  nxHoldShotTimer(8000);
}

function nxPrevShot(){
  nxShowShot(nxCurrentShot-1);
  nxHoldShotTimer(8000);
}

function nxResetShotTimer(){
  if(nxShotTimer){ clearInterval(nxShotTimer); nxShotTimer=null; }
}

/* Otomatik tanıtım: hero görünürken 4 sn'de bir sonraki ekran. Kullanıcı
   dokunursa kısa süre durur, sonra kendiliğinden devam eder; sekme arka
   plana geçince veya maket görünmezken saymaz. */
var nxShotHold=null;
var nxPhoneInView=true;
function nxShotTick(){
  if(document.hidden || !nxPhoneInView || nxPreviewOn) return;
  nxShowShot(nxCurrentShot+1);
}
function nxStartShotTimer(){
  if(nxShotTimer || nxPreviewOn || nxShotHold) return;
  if(document.hidden || !nxPhoneInView) return;
  nxShotTimer=setInterval(nxShotTick,4000);
}
function nxHoldShotTimer(ms){
  nxResetShotTimer();
  if(nxShotHold){ clearTimeout(nxShotHold); nxShotHold=null; }
  if(nxPreviewOn) return;
  nxShotHold=setTimeout(function(){ nxShotHold=null; nxStartShotTimer(); }, ms||8000);
}

// Web uygulaması yayında değil. Telefon, uygulama ve programla aynı ekranların görsellerini gösterir.
var nxPreviewOn=false;

function nxScalePreview(){
  var box=document.querySelector('.phone-inner-screen');
  if(!box)return;
  var w=box.clientWidth||390;
  box.style.setProperty('--nx-preview-scale',(w/390).toFixed(4));
}

function nxUseShotFallback(){
  var prev=document.getElementById('phonePreview');
  var shots=document.querySelector('.phone-screen-content');
  var mock=document.getElementById('phoneMockup');
  if(prev) prev.style.display='none';
  if(shots){ shots.style.display='block'; shots.removeAttribute('aria-hidden'); }
  if(mock) mock.classList.remove('previewing');
  nxPreviewOn=false;
  nxResetShotTimer();
}
function nxPreviewLooksEmpty(frame){
  try{
    var href=frame.contentWindow && frame.contentWindow.location && frame.contentWindow.location.href;
    return !href || href==='about:blank';
  }catch(e){
    return false;
  }
}
function nxPreviewPage(){
  var page='nexus-home.html';
  var extra='';
  try{
    var saved=sessionStorage.getItem('nxPreviewPage')||'';
    if(/^nexus-[a-z0-9-]+\.html$/.test(saved)) page=saved;
    var idx=sessionStorage.getItem('nxPreviewIndex')||'';
    if(/^\d+$/.test(idx)) extra='&i='+idx;
  }catch(e){}
  return page+'?preview=1'+extra;
}
var nxPreviewBooted=false;
function nxBootPreview(){
  if(nxPreviewBooted) return;
  nxPreviewBooted=true;
  nxUseShotFallback();
}
window.addEventListener('message',function(e){
  var frame=document.getElementById('phonePreviewFrame');
  if(!frame) return;
  var base=frame.getAttribute('data-src')||'';
  var root=base.replace(/nexus-[a-z0-9-]+\.html.*$/,'');
  if(!root || e.origin!==root.replace(/\/$/,'')) return;
  var data=e.data||{};
  if(data.source!=='nexus-preview') return;
  var page=String(data.page||'');
  if(!/^nexus-[a-z0-9-]+\.html$/.test(page)) return;
  var idx=String(data.index||'');
  if(idx && !/^\d+$/.test(idx)) return;
  try{
    sessionStorage.setItem('nxPreviewPage', page);
    if(idx) sessionStorage.setItem('nxPreviewIndex', idx);
    else sessionStorage.removeItem('nxPreviewIndex');
  }catch(err){}
});

function nxSetPhoneMode(mode){
  nxBootPreview();
}

window.addEventListener('resize',nxScalePreview);
document.addEventListener('DOMContentLoaded',nxBootPreview);

// Telefon dokunma, sürükleme ve tıklama yönetimi
document.addEventListener('DOMContentLoaded',function(){
  var mockup=document.getElementById('phoneMockup');
  if(mockup){
    mockup.addEventListener('mouseenter',function(){if(nxPreviewOn)return;nxResetShotTimer();if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;}});
    mockup.addEventListener('mouseleave',function(){if(nxPreviewOn)return;nxHoldShotTimer(3000);});

    mockup.addEventListener('click',function(e){
      if(nxPreviewOn)return;
      if(e.target.closest('.phone-arrow')) return;
      var rect=mockup.getBoundingClientRect();
      var x=e.clientX-rect.left;
      if(x<rect.width*0.35){
        nxPrevShot();
      }else{
        nxNextShot();
      }
    });

    var touchStartX=0;
    var touchEndX=0;
    mockup.addEventListener('touchstart',function(e){
      if(nxPreviewOn)return;
      touchStartX=e.changedTouches[0].screenX;
      nxResetShotTimer();
      if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;}
    },{passive:true});
    mockup.addEventListener('touchend',function(e){
      if(nxPreviewOn)return;
      touchEndX=e.changedTouches[0].screenX;
      var diff=touchEndX-touchStartX;
      if(diff>40) nxPrevShot();
      else if(diff<-40) nxNextShot();
      nxHoldShotTimer(8000);
    },{passive:true});
  }

  /* Sekme gizliyken sayma, maket görünmezken de durur; geri gelince kısa bir
     aralıkla devam eder. Ok/dot ve nxNext/Prev çağrıları 8 sn'lik bekleme koyar. */
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ nxResetShotTimer(); if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;} }
    else if(nxPhoneInView){ nxHoldShotTimer(1200); }
  });
  var phoneWrap=document.querySelector('.phone-wrapper');
  if(phoneWrap && 'IntersectionObserver' in window){
    var phoneIo=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        nxPhoneInView=en.isIntersecting;
        if(nxPhoneInView){ nxHoldShotTimer(900); }
        else { nxResetShotTimer(); if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;} }
      });
    },{ threshold:0.25 });
    phoneIo.observe(phoneWrap);
  }
  /* Koşulsuz başlangıç: IO arka plan sekmesinde ertelenirse bile tanıtım kalksın.
     nxShotTick zaten document.hidden ve görünüm kontrolü yapıyor. */
  nxSyncPhoneTheme();
  var phoneCaseEl=document.getElementById('phoneMockup');
  if(phoneCaseEl){
    var touchX0=null;
    phoneCaseEl.addEventListener('touchstart',function(e){ if(e.touches&&e.touches.length===1) touchX0=e.touches[0].clientX; },{passive:true});
    phoneCaseEl.addEventListener('touchend',function(e){
      if(touchX0===null||!e.changedTouches||!e.changedTouches.length)return;
      var dx=e.changedTouches[0].clientX-touchX0; touchX0=null;
      if(Math.abs(dx)>36){ if(dx<0) nxNextShot(); else nxPrevShot(); }
    },{passive:true});
  }
  nxStartShotTimer();

  /* OAuth / Google, e-posta, davet ve kurtarma dönüşleri.
     Query+hash birlikte okunur; state, explicit confirmation ve exact Bearer server
     doğrulaması nxHandleOAuthCallback içinde zorunludur. Auth anahtarları temizlenirken
     unrelated query/hash parametreleri korunur; invite/recovery session yazmaz. */
  nxHandleOAuthCallback();

  // Whop Ödeme Dönüşü Kontrolü (Success / Cancel / Failed)
  try {
    var searchParams = new URLSearchParams(window.location.search);
    var payStatus = searchParams.get('payment') || searchParams.get('checkout') || searchParams.get('status');
    if(payStatus){
      var isTr = document.documentElement.lang === 'tr';
      if(payStatus === 'success'){
        nxShowAlert(
          isTr
            ? 'NEXUS+ ayrıcalıklarınız hesabınıza başarıyla tanımlandı. Uygulamayı indirip giriş yaparak tüm özelliklerin ve NEXUS AI yapay zekâsının tadını çıkarabilirsiniz.'
            : nxU('Your NEXUS+ privileges are now active on your account. Download the app and sign in to enjoy all premium features and NEXUS AI.'),
          isTr ? 'Aboneliğiniz Başlatıldı!' : nxU('Subscription Activated!'),
          'success',
          function(){
            var dl = document.getElementById('downloads');
            if(dl) dl.scrollIntoView({ behavior: 'smooth' });
          }
        );
      } else if(payStatus === 'failed' || payStatus === 'error'){
        nxShowAlert(
          isTr
            ? 'Ödeme işlemi tamamlanamadı veya kartınız onaylanmadı. Lütfen kart bilgilerinizi kontrol edip tekrar deneyin veya bankanızla görüşün.'
            : nxU('Payment could not be completed. Please check your card information and try again, or contact your issuing bank.'),
          isTr ? 'Ödeme Gerçekleştirilemedi' : nxU('Payment Failed'),
          'warning'
        );
      } else if(payStatus === 'cancel' || payStatus === 'canceled' || payStatus === 'cancelled'){
        nxShowAlert(
          isTr
            ? 'Ödeme adımı tamamlanmadan sonlandırıldı. İstediğiniz zaman planınızı seçip ücretsiz denemenizi başlatabilirsiniz.'
            : nxU('Checkout was not completed. You can start your free trial whenever you are ready.'),
          isTr ? 'Ödeme İptal Edildi' : nxU('Checkout Canceled'),
          'info'
        );
      }
      var cleanUrl = window.location.pathname + (window.location.hash || '');
      history.replaceState(null, document.title, cleanUrl);
    }
  } catch(e) {}

  // Giriş Durumu Güncelleme
  nxUpdateNavAuth();

  // İndirme: GitHub sürümü kaynak sürümüne yetişmişse oradan, değilse geçici kayıttan.
  // Etiket yine açılınca (Actions) latest bağlantıları kendiliğinden kullanılır.
  var NX_VER="1.0.82";
  function nxVerLess(a,b){
    var pa=String(a).replace(/^v/,'').split('.').map(function(n){return parseInt(n,10)||0;});
    var pb=String(b).replace(/^v/,'').split('.').map(function(n){return parseInt(n,10)||0;});
    for(var i=0;i<3;i++){var da=pa[i]||0,db=pb[i]||0;if(da!==db)return da<db;}
    return false;
  }
  function nxApplyVer(tag){
    var v=String(tag||'');
    if(v.indexOf('v')===0)v=v.slice(1);
    if(!v)return;
    document.querySelectorAll('[data-nexus-ver]').forEach(function(el){el.textContent='v'+v;});
  }
  Promise.all([
    fetch('https://api.github.com/repos/Enard52/nexus-releases/releases/latest').then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}),
    fetch('/downloads/current.json').then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
  ]).then(function(pair){
    var gh=pair[0], mirror=pair[1];
    var ghVer=gh&&gh.tag_name?String(gh.tag_name).replace(/^v/,''):'';
    var ghReady=!!ghVer && !nxVerLess(ghVer, NX_VER);
    if(ghReady) nxApplyVer(gh.tag_name);
    if(ghReady || !mirror || !mirror.files) return;
    /* current.json = acil durum freni; dokunulmadığı sürece HİÇBİR bağlantı yazılmaz.
       'releases/latest/download/…' zaten GitHub'in en yeni YAYINLANMIŞ sürümüne döner,
       yani sürüm yükseltmek için bu dosyayı güncellemek gerekmez.
       Neden varsayılan kapalı — 29 Ekim'de iki ayrı başarısızlık modu da ölçüldü:
         a) dosya bayat kaldı (1.0.27 çıktı, JSON 1.0.26'da kaldı) → API'ya ulaşamayan
            ziyaretçi SESSİZCE ESKİ — o vakada çöken — kurucuya yönlendi;
         b) dosya öne düştü (sürüm basıldı, CI kurucusu henüz yüklenmedi) → pinli adres
            404 verir; 'latest' ise çalışmaya devam ederdi.
       Fren gerçekten gerekirse (bozuk bir sürüm yayımlandıysa) bakımcı "pinned": true
         ve doğrulanmış iyi sürümü elle yazar; bilinçli tek hamle, sessiz varsayılan değil. */
    if(mirror.pinned !== true) return;
    var names=mirror.files;
    document.querySelectorAll('a[href*="nexus-releases/releases/latest/download/"]').forEach(function(a){
      var file=decodeURIComponent((a.getAttribute('href')||'').split('/').pop().split('?')[0]);
      if(names[file]) a.href=names[file];
    });
  });

  // ESC Tuşu ile Modal Kapatma
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      nxCloseContactModal();
      nxCloseAuthModal();
    }
  });

  // Nav ve sayfa içi bağlantılarda akıcı animasyonlu kaydırma ve ScrollSpy
  function nxInitSmoothNav(){
    var navLinks = document.querySelectorAll('.nav a, .nav-mobile a');
    var isAutoScrolling = false;

    function nxNormalizePath(p){
      if(!p) return '/';
      var s = String(p).split('?')[0].split('#')[0];
      if(s.slice(-11) === '/index.html') s = s.slice(0, -10);
      while(s.length > 1 && s.charAt(s.length - 1) === '/') s = s.slice(0, -1);
      return s || '/';
    }

    function nxSmoothScrollTo(targetEl, callback){
      if(!targetEl) return;
      var header = document.querySelector('.hd');
      var headerH = header ? header.offsetHeight : 68;
      var targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.pageYOffset - headerH - 14);

      if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        window.scrollTo(0, targetY);
        if(callback) callback();
        return;
      }

      // Sekme görünmüyorken animasyon kareleri işletilmez: gizli sekmede doğrudan atla.
      if(document.hidden){
        window.scrollTo(0, targetY);
        if(callback) callback();
        return;
      }

      var startY = window.pageYOffset;
      var diff = targetY - startY;
      if(Math.abs(diff) < 2){
        if(callback) callback();
        return;
      }

      isAutoScrolling = true;
      var duration = Math.min(650, Math.max(340, Math.abs(diff) * 0.42));
      var startTime = null;
      var isCancelled = false;

      function onInterrupt(){
        isCancelled = true;
        isAutoScrolling = false;
        cleanup();
      }
      function cleanup(){
        window.removeEventListener('wheel', onInterrupt);
        window.removeEventListener('touchstart', onInterrupt);
      }
      window.addEventListener('wheel', onInterrupt, { passive: true });
      window.addEventListener('touchstart', onInterrupt, { passive: true });

      function easeOutQuart(x){
        return 1 - Math.pow(1 - x, 4);
      }

      function step(currentTime){
        if(isCancelled) return;
        if(!startTime) startTime = currentTime;
        var elapsed = currentTime - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = easeOutQuart(progress);
        window.scrollTo(0, startY + diff * eased);

        if(progress < 1){
          requestAnimationFrame(step);
        } else {
          cleanup();
          setTimeout(function(){
            isAutoScrolling = false;
            if(callback) callback();
          }, 60);
        }
      }

      requestAnimationFrame(step);
    }

    // Click dinleyicisi: Nav butonları ve sayfa içi bağlantılar
    document.addEventListener('click', function(e){
      var menu = document.querySelector('.nav-mobile');
      if(menu && menu.open && !e.target.closest('.nav-mobile summary')) menu.open = false;
      var a = e.target.closest('a');
      if(!a || e.defaultPrevented) return;
      var rawHref = a.getAttribute('href');
      if(!rawHref) return;

      var url;
      try {
        url = new URL(a.href, window.location.href);
      } catch(err){
        return;
      }

      if(nxNormalizePath(url.pathname) === nxNormalizePath(window.location.pathname) && url.hash){
        var id = url.hash.replace(/^#/, '');
        var target = id ? document.getElementById(id) : null;
        if(target){
          e.preventDefault();
          if(history.pushState){
            history.pushState(null, '', url.hash);
          }

          if(a.closest('.nav, .nav-mobile')){
            navLinks.forEach(function(l){ l.classList.remove('active'); });
            a.classList.add('active');
          }

          nxSmoothScrollTo(target, function(){
            updateScrollSpy();
          });
        }
      }
    });

    // ScrollSpy
    var sections = [];
    navLinks.forEach(function(a){
      var href = a.getAttribute('href') || '';
      var id = href.replace(/^.*#/, '');
      var sec = id ? document.getElementById(id) : null;
      if(sec) sections.push({ id: id, el: sec, link: a });
    });

    function updateScrollSpy(){
      if(isAutoScrolling || !sections.length) return;
      var header = document.querySelector('.hd');
      var headerH = (header ? header.offsetHeight : 68) + 80;
      var scrollPos = window.pageYOffset + headerH;
      var atBottom = (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 60);
      var currentId = null;

      if(atBottom){
        currentId = sections[sections.length - 1].id;
      } else if(window.pageYOffset < 140){
        currentId = null;
      } else {
        for(var i = sections.length - 1; i >= 0; i--){
          var top = sections[i].el.getBoundingClientRect().top + window.pageYOffset;
          if(scrollPos >= top){
            currentId = sections[i].id;
            break;
          }
        }
      }

      sections.forEach(function(item){
        if(item.id === currentId){
          item.link.classList.add('active');
        } else {
          item.link.classList.remove('active');
        }
      });
    }

    if(sections.length){
      var ticking = false;
      window.addEventListener('scroll', function(){
        if(!ticking && !isAutoScrolling){
          requestAnimationFrame(function(){
            updateScrollSpy();
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });

      updateScrollSpy();
    }
  }

  /* ---------- Premium mikro-etkileşimler (kademeli açılış, platform vurgusu, yukarı çık) ---------- */
  (function nxPolish(){
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tr = document.documentElement.lang === 'tr';
    window.__nxSiteReady = true;

    // 1) Scroll-reveal (AOS örüntüsü): .rv öğeleri görünüme girince belirir.
    //    Kademeli gecikme: aynı kapsayıcıdaki .rv kardeşler sırayla gelir (en fazla 5 adım).
    var rvEls = Array.prototype.slice.call(document.querySelectorAll('.rv'));
    if(rvEls.length){
      rvEls.forEach(function(el){
        var i = 0, sib = el.parentElement ? el.parentElement.children : [];
        for(var k = 0; k < sib.length && sib[k] !== el; k++){
          if(sib[k].classList && sib[k].classList.contains('rv')) i++;
        }
        el.style.setProperty('--rv-i', String(Math.min(i, 5)));
      });
      if(document.documentElement.classList.contains('nx-io') && 'IntersectionObserver' in window){
        var io = new IntersectionObserver(function(entries){
          entries.forEach(function(en){
            if(en.isIntersecting){ en.target.classList.add('rv-in'); io.unobserve(en.target); }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
        rvEls.forEach(function(el){ io.observe(el); });
        /* Güvenlik ağı: arka plan sekmesinde IO geri çağrıları ertelenebilir.
           Görünür pencerede IO zaten anındadır; gecikse bile ilk ekrandaki öğeler
           1.2 sn içinde zorunlu belirir — kullanıcı asla boş bölüm görmez. */
        setTimeout(function(){
          Array.prototype.forEach.call(rvEls, function(el){
            if(el.classList.contains('rv-in')) return;
            var r = el.getBoundingClientRect();
            if(r.top < window.innerHeight && r.bottom > 0) el.classList.add('rv-in');
          });
        }, 1200);
      }
    }

    // 2) Yukarı çık düğmesi: kaydırınca belirir, var olan yumuşak kaydırmayı kullanır.
    var topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'nx-to-top';
    topBtn.setAttribute('aria-label', tr ? 'Sayfa başına dön' : nxU('Back to top'));
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(topBtn);
    topBtn.addEventListener('click', function(){
      var target = document.getElementById('top');
      if(target && typeof nxSmoothScrollTo === 'function') nxSmoothScrollTo(target);
      else window.scrollTo(0, 0);
    });

    // 3) Kaydırma durumu: başlık gölgesi + yukarı çık düğmesinin görünürlüğü.
    //    Yalnızca iki sınıf togglesi: rAF'siz de ucuz; sekme arka plandayken bile doğru kalır.
    function nxOnScroll(){
      var y = window.pageYOffset || 0;
      document.documentElement.classList.toggle('nx-scrolled', y > 10);
      topBtn.classList.toggle('show', y > 640);
    }
    window.addEventListener('scroll', nxOnScroll, { passive: true });
    nxOnScroll();

    // Put the detected device first in both reading and keyboard order.
    var grid = document.querySelector('.dl-grid');
    if(grid){
      var ua = navigator.userAgent || '';
      var device = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
      var plat = '';
      if(/iPhone|iPad|iPod|Macintosh.*Mobile/i.test(ua) || (/Mac/i.test(device) && navigator.maxTouchPoints > 1)) plat = 'ios';
      else if(/Android/i.test(ua) || device === 'Android') plat = 'android';
      else if(/Windows/i.test(ua)) plat = 'windows';
      else if(/Macintosh|Mac OS X/i.test(ua)) plat = 'macos';
      else if(/Linux/i.test(ua) && !/CrOS/i.test(ua)) plat = 'linux';
      var match = plat && grid.querySelector('[data-platform="' + plat + '"]');
      if(match){
        match.classList.add('dl-you');
        grid.prepend(match);
      }
      // Keep an inline details fallback for browsers without modal dialogs.
      var linux = grid.querySelector('.dl-linux');
      if(linux && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal){
        var picker = linux.querySelector('.dl-picker');
        var dialog = document.createElement('dialog');
        dialog.className = 'dl-dialog';
        dialog.id = 'linux-packages';
        dialog.setAttribute('aria-labelledby', 'linux-title');
        var trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'btn btn-primary dl-linux-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', dialog.id);
        trigger.append(...linux.querySelector('summary').childNodes);
        dialog.appendChild(picker);
        document.body.appendChild(dialog);
        linux.replaceWith(trigger);
        if(plat === 'linux' && /aarch64|arm64/i.test(ua + ' ' + device)){
          picker.querySelector('#linux-arm64').checked = true;
        }
        trigger.addEventListener('click', function(){
          dialog.showModal();
          picker.querySelector('input:checked').focus({preventScroll:true});
        });
        dialog.addEventListener('click', function(e){
          if(e.target === dialog || e.target.closest('.dl-dismiss')) dialog.close();
        });
        dialog.addEventListener('close', function(){ trigger.focus({preventScroll:true}); });
      }
    }

    // 5) Telefon maketi fare takibi (vanilla-tilt örüntüsü): yalnızca hassas imleçte,
    //    harekete duyarlılık kapalıysa hiç. Yumuşak takip: hedefe lerp'lenir, bırakınca
    //    kendiliğinden sıfıra iner ve transform temizlenir.
    var canTilt = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
    var caseEl = document.getElementById('phoneMockup');
    if(canTilt && caseEl){
      var tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = null, hovering = false;
      var nxTiltFrame = function(){
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        caseEl.style.transform = 'rotateX(' + cy.toFixed(2) + 'deg) rotateY(' + cx.toFixed(2) + 'deg)';
        if(hovering || Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05){
          tiltRaf = requestAnimationFrame(nxTiltFrame);
        } else {
          tiltRaf = null;
          caseEl.style.transform = '';
        }
      };
      var stage = caseEl.closest('.phone-wrapper') || caseEl.parentElement;
      stage.addEventListener('mousemove', function(e){
        var r = caseEl.getBoundingClientRect();
        if(!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = Math.max(-1, Math.min(1, px)) * 9;
        ty = Math.max(-1, Math.min(1, py)) * -9;
        if(!tiltRaf){ hovering = true; tiltRaf = requestAnimationFrame(nxTiltFrame); }
      });
      stage.addEventListener('mouseleave', function(){
        tx = 0; ty = 0; hovering = false;
        if(!tiltRaf) tiltRaf = requestAnimationFrame(nxTiltFrame);
      });
    }
  })();

  nxInitSmoothNav();
});