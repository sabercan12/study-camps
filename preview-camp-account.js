/* Study Zone account and event bridge for camps-v655. */
(function(){
  var AUTH='https://camps-auth.sabercamps-auth.workers.dev';
  var BUILD='camps-v948';
  var MK='camps3.member.v1',VK='camps3.visitor.v1',DK='camps2.done.v1',DEV='camps3.devid2.v1',THEME_KEY='sz.palette.v1';
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function user(){var v=read(VK);if(!v||!v.name)v=read(MK);return v&&v.name?v:null}
  var PALETTES=[{id:'green',name:'الأخضر الحالي',swatch:'#126f52'},{id:'blue',name:'أزرق هادي',swatch:'#2363a5'},{id:'violet',name:'بنفسجي ليلي',swatch:'#7051ad'},{id:'terracotta',name:'دافئ ترابي',swatch:'#a94f2b'},{id:'blackgold',name:'أسود وذهبي',swatch:'#90701e'}];
  function currentPalette(){var p='green';try{p=localStorage.getItem(THEME_KEY)||'green'}catch(e){}return PALETTES.some(function(x){return x.id===p})?p:'green'}
  function applyPalette(p){if(!PALETTES.some(function(x){return x.id===p}))p='green';try{localStorage.setItem(THEME_KEY,p)}catch(e){}document.documentElement.setAttribute('data-sz-palette',p)}
  applyPalette(currentPalette());
  function renderThemeChooser(){
    var box=el('section','sz-account-theme');box.setAttribute('aria-labelledby','sz-account-theme-title');
    box.appendChild(el('strong','sz-account-theme-title','لون وشكل التطبيق'));
    box.appendChild(el('p','sz-account-theme-hint','اختار اللي يريحك. اختيارك محفوظ على الجهاز وبيشتغل من غير نت.'));
    var list=el('div','sz-account-theme-options');var selected=currentPalette();
    PALETTES.forEach(function(p){var b=el('button','sz-account-theme-option');b.type='button';b.setAttribute('data-palette',p.id);b.setAttribute('aria-pressed',String(p.id===selected));var dot=el('span','sz-account-theme-dot');dot.style.backgroundColor=p.swatch;b.appendChild(dot);b.appendChild(el('span','sz-account-theme-name',p.name));var mark=el('span','sz-account-theme-check',p.id===selected?'✓':'');b.appendChild(mark);b.addEventListener('click',function(){applyPalette(p.id);Array.prototype.forEach.call(list.querySelectorAll('.sz-account-theme-option'),function(x){var on=x.getAttribute('data-palette')===p.id;x.setAttribute('aria-pressed',String(on));var m=x.querySelector('.sz-account-theme-check');if(m)m.textContent=on?'✓':''})});list.appendChild(b)});
    box.appendChild(list);card.appendChild(box);
  }
  function doneMap(){var d=read(DK);return d&&typeof d==='object'?d:{}}
  function progress(){
    var L=window.__szLec||{},S=window.__szSubj||[],isDone=window.__szLecDone||function(k){return !!doneMap()[k]},by={},all=0,done=0;
    Object.keys(L).forEach(function(k){var r=L[k];if(!r||typeof r[0]!=='number')return;var i=r[0];if(!by[i])by[i]={name:S[i]||('مادة '+(i+1)),all:0,done:0};by[i].all++;all++;if(isDone(k)){by[i].done++;done++;}});
    return {all:all,done:done,by:Object.keys(by).map(function(k){return by[k]})};
  }
  function levelText(){var x=document.getElementById('sz-mot-card');if(!x)return '—';var t=(x.innerText||'').replace(/\s+/g,' '),m=t.match(/مستوى\s*([\d٠-٩]+)/);return m?m[1]:'—'}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function devId(){var v='';try{v=localStorage.getItem(DEV)||''}catch(e){}if(!v){v=(window.crypto&&window.crypto.randomUUID)?window.crypto.randomUUID():('d'+Date.now().toString(36)+Math.random().toString(36).slice(2));try{localStorage.setItem(DEV,v)}catch(e){}}return String(v).slice(0,64)}
  function devType(){var ua=navigator.userAgent||'';if(/iPad|Tablet|PlayBook|Silk/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua)))return 'tablet';if(/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua))return 'phone';return 'computer'}
  function post(path,body){return fetch(AUTH+path,{method:'POST',mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body||{})}).then(function(r){return r.json().catch(function(){return {ok:false,reason:'bad'}}).then(function(j){j.__status=r.status;return j})})}
  /* الأحداث بتتجمع على الجهاز وبتتبعت في نافذة كل ساعتين (١٢ نافذة في اليوم) —
     طلب واحد لكل جهاز في النافذة، وبس لو فيه حاجة متجمّعة.
     لو الصفحة اتقفلت، المتجمّع بيتبعت وقت الإغلاق بطلب keepalive، والطابور ما بيتمسحش غير لما السيرفر يأكد.
     ولو الجهاز ما فتحش في نافذة، بيتبعت أول ما يفتح في المرة الجاية.
     الطابور محفوظ على الجهاز، فمش بيضيع مع الريفريش ولا مع إغلاق الصفحة. */
  var EVQ=[], EVT=null, EV_MS=60000, EV_MAX=200;
  var EVQK='camps3.evq.v1', EVSYNC='camps3.evsync.v1';
  function dayStr(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function evqSave(){try{if(EVQ.length)localStorage.setItem(EVQK,JSON.stringify(EVQ));else localStorage.removeItem(EVQK)}catch(e){}}
  function evqLoad(){try{var a=JSON.parse(localStorage.getItem(EVQK)||'[]');if(a&&a.length)EVQ=a}catch(e){}}
  evqLoad();
  /* نوافذ الساعتين بتبدأ من لحظة التحديث ده (٣٠ ديسمبر ١:٣٥ بتوقيت القاهرة) مش من الساعات الزوجية،
     فالنافذة الأولى بتبدأ دلوقتي. كل نافذة ساعتين، والجهاز بيبعت فيها مرة واحدة بس. */
  var EV_ANCHOR=1798587300000;
  function winKey(d){d=d||new Date();return 'w'+Math.floor((d.getTime()-EV_ANCHOR)/7200000)}
  function lastSent(){try{return localStorage.getItem(EVSYNC)||''}catch(e){return ''}}
  function syncDue(){try{return lastSent()!==winKey()}catch(e){return false}}
  function oldPending(){try{return EVQ.length>0&&String(EVQ[0].day||'')!==dayStr()}catch(e){return false}}
  function scheduleFlush(ms){if(!EVT)EVT=setTimeout(function(){flushEvents(false)},ms||EV_MS)}
  function sendEvent(kind,extra){
    try{
      EVQ.push({kind:kind,extra:extra||{},day:dayStr()});
      evqSave();
      if(EVQ.length>=EV_MAX) flushEvents(false);
      else if(syncDue()||oldPending()) scheduleFlush();
    }catch(e){}
  }
  function flushEvents(beacon){
    try{
      if(EVT){clearTimeout(EVT);EVT=null;}
      if(!EVQ.length)return;
      var list=EVQ.slice(0);EVQ=[];evqSave();
      var evs=[],i,o,k,hadVisit=false;
      for(i=0;i<list.length;i++){
        if(list[i].kind==='visit')hadVisit=true;
        o={kind:list[i].kind,device:devId(),device_type:devType(),build:(window.__szBuild||BUILD),day:(list[i].day||dayStr())};
        var ex=list[i].extra||{};
        for(k in ex)if(Object.prototype.hasOwnProperty.call(ex,k))o[k]=ex[k];
        evs.push(o);
      }
      var body=JSON.stringify({events:evs});
      var mark=function(){try{localStorage.setItem(EVSYNC,winKey())}catch(e){};if(hadVisit)markVisited()};
      var restore=function(){try{EVQ=list.concat(EVQ);evqSave()}catch(e){}};
      /* بنشيل الأحداث من الطابور بس لما السيرفر يرد رد مؤكد (2xx).
         مفيش sendBeacon هنا: بيرجع true لمجرد إن الطلب اتصفّ، مش لما السيرفر يستلمه،
         فلو السيرفر رافض الكتابة (زي ما بيحصل في حد الكتابة اليومي) الدفعة كانت بتضيع وبتتعلّم كمتبعتة. */
      var retry=function(){restore();if(hadVisit)retryVisit();scheduleFlush(10*60000)};
      var p=fetch(AUTH+'/ev/batch',{method:'POST',mode:'cors',cache:'no-store',keepalive:true,headers:{'Content-Type':'application/json','Accept':'application/json'},body:body});
      if(p&&p.then)p.then(function(r){if(r&&r.ok)mark();else retry()}).catch(function(){retry()});
      else if(p&&p.catch)p.catch(function(){retry()});
    }catch(e){}
  }
  /* لو فيه حاجة متجمّعة من يوم فات أو إحنا في نافذة جديدة، بنحاول نبعتها أول ما التطبيق يفتح */
  try{setTimeout(function(){try{if(EVQ.length&&(oldPending()||syncDue()))flushEvents(false)}catch(e){}},4000)}catch(e){}
  /* والتطبيق مفتوح: كل ٥ دقايق بنبص هل دخلنا نافذة جديدة وفيه حاجة مستنية */
  try{setInterval(function(){try{if(EVQ.length&&(oldPending()||syncDue()))flushEvents(false)}catch(e){}},300000)}catch(e){}
  /* بنستخدمه قبل أي ريفريش تلقائي: الأحداث اللي في الذاكرة تتبعت الأول */
  /* القفل/تبديل التطبيق: بنبعت اللي متجمّع، بس مش أكتر من مرة كل نص ساعة —
     عشان كل تبديل تطبيق على الموبايل ما يبقاش كتابة. الطابور محفوظ على الجهاز. */
  var EVLAST='camps3.ev.lastflush.v1', EVGAP=30*60*1000;
  function hideFlush(){
    try{
      if(!EVQ.length) return;
      var last=parseInt(localStorage.getItem(EVLAST)||'0',10)||0;
      if(Date.now()-last<EVGAP) return;
      try{localStorage.setItem(EVLAST,String(Date.now()))}catch(e){}
      flushEvents(true);
    }catch(e){}
  }
  window.__szFlushEv=function(){try{flushEvents(true)}catch(e){}};
  try{window.addEventListener('pagehide',hideFlush);}catch(e){}
  try{document.addEventListener('visibilitychange',function(){if(document.hidden)hideFlush()});}catch(e){}
  /* علامة «زرت النهاردة» متتسجلش غير لما السيرفر يأكد استلام الحدث.
     لو الإرسال فشل، العلامة تفضل مش مسجلة والمحاولة تتكرر في الدورة اللي بعدها. */
  var VISIT_DAY='', VISIT_TRIES=0, VISIT_MAX=5;
  function markVisited(){
    if(!VISIT_DAY)return;
    try{localStorage.setItem('camps3.ev.visit.'+VISIT_DAY,'1')}catch(e){}
    VISIT_DAY='';VISIT_TRIES=0;
  }
  function retryVisit(){
    if(!VISIT_DAY)return;
    if(VISIT_TRIES>=VISIT_MAX)return;
    VISIT_TRIES++;
    setTimeout(function(){if(VISIT_DAY)sendEvent('visit')},30000*VISIT_TRIES);
  }
  function recordVisit(){
    var now=new Date(),day=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'),key='camps3.ev.visit.'+day,seen=false;
    try{seen=localStorage.getItem(key)==='1'}catch(e){}
    if(seen)return;
    VISIT_DAY=day;
    sendEvent('visit');
  }
  var sheet=null,card=null,accountMode='home';
  var registerValues={name:'',phone:'',telegram:'',email:''},registerCode='',registerNeedsCode=false,registerBusy=false,registerNotice='',registerTaken=null,registerConsent=false;
  var loginValues={type:'phone',value:''},loginBusy=false,loginNotice='';
  var loginMedium=null,contactBusy=false,contactNotice='',contactPhone='',contactEmail='';
  var accountInfo=null,accountLoading='',accountError='',accountRequested='',deleteBusy=false,deleteSent=false,deleteMessage='';
  function close(){if(sheet)sheet.classList.remove('is-open');accountMode='home';document.documentElement.style.overflow=''}
  function make(){
    if(sheet)return sheet;
    sheet=el('div');sheet.id='sz-account-sheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','حسابي');
    card=el('section','sz-account-card');card.setAttribute('dir','rtl');sheet.appendChild(card);
    sheet.addEventListener('click',function(e){if(e.target===sheet)close()});document.body.appendChild(sheet);return sheet;
  }
  function typeLabel(type){return type==='phone'?'رقم التليفون':type==='telegram'?'يوزر التليجرام':type==='email'?'البريد الإلكتروني':'وسيلة التواصل'}
  function message(box,text,kind){box.textContent=text||'';box.className='sz-account-register-msg'+(text?' is-on':'')+(kind==='info'?' is-info':'')}
  function saveLogin(j){
    if(!j||!j.id||!j.name)throw new Error('missing account fields');
    var rec={id:String(j.id),name:String(j.name),account:true,ts:Date.now()};save(MK,rec);save(VK,rec);accountInfo=null;accountError='';accountRequested='';
  }
  function showTitle(title){
    card.innerHTML='';var top=el('div','sz-account-top');
    if(accountMode!=='home'){var back=el('button','sz-account-back','رجوع');back.type='button';back.addEventListener('click',function(){accountMode='home';render()});top.appendChild(back)}else top.appendChild(el('span','sz-account-top-spacer'));
    top.appendChild(el('strong',null,title));var x=el('button','sz-account-close','×');x.type='button';x.setAttribute('aria-label','إغلاق');x.addEventListener('click',close);top.appendChild(x);card.appendChild(top);
  }
  function regSet(kind,extra){registerNotice=kind||'';registerTaken=extra||null;renderRegister()}
  function badMediumMessage(j,mediums){
    var type=j&&(j.type||(j.medium&&j.medium.type)||(j.badmedium&&j.badmedium.type));
    if(!type&&mediums.length===1)type=mediums[0].type;
    return type==='phone'?'phone':type==='email'?'email':type==='telegram'?'telegram':'badmedium';
  }
  function renderRegister(){
    showTitle('تسجيل حساب جديد');card.appendChild(el('p','sz-account-register-hint','اكتب اسمك ووسيلة تواصل واحدة على الأقل. التسجيل من غير كود تأكيد، إلا لو السيرفر طلب الكود.'));
    var nameLabel=el('label','sz-account-register-label','الاسم');nameLabel.setAttribute('for','sz-register-name');card.appendChild(nameLabel);
    var nameInput=el('input','sz-account-register-input');nameInput.id='sz-register-name';nameInput.type='text';nameInput.autocomplete='name';nameInput.placeholder='اكتب اسمك';nameInput.value=registerValues.name;card.appendChild(nameInput);
    var fields={};
    [{id:'phone',label:'رقم التليفون',type:'tel',placeholder:'رقمك بكود الدولة',autocomplete:'tel',inputMode:'tel'},{id:'telegram',label:'يوزر تليجرام',type:'text',placeholder:'@username',autocomplete:'off',inputMode:'text'},{id:'email',label:'البريد الإلكتروني',type:'email',placeholder:'name@example.com',autocomplete:'email',inputMode:'email'}].forEach(function(m){
      var label=el('label','sz-account-register-label',m.label);label.setAttribute('for','sz-register-'+m.id);card.appendChild(label);
      var field=el('input','sz-account-register-input');field.id='sz-register-'+m.id;field.type=m.type;field.autocomplete=m.autocomplete;field.inputMode=m.inputMode;field.placeholder=m.placeholder;field.value=registerValues[m.id]||'';field.dir='ltr';field.style.direction='ltr';field.style.textAlign='left';
      field.addEventListener('input',function(){registerValues[m.id]=field.value;if(registerNotice)registerNotice='';});fields[m.id]=field;card.appendChild(field);
    });
    var codeInput=null;
    if(registerNeedsCode){var cl=el('label','sz-account-register-label','كود التأكيد المطلوب');cl.setAttribute('for','sz-register-code');card.appendChild(cl);codeInput=el('input','sz-account-register-input');codeInput.id='sz-register-code';codeInput.type='text';codeInput.autocomplete='one-time-code';codeInput.placeholder='اكتب الكود';codeInput.value=registerCode;codeInput.addEventListener('input',function(){registerCode=codeInput.value});card.appendChild(codeInput)}
    var consentRow=el('div','sz-account-consent');var consentInput=el('input');consentInput.type='checkbox';consentInput.id='sz-register-consent';consentInput.checked=registerConsent;consentInput.setAttribute('aria-required','true');consentInput.addEventListener('change',function(){registerConsent=consentInput.checked;if(registerNotice==='consent')registerNotice=''});consentRow.appendChild(consentInput);
    var consentText=el('div','sz-account-consent-copy');var consentLabel=el('label',null,'أوافق على ');consentLabel.setAttribute('for','sz-register-consent');consentText.appendChild(consentLabel);var termsLink=el('a',null,'شروط الاستخدام');termsLink.href='./terms.html';termsLink.target='_blank';termsLink.rel='noopener';consentText.appendChild(termsLink);consentText.appendChild(document.createTextNode(' و'));var privacyLink=el('a',null,'سياسة الخصوصية');privacyLink.href='./privacy.html';privacyLink.target='_blank';privacyLink.rel='noopener';consentText.appendChild(privacyLink);consentRow.appendChild(consentText);card.appendChild(consentRow);
    var msg=el('div','sz-account-register-msg');msg.id='sz-account-register-msg';msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');card.appendChild(msg);
    if(registerNotice==='duplicate'){
      var detail=registerTaken&&registerTaken.masked?' ('+registerTaken.masked+')':'';var row=el('div','sz-account-taken-actions');msg.textContent='الوسيلة دي متسجلة بالفعل'+detail;msg.className='sz-account-register-msg is-on sz-account-taken-msg';row.appendChild(msg);
      var login=el('button','sz-account-login','دخول بحسابك');login.type='button';login.addEventListener('click',function(){loginValues.type=registerTaken&&registerTaken.type||'phone';loginValues.value=registerTaken&&registerTaken.type?String(registerValues[registerTaken.type]||'').trim():'';loginNotice='';accountMode='login';render()});row.appendChild(login);card.appendChild(row);
    }else if(registerNotice==='badname')message(msg,'اكتب اسمك زي ما هو مطلوب.');
    else if(registerNotice==='phone')message(msg,'راجع الرقم.');
    else if(registerNotice==='email')message(msg,'راجع الإيميل.');
    else if(registerNotice==='telegram')message(msg,'راجع يوزر التليجرام.');
    else if(registerNotice==='badmedium')message(msg,'راجع وسائل التواصل المدخلة.');
    else if(registerNotice==='contact')message(msg,'اكتب وسيلة تواصل واحدة على الأقل.');
    else if(registerNotice==='need_code')message(msg,'اكتب كود التأكيد اللي وصلك ثم أعد التسجيل.');
    else if(registerNotice==='code_mismatch')message(msg,'الكود مش مطابق، راجعه وجرب تاني.');
    else if(registerNotice==='network')message(msg,'مش قادر أوصل للسيرفر دلوقتي. بياناتك لسه مش متسجلة، جرب تاني.');
    else if(registerNotice==='consent')message(msg,'لازم توافق على شروط الاستخدام وسياسة الخصوصية عشان تسجل.');
    else if(registerNotice==='busy')message(msg,'بنسجل الحساب…','info');
    var submit=el('button','sz-account-register-submit',registerBusy?'جاري التسجيل…':'تسجيل حساب جديد');submit.type='button';submit.disabled=registerBusy;submit.addEventListener('click',function(){
      if(registerBusy)return;
      var n=String(nameInput.value||'').trim(),raw={phone:String(registerValues.phone||'').trim(),telegram:String(registerValues.telegram||'').trim(),email:String(registerValues.email||'').trim()};registerValues.name=nameInput.value;
      var mediums=[];['phone','telegram','email'].forEach(function(t){if(raw[t])mediums.push({type:t,value:raw[t]})});
      if(n.length<2){registerNotice='badname';renderRegister();document.getElementById('sz-register-name').focus();return}
      if(!mediums.length){registerNotice='contact';renderRegister();document.getElementById('sz-register-phone').focus();return}
      if(raw.phone){var digits=raw.phone.replace(/\D/g,'');if(!/^\+?[0-9\s().-]+$/.test(raw.phone)||digits.length<7||digits.length>15){registerNotice='phone';renderRegister();document.getElementById('sz-register-phone').focus();return}}
      if(raw.email){var emailField=document.getElementById('sz-register-email');if(!emailField.checkValidity()){registerNotice='email';renderRegister();document.getElementById('sz-register-email').focus();return}}
      if(raw.telegram&&!/^[A-Za-z0-9_]{5,}$/.test(raw.telegram.replace(/^@/,''))){registerNotice='telegram';renderRegister();document.getElementById('sz-register-telegram').focus();return}
      if(registerNeedsCode&&!String(registerCode||'').trim()){registerNotice='need_code';renderRegister();document.getElementById('sz-register-code').focus();return}
      if(!consentInput.checked){registerConsent=false;registerNotice='consent';renderRegister();document.getElementById('sz-register-consent').focus();return}
      registerConsent=true;
      var payload={name:n,mediums:mediums,device:devId(),consent:{accepted:true,version:'2026-12-24',at:new Date().toISOString()}};if(registerNeedsCode)payload.code=String(registerCode||'').trim();
      registerBusy=true;registerNotice='busy';renderRegister();
      post('/acct/reg',payload).then(function(j){
        registerBusy=false;
        if(j&&j.ok){try{saveLogin(j)}catch(e){registerNotice='network';renderRegister();return}registerValues={name:'',phone:'',telegram:'',email:''};registerCode='';registerNeedsCode=false;registerConsent=false;registerNotice='';registerTaken=null;accountMode='home';render();return}
        var reason=j&&j.reason||'';
        if(reason==='taken'){registerNotice='duplicate';registerTaken=j.taken||null}
        else if(reason==='badname')registerNotice='badname';
        else if(reason==='badmedium')registerNotice=badMediumMessage(j,mediums);
        else if(reason==='need_code'){registerNeedsCode=true;registerNotice='need_code'}
        else if(reason==='code_mismatch'){registerNeedsCode=true;registerNotice='code_mismatch'}
        else if(reason==='noconsent')registerNotice='consent';
        else registerNotice='network';
        renderRegister();
      }).catch(function(){registerBusy=false;registerNotice='network';renderRegister()});
    });
    card.appendChild(submit);card.appendChild(el('p','sz-account-preview-note','بإتمام التسجيل، هتتبعت وسائل التواصل اللي كتبتها للسيرفر.'));
    nameInput.addEventListener('input',function(){registerValues.name=nameInput.value;if(registerNotice)registerNotice=''});
  }
  function renderLogin(){
    showTitle('دخول بحسابك');card.appendChild(el('p','sz-account-register-hint','اختار وسيلة مسجلة في حسابك واكتب بياناتها.'));
    var label=el('label','sz-account-register-label','وسيلة التواصل');label.setAttribute('for','sz-login-type');card.appendChild(label);
    var sel=el('select','sz-account-register-input');sel.id='sz-login-type';[['phone','رقم التليفون'],['telegram','يوزر تليجرام'],['email','البريد الإلكتروني']].forEach(function(x){var o=el('option',null,x[1]);o.value=x[0];sel.appendChild(o)});sel.value=loginValues.type;card.appendChild(sel);
    var valueLabel=el('label','sz-account-register-label','بيانات التواصل');valueLabel.setAttribute('for','sz-login-value');card.appendChild(valueLabel);
    var input=el('input','sz-account-register-input');input.id='sz-login-value';input.type=loginValues.type==='email'?'email':'text';input.autocomplete=loginValues.type==='email'?'email':'off';input.inputMode=loginValues.type==='phone'?'tel':loginValues.type==='email'?'email':'text';input.placeholder=loginValues.type==='phone'?'رقمك بكود الدولة':loginValues.type==='telegram'?'@username':'name@example.com';input.value=loginValues.value||'';input.dir='ltr';input.style.direction='ltr';input.style.textAlign='left';card.appendChild(input);
    sel.addEventListener('change',function(){loginValues.type=sel.value;loginValues.value=input.value;renderLogin()});input.addEventListener('input',function(){loginValues.value=input.value;if(loginNotice)loginNotice=''});
    var msg=el('div','sz-account-register-msg');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');card.appendChild(msg);
    if(loginNotice==='notfound')message(msg,'مش لاقي حساب بالوسيلة دي. راجع البيانات أو سجّل حساب جديد.');else if(loginNotice==='lock')message(msg,'في محاولات دخول كتير. حاول تاني بعد شوية.');else if(loginNotice==='network')message(msg,'مش قادر أوصل للسيرفر دلوقتي. جرب تاني.');else if(loginNotice==='busy')message(msg,'بنتأكد من الحساب…','info');
    var go=el('button','sz-account-register-submit',loginBusy?'جاري الدخول…':'دخول');go.type='button';go.disabled=loginBusy;go.addEventListener('click',function(){
      if(loginBusy)return;var val=String(input.value||'').trim();if(!val){loginNotice='notfound';renderLogin();document.getElementById('sz-login-value').focus();return}
      loginValues={type:sel.value,value:val};loginBusy=true;loginNotice='busy';renderLogin();
      post('/acct/login',{medium:{type:loginValues.type,value:loginValues.value},device:devId()}).then(function(j){loginBusy=false;if(j&&j.ok){loginMedium={type:loginValues.type,value:loginValues.value};try{saveLogin(j)}catch(e){loginNotice='network';renderLogin();return}loginNotice='';accountMode='home';render();return}loginNotice=j&&j.reason==='lock'?'lock':j&&j.reason==='notfound'?'notfound':'network';renderLogin()}).catch(function(){loginBusy=false;loginNotice='network';renderLogin()});
    });card.appendChild(go);
  }
  function getAccount(id,force){
    if(!id||accountLoading===id)return;if(!force&&accountInfo&&String(accountInfo.id)===String(id))return;if(!force&&accountRequested===id&&accountError)return;
    accountLoading=id;accountRequested=id;accountError='';
    post('/acct/get',{id:id}).then(function(j){accountLoading='';if(j&&j.ok&&j.account){accountInfo=j.account;accountError=''}else{accountError=id}if(sheet&&sheet.classList.contains('is-open')&&accountMode==='home')render()}).catch(function(){accountLoading='';accountError=id;if(sheet&&sheet.classList.contains('is-open')&&accountMode==='home')render()});
  }
  function renderContactStep(info,u){
    card.appendChild(el('p','sz-account-register-hint','خطوة مرة واحدة بس: سجّل رقمك كامل عشان المسؤول يقدر يتواصل معاك على واتساب أو بالتليفون. الإيميل اختياري.'));
    if(!loginMedium){
      card.appendChild(el('p','sz-account-register-hint','عشان نحفظ الرقم بشكل آمن، ادخل بحسابك مرة واحدة تاني.'));
      var b=el('button','sz-account-login','ادخل بحسابك');b.type='button';
      b.addEventListener('click',function(){accountMode='login';loginValues={type:'phone',value:''};loginNotice='';render()});
      card.appendChild(b);return;
    }
    card.appendChild(el('label','sz-account-register-label','رقم التليفون'));
    var ph=el('input','sz-account-register-input');ph.id='sz-contact-phone';ph.type='tel';ph.inputMode='tel';ph.dir='ltr';ph.placeholder='01xxxxxxxxx';ph.value=contactPhone||'';card.appendChild(ph);
    card.appendChild(el('label','sz-account-register-label','الإيميل (اختياري)'));
    var em=el('input','sz-account-register-input');em.id='sz-contact-email';em.type='email';em.dir='ltr';em.placeholder='name@example.com';em.value=contactEmail||'';card.appendChild(em);
    var msg=el('div','sz-account-register-msg');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');card.appendChild(msg);
    if(contactNotice==='badphone')message(msg,'الرقم مش مظبوط. اكتب من ٨ لـ ١٥ رقم.');
    else if(contactNotice==='badmedium')message(msg,'مش قادر أتأكد من الحساب. ادخل بحسابك تاني.');
    else if(contactNotice==='network')message(msg,'مش قادر أوصل للسيرفر دلوقتي. جرب تاني.');
    var go=el('button','sz-account-register-submit',contactBusy?'بنحفظ…':'احفظ رقمي');go.type='button';go.disabled=contactBusy;
    go.addEventListener('click',function(){
      if(contactBusy)return;
      contactPhone=String(ph.value||'').trim();contactEmail=String(em.value||'').trim();
      var digits=contactPhone.replace(/[^0-9]/g,'');
      if(digits.length<8||digits.length>15){contactNotice='badphone';render();return}
      contactBusy=true;contactNotice='';render();
      post('/acct/setcontact',{id:info.id,medium:loginMedium,phone:digits,email:contactEmail}).then(function(j){
        contactBusy=false;
        if(j&&j.ok){contactPhone='';contactEmail='';loginMedium=null;accountInfo=null;contactNotice='';getAccount(info.id,true);render();return}
        contactNotice=(j&&j.reason==='badphone')?'badphone':(j&&j.reason==='verify')?'badmedium':'network';render();
      }).catch(function(){contactBusy=false;contactNotice='network';render()});
    });
    card.appendChild(go);
  }
  function renderRemoteAccount(u){
    var info=accountInfo&&String(accountInfo.id)===String(u.id)?accountInfo:null;
    if(accountLoading===String(u.id)){card.appendChild(el('p','sz-account-register-hint','بنجلب بيانات حسابك…'));return}
    if(!info){card.appendChild(el('p','sz-account-register-hint','تعذر تحميل بيانات الحساب من السيرفر. جرّب تحديث البيانات.'));var retry=el('button','sz-account-map','تحديث البيانات');retry.type='button';retry.addEventListener('click',function(){getAccount(u.id,true);render()});card.appendChild(retry);return}
    if(info.need_contact){renderContactStep(info,u);return}
    var mids=Array.isArray(info.mediums)?info.mediums:[];if(mids.length){var mb=el('div','sz-account-subject');mb.appendChild(el('strong',null,'وسائل التواصل'));mids.forEach(function(m){mb.appendChild(el('div','sz-account-id',typeLabel(m&&m.type)+(m&&m.masked?' · '+m.masked:'')))});card.appendChild(mb)}
    var p=info.progress||{},done=Number(p.done)||0,total=Number(p.total)||0,linked=p.linked;
    var stats=el('div','sz-account-grid');
    if(total>0){var a=el('div','sz-account-stat');a.appendChild(el('small',null,'إنجازات المحاضرات'));a.appendChild(el('b',null,done+' / '+total));a.querySelector('b').setAttribute('dir','ltr');stats.appendChild(a)}
    var b=el('div','sz-account-stat');b.appendChild(el('small',null,'ربط الحساب بالكود'));b.appendChild(el('b',null,linked?'مربوط':'مش مربوط'));stats.appendChild(b);card.appendChild(stats);
    if(total>0){
      var prog=el('div','sz-account-progress');
      var h=el('div','sz-account-progress-head');
      h.appendChild(el('strong',null,'تقدمك في كل المواد'));
      var cnt=el('span','sz-account-count',done+' / '+total);
      cnt.setAttribute('dir','ltr');h.appendChild(cnt);prog.appendChild(h);
      var tr=el('div','sz-account-track'),fill=el('i');
      fill.style.width=(total?Math.max(0,Math.min(100,Math.round(done/total*100))):0)+'%';
      tr.appendChild(fill);prog.appendChild(tr);card.appendChild(prog);
    } else {
      card.appendChild(el('p','sz-account-register-hint','مفيش محاضرات مربوطة بالحساب ده لحد دلوقتي. لو عندك كود معسكر اربطه من التسجيل.'));
    }
    var rows=Array.isArray(p.by_subject)?p.by_subject:[];if(!Array.isArray(p.by_subject)&&p.by_subject&&typeof p.by_subject==='object')Object.keys(p.by_subject).forEach(function(k){var x=p.by_subject[k];if(x&&typeof x==='object')rows.push(Object.assign({name:k},x))});
    if(rows.length){var box=el('div','sz-account-subjects');rows.forEach(function(s){var name=s.name||s.subject||s.title||'مادة',d=Number(s.done)||0,t=Number(s.total)||0,row=el('div','sz-account-subject'),head=el('div','sz-account-subhead');head.appendChild(el('strong',null,String(name)));var count=el('span','sz-account-count',d+' / '+t);count.setAttribute('dir','ltr');head.appendChild(count);row.appendChild(head);var track=el('div','sz-account-subtrack'),f=el('i');f.style.width=(t?Math.max(0,Math.min(100,Math.round(d/t*100))):0)+'%';track.appendChild(f);row.appendChild(track);box.appendChild(row)});card.appendChild(box)}
    var refresh=el('button','sz-account-map','تحديث البيانات');refresh.type='button';refresh.addEventListener('click',function(){accountInfo=null;getAccount(u.id,true);render()});card.appendChild(refresh);
  }
  function renderDeleteRequest(u){
    var box=el('section','sz-account-delreq');box.setAttribute('aria-labelledby','sz-account-delreq-title');box.appendChild(el('strong','sz-account-delreq-title','طلب حذف البيانات'));
    box.appendChild(el('p','sz-account-delreq-copy','الطلب بيتسجل في لوحة الإدارة لمراجعة المسؤول وتنفيذ الحذف يدويًا. إرسال الطلب مش حذف فوري أو تلقائي.'));
    var msg=el('div','sz-account-delreq-msg',deleteMessage);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');box.appendChild(msg);
    var btn=el('button','sz-account-delreq-btn',deleteBusy?'جاري إرسال الطلب…':deleteSent?'تم إرسال الطلب':'اطلب حذف بياناتي');btn.type='button';btn.disabled=deleteBusy||deleteSent;
    btn.addEventListener('click',function(){if(deleteBusy||deleteSent)return;deleteBusy=true;deleteMessage='';render();var payload={device:devId()};if(u&&u.id)payload.id=String(u.id);post('/acct/delreq',payload).then(function(j){deleteBusy=false;if(j&&j.ok){deleteSent=true;deleteMessage='وصل الطلب للمسؤول عشان يراجعه وينفّذ الحذف بنفسه.'}else if(j&&(j.reason==='ratelimit'||j.__status===429))deleteMessage='جرب تاني بعد شوية.';else if(j&&j.reason==='notfound')deleteMessage='مش لاقيين بيانات مرتبطة بالطلب. اتأكد من دخولك بحسابك وحاول تاني.';else deleteMessage='تعذر إرسال الطلب. جرّب تاني لما الاتصال يرجع.';render()}).catch(function(){deleteBusy=false;deleteMessage='تعذر إرسال الطلب. جرّب تاني لما الاتصال يرجع.';render()})});box.appendChild(btn);card.appendChild(box);
  }
  function render(){
    if(!card)return;
    if(accountMode==='register'){renderRegister();return}if(accountMode==='login'){renderLogin();return}
    showTitle('حسابي');var u=user(),st=el('div','sz-account-status'+(u?' is-in':''));st.appendChild(el('span','sz-account-dot'));var txt=el('div');txt.appendChild(el('strong',null,u?'مسجل دخول':'مش مسجل دخول'));txt.appendChild(el('span','sz-account-id',u?(u.name||''):'سجّل حسابك أو ادخل بوسيلة التواصل.'));st.appendChild(txt);card.appendChild(st);renderThemeChooser();
    if(u&&u.id){if(!accountInfo||String(accountInfo.id)!==String(u.id))getAccount(u.id,false);renderRemoteAccount(u);renderDeleteRequest(u);return}
    if(u&&!u.id){card.appendChild(el('p','sz-account-register-hint','الدخول القديم متاح على الجهاز ده. ادخل بوسيلة التواصل عشان تفتح بيانات حسابك على السيرفر.'))}
    var actions=el('div','sz-account-actions');var login=el('button','sz-account-login','دخول بحسابك');login.type='button';login.addEventListener('click',function(){loginValues={type:'phone',value:''};loginNotice='';accountMode='login';render()});actions.appendChild(login);var register=el('button','sz-account-register','تسجيل حساب جديد');register.type='button';register.addEventListener('click',function(){registerValues={name:'',phone:'',telegram:'',email:''};registerCode='';registerNeedsCode=false;registerConsent=false;registerNotice='';registerTaken=null;accountMode='register';render()});actions.appendChild(register);card.appendChild(actions);renderDeleteRequest(u);
  }
  function mount(){
    var host=document.querySelector('#sz-hdr-theme .sz-hdr-side');if(!host)return;var b=document.getElementById('sz-account-tab');
    if(!b){b=document.createElement('button');b.type='button';b.id='sz-account-tab';b.className='sz-hdr-btn sz-account-nav';b.setAttribute('aria-label','حسابي');b.innerHTML='<span class="sz-hdr-ic" aria-hidden="true">👤</span><span class="sz-hdr-lb">حسابي</span>';b.addEventListener('click',function(){make();render();sheet.classList.add('is-open');document.documentElement.style.overflow='hidden'});host.appendChild(b)}else if(b.parentNode!==host)host.appendChild(b);
    ['sz-camp2-card','sz-camps','szc-inline','sz-grade-card','sz-planfit-card','sz-explain-card','sz-pairs-card','sz-mot-card','sz-mot2-card','sz-signin-card'].forEach(function(id){var e=document.getElementById(id);if(e)e.classList.add('sz-preview-hidden')});
  }
  function syncDoneButtons(){
    document.querySelectorAll('#root .sab-camp-list li').forEach(function(row){var inp=row.querySelector('.sab-camp-check input[type="checkbox"]');if(!inp)return;var b=row.querySelector('.sz-lecture-done');if(!b){b=el('button','sz-lecture-done');b.type='button';b.setAttribute('aria-label','تبديل علامة إتمام المحاضرة');b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var input=row.querySelector('.sab-camp-check input[type="checkbox"]');if(input)input.click();setTimeout(function(){syncDoneButtons();if(sheet&&sheet.classList.contains('is-open')&&accountMode==='home')render()},120)});row.appendChild(b)}var on=!!inp.checked||row.classList.contains('is-done');b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on));var label=on?'✓ خلصت':'خلصت';if(b.textContent!==label)b.textContent=label});
  }
  document.addEventListener('change',function(e){if(e.target&&e.target.matches&&e.target.matches('.sab-camp-check input'))setTimeout(function(){syncDoneButtons();if(sheet&&sheet.classList.contains('is-open')&&accountMode==='home')render()},100)});
  document.addEventListener('click',function(e){
    var target=e.target&&e.target.closest?e.target:null;if(!target)return;
    var lecture=target.closest('.sz-sum-row[data-sum-i]');if(lecture&&!lecture.classList.contains('is-final')){var i=parseInt(lecture.getAttribute('data-sum-i'),10),title=document.getElementById('sz-sum-title'),subject=title&&String(title.textContent||'').trim();if(subject&&isFinite(i)&&i>=0)sendEvent('lec',{subject:subject,n:1})}
    var option=target.closest('.sz-q .sz-opt');if(option){var q=option.closest('.sz-q');if(q&&!q.getAttribute('data-answered')&&!q.getAttribute('data-sz-q-sent')){q.setAttribute('data-sz-q-sent','1');var qt=document.getElementById('sz-sum-title'),qs=qt&&String(qt.textContent||'').trim();sendEvent('q',qs?{subject:qs,n:1}:{n:1})}}
  },true);
  try{new MutationObserver(function(){mount();syncDoneButtons()}).observe(document.documentElement,{subtree:true,childList:true})}catch(e){}
  mount();syncDoneButtons();recordVisit();setInterval(function(){mount();syncDoneButtons();if(sheet&&sheet.classList.contains('is-open')&&accountMode==='home')render()},900);
})();
