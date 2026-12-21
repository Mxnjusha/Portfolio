/* ══════════ 3D AVATAR: eyes follow the cursor + blink ══════════ */
(function(){
  const D = {"w": 635, "h": 787, "eyes": {"L": {"cx": 219.3, "cy": 337.3, "r": 22.4, "poly": [[180.0, 337.25], [186.75, 329.75], [196.75, 323.0], [208.0, 319.0], [220.5, 317.25], [231.75, 318.5], [241.75, 323.5], [250.5, 331.0], [260.5, 341.0], [266.0, 348.0], [260.5, 349.75], [250.5, 351.5], [240.5, 354.75], [228.0, 357.25], [218.0, 358.0], [208.0, 357.25], [196.75, 353.0], [188.0, 347.25], [181.75, 341.5]], "lid": "rgb(174,140,118)", "lid2": "rgb(138,88,66)", "tex": 48}, "R": {"cx": 411.0, "cy": 337.3, "r": 22.4, "poly": [[364.25, 348.0], [370.5, 339.75], [379.25, 331.0], [389.25, 324.0], [400.5, 319.25], [411.75, 317.25], [423.0, 318.0], [434.25, 321.0], [443.0, 326.0], [450.5, 332.25], [455.5, 337.25], [451.75, 342.25], [445.5, 348.5], [435.5, 353.5], [423.0, 357.0], [411.75, 358.0], [400.5, 357.0], [390.5, 355.0], [380.5, 353.0], [370.5, 350.5]], "lid": "rgb(156,117,95)", "lid2": "rgb(114,66,46)", "tex": 48}}};
  const UPPER = {L:[0,9], R:[0,10]};          // index ranges of the upper-lid contour in each poly
  function lowerYAt(poly, up, x){            // y of the lower lid at x (linear search on lower contour)
    const low = poly.slice(up[1]).concat([poly[0]]);
    for(let i=0;i<low.length-1;i++){ const [x1,y1]=low[i],[x2,y2]=low[i+1];
      if((x-x1)*(x-x2)<=0 && x1!==x2) return y1+(y2-y1)*(x-x1)/(x2-x1); }
    return null;
  }
  function smoothPath(ctx, pts, closed){
    ctx.moveTo((pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2);
    const n=pts.length;
    for(let i=1;i<(closed?n+1:n-1);i++){ const p=pts[i%n], q=pts[(i+1)%n];
      ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); }
    if(closed) ctx.closePath();
  }
  function load(src){ return new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; }); }

  class HeadAvatar{
    constructor(wrap, opts={}){
      this.wrap=wrap; this.opts=Object.assign({maxX:10,maxY:4,tilt:true},opts);
      this.cv=document.createElement('canvas'); this.cv.className='head-canvas';
      this.cv.setAttribute('role','img'); this.cv.setAttribute('aria-label',"Manjusha's 3D avatar");
      (wrap.querySelector('.head-tilt')||wrap).appendChild(this.cv); this.x=this.cv.getContext('2d');
      this.gx=0; this.gy=0; this.tx=0; this.ty=0; this.blink=0; this.blinkQ=[];
      this.ready=Promise.all([load((window.SITE_ROOT||'')+'avatar/head-base.webp'),load((window.SITE_ROOT||'')+'avatar/iris-L.png'),load((window.SITE_ROOT||'')+'avatar/iris-R.png')])
        .then(([b,l,r])=>{ this.base=b; this.iris={L:l,R:r}; this.size(); this.loop(); this.schedule(); wrap.classList.add('ready'); });
      addEventListener('resize',()=>this.size());
    }
    size(){ const w=this.wrap.clientWidth, h=w*D.h/D.w, dpr=Math.min(devicePixelRatio||1,2.5);
      this.cv.width=Math.round(w*dpr); this.cv.height=Math.round(h*dpr); this.cv.style.width=w+'px'; this.cv.style.height=h+'px';
      this.s=this.cv.width/D.w; }
    look(nx,ny){ this.tx=Math.max(-1,Math.min(1,nx)); this.ty=Math.max(-1,Math.min(1,ny)); }
    schedule(){ clearTimeout(this._bt); this._bt=setTimeout(()=>{ this.doBlink(Math.random()<.2?2:1); this.schedule(); }, 2200+Math.random()*3200); }
    doBlink(times=1){ const now=performance.now(); for(let i=0;i<times;i++) this.blinkQ.push(now+i*260); }
    blinkAmt(now){ // 0 open … 1 closed, ~170ms per blink
      let b=0; this.blinkQ=this.blinkQ.filter(t0=>{ const t=now-t0; if(t<0) return true; if(t>190) return false;
        b=Math.max(b, t<70? t/70 : 1-(t-70)/120); return true; }); return b; }
    loop(){
      requestAnimationFrame(()=>this.loop());
      const rb=this.wrap.getBoundingClientRect(); if(rb.bottom<-50||rb.top>innerHeight+50) return;
      const now=performance.now(), x=this.x, s=this.s;
      this.gx+=(this.tx-this.gx)*.14; this.gy+=(this.ty-this.gy)*.14;
      const b=this.blinkAmt(now);
      x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,this.cv.width,this.cv.height);
      x.setTransform(s,0,0,s,0,0);
      x.drawImage(this.base,0,0,D.w,D.h);
      const ox=this.gx*this.opts.maxX, oy=this.gy*this.opts.maxY;
      for(const k of ['L','R']){
        const e=D.eyes[k], P=e.poly, up=UPPER[k];
        x.save(); x.beginPath(); smoothPath(x,P,true); x.clip();
        const sz=e.tex, cx=e.cx+ox, cy=e.cy+oy;
        x.drawImage(this.iris[k], cx-sz/2, cy-sz/2, sz, sz);
        // catch-light (moves a little less than the iris)
        x.fillStyle='rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(cx-e.r*.33-ox*.25, cy-e.r*.42-oy*.25, e.r*.2, e.r*.15, -.3, 0, 6.283); x.fill();
        x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.arc(cx+e.r*.28, cy+e.r*.3, e.r*.07, 0, 6.283); x.fill();
        // soft shadow under the upper lid
        const top=Math.min(...P.map(p=>p[1]));
        const g=x.createLinearGradient(0,top,0,top+11); g.addColorStop(0,'rgba(45,22,12,.55)'); g.addColorStop(1,'rgba(45,22,12,0)');
        x.fillStyle=g; x.fillRect(e.cx-60,top-2,120,14);
        // eyelid for blinks
        if(b>0.01){
          const upper=P.slice(up[0],up[1]+1).map(([px,py])=>{ const ly=lowerYAt(P,up,px); return [px, ly==null?py:py+(ly-py)*b]; });
          x.beginPath(); x.moveTo(upper[0][0],upper[0][1]-40);
          upper.forEach(p=>x.lineTo(p[0],p[1])); x.lineTo(upper[upper.length-1][0],upper[upper.length-1][1]-40); x.closePath();
          const ey=upper.reduce((m,p)=>Math.max(m,p[1]),0), lg=x.createLinearGradient(0,ey-18,0,ey+1);
          lg.addColorStop(0,e.lid); lg.addColorStop(.7,e.lid); lg.addColorStop(1,'rgba(90,55,40,1)');
          x.fillStyle=lg; x.fill();
          const rg=x.createRadialGradient(e.cx-4,ey-14,2,e.cx,ey-6,48);
          rg.addColorStop(0,'rgba(255,236,222,.28)'); rg.addColorStop(.55,'rgba(255,236,222,0)'); rg.addColorStop(1,'rgba(70,35,22,.35)');
          x.fillStyle=rg; x.fill();
          // lash line + a few lashes pointing down
          x.beginPath(); smoothPath(x,upper,false); x.strokeStyle='rgba(30,20,16,.92)'; x.lineWidth=1.6+1.1*b; x.lineCap='round'; x.stroke();
          if(b>.6){ x.strokeStyle='rgba(30,20,16,.75)'; x.lineWidth=1.1;
            for(let i=1;i<upper.length-1;i++){ const [px,py]=upper[i], dir=(i/(upper.length-1)-.5);
              x.beginPath(); x.moveTo(px,py); x.lineTo(px+dir*5,py+3.5*b); x.stroke(); } }
        }
        x.restore();
      }
    }
  }
  window.HeadAvatar=HeadAvatar;

  /* one pointer listener drives every head on the page */
  const heads=[...document.querySelectorAll('[data-head]')].map(w=>({w, a:new HeadAvatar(w, w.id==='avatar-wrap'?{}:{maxX:10,maxY:4}), tilt:w.querySelector('.head-tilt')}));
  window.__heads=heads.map(h=>h.a);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let lastMove=0;
  function aim(mx,my){
    heads.forEach(h=>{
      const r=h.w.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
      const cx=r.left+r.width/2, cy=r.top+r.height*0.43;
      const nx=(mx-cx)/(innerWidth*0.45), ny=(my-cy)/(innerHeight*0.5);
      h.a.look(nx,ny);
      if(!reduce) h.tilt.style.transform=`rotateY(${Math.max(-1,Math.min(1,nx))*9}deg) rotateX(${-Math.max(-1,Math.min(1,ny))*6}deg)`;
    });
  }
  addEventListener('pointermove',e=>{ lastMove=performance.now(); aim(e.clientX,e.clientY); },{passive:true});
  addEventListener('scroll',()=>{ if(performance.now()-lastMove<4000) return; },{passive:true});
  // no mouse (phones) or mouse idle: glance around now and then
  setInterval(()=>{ if(performance.now()-lastMove<4000) return;
    const gx=(Math.random()*2-1)*.8, gy=(Math.random()*2-1)*.5;
    heads.forEach(h=>{ h.a.look(gx,gy); if(!reduce) h.tilt.style.transform=`rotateY(${gx*6}deg) rotateX(${-gy*4}deg)`; });
  },2600);
})();

