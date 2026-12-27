(() => {
"use strict";
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const el = (parent, tag, attrs) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return parent.appendChild(n);
};

/* ---------- peacock feather ---------- */
(function feather() {
  const svg = $("feather");
  for (let i = 0; i < 46; i++) {
    const t = i / 45, y = 30 + t * 165;
    for (const s of [-1, 1]) {
      const len = 58 * Math.sin(Math.PI * (.22 + t * .7));
      el(svg, "path", { d: `M0 ${y}q${s * len * .55} ${-8} ${s * len} ${-34 + t * 8}`, fill: "none",
        stroke: i % 3 ? "#2bb3a3" : "#7fb84a", "stroke-width": 1.1, opacity: .95 });
    }
  }
  el(svg, "path", { d: "M0 40Q3 140 0 236", stroke: "#f3e2b0", "stroke-width": 2.2, fill: "none" });
  [[30, 40, "#1f8f6a"], [23, 31, "#e8b54a"], [17, 23, "#1ab0c4"], [10, 14, "#1b237a"]].forEach(([rx, ry, fill], i) =>
    el(svg, "ellipse", { cx: 0, cy: 42 + i * 3, rx, ry, fill }));
})();

/* ---------- marigold toran ---------- */
function toran() {
  const svg = $("toran"), w = innerWidth, short = innerHeight < 560;
  svg.textContent = "";
  const swags = Math.max(3, Math.round(w / 130)), span = w / swags;
  const flower = (p, x, y, r, c) => {
    el(p, "circle", { cx: x, cy: y, r, fill: c });
    el(p, "circle", { cx: x, cy: y, r: r * .62, fill: "none", stroke: "#ffd166", "stroke-width": 1.4, "stroke-dasharray": "2 2" });
  };
  for (let s = 0; s < swags; s++) {
    for (let i = 0; i <= 11; i++) {
      const t = i / 11;
      flower(svg, (s + t) * span, 6 + Math.sin(Math.PI * t) * (short ? 10 : 22), 6, i % 2 ? "#f29a2e" : "#e8741e");
    }
  }
  for (let s = 0; s <= swags; s++) {
    const g = el(svg, "g", { class: "strand" }); g.style.animationDelay = `${-s * .9}s`;
    const x = s * span, n = short ? 1 : s % 2 ? 3 : 5;
    for (let i = 1; i <= n; i++) flower(g, x, 6 + i * 10, 4.5, i % 2 ? "#f6c445" : "#f29a2e");
    el(g, "path", { d: `M${x} ${12 + n * 10}q9 8 0 20q-9-12 0-20`, fill: "#3f9d63" });
  }
}

/* ---------- canvases ---------- */
const amb = $("ambient"), fx = $("confetti");
const actx = amb.getContext("2d"), ctx = fx.getContext("2d");
let W = 0, H = 0;
function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = fx.clientWidth; H = fx.clientHeight;
  for (const [c, x] of [[amb, actx], [fx, ctx]]) {
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  toran();
}
addEventListener("resize", size);
visualViewport && visualViewport.addEventListener("resize", size);
size();

/* ambient: soft glows and drifting petals */
const petal = (p, initial) => Object.assign(p, {
  x: rand(0, W), y: initial ? rand(0, H) : -20, r: rand(5, 9), v: rand(14, 30),
  a: rand(0, 6.3), spin: rand(-.8, .8), phase: rand(0, 6.3),
  c: pick(["#d4507f", "#f29a2e", "#f08cae", "#f6c445"])
});
const petals = Array.from({ length: 14 }, () => petal({}, true));
const motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.8, 2.4), s: rand(.4, 1.4), p: rand(0, 6.3) }));

