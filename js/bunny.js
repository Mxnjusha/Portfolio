
(function () {
  'use strict';
  const CONFIG = {
    scale: 2,       // size: 3 = ~84px tall, 2 = ~56px
    zIndex: 9999,   // keep it above your page
  };

  /* ===================== 1. SPRITE ===================== */


const BUNNY_W = 26;
const BUNNY_H = 34;

const PALETTE = {
  o: '#8fa7da', // soft periwinkle outline
  w: '#ffffff', // fur
  s: '#d6e2f8', // cool fur shade
  p: '#f5a3b0', // inner ear
  k: '#1e1c2a', // eyes
  c: '#f7b4c0', // blush
  n: '#d9606f', // nose
  h: 'rgba(120, 140, 190, 0.26)', // ground shadow
  r: '#f27ca0', R: '#c9577c', W: '#ffffff', y: '#ffd35a', // particles
};

// Front-facing bunny, drawn heading LEFT: face sits 1px left of centre and the
// floppy ear trails on the right. Heading right mirrors the whole sprite.

const UP_EAR = [
  '.oooo.',
  'owwwwo',
  'owppwo',
  'owppwo',
  'owppwo',
  'owppwo',
  'owppwo',
  'owwwwo',
  'owwwwo',
];

const FLOP_EAR = [
  '.oooooo...',
  'owwwwwwoo.',
  'owppwwwwwo',
  'owppwooooo',
  'owwwo.....',
  'owwwo.....',
];

const HEAD = [
  '.....oooooo.....',
  '...oowwwwwwoo...',
  '..owwwwwwwwwwo..',
  '.owwwwwwwwwwwso.',
  '.owwwwwwwwwwwso.',
  'owwwwwwwwwwwwwso',
  'owwkkwwwwkkwwwso',
  'owwkkwwwwkkwwwso',
  'occwwwnnwwwccwso',
  'owwwwwwwwwwwwwso',
  '.owwwwwwwwwwwso.',
  '..oowwwwwwwsoo..',
];
const EYES = [3, 9]; // left column of each 2x2 eye inside HEAD
const EYE_ROW = 6;

const BODY = [
  '.osssssssssso.',
  'owwwwwwwwwwwso',
  'owwwwwwwwwwwso',
  'owwwwwwwwwwwso',
];

// little round paws held at the chest
// one little paw with pink toe beans; two sit side by side under the chin
const PAW = [
  '.oo.',
  'owwo',
  'occo',
  '.oo.',
];

// fluffy tail puff peeking out behind the hip (drawn behind the body)
const TAIL = [
  '.ooo.',
  'owwwo',
  'owwwo',
  'owwso',
  '.ooo.',
];

// four rows under the body, 18 wide, starting 2px left of the body
const FEET = {
  sit: [
    '..owwwwwwwwwwwwo..',
    '.owwwwwwwwwwwwwwo.',
    'owwwwwoooooowwwwwo',
    '.ooooo......ooooo.',
  ],
  tuck: [
    '..owwwwwwwwwwwwo..',
    '...owwwwwwwwwwo...',
    '...owwwoooowwwo...',
    '....ooo....ooo....',
  ],
  stretch: [
    '..owwwwwwwwwwwwo..',
    '...owwwwwwwwwwo...',
    '....owwwo..owwwo..',
    '....ooooo..ooooo..',
  ],
  land: [
    '..owwwwwwwwwwwwo..',
    '.owwwwwwwwwwwwwwo.',
    'owwwwwwoooowwwwwwo',
    'ooooooo....ooooooo',
  ],
};

const HEAD_X = 4;
const HEAD_Y = 12;
const BODY_X = 5;
const BODY_Y = 24;
const SHADOW_Y = 32;

/**
 * Poses. oy = whole-sprite vertical offset, hx = head lean (-1 = forward),
 * headDy = head sink, earDy = ear offset, bend = upright-ear tip (+1 = swept back),
 * flop = floppy-ear flap offset (-1 up, +1 down), paw = paw lift (-1 up).
 */
const POSES = {
  sit:     { oy: 0,  hx: 0,  headDy: 0, earDy: 0,  bend: 0, flop: 0,  pawDy: 0,  pawOut: 0, feet: 'sit' },
  breathe: { oy: 0,  hx: 0,  headDy: 1, earDy: 0,  bend: 0, flop: 0,  pawDy: 1,  pawOut: 0, feet: 'sit' },
  crouch:  { oy: 0,  hx: 0,  headDy: 1, earDy: 1,  bend: 0, flop: 1,  pawDy: 1,  pawOut: 0, feet: 'sit' },     // HOP_1
  launch:  { oy: -2, hx: -1, headDy: 0, earDy: 0,  bend: 1, flop: 0,  pawDy: -1, pawOut: 0, feet: 'stretch' }, // HOP_2
  apex:    { oy: -4, hx: -1, headDy: 0, earDy: -1, bend: 1, flop: -1, pawDy: -2, pawOut: 1, feet: 'tuck' },    // HOP_3
  land:    { oy: -1, hx: 0,  headDy: 0, earDy: 1,  bend: 0, flop: 1,  pawDy: 1,  pawOut: 1, feet: 'land' },    // HOP_4
};

const HOP_CYCLE = ['crouch', 'launch', 'apex', 'land'];

/**
 * Draw one frame.
 * @param face  1 = right, -1 = left
 * @param blink eyes closed (a happy ^ ^ squint when airborne)
 * @param twitchEar null | 'front' (upright ear) | 'back' (floppy ear)
 */
function drawBunny(ctx, pose, face = 1, blink = false, twitchEar = null) {
  ctx.clearRect(0, 0, BUNNY_W, BUNNY_H);
  const flip = face > 0; // art heads left

  const put = (x, y, ch) => {
    if (x < 0 || y < 0 || x >= BUNNY_W || y >= BUNNY_H) return;
    ctx.fillStyle = PALETTE[ch];
    ctx.fillRect(flip ? BUNNY_W - 1 - x : x, y, 1, 1);
  };

  const stamp = (map, x0, y0, opt = {}) => {
    for (let r = 0; r < map.length; r++) {
      const y = y0 + r;
      if (opt.maxY != null && y > opt.maxY) continue;
      const shift = opt.bend && r < 3 ? opt.bend : 0;
      const row = map[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        put(x0 + c + shift, y, ch);
      }
    }
  };

  const bodyY = BODY_Y + pose.oy;
  const headX = HEAD_X + pose.hx;
  const headY = HEAD_Y + pose.oy + pose.headDy;

  // ground shadow stays put and shrinks while airborne
  const sw = pose.oy <= -3 ? 10 : pose.oy <= -1 ? 12 : 14;
  const sx = Math.round(12 - sw / 2);
  for (let i = 0; i < sw; i++) put(sx + i, SHADOW_Y, 'h');

  // tail bobs a pixel behind the body's motion so it feels soft
  stamp(TAIL, BODY_X + 12, bodyY + (pose.oy < -2 ? 1 : pose.oy < 0 ? 0 : -1));
  stamp(BODY, BODY_X, bodyY);
  stamp(FEET[pose.feet], BODY_X - 2, bodyY + BODY.length);

  stamp(HEAD, headX, headY);
  for (const e of EYES) {
    const ex = headX + e;
    const ey = headY + EYE_ROW;
    if (!blink) continue;
    for (let i = 0; i < 2; i++) { put(ex + i, ey, 'w'); put(ex + i, ey + 1, 'w'); }
    if (pose.oy < 0) {
      // happy ^ ^
      put(ex - 1, ey + 1, 'k'); put(ex, ey, 'k'); put(ex + 1, ey, 'k'); put(ex + 2, ey + 1, 'k');
    } else {
      put(ex, ey + 1, 'k'); put(ex + 1, ey + 1, 'k'); // closed
    }
  }

  // paws (drawn over the chest; raised paws overlap the chin)
  const pawY = bodyY + pose.pawDy;
  const pawX = BODY_X + 3 + pose.hx;
  stamp(PAW, pawX - pose.pawOut, pawY);
  stamp(PAW, pawX + 3 + pose.pawOut, pawY);

  // ears overlap the top two rows of the head so their bases blend in
  const upTw = twitchEar === 'front';
  stamp(UP_EAR, headX + 2, headY - 7 + pose.earDy + (upTw ? -1 : 0), {
    bend: pose.bend + (upTw ? -1 : 0),
    maxY: headY + 1,
  });
  const flopTw = twitchEar === 'back';
  stamp(FLOP_EAR, headX + 9, headY - 4 + pose.earDy + pose.flop + (flopTw ? -1 : 0), {
    maxY: headY + 1,
  });
}

/* ---------- tiny reaction particles ---------- */

const HEART = [
  '.rr.rr.',
  'rWrrrrr',
  'rrrrrrR',
  '.rrrrR.',
  '..rRR..',
  '...R...',
];

const SPARKLE = [
  '..y..',
  '..y..',
  'yyWyy',
  '..y..',
  '..y..',
];

function particleCanvas(map, px) {
  const c = document.createElement('canvas');
  c.width = map[0].length;
  c.height = map.length;
  const ctx = c.getContext('2d');
  map.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      ctx.fillStyle = PALETTE[row[x]];
      ctx.fillRect(x, y, 1, 1);
    }
  });
  Object.assign(c.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${c.width * px}px`,
    height: `${c.height * px}px`,
    imageRendering: 'pixelated',
    pointerEvents: 'none',
  });
  return c;
}

/** Spawn 1–3 pixel hearts/sparkles that float up in stepped (retro) motion. */
function spawnParticles(layer, x, y, count, px = 2) {
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const map = i === 1 ? SPARKLE : HEART;
    const el = particleCanvas(map, px);
    const sx = Math.round(x + (i - (count - 1) / 2) * 16 + (Math.random() * 6 - 3));
    const sy = Math.round(y - 4);
    const drift = Math.round(Math.random() * 12 - 6);
    el.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
    layer.appendChild(el);
    const anim = el.animate(
      [
        { transform: `translate3d(${sx}px, ${sy}px, 0)`, opacity: 1 },
        { transform: `translate3d(${sx + drift}px, ${sy - 36}px, 0)`, opacity: 0 },
      ],
      { duration: 820, delay: i * 90, easing: 'steps(9, end)', fill: 'both' }
    );
    anim.onfinish = () => el.remove();
  }
}

  /* ===================== 2. ENGINE ===================== */



const BUNNY_CFG = {
  followDist: 56,     // px the bunny keeps from the cursor
  downBias: 10,       // sits slightly below the cursor line
  spring: 0.022,      // pull toward the target, per 60fps frame
  friction: 0.84,     // velocity retained per frame while walking
  stopFriction: 0.8,  // friction while coasting to a stop (no spring then)
  maxSpeed: 13,       // px per frame cap
  edge: 24,           // minimum gap from viewport edges
  wakeWindow: 120,    // ms: cursor counts as "moving" for this long after an event
  wakeDist: 10,       // px: ignore movement that wouldn't really move the bunny
  idleDelay: 1500,    // ms without cursor movement -> must sit
  settleSpeed: 0.35,
  settleDist: 6,
  minStop: 200,       // STOPPING lasts 0.2–0.55s
  maxStop: 550,
  sitDownTime: 180,   // crouch frame shown while sitting down
  breathPeriod: 2800,
  jumpTime: 480,
  jumpHeight: 18,
  jumpCooldown: 650,
  clickRadius: 46,
  startleRadius: 30,
  startleSpeed: 1.2,  // px/ms cursor speed that counts as "sudden"
};

// how much of the velocity is applied on each hop frame: little while the feet
// are planted, most while airborne -> real hops instead of sliding
const GAIT = [0.3, 1.45, 1.45, 0.8];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function createBunnySim(x, y, now, cfg = BUNNY_CFG) {
  return {
    cfg,
    x, y, vx: 0, vy: 0,
    tx: x, ty: y,
    mx: x, my: y,
    hasMouse: false,
    lastMoveAt: -Infinity,
    lastMouseT: 0,
    prevMouseDist: Infinity,
    state: 'IDLE',
    stateAt: now - 10000, // start already seated
    face: 1,
    hopIndex: 0,
    hopClock: 0,
    lastJumpAt: -Infinity,
    nextBlink: now + 1500 + Math.random() * 2000,
    blinkUntil: 0,
    nextTwitch: now + 3000 + Math.random() * 3000,
    twitchUntil: 0,
    twitchEar: 'front',
    events: [],
  };
}

function setState(sim, s, now) {
  if (sim.state === s) return;
  sim.state = s;
  sim.stateAt = now;
  if (s === 'IDLE') {
    sim.vx = 0;
    sim.vy = 0;
    sim.blinkUntil = 0;
    sim.twitchUntil = 0;
    sim.nextBlink = now + 1200 + Math.random() * 2500;
    sim.nextTwitch = now + 2500 + Math.random() * 4000;
  }
  if (s === 'WALK') {
    sim.hopClock = 0;
  }
}

/* ---------- input ---------- */

function bunnyPointerMove(sim, x, y, now) {
  if (sim.hasMouse && x === sim.mx && y === sim.my) return; // not a real move
  const dtm = Math.max(1, now - sim.lastMouseT);
  const mouseSpeed = sim.hasMouse ? Math.hypot(x - sim.mx, y - sim.my) / dtm : 0;
  sim.mx = x;
  sim.my = y;
  sim.lastMouseT = now;
  sim.hasMouse = true;
  sim.lastMoveAt = now;

  // cursor darts right up to the bunny -> tiny startled hop
  const d = Math.hypot(x - sim.x, y - sim.y);
  if (d < sim.cfg.startleRadius && d < sim.prevMouseDist - 8 && mouseSpeed > sim.cfg.startleSpeed) {
    bunnyJump(sim, now);
  }
  sim.prevMouseDist = d;
}

function bunnyClick(sim, x, y, now) {
  if (Math.hypot(x - sim.x, y - sim.y) < sim.cfg.clickRadius) bunnyJump(sim, now);
}

function bunnyJump(sim, now) {
  if (sim.state === 'JUMP' || now - sim.lastJumpAt < sim.cfg.jumpCooldown) return false;
  sim.lastJumpAt = now;
  setState(sim, 'JUMP', now);
  sim.events.push({ type: 'hearts', count: 1 + Math.floor(Math.random() * 3) });
  return true;
}

/* ---------- simulation step ---------- */

/**
 * Advance one animation frame.
 * vw/vh = viewport size, halfW/halfH = half the rendered sprite box.
 */
function bunnyStep(sim, now, dt, vw, vh, halfW, halfH) {
  const C = sim.cfg;
  const ms = Math.min(Math.max(dt, 0), 50); // tab switches don't cause teleports
  const k = ms / 16.667;

  const minX = C.edge + halfW;
  const maxX = Math.max(minX, vw - C.edge - halfW);
  const minY = C.edge + halfH;
  const maxY = Math.max(minY, vh - C.edge - halfH);

  // ---- target: a point on the cursor->bunny ray, followDist away from the cursor
  if (sim.hasMouse) {
    let dx = sim.x - sim.mx;
    let dy = sim.y - sim.my;
    let len = Math.hypot(dx, dy);
    if (len < 0.001) { dx = -sim.face; dy = 0.3; len = Math.hypot(dx, dy); }
    const ux = dx / len, uy = dy / len;
    let tx = clamp(sim.mx + ux * C.followDist, minX, maxX);
    let ty = clamp(sim.my + uy * C.followDist + C.downBias, minY, maxY);
    // near an edge the clamped target can land on the cursor: take the other side
    if (Math.hypot(tx - sim.mx, ty - sim.my) < C.followDist * 0.6) {
      const ox = clamp(sim.mx - ux * C.followDist, minX, maxX);
      const oy = clamp(sim.my - uy * C.followDist + C.downBias, minY, maxY);
      if (Math.hypot(ox - sim.mx, oy - sim.my) > Math.hypot(tx - sim.mx, ty - sim.my)) {
        tx = ox; ty = oy;
      }
    }
    sim.tx = tx;
    sim.ty = ty;
  } else {
    sim.tx = clamp(sim.tx, minX, maxX);
    sim.ty = clamp(sim.ty, minY, maxY);
  }

  const dist = Math.hypot(sim.tx - sim.x, sim.ty - sim.y);
  const speed = Math.hypot(sim.vx, sim.vy);
  const sinceMove = now - sim.lastMoveAt;
  const mouseActive = sinceMove < C.wakeWindow;

  // ---- state machine transitions
  switch (sim.state) {
    case 'IDLE':
      if (mouseActive && dist > C.wakeDist) {
        setState(sim, 'WALK', now);
        sim.hopIndex = 0; // HOP_1 = crouch = "getting up"
        if (Math.abs(sim.tx - sim.x) > 2) sim.face = Math.sign(sim.tx - sim.x);
      }
      break;
    case 'WALK': {
      // cursor stopped: begin coasting once momentum alone would carry us to the target
      const glide = (speed * C.stopFriction) / (1 - C.stopFriction);
      if (!mouseActive && (glide >= dist - 4 || dist < C.settleDist || sinceMove > C.idleDelay)) {
        setState(sim, 'STOPPING', now);
      }
      break;
    }
    case 'STOPPING': {
      const t = now - sim.stateAt;
      if (mouseActive && dist > C.wakeDist) {
        setState(sim, 'WALK', now);
      } else if ((t > C.minStop && speed < C.settleSpeed) || t > C.maxStop) {
        setState(sim, 'IDLE', now);
      }
      break;
    }
    case 'JUMP': {
      if (now - sim.stateAt >= C.jumpTime) {
        if (mouseActive && dist > C.wakeDist) setState(sim, 'WALK', now);
        else if (speed > C.settleSpeed) setState(sim, 'STOPPING', now);
        else setState(sim, 'IDLE', now);
      }
      break;
    }
  }

  // ---- physics, frame-rate independent.
  // WALK/JUMP: spring toward target + friction. STOPPING: momentum + friction only.
  if (sim.state !== 'IDLE') {
    const gait = sim.state === 'WALK' ? GAIT[sim.hopIndex] : 1;
    const fr = sim.state === 'STOPPING' ? C.stopFriction : C.friction;
    if (sim.state !== 'STOPPING') {
      sim.vx += (sim.tx - sim.x) * C.spring * k;
      sim.vy += (sim.ty - sim.y) * C.spring * k;
    }
    const f = Math.pow(fr, k);
    sim.vx *= f;
    sim.vy *= f;
    const sp = Math.hypot(sim.vx, sim.vy);
    if (sp > C.maxSpeed) {
      sim.vx *= C.maxSpeed / sp;
      sim.vy *= C.maxSpeed / sp;
    }
    sim.x += sim.vx * k * gait;
    sim.y += sim.vy * k * gait;
  }

  // ---- viewport bounds (also handles window resize)
  if (sim.x < minX) { sim.x = minX; if (sim.vx < 0) sim.vx = 0; }
  if (sim.x > maxX) { sim.x = maxX; if (sim.vx > 0) sim.vx = 0; }
  if (sim.y < minY) { sim.y = minY; if (sim.vy < 0) sim.vy = 0; }
  if (sim.y > maxY) { sim.y = maxY; if (sim.vy > 0) sim.vy = 0; }

  // ---- hop animation clock + facing
  if (sim.state === 'WALK') {
    const sp = Math.hypot(sim.vx, sim.vy);
    // faster chase -> faster hops
    const frameDur = clamp(118 - sp * 5, 62, 118);
    // nearly still next to the cursor: stand on the ground instead of hopping in place
    const hold = sp < 0.5 && dist < 4 && (sim.hopIndex === 0 || sim.hopIndex === 3);
    if (!hold) {
      sim.hopClock += ms;
      while (sim.hopClock >= frameDur) {
        sim.hopClock -= frameDur;
        sim.hopIndex = (sim.hopIndex + 1) % 4;
      }
    }
    if (Math.abs(sim.vx) > 0.6) sim.face = Math.sign(sim.vx);
  }

  // ---- idle timers (blink every ~3–6s, occasional double blink; rare ear twitch)
  if (sim.state === 'IDLE') {
    if (now >= sim.nextBlink) {
      sim.blinkUntil = now + 130;
      sim.nextBlink = now + (Math.random() < 0.18 ? 280 : 3000 + Math.random() * 3000);
    }
    if (now >= sim.nextTwitch) {
      sim.twitchUntil = now + 220;
      sim.twitchEar = Math.random() < 0.65 ? 'front' : 'back';
      sim.nextTwitch = now + 4500 + Math.random() * 5000;
    }
  }
}

/* ---------- what to draw this frame ---------- */

function bunnyRender(sim, now) {
  const C = sim.cfg;
  let pose = 'sit';
  let blink = false;
  let twitch = null;
  let jumpY = 0;
  let label = 'IDLE_SITTING';

  switch (sim.state) {
    case 'IDLE': {
      const t = now - sim.stateAt;
      if (t < C.sitDownTime) {
        pose = 'crouch'; // settling onto haunches
      } else {
        pose = (t - C.sitDownTime) % C.breathPeriod > C.breathPeriod * 0.55 ? 'breathe' : 'sit';
        blink = now < sim.blinkUntil;
        twitch = now < sim.twitchUntil ? sim.twitchEar : null;
        label = blink ? 'BLINKING' : twitch ? 'EAR_TWITCH' : 'IDLE_SITTING';
      }
      break;
    }
    case 'WALK':
      pose = HOP_CYCLE[sim.hopIndex];
      label = sim.face > 0 ? 'WALKING_RIGHT' : 'WALKING_LEFT';
      break;
    case 'STOPPING':
      pose = now - sim.stateAt < 120 ? 'land' : 'crouch';
      label = 'STOPPING';
      break;
    case 'JUMP': {
      const t = clamp((now - sim.stateAt) / C.jumpTime, 0, 1);
      const air = t < 0.14 ? 0 : (t - 0.14) / 0.86;
      jumpY = -Math.sin(Math.PI * air) * C.jumpHeight;
      pose = t < 0.14 ? 'crouch' : t < 0.4 ? 'launch' : t < 0.78 ? 'apex' : 'land';
      blink = t > 0.3 && t < 0.8; // happy squint mid-air
      label = 'SMALL_JUMP';
      break;
    }
  }
  return { pose, blink, twitch, face: sim.face, jumpY, label };
}

  /* ===================== 3. MOUNT (plain DOM) ===================== */
  function mount() {
    if (window.__cursorBunny) return; // never start twice
    const mq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
    let stop = null;

    function start() {
      if (stop) return;
      const scale = CONFIG.scale;
      const halfW = (BUNNY_W * scale) / 2;
      const halfH = (BUNNY_H * scale) / 2;

      const layer = document.createElement('div');
      layer.setAttribute('aria-hidden', 'true');
      Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: CONFIG.zIndex, overflow: 'hidden' });

      const wrap = document.createElement('div');
      wrap.setAttribute('aria-hidden', 'true');
      Object.assign(wrap.style, {
        position: 'fixed', left: '0', top: '0', width: BUNNY_W * scale + 'px', height: BUNNY_H * scale + 'px',
        pointerEvents: 'none', zIndex: CONFIG.zIndex, willChange: 'transform', transform: 'translate3d(-9999px,-9999px,0)',
      });
      const canvas = document.createElement('canvas');
      canvas.width = BUNNY_W;
      canvas.height = BUNNY_H;
      Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated' });
      wrap.appendChild(canvas);
      document.body.appendChild(layer);
      document.body.appendChild(wrap);

      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const t0 = performance.now();
      const sim = createBunnySim(window.innerWidth * 0.5, window.innerHeight * 0.72, t0);

      const onMove = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        bunnyPointerMove(sim, e.clientX, e.clientY, performance.now());
      };
      const onDown = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        bunnyClick(sim, e.clientX, e.clientY, performance.now());
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true, capture: true });

      let raf = 0, last = t0, lastKey = '';
      const frame = (now) => {
        const dt = now - last;
        last = now;
        bunnyStep(sim, now, dt, window.innerWidth, window.innerHeight, halfW, halfH);
        const r = bunnyRender(sim, now);
        const key = r.pose + '|' + r.face + '|' + (r.blink ? 1 : 0) + '|' + (r.twitch || '');
        if (key !== lastKey) { drawBunny(ctx, POSES[r.pose], r.face, r.blink, r.twitch); lastKey = key; }
        const px = Math.round(sim.x - halfW);
        const py = Math.round(sim.y - halfH + r.jumpY);
        wrap.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
        while (sim.events.length) {
          const ev = sim.events.shift();
          if (ev.type === 'hearts') spawnParticles(layer, sim.x - 7, sim.y - halfH * 0.75, ev.count, Math.max(2, scale - 1));
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);

      stop = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown, { capture: true });
        layer.remove();
        wrap.remove();
        stop = null;
      };
    }

    // desktop mouse only; touch screens never get the bunny
    const sync = () => { if (mq && mq.matches) start(); else if (stop) stop(); };
    sync();
    if (mq) (mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync));
    window.__cursorBunny = { stop: () => stop && stop() };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
