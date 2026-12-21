/* ══════════ SHARED SITE SCRIPT (every page) ══════════ */
(function(){
  const R = window.SITE_ROOT || '';
  const $ = s => document.querySelector(s);
  const body = document.body;
  const ROLE_HEX = {research:'#7F77DD', analyst:'#EF9F27', ai:'#1D9E75'};
  window.ROLE_HEX = ROLE_HEX;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ── role state, shared across pages ── */
  function savedRole(){ try{ const r=localStorage.getItem('mk_role'); return ROLE_HEX[r]?r:'analyst'; }catch(e){ return 'analyst'; } }
  function setRole(role){
    if(!ROLE_HEX[role]) role='analyst';
    window.activeRole=role;
    body.className=body.className.replace(/role-\w+/,'role-'+role);
    document.querySelectorAll('.tab[data-role]').forEach(t=>t.classList.toggle('active',t.dataset.role===role));
    try{ localStorage.setItem('mk_role',role); }catch(e){}
    if(window.__particleColor) window.__particleColor(ROLE_HEX[role]);
    document.dispatchEvent(new CustomEvent('rolechange',{detail:role}));
  }
  document.addEventListener('click',e=>{ const t=e.target.closest('.tab[data-role]'); if(t) setRole(t.dataset.role); });

  /* ── nav: mark this page ── */
  document.querySelectorAll('.nav-link[data-page]').forEach(l=>{
    const on=l.dataset.page===body.dataset.page; l.classList.toggle('active',on); if(on) l.setAttribute('aria-current','page');
  });

  /* ── custom cursor ── */
  if(matchMedia('(pointer:fine)').matches){
    const cur=$('#cursor'), ring=$('#cursor-ring');
    let mx=-99,my=-99,rx=-99,ry=-99;
    addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;cur.style.left=mx+'px';cur.style.top=my+'px';});
    (function t(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(t);})();
  } else body.classList.remove('cursor-on');

  /* ── particles ── */
  (function(){
    const host=$('#bg-particles'); if(!host) return;
    const hexN=h=>{h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};
    const cv=document.createElement('canvas'); host.appendChild(cv);
    const x=cv.getContext('2d'); let W=0,H=0; const dpr=Math.min(devicePixelRatio||1,2);
    let rgb=hexN(ROLE_HEX.analyst); window.__particleColor=hex=>{rgb=hexN(hex);};
    const N=innerWidth<700?36:70; let ps=[];
    for(let i=0;i<N;i++) ps.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*2.2,vx:(Math.random()-.5)*.0002,vy:(Math.random()-.5)*.0002,a:.25+Math.random()*.55,tw:Math.random()*6.28,ts:.6+Math.random()*1.4});
    function size(){ W=host.clientWidth; H=host.clientHeight; cv.width=W*dpr; cv.height=H*dpr; x.setTransform(dpr,0,0,dpr,0,0); }
    size(); addEventListener('resize',size);
    let t=0;
    (function draw(){
      if(!reduce) requestAnimationFrame(draw); t+=.016; x.clearRect(0,0,W,H); const [r,g,b]=rgb;
      for(let i=0;i<ps.length;i++){ const p=ps[i]; for(let j=i+1;j<ps.length;j++){ const q=ps[j];
        const d=Math.hypot((p.x-q.x)*W,(p.y-q.y)*H); if(d<120){ x.strokeStyle=`rgba(${r},${g},${b},${.05*(1-d/120)})`; x.lineWidth=1; x.beginPath(); x.moveTo(p.x*W,p.y*H); x.lineTo(q.x*W,q.y*H); x.stroke(); } } }
      for(const p of ps){ p.x=(p.x+p.vx+1)%1; p.y=(p.y+p.vy+1)%1;
        x.beginPath(); x.arc(p.x*W,p.y*H,p.r,0,6.2832); x.fillStyle=`rgba(${r},${g},${b},${p.a*(.55+.45*Math.sin(t*p.ts+p.tw))})`; x.fill(); }
    })();
  })();

  /* ── scroll reveal + count-ups ── */
  let counted=false;
  function runCounts(){
    if(counted) return; counted=true;
    document.querySelectorAll('.astat-n').forEach(el=>{
      const target=+el.dataset.count, suf=el.dataset.suffix||'', dur=reduce?1:1300, t0=performance.now();
      (function step(now){ const p=Math.min((now-t0)/dur,1); el.textContent=Math.round(target*(1-Math.pow(1-p,3))).toLocaleString('en-US')+(p===1?suf:''); if(p<1) requestAnimationFrame(step); })(t0);
    });
  }
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); if(e.target.id==='about-stats') runCounts(); } }),{threshold:.12});
  window.__observeReveal=root=>(root||document).querySelectorAll('.reveal:not(.visible)').forEach(el=>io.observe(el));
  function revealVisibleNow(){ document.querySelectorAll('.reveal:not(.visible)').forEach(el=>{ const r=el.getBoundingClientRect();
    if(r.top<innerHeight*.92&&r.bottom>0){ el.classList.add('visible'); io.unobserve(el); if(el.id==='about-stats') runCounts(); } }); }
  addEventListener('scroll',revealVisibleNow,{passive:true});
  addEventListener('load',()=>{revealVisibleNow();setTimeout(revealVisibleNow,300);});
  setTimeout(()=>document.querySelectorAll('.reveal:not(.visible)').forEach(el=>el.classList.add('visible')),2500);

  /* ── intro reel pop-up (pages with a Watch button) ── */
  function initReel(){
    const btn=$('#watch-intro'); if(!btn) return;
    document.body.insertAdjacentHTML('beforeend',`<dialog class="reel-modal" id="reel-modal" aria-label="Manjusha's 45-second intro video">
      <div class="reel-wrap"><button class="reel-close" type="button" id="reel-close" aria-label="Close video">✕</button>
      <div class="reel-box"><video id="reel-video" src="${R}intro-reel.mp4" poster="${R}intro-reel-poster.jpg" controls playsinline preload="none"></video></div></div>
      <p class="reel-cap">press esc or click outside to close</p></dialog>`);
    const m=$('#reel-modal'), v=$('#reel-video');
    btn.addEventListener('click',()=>{ m.showModal(); v.currentTime=0; v.play().catch(()=>{}); });
    const close=()=>{ v.pause(); m.close(); };
    $('#reel-close').addEventListener('click',close);
    m.addEventListener('click',e=>{ if(e.target===m) close(); });
    m.addEventListener('close',()=>v.pause());
  }

  window.MK = { setRole, start(){ initReel(); window.__observeReveal(); setRole(savedRole()); } };
})();
