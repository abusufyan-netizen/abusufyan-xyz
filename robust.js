// Robust Editorial Engineer interactions — theme, reveal, pointer-lean, sweep, completion
(function(){
  var root=document.documentElement;
  try{var saved=localStorage.getItem('theme');if(saved){root.dataset.theme=saved;}
  else if(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches){root.dataset.theme='dark';}}catch(e){}
  function label(){var b=document.querySelector('.theme-toggle');if(b)b.textContent=root.dataset.theme==='dark'?'Light':'Dark';}
  document.addEventListener('DOMContentLoaded',function(){
    label();
    var t=document.querySelector('.theme-toggle');
    if(t)t.addEventListener('click',function(){
      root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem('theme',root.dataset.theme);}catch(e){}
      label();
    });
    var sweep=document.createElement('div');sweep.id='sweep';document.body.appendChild(sweep);
    var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('a[href^="#"]').forEach(function(a){
      a.addEventListener('click',function(){
        if(reduced)return;
        sweep.classList.remove('go');void sweep.offsetWidth;sweep.classList.add('go');
      });
    });
    var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:.12}):null;
    document.querySelectorAll('.reveal').forEach(function(el){
      if(io&&!reduced)io.observe(el);else el.classList.add('in');
    });
    if(matchMedia('(pointer: fine)').matches&&!reduced){
      document.querySelectorAll('.btn-dark,.btn-out,.nav-hire').forEach(function(el){
        el.addEventListener('pointermove',function(ev){
          var r=el.getBoundingClientRect();
          var x=(ev.clientX-r.left)/r.width-.5, y=(ev.clientY-r.top)/r.height-.5;
          el.style.transform='translate('+(x*6)+'px,'+(y*4)+'px)';
        });
        el.addEventListener('pointerleave',function(){el.style.transform='';});
      });
    }
    // Differentiated completion: outbound hire/contact actions confirm before leaving
    document.querySelectorAll('.cta-links a,.nav-hire').forEach(function(a){
      a.addEventListener('click',function(){
        if(a.classList.contains('done'))return;
        var old=a.textContent;a.classList.add('done');a.textContent='Opening — talk soon ✓';
        setTimeout(function(){a.classList.remove('done');a.textContent=old;},2600);
      });
    });
  });
})();

// Stat count-up on view (real numbers only, reduced-motion safe)
(function(){
  document.addEventListener('DOMContentLoaded',function(){
    var els=document.querySelectorAll('.stat-n,.pn');
    if(!els.length)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;io.unobserve(e.target);
        var el=e.target,m=el.textContent.trim().match(/^(\d+)(\+?)$/);
        if(!m)return;
        var end=parseInt(m[1],10),suffix=m[2],start=null,dur=1100;
        function step(ts){
          if(!start)start=ts;
          var p=Math.min((ts-start)/dur,1),ease=1-Math.pow(1-p,3);
          el.textContent=Math.round(end*ease)+suffix;
          if(p<1)requestAnimationFrame(step);else el.textContent=end+suffix;
        }
        requestAnimationFrame(step);
      });
    },{threshold:.4});
    els.forEach(function(el){io.observe(el);});
  });
})();

// Red neon hover: glow follows the pointer inside the hovered card.
// Fine-pointer only; reduced-motion/touch keep the centred CSS fallback.
(function(){
  document.addEventListener('DOMContentLoaded',function(){
    if(!matchMedia('(pointer: fine)').matches)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var sel='.hero-stats .stat,.impact-item,.rev-card,.svc-card,.price-card,.belief,.maker-card,.flag-card,.exp-list li,.tl-item,.listing .li,.hero-index a,.exp-item,.proj-item,.edu-item,.skills-grid>div,.cta-wrap .cta-link';
    document.querySelectorAll(sel).forEach(function(el){
      var raf=0;
      el.addEventListener('pointermove',function(ev){
        if(raf)return;
        raf=requestAnimationFrame(function(){
          raf=0;
          var r=el.getBoundingClientRect();
          if(!r.width||!r.height)return;
          el.style.setProperty('--mx',(((ev.clientX-r.left)/r.width)*100).toFixed(1)+'%');
          el.style.setProperty('--my',(((ev.clientY-r.top)/r.height)*100).toFixed(1)+'%');
        });
      });
      el.addEventListener('pointerleave',function(){
        el.style.removeProperty('--mx');el.style.removeProperty('--my');
      });
    });
  });
})();