function ambient(dt, now) {
  actx.clearRect(0, 0, W, H);
  const still = calm.matches;
  actx.fillStyle = "#ffdf8e";
  for (const m of motes) {
    if (!still) { m.y -= m.s * dt * .008; if (m.y < 0) m.y = 1; }
    const a = still ? .45 : .3 + .3 * Math.sin(now * m.s + m.p);
    const x = m.x * W + (still ? 0 : Math.sin(now * .3 + m.p) * 12), y = m.y * H;
    actx.globalAlpha = a * .25; actx.beginPath(); actx.arc(x, y, m.r * 3.5, 0, 6.283); actx.fill();
    actx.globalAlpha = a; actx.beginPath(); actx.arc(x, y, m.r, 0, 6.283); actx.fill();
  }
  if (!still) for (const p of petals) {
    p.y += p.v * dt; p.x += Math.sin(now + p.phase) * 16 * dt; p.a += p.spin * dt;
    if (p.y > H + 20) petal(p);
    actx.save(); actx.translate(p.x, p.y); actx.rotate(p.a); actx.scale(1, .4 + .6 * Math.abs(Math.sin(now * .9 + p.phase)));
    actx.globalAlpha = .55; actx.fillStyle = p.c; actx.beginPath();
    actx.moveTo(0, -p.r); actx.quadraticCurveTo(p.r, -p.r * .2, 0, p.r); actx.quadraticCurveTo(-p.r, -p.r * .2, 0, -p.r);
    actx.fill(); actx.restore();
  }
  actx.globalAlpha = 1;
}

/* ---------- confetti physics ---------- */
const COLORS = ["#f6c445", "#ffdc73", "#f2861e", "#12a5bd", "#2bb3a3", "#e8558f", "#9b59d0"];
const G = 1100;            // gravity, px/s²
const MAX = 900;           // particle ceiling
let parts = [];

// Speed needed to reach height h with linear air drag k: h = v/k - g/k² ln(1 + kv/g)
function launchSpeed(h, k) {
  let lo = 0, hi = 30000;
  for (let i = 0; i < 30; i++) {
    const v = (lo + hi) / 2;
    (v / k - G / (k * k) * Math.log(1 + k * v / G) < h) ? lo = v : hi = v;
  }
  return lo;
}

function burst(t) {                       // t: 0 (gentle) … 1 (spectacular)
  const still = calm.matches;
  const count = Math.round((50 + 330 * t) * Math.min(1.2, Math.max(.75, Math.sqrt(W * H / 330000))));
  const spread = (12 + 30 * t) * Math.PI / 180;
  const height = H * (.36 + .58 * t);
  for (let i = 0; i < count; i++) {
    const roll = Math.random();
    const type = roll < .4 ? "rect" : roll < .65 ? "circle" : roll < .9 ? "ribbon" : "streamer";
    const k = type === "streamer" ? rand(1.5, 2) : type === "circle" ? rand(2.4, 3.6) : rand(3, 4.6);
    const speed = launchSpeed(height * rand(.45, 1.05), k);
    const angle = (Math.random() + Math.random() - 1) * spread * 1.3;
    const p = {
      type, k, c: pick(COLORS),
      x: W / 2 + rand(-12, 12), y: H + rand(0, 8),
      vx: Math.sin(angle) * speed * Math.min(1, W / H + .35), vy: -Math.cos(angle) * speed,
      a: rand(0, 6.3), spin: rand(-9, 9), flip: rand(0, 6.3), flipV: rand(5, 14),
      s: rand(5, 9), age: 0, life: rand(5, 7), delay: rand(0, .16), trail: []
    };
    if (still) Object.assign(p, { x: rand(0, W), y: rand(H * .08, H * .92), life: rand(1.6, 2.6), delay: rand(0, .5) });
    parts.push(p);
  }
  if (parts.length > MAX) parts.splice(0, parts.length - MAX);
}

function step(p, dt, now) {
  if (calm.matches) return;
  // exact integration of dv/dt = g - kv
  const d = Math.exp(-p.k * dt), vt = G / p.k;
  p.vx *= d;
  p.vy = vt + (p.vy - vt) * d;
  const falling = Math.min(1, Math.max(0, p.vy / vt));
  p.x += (p.vx + Math.sin(p.flip * .45) * 45 * falling) * dt;   // flutter
  p.y += p.vy * dt;
  p.a += p.spin * dt; p.flip += p.flipV * dt;
  if (p.type === "streamer") {
    p.trail.unshift({ x: p.x, y: p.y });
    if (p.trail.length > 14) p.trail.pop();
    // the tail ripples and sags under its own weight
    for (let i = 1; i < p.trail.length; i++) {
      p.trail[i].x += Math.sin(now * 9 + i * .8 + p.a) * 14 * dt;
      p.trail[i].y += 26 * dt;
    }
  }
}

