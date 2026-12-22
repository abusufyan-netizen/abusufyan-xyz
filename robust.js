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
