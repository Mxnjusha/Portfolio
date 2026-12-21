/* ══════════ PIXEL BOOT LOADER ══════════ */
(function(){
  const boot = document.getElementById('boot');
  if(!boot) return;
  const canvas = document.getElementById('boot-canvas');
  const barEl  = document.getElementById('bootBar');
  const pctEl  = document.getElementById('bootPct');
  const statusEl = document.getElementById('bootStatus');
  const docEl = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  const finish = () => {
    boot.classList.add('done');
    docEl.classList.remove('boot-lock');
    document.body.classList.remove('boot-lock');
    setTimeout(() => { boot.remove(); }, 1000);
  };

  // Show once per session — set to true to only play on the first visit per session.
  const ONCE_PER_SESSION = true;
  if(ONCE_PER_SESSION && sessionStorage.getItem('mk_booted')){ boot.remove(); return; }
  sessionStorage.setItem('mk_booted','1');

  docEl.classList.add('boot-lock');
  document.body.classList.add('boot-lock');

  // Segmented pixel progress bar
  const SEG = 24, segs = [];
  for(let i=0;i<SEG;i++){ const s=document.createElement('div'); s.className='boot-seg'; barEl.appendChild(s); segs.push(s); }

  const STATUS = [
    [0,   'loading curiosity'],
    [.20, 'checking assumptions'],
    [.42, 'cross-referencing'],
    [.66, 'reviewing sources'],
    [.86, 'almost there'],
    [.97, 'welcome, investigator.']
  ];

  if(reduce){
    // Instant fill, skip canvas animation
    segs.forEach(s=>s.classList.add('lit')); pctEl.textContent='100%'; statusEl.textContent='welcome, investigator.';
    setTimeout(finish, 400);
    return;
  }

  const DURATION = 5500;
  const easeInOut = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  const easeOut = t => 1-Math.pow(1-t,3);

  // ── Role-color cycle (amber → blue → purple → green → amber) ──
  const sparksEl = document.getElementById('bootSparks');
  const STOPS = [[239,159,39],[55,138,221],[127,119,221],[29,158,117],[239,159,39]];
  function accentAt(p){
    const n = STOPS.length - 1;
    let t = Math.max(0,Math.min(1,p)) * n;
    let i = Math.floor(t); if(i >= n){ i = n-1; t = n; }
    const f = t - i, a = STOPS[i], b = STOPS[i+1];
    return [Math.round(a[0]+(b[0]-a[0])*f), Math.round(a[1]+(b[1]-a[1])*f), Math.round(a[2]+(b[2]-a[2])*f)];
  }
  function applyAccent(p){
    const c = accentAt(p);
    const rgb = 'rgb('+c[0]+','+c[1]+','+c[2]+')';
    boot.style.setProperty('--bootAccent', rgb);
    if(canvas._ctx) canvas.style.filter = 'drop-shadow(0 14px 30px rgba('+c[0]+','+c[1]+','+c[2]+',.28))';
  }

  // ── Pixel sparkles near completion ──
  let sparkCount = 0;
  function spawnSparks(prog){
    if(prog < 0.82) return;
    const target = Math.round((prog - 0.82) / 0.18 * 14);
    while(sparkCount < target){
      sparkCount++;
      const s = document.createElement('div');
      s.className = 'boot-spark';
      s.style.left = (8 + Math.random()*84) + '%';
      s.style.top  = (6 + Math.random()*80) + '%';
      const sz = 8 + Math.random()*8;
      s.style.width = sz+'px'; s.style.height = sz+'px';
      s.style.animationDelay = (Math.random()*0.15)+'s';
      sparksEl.appendChild(s);
      setTimeout(() => s.remove(), 1100);
    }
  }


  let cells = [], CELL = 7, GW = 0, GH = 0, ready = false;
  const img = new Image();

  function sample(){
    const COLS = 46;
    const ar = img.naturalHeight / img.naturalWidth;
    const ROWS = Math.round(COLS * ar);
    const oc = document.createElement('canvas');
    oc.width = COLS; oc.height = ROWS;
    const octx = oc.getContext('2d');
    octx.drawImage(img, 0, 0, COLS, ROWS);
    let data;
    try { data = octx.getImageData(0,0,COLS,ROWS).data; }
    catch(e){ return false; }

    const TW = Math.min(300, window.innerWidth * 0.66);
    CELL = Math.max(4, Math.floor(TW / COLS));
    GW = COLS * CELL; GH = ROWS * CELL;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = GW * dpr; canvas.height = GH * dpr;
    canvas.style.width = GW+'px'; canvas.style.height = GH+'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    canvas._ctx = ctx;

    const spread = Math.max(GW, GH) * 0.9;
    for(let y=0;y<ROWS;y++){
      for(let x=0;x<COLS;x++){
        const idx = (y*COLS + x) * 4;
        const a = data[idx+3];
        if(a < 45) continue;
        const ang = Math.random()*Math.PI*2;
        const dist = spread * (0.35 + Math.random()*0.9);
        cells.push({
          hx: x*CELL, hy: y*CELL,
          sx: x*CELL + Math.cos(ang)*dist,
          sy: y*CELL + Math.sin(ang)*dist,
          col: 'rgb('+data[idx]+','+data[idx+1]+','+data[idx+2]+')',
          order: Math.random()
        });
      }
    }
    ready = true;
    return true;
  }

  function draw(progress){
    if(!ready) return;
    const ctx = canvas._ctx;
    ctx.clearRect(0,0,GW,GH);
    const win = 0.42; // each cell tweens over this fraction of the timeline
    for(let i=0;i<cells.length;i++){
      const c = cells[i];
      const start = c.order * (1 - win);
      let p = (progress - start) / win;
      if(p <= 0) continue;
      if(p > 1) p = 1;
      const e = easeOut(p);
      const x = c.sx + (c.hx - c.sx) * e;
      const y = c.sy + (c.hy - c.sy) * e;
      ctx.globalAlpha = Math.min(1, p * 1.5);
      ctx.fillStyle = c.col;
      ctx.fillRect(x, y, CELL, CELL);
    }
    ctx.globalAlpha = 1;
  }

  let startT = null;
  function tick(ts){
    if(startT === null) startT = ts;
    const raw = Math.min(1, (ts - startT) / DURATION);
    const prog = easeInOut(raw);

    const lit = Math.round(prog * SEG);
    for(let i=0;i<SEG;i++) segs[i].classList.toggle('lit', i < lit);
    pctEl.textContent = Math.round(prog*100) + '%';
    for(let i=STATUS.length-1;i>=0;i--){ if(prog >= STATUS[i][0]){ statusEl.textContent = STATUS[i][1]; break; } }

    applyAccent(prog);
    spawnSparks(prog);
    draw(prog);

    if(raw < 1){ requestAnimationFrame(tick); }
    else { setTimeout(finish, 650); }
  }

  img.onload = () => { sample(); requestAnimationFrame(tick); };
  img.onerror = () => { requestAnimationFrame(tick); }; // still run the bar even if portrait fails
  img.src = (window.SITE_ROOT||'') + 'avatar/head.webp';

  // Safety: never trap the user
  setTimeout(() => { if(document.getElementById('boot')) finish(); }, DURATION + 2500);
})();
