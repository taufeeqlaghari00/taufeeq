(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('has-js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const theme = document.querySelector('.theme');
  const setThemeLabel = () => theme?.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} mode`);
  setThemeLabel();
  theme?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('tl-theme', root.dataset.theme); } catch (_) {}
    setThemeLabel();
  });
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  const closeMenu = () => { nav?.classList.remove('open'); menu?.setAttribute('aria-expanded', 'false'); menu?.setAttribute('aria-label', 'Open menu'); };
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) { closeMenu(); menu.focus(); } });
  document.addEventListener('click', e => { if (nav?.classList.contains('open') && !nav.contains(e.target) && !menu.contains(e.target)) closeMenu(); });
  matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  const progress = document.querySelector('.progress');
  let pending = false;
  function updateProgress() { const max = root.scrollHeight - innerHeight; progress.style.transform = `scaleX(${max > 0 ? Math.min(1,Math.max(0,scrollY/max)) : 0})`; pending = false; }
  window.addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(updateProgress); } }, {passive:true});
  window.addEventListener('resize', updateProgress); updateProgress();
  const form = document.querySelector('[data-contact-form]');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = `Website inquiry — ${data.get('service')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nService: ${data.get('service')}\n\n${data.get('message')}`;
    const target = form.getAttribute('action');
    window.location.href = `${target}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  const marquee = document.querySelector('.marquee');
  if (marquee) {
    const pause = document.createElement('button');
    pause.type = 'button'; pause.className = 'marquee-toggle'; pause.textContent = 'Pause';
    pause.setAttribute('aria-label','Pause moving platform names');
    pause.addEventListener('click',()=>{
      const stopped = marquee.classList.toggle('paused');
      pause.textContent = stopped ? 'Play' : 'Pause';
      pause.setAttribute('aria-label',stopped ? 'Resume moving platform names' : 'Pause moving platform names');
    });
    marquee.appendChild(pause);
  }
  if (!window.gsap || !window.ScrollTrigger) return; // Everything stays readable without CDN scripts.
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({defaults:{ease:'power3.out'}});
    tl.from('.hero .line > span, .page-hero .line > span', {yPercent:115, duration:1, stagger:.12, clearProps:'transform'})
      .from('.hero-in', {y:18, opacity:0, duration:.65, stagger:.08, clearProps:'transform,opacity'}, '-=.45');
    if (document.querySelector('.hero .portrait')) tl.from('.hero .portrait', {y:26,opacity:0,duration:.8,clearProps:'transform,opacity'}, '-=.6');
    document.querySelectorAll('.reveal').forEach(el => {
      gsap.from(el, {y:35,opacity:0,duration:.8,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 96%',once:true}});
    });
    const cleanups=[];
    if (fine.matches) {
      document.querySelectorAll('.tilt').forEach(el => {
        const rx = gsap.quickTo(el,'rotationX',{duration:.45,ease:'power3.out'});
        const ry = gsap.quickTo(el,'rotationY',{duration:.45,ease:'power3.out'});
        gsap.set(el,{transformPerspective:1000});
        const move = e => { if (reduced.matches) return; const r=el.getBoundingClientRect(); rx(-((e.clientY-r.top)/r.height-.5)*9); ry(((e.clientX-r.left)/r.width-.5)*9); };
        const leave = () => {rx(0);ry(0);};
        el.addEventListener('pointermove',move); el.addEventListener('pointerleave',leave);
        cleanups.push(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);});
      });
      document.querySelectorAll('.magnetic').forEach(el=>{
        const x=gsap.quickTo(el,'x',{duration:.45,ease:'power3.out'}), y=gsap.quickTo(el,'y',{duration:.45,ease:'power3.out'});
        const move=e=>{const r=el.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.13);y((e.clientY-r.top-r.height/2)*.18);};
        const leave=()=>{x(0);y(0);};
        el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);
        cleanups.push(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);});
      });
    }
    return ()=>cleanups.forEach(fn=>fn());
  });
  mm.add('(min-width: 900px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)', () => {
    document.querySelectorAll('.stack').forEach(stack => {
      const cards = [...stack.querySelectorAll('.stack-item')];
      cards.slice(0,-1).forEach((card,i) => {
        gsap.to(card,{scale:.96,filter:'brightness(.76)',ease:'none',scrollTrigger:{trigger:cards[i+1],start:'top 78%',end:'top 25%',scrub:true}});
      });
    });
    document.querySelectorAll('.portrait-inner img').forEach(img => gsap.fromTo(img,{scale:1.04},{scale:1.13,ease:'none',scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
  });
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
})();