function draw(p) {
  const fade = Math.min(1, (p.life - p.age) / .9);
  ctx.globalAlpha = calm.matches ? Math.min(fade, p.age / .4, 1) : fade;
  ctx.fillStyle = ctx.strokeStyle = p.c;
  if (p.type === "streamer" && p.trail.length > 1) {
    ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    for (const q of p.trail) ctx.lineTo(q.x, q.y);
    ctx.stroke(); return;
  }
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
  const turn = Math.cos(p.flip), s = p.s;
  if (p.type === "circle") {
    ctx.beginPath(); ctx.ellipse(0, 0, s * .55, Math.max(.6, s * .55 * Math.abs(turn)), 0, 0, 6.283); ctx.fill();
  } else if (p.type === "rect") {
    ctx.scale(1, Math.max(.12, Math.abs(turn))); ctx.fillRect(-s * .7, -s * .5, s * 1.4, s);
  } else {  // curled ribbon (also a streamer before it has a tail)
    ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-s * 1.7, 0);
    ctx.bezierCurveTo(-s * .6, -s * 1.3 * turn, s * .6, s * 1.3 * turn, s * 1.7, 0); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- animation loop ---------- */
let last = 0;
function frame(ms) {
  const dt = Math.min((ms - last) / 1000 || 0, 1 / 30), now = ms / 1000;
  last = ms;
  ambient(dt, now);
  ctx.clearRect(0, 0, W, H);
  let n = 0;
  for (const p of parts) {
    if (p.delay > 0) { p.delay -= dt; parts[n++] = p; continue; }
    p.age += dt;
    step(p, dt, now);
    if (p.age < p.life && !(p.vy > 0 && p.y > H + 160)) { draw(p); parts[n++] = p; }
  }
  parts.length = n;
  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- celebration ---------- */
let timer = 0;
function celebrate(velocity) {            // px per millisecond
  const t = Math.min(1, Math.max(0, (velocity - .2) / 3.3));
  burst(t);
  document.body.dataset.velocity = velocity.toFixed(2);
  document.body.dataset.intensity = t.toFixed(2);
  navigator.vibrate && navigator.userActivation?.hasBeenActive && navigator.vibrate(Math.round(12 + 30 * t));
  document.body.classList.add("celebrating");
  clearTimeout(timer);
  timer = setTimeout(reveal, 6500);
}
function reveal() {
  document.body.classList.remove("celebrating");
  $("opening").hidden = true;
  $("letter").hidden = false;
  $("stage").classList.add("blessed");
  document.body.classList.add("blessed");
  $("prompt").querySelector("span").textContent = "Swipe up to celebrate again";
}

/* ---------- swipe: velocity from start/end coordinates and elapsed time ---------- */
let swipe = null;
addEventListener("pointerdown", e => {
  if (!e.isPrimary || e.button > 0) return;
  swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
});
addEventListener("pointermove", e => {
  // a finger resting before it flicks should not count towards the swipe time
  if (swipe && e.pointerId === swipe.id && Math.hypot(e.clientX - swipe.x, e.clientY - swipe.y) < 8) swipe.t = e.timeStamp;
});
addEventListener("pointerup", e => {
  if (!swipe || e.pointerId !== swipe.id) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, ms = Math.max(16, e.timeStamp - swipe.t);
  swipe = null;
  if (dy < -40 && -dy > Math.abs(dx) * .8) celebrate(Math.hypot(dx, dy) / ms);
});
addEventListener("pointercancel", () => swipe = null);
addEventListener("touchmove", e => e.preventDefault(), { passive: false });
addEventListener("dragstart", e => e.preventDefault());
addEventListener("contextmenu", e => e.preventDefault());

// Tap, click, Enter or Space on the button gives a medium burst; arrow up works too
let downY = 0;
$("prompt").addEventListener("pointerdown", e => downY = e.clientY);
$("prompt").addEventListener("click", e => { if (!e.detail || Math.abs(e.clientY - downY) < 10) celebrate(1.4); });
addEventListener("keydown", e => { if (e.key === "ArrowUp" && !e.repeat) celebrate(1.4); });
})();