// Mobile menu (2026-12-24, approved demo): slim bar + hamburger + full-screen
// glass overlay at <=1100px (tablet included, no nav wrap). Built from the existing nav links so every page
// (index, services, CV) stays in sync; desktop markup/behaviour untouched.
(function(){
  document.addEventListener('DOMContentLoaded',function(){
    var nav=document.querySelector('body>nav');
    if(!nav){
      // CV page: inject the same bar (mobile-only via .nav-cv), standard links.
      nav=document.createElement('nav');
      nav.className='nav-cv';
      nav.innerHTML='<a href="https://abusufyan.xyz" class="nav-brand">ABU SUFYAN<b>.</b><small>FOUNDER · NETIZEN LABS</small></a>'+
        '<div class="nav-links">'+
        '<a href="/#tools">Tools</a><a href="/#writing">Writing</a><a href="/#about">About</a>'+
        '<a href="/services">Services</a><a href="/#resume">Resume</a><a href="/#proof">Stats</a>'+
        '<a href="https://wtkpro.site" target="_blank" rel="noopener noreferrer">WTK Pro ↗</a>'+
        '<a href="/#contact" class="nav-hire">Hire / Contact</a></div>';
      document.body.insertBefore(nav,document.body.firstChild);
    }
    var links=nav.querySelectorAll('.nav-links a');
    if(!links.length)return;
    var burger=document.createElement('button');
    burger.className='nav-burger';burger.type='button';
    burger.setAttribute('aria-label','Open menu');
    burger.setAttribute('aria-expanded','false');
    burger.setAttribute('aria-controls','menu-overlay');
    burger.innerHTML='<span></span><span></span>';
    nav.appendChild(burger);
    var overlay=document.createElement('div');
    overlay.className='menu-overlay';overlay.id='menu-overlay';
    overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Menu');
    var inner='<nav aria-label="Mobile menu">';
    links.forEach(function(a,i){
      var hire=a.classList.contains('nav-hire')?' mhire':'';
      var ext=a.target?' target="_blank" rel="noopener noreferrer"':'';
      inner+='<a class="mlink'+hire+'" href="'+a.getAttribute('href')+'"'+ext+'>'+
        '<span class="num">'+('0'+(i+1)).slice(-2)+'</span>'+a.textContent.trim().replace(/\s*[→↗]\s*$/,'')+
        '<span class="arr" aria-hidden="true">↗</span></a>';
    });
    inner+='</nav><div class="ofoot"><span><b>Abu Sufyan</b> · Founder, Netizen Labs</span>'+
      '<button class="theme-toggle" type="button" aria-label="Toggle colour theme">Dark</button></div>';
    overlay.innerHTML=inner;
    document.body.appendChild(overlay);
    document.body.classList.add('menu-ready');
    var root=document.documentElement;
    var footToggle=overlay.querySelector('.theme-toggle');
    function syncLabel(){footToggle.textContent=root.dataset.theme==='dark'?'Light':'Dark';}
    syncLabel();
    footToggle.addEventListener('click',function(){
      root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem('theme',root.dataset.theme);}catch(e){}
      syncLabel();
      var main=document.querySelector('body>nav .theme-toggle');
      if(main)main.textContent=footToggle.textContent;
    });
    var open=false;
    function setMenu(next,refocus){
      open=next;
      document.body.classList.toggle('menu-open',open);
      burger.setAttribute('aria-expanded',open?'true':'false');
      burger.setAttribute('aria-label',open?'Close menu':'Open menu');
      if(open){
        var first=overlay.querySelector('a.mlink');
        if(first)setTimeout(function(){first.focus({preventScroll:true});},380);
      }else if(refocus){burger.focus({preventScroll:true});}
    }
    burger.addEventListener('click',function(){setMenu(!open,false);});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&open)setMenu(false,true);
    });
    overlay.querySelectorAll('a.mlink').forEach(function(a){
      a.addEventListener('click',function(){if(open)setMenu(false,false);});
    });
    window.addEventListener('resize',function(){
      if(window.innerWidth>1100&&open)setMenu(false,false);
    });
  });
})();
