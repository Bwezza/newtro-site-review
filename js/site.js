/* Newtro v3 (from v2): small, dependency free motion. Respects prefers-reduced-motion. */
(function(){
  var d=document,root=d.documentElement;
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!still) root.classList.add('js');
  else d.addEventListener('DOMContentLoaded',function(){[].forEach.call(d.querySelectorAll('svg'),function(s){if(s.pauseAnimations)s.pauseAnimations();});});

  // sticky header state
  var bar=d.querySelector('.topbar');
  function onScroll(){ if(bar) bar.classList.toggle('scrolled',window.scrollY>8); }
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});

  // reveal on scroll
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if(!still && 'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    rv.forEach(function(el){io.observe(el);});
  } else rv.forEach(function(el){el.classList.add('in');});

  // cursor spotlight on cards and buttons
  if(!still && window.matchMedia('(hover:hover)').matches){
    d.addEventListener('pointermove',function(ev){
      var t=ev.target.closest&&ev.target.closest('.cap,.btn');
      if(!t) return;
      var r=t.getBoundingClientRect();
      t.style.setProperty('--mx',(ev.clientX-r.left)+'px');
      t.style.setProperty('--my',(ev.clientY-r.top)+'px');
    },{passive:true});
  }

  // hero system map: light nodes in order as the packet passes
  var map=d.querySelector('.map');
  if(map && !still){
    var order=['n-ads','n-site','n-crm','n-ai','n-quote','n-acct','n-dash'];
    var i=0;
    setInterval(function(){
      order.forEach(function(id){var n=map.querySelector('#'+id); if(n) n.classList.remove('on');});
      var n=map.querySelector('#'+order[i]); if(n) n.classList.add('on');
      i=(i+1)%order.length;
    },900);
  }

  // scroll story: which step is in view drives the sticky panel
  var stage=d.querySelector('.stage');
  if(stage){
    var steps=[].slice.call(d.querySelectorAll('.steps-txt li'));
    var label=stage.querySelector('.bar span');
    var names=stage.getAttribute('data-labels').split('|');
    function set(k){ stage.setAttribute('data-s',k); if(label) label.textContent=names[k]; steps.forEach(function(s,j){s.classList.toggle('act',j===k);}); }
    set(0);
    if('IntersectionObserver' in window){
      var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting) set(steps.indexOf(e.target));});},{rootMargin:'-45% 0px -45% 0px'});
      steps.forEach(function(s){so.observe(s);});
    }
  }

  // jump nav highlight on the services page
  var jump=d.querySelector('.jump');
  if(jump && 'IntersectionObserver' in window){
    var links=[].slice.call(jump.querySelectorAll('a'));
    var jo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){var on=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('act',on); if(on&&window.scrollY>200&&jump.scrollWidth>jump.clientWidth){jump.scrollTo({left:a.offsetLeft-20,behavior:still?'auto':'smooth'});}});}});},{rootMargin:'-40% 0px -55% 0px'});
    links.forEach(function(a){var h=a.getAttribute('href')||''; if(h.charAt(0)!=='#') return; var s=d.querySelector(h); if(s) jo.observe(s);});
    window.addEventListener('scroll',function(){ if(window.scrollY<200){ links.forEach(function(a){a.classList.remove('act');}); if(jump.scrollLeft) jump.scrollLeft=0; } },{passive:true});
  }

  // subtle parallax on marked images
  var par=[].slice.call(d.querySelectorAll('[data-par]'));
  if(par.length && !still){
    var tick=false;
    function run(){ var h=window.innerHeight; par.forEach(function(el){var r=el.parentNode.getBoundingClientRect(); if(r.bottom<0||r.top>h) return; var p=(r.top+r.height/2-h/2)/h; el.style.transform='translate3d(0,'+(p*-28).toFixed(1)+'px,0) scale(1.08)';}); tick=false; }
    window.addEventListener('scroll',function(){ if(!tick){tick=true;requestAnimationFrame(run);} },{passive:true});
    run();
  }


  // mobile sticky "Book a call" (not on the contact page, hidden near the end)
  var mb=d.querySelector('.mbook');
  if(mb){
    if(location.pathname.indexOf('/contact/')===0) mb.parentNode.removeChild(mb);
    else{ var fin=d.querySelector('.final,.foot'); var mt=function(){ var nearEnd=fin&&fin.getBoundingClientRect().top<window.innerHeight; mb.classList.toggle('show',window.scrollY>480&&!nearEnd); }; mt(); window.addEventListener('scroll',mt,{passive:true}); }
  }

  // contact form: validation, spam guard, in place success
  var f=d.getElementById('cform');
  if(f){
    var st=d.getElementById('fstatus'), btn=f.querySelector('button[type=submit]');
    var rules=[['f-name','e-name',function(v){return v.trim().length>1;}],['f-email','e-email',function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());}],['f-msg','e-msg',function(v){return v.trim().length>4;}]];
    function check(){ var first=null; rules.forEach(function(r){ var el=d.getElementById(r[0]), er=d.getElementById(r[1]); var ok=r[2](el.value); el.setAttribute('aria-invalid',ok?'false':'true'); if(ok){el.removeAttribute('aria-describedby');er.hidden=true;} else {el.setAttribute('aria-describedby',r[1]);er.hidden=false; if(!first) first=el;} }); return first; }
    rules.forEach(function(r){ d.getElementById(r[0]).addEventListener('blur',function(){ if(this.value) check(); }); });
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      var bad=check(); if(bad){ bad.focus(); st.className='status bad'; st.textContent='Please fix the highlighted fields.'; return; }
      if(f.botcheck && f.botcheck.checked) return;
      btn.disabled=true; btn.textContent='Sending'; st.className='status'; st.textContent='';
      var data=new FormData(f);
      fetch(f.action,{method:'POST',headers:{'Accept':'application/json'},body:data}).then(function(r){return r.json().then(function(j){return {ok:r.ok&&j.success,j:j};});}).then(function(res){
        if(res.ok){ f.reset(); st.className='status ok'; st.textContent='Thanks, your message is on its way. Brent or John will reply within one business day.'; btn.textContent='Sent'; if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:'form-sent',title:'Contact form sent',event:true}); }
        else { throw new Error('send'); }
      }).catch(function(){ btn.disabled=false; btn.textContent='Send message'; st.className='status bad'; st.innerHTML='That did not send. Please try again, or email <a href="mailto:info@newtrodesigns.com">info@newtrodesigns.com</a>.'; });
    });
  }

  // booking iframe: follow Cal.com size messages so nothing is clipped
  var cal=d.querySelector('iframe.cal');
  if(cal&&cal.getAttribute('data-src')){
    var go=function(){ if(!cal.src && window.matchMedia('(min-width:601px)').matches) cal.src=cal.getAttribute('data-src'); };
    // load after the page has settled, or at once if someone heads for the calendar
    window.addEventListener('load',function(){ setTimeout(go,1200); });
    ['pointerdown','keydown','touchstart'].forEach(function(t){ window.addEventListener(t,go,{once:true,passive:true}); });
    if(location.hash==='#book') window.addEventListener('load',go);
  }
  if(cal){
    window.addEventListener('message',function(ev){
      if(!/^https:\/\/(app\.)?cal\.com$/.test(ev.origin)) return;
      var m=ev.data, h=m&&m.data&&(m.data.iframeHeight||m.data.height);
      if(m&&(m.type==='__dimensionChanged'||m.type==='dimension-changed')&&h>300) cal.style.height=Math.ceil(h)+'px';
    });
  }

  // services: detail lists stay open on wider screens
  [].forEach.call(d.querySelectorAll('details.svcmore'),function(x){x.open=true;});
  if(window.matchMedia('(min-width:601px)').matches){ [].forEach.call(d.querySelectorAll('details.svcmore'),function(x){x.open=true; var s=x.querySelector('summary'); if(s){s.setAttribute('tabindex','-1'); s.addEventListener('click',function(e){e.preventDefault();});}}); }

  // close the mobile menu after picking a link
  var menu=d.querySelector('.menu');
  if(menu) menu.addEventListener('click',function(e){ if(e.target.tagName==='A') menu.removeAttribute('open'); });
})();
