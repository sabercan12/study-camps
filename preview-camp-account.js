/* Local preview only. It does not publish or change service-side data. */
(function(){
  var MK='camps3.member.v1',VK='camps3.visitor.v1',DK='camps2.done.v1';
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
  function user(){var v=read(VK);if(!v||!v.name)v=read(MK);return v&&v.name?v:null}
  function doneMap(){var d=read(DK);return d&&typeof d==='object'?d:{}}
  function progress(){
    var L=window.__szLec||{},S=window.__szSubj||[],isDone=window.__szLecDone||function(k){return !!doneMap()[k]},by={},all=0,done=0;
    Object.keys(L).forEach(function(k){var r=L[k];if(!r||typeof r[0]!=='number')return;var i=r[0];if(!by[i])by[i]={name:S[i]||('مادة '+(i+1)),all:0,done:0};by[i].all++;all++;if(isDone(k)){by[i].done++;done++;}});
    return {all:all,done:done,by:Object.keys(by).map(function(k){return by[k]})};
  }
  function levelText(){var x=document.getElementById('sz-mot-card');if(!x)return '—';var t=(x.innerText||'').replace(/\s+/g,' '),m=t.match(/مستوى\s*([\d٠-٩]+)/);return m?m[1]:'—'}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  var sheet=null,card=null;
  function close(){if(sheet)sheet.classList.remove('is-open');document.documentElement.style.overflow=''}
  function make(){
    if(sheet)return sheet;
    sheet=el('div');sheet.id='sz-account-sheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','حسابي');
    card=el('section','sz-account-card');card.setAttribute('dir','rtl');
    sheet.appendChild(card);sheet.addEventListener('click',function(e){if(e.target===sheet)close()});document.body.appendChild(sheet);return sheet;
  }
  function render(){
    if(!card)return;
    var p=progress(),u=user(),pc=p.all?Math.round(p.done/p.all*100):0;
    card.innerHTML='';
    var top=el('div','sz-account-top');top.appendChild(el('strong',null,'حسابي'));
    var x=el('button','sz-account-close','×');x.type='button';x.setAttribute('aria-label','إغلاق');x.addEventListener('click',close);top.appendChild(x);card.appendChild(top);
    var st=el('div','sz-account-status'+(u?' is-in':''));st.appendChild(el('span','sz-account-dot'));
    var txt=el('div');txt.appendChild(el('strong',null,u?'مسجل دخول':'مش مسجل دخول'));
    if(u){var ids=el('span','sz-account-id');ids.textContent=(u.name||'')+' · الكود '+(u.code||'—');txt.appendChild(ids)}
    else txt.appendChild(el('span','sz-account-id','ادخل باسمك وكودك من هنا عشان تفتح حسابك.'));
    st.appendChild(txt);card.appendChild(st);
    if(!u){var login=el('button','sz-account-login','دخول بحسابك');login.type='button';login.addEventListener('click',function(){close();if(window.__szOpenSignin)window.__szOpenSignin();else setTimeout(function(){if(window.__szOpenSignin)window.__szOpenSignin()},300)});card.appendChild(login)}
    var grid=el('div','sz-account-grid');
    var a=el('div','sz-account-stat');a.appendChild(el('small',null,'إنجازات المحاضرات'));a.appendChild(el('b',null,String(p.done)));grid.appendChild(a);
    var b=el('div','sz-account-stat');b.appendChild(el('small',null,'المستوى'));b.appendChild(el('b',null,levelText()));grid.appendChild(b);card.appendChild(grid);
    var prog=el('div','sz-account-progress');var h=el('div','sz-account-progress-head');h.appendChild(el('strong',null,'تقدمك في كل المواد'));var count=el('span','sz-account-count',p.done+' / '+p.all);count.setAttribute('dir','ltr');h.appendChild(count);prog.appendChild(h);
    var track=el('div','sz-account-track'),fill=el('i');fill.style.width=pc+'%';track.appendChild(fill);prog.appendChild(track);card.appendChild(prog);
    var subjects=el('div','sz-account-subjects');
    p.by.forEach(function(s){var row=el('div','sz-account-subject'),head=el('div','sz-account-subhead');head.appendChild(el('strong',null,s.name));var cnt=el('span','sz-account-count',s.done+' / '+s.all);cnt.setAttribute('dir','ltr');head.appendChild(cnt);row.appendChild(head);var tr=el('div','sz-account-subtrack'),f=el('i');f.style.width=(s.all?Math.round(s.done/s.all*100):0)+'%';tr.appendChild(f);row.appendChild(tr);subjects.appendChild(row)});
    if(!p.by.length)subjects.appendChild(el('div','sz-account-subject','جاري تحميل المواد والتقدم…'));
    card.appendChild(subjects);
    var map=el('button','sz-account-map','خريطة تقدمي ومكافآتي');map.type='button';map.addEventListener('click',function(){close();if(window.__szMapOpen)window.__szMapOpen()});card.appendChild(map);
  }
  function mount(){
    var host=document.querySelector('#sz-hdr-theme .sz-hdr-side');if(!host)return;
    var b=document.getElementById('sz-account-tab');
    if(!b){b=document.createElement('button');b.type='button';b.id='sz-account-tab';b.className='sz-hdr-btn sz-account-nav';b.setAttribute('aria-label','حسابي');b.innerHTML='<span class="sz-hdr-ic" aria-hidden="true">👤</span><span class="sz-hdr-lb">حسابي</span>';b.addEventListener('click',function(){make();render();sheet.classList.add('is-open');document.documentElement.style.overflow='hidden'});host.appendChild(b)}else if(b.parentNode!==host)host.appendChild(b);
    var hidden=['sz-camp2-card','sz-camps','szc-inline','sz-grade-card','sz-planfit-card','sz-explain-card','sz-pairs-card','sz-mot-card','sz-mot2-card','sz-signin-card'];
    hidden.forEach(function(id){var e=document.getElementById(id);if(e)e.classList.add('sz-preview-hidden')});
  }
  function syncDoneButtons(){
    var rows=document.querySelectorAll('#root .sab-camp-list li');
    rows.forEach(function(row){
      var inp=row.querySelector('.sab-camp-check input[type="checkbox"]');if(!inp)return;
      var b=row.querySelector('.sz-lecture-done');
      if(!b){b=el('button','sz-lecture-done');b.type='button';b.setAttribute('aria-label','تبديل علامة إتمام المحاضرة');b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var input=row.querySelector('.sab-camp-check input[type="checkbox"]');if(input)input.click();setTimeout(function(){syncDoneButtons();if(sheet&&sheet.classList.contains('is-open'))render()},120)});row.appendChild(b)}
      var on=!!inp.checked||row.classList.contains('is-done');b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on));var label=on?'✓ خلصت':'خلصت';if(b.textContent!==label)b.textContent=label;
    });
  }
  document.addEventListener('change',function(e){if(e.target&&e.target.matches&&e.target.matches('.sab-camp-check input'))setTimeout(function(){syncDoneButtons();if(sheet&&sheet.classList.contains('is-open'))render()},100)});
  try{new MutationObserver(function(){mount();syncDoneButtons()}).observe(document.documentElement,{subtree:true,childList:true})}catch(e){}
  mount();syncDoneButtons();setInterval(function(){mount();syncDoneButtons();if(sheet&&sheet.classList.contains('is-open'))render()},900);
})();
