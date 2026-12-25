/* Newtro v2: small, dependency free motion. Respects prefers-reduced-motion. */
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
    links.forEach(function(a){var s=d.querySelector(a.getAttribute('href')); if(s) jo.observe(s);});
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

  // close the mobile menu after picking a link
  var menu=d.querySelector('.menu');
  if(menu) menu.addEventListener('click',function(e){ if(e.target.tagName==='A') menu.removeAttribute('open'); });
})();
