
(function(){
  const $ = (s, ctx=document) => ctx.querySelector(s);
  const $$ = (s, ctx=document) => Array.from(ctx.querySelectorAll(s));

  // Preloader
  window.addEventListener('load', ()=>{
    const pre = document.getElementById('preloader');
    pre && pre.parentNode.removeChild(pre);
    // trigger reveal for already-in-viewport
    setTimeout(()=>{$$('.reveal').forEach(el=>el.classList.add('inview'));}, 120);
  });

  // Header shrink + back to top
  const nav = document.querySelector('.nav');
  const toTop = document.getElementById('toTop') || (() => { const b=document.createElement('button'); b.id='toTop'; b.textContent='↑'; document.body.appendChild(b); return b; })();
  toTop.style.display='none';
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    if(y>80) nav.classList.add('shrink'); else nav.classList.remove('shrink');
    toTop.style.display = y>300 ? 'block' : 'none';
  }, {passive:true});
  toTop.addEventListener('click', ()=>window.scrollTo({top:0,behavior:'smooth'}));

  // Mobile nav
  const navToggle = $('#nav-toggle'); const menu = $('#main-menu');
  navToggle && navToggle.addEventListener('click', ()=>{
    const exp = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!exp));
    menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
  });

  // Intersection reveal
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('inview'); });
  }, {threshold: 0.12});
  $$('.reveal').forEach(el=>io.observe(el));

  // Particles (hero) - lightweight
  function initParticles(){
    const wrap = document.querySelector('.hero-visual');
    if(!wrap) return;
    const c = document.createElement('canvas'); c.style.position='absolute'; c.style.inset=0; c.style.zIndex=0; wrap.appendChild(c);
    const ctx = c.getContext('2d'); let W=0,H=0,parts=[];
    const resize = ()=>{ W = c.width = wrap.clientWidth; H = c.height = wrap.clientHeight; parts = Array.from({length: Math.max(12, Math.floor(W*H/45000))}).map(()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*3,vx:(Math.random()-0.5)*0.35,vy:(Math.random()-0.5)*0.35})); };
    window.addEventListener('resize', resize);
    resize();
    let raf;
    function draw(){ ctx.clearRect(0,0,W,H); parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1; ctx.beginPath(); ctx.fillStyle='rgba(93,220,255,0.06)'; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); }); raf=requestAnimationFrame(draw); }
    draw();
  }
  window.addEventListener('load', initParticles);

  // Simple carousel for .carousel (drag + autoscroll)
  $$('.carousel').forEach(car => {
    const track = car.querySelector('.carousel-track');
    let pointer = false, startX=0, scrollLeft=0, isDown=false;
    car.addEventListener('pointerdown', e=>{ isDown=true; car.setPointerCapture(e.pointerId); startX=e.clientX; scrollLeft = track.scrollLeft; car.classList.add('dragging'); });
    window.addEventListener('pointerup', e=>{ isDown=false; car.classList.remove('dragging'); });
    car.addEventListener('pointermove', e=>{ if(!isDown) return; const dx = e.clientX - startX; track.scrollLeft = scrollLeft - dx; });
    // autoplay
    let auto = setInterval(()=>{ track.scrollLeft += 300; if(track.scrollLeft >= track.scrollWidth - track.clientWidth) track.scrollLeft = 0; }, 4000);
    car.addEventListener('pointerover', ()=>clearInterval(auto));
    car.addEventListener('pointerout', ()=>{ auto = setInterval(()=>{ track.scrollLeft += 300; if(track.scrollLeft >= track.scrollWidth - track.clientWidth) track.scrollLeft = 0; }, 4000); });
  });

  // Testimonials simple slider (cycle)
  const testi = document.querySelectorAll('.testimonial');
  if(testi.length>0){
    let i=0;
    testi.forEach((t,idx)=>{ t.style.display = idx===0 ? 'block' : 'none'; });
    setInterval(()=>{ testi[i].style.display='none'; i=(i+1)%testi.length; testi[i].style.display='block'; }, 5500);
  }

  // Project modals
  $$('.project').forEach(p => p.addEventListener('click', ()=>{
    const title = p.getAttribute('data-title') || 'Project'; const desc = p.getAttribute('data-desc') || '';
    const overlay = document.createElement('div'); overlay.style.position='fixed'; overlay.style.inset=0; overlay.style.background='rgba(2,6,23,0.85)'; overlay.style.display='flex'; overlay.style.alignItems='center'; overlay.style.justifyContent='center'; overlay.style.zIndex=1500;
    const box = document.createElement('div'); box.style.maxWidth='820px'; box.style.padding='1.2rem'; box.style.borderRadius='12px'; box.style.background='linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))'; box.style.border='1px solid rgba(255,255,255,0.03)'; box.style.color='var(--text)'; box.innerHTML = `<h2 style="margin-top:0">${title}</h2><p style="color:var(--muted)">${desc}</p><p><button id="closeModal" style="margin-top:1rem;padding:.6rem 1rem;border-radius:8px;background:linear-gradient(90deg,var(--accent),var(--accent-2));border:0;color:#02102a;cursor:pointer">Close</button></p>`;
    overlay.appendChild(box); overlay.addEventListener('click', (e)=>{ if(e.target===overlay) overlay.remove(); });
    document.body.appendChild(overlay);
    $('#closeModal') && $('#closeModal').addEventListener('click', ()=>overlay.remove());
  }));

  // Contact AJAX (Formspree placeholder)
  const contact = $('#contact-form');
  if(contact){
    contact.addEventListener('submit', async function(e){ e.preventDefault(); const btn = contact.querySelector('button[type="submit"]'); btn.disabled=true; btn.dataset.old = btn.textContent; btn.textContent='Sending...'; const fd = new FormData(contact); try{ const res = await fetch(contact.action, {method:'POST', body: fd, headers:{'Accept':'application/json'}}); if(res.ok){ alert('Message sent — thank you!'); contact.reset(); } else { alert('Unable to send message at this time.'); } }catch(err){ console.error(err); alert('Network error.'); } btn.disabled=false; btn.textContent = btn.dataset.old; });
  }

  // Respect reduced-motion
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){ $$('.reveal').forEach(el=>{ el.style.transition='none'; el.classList.add('inview'); }); }
})();
