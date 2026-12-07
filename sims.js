/* =========================================================
   SciVerse — sims.js
   ห้องจำลองฟิสิกส์ ม.4–6 ตามหนังสือเรียน สสวท. (ใช้ร่วมกับ sim.html?id=...)
   แต่ละห้องจำลอง: { ch, title, desc, vars[], anim, calc?, draw(g,v,t), out(v,t), note }
   ========================================================= */
const SIMS = {};
const COL = { b: '#2f80ed', r: '#ef4444', g: '#16a34a', o: '#f59e0b', p: '#8b5cf6', k: '#0f1b33', m: '#64748b', l: 'rgba(15,27,51,.14)', w: '#ffffff' };
const G10 = 10;
const nf = (n, d = 2) => Number.isFinite(n) ? (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }) : '–';
const sn = n => { if (!n || !Number.isFinite(n)) return '0'; const e = Math.floor(Math.log10(Math.abs(n))); const m = n / 10 ** e; return Math.abs(e) <= 3 ? nf(n, 3) : `${nf(m, 2)}×10^${e}`; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;

function T(g, s, x, y, col = COL.m, sz = 12, al = 'left') { const c = g.c; c.fillStyle = col; c.font = sz + 'px Prompt, sans-serif'; c.textAlign = al; c.fillText(s, x, y); }
function Ln(g, x1, y1, x2, y2, col = COL.k, w = 2, dash) { const c = g.c; c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); }
function Ar(g, x1, y1, x2, y2, col = COL.r, w = 2.5) {
  const c = g.c, a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
  Ln(g, x1, y1, x2, y2, col, w); const h = Math.min(10, L * .5);
  c.fillStyle = col; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a - .4), y2 - h * Math.sin(a - .4)); c.lineTo(x2 - h * Math.cos(a + .4), y2 - h * Math.sin(a + .4)); c.closePath(); c.fill();
}
function Pl(g, pts, col = COL.b, w = 2.5, dash) { if (pts.length < 2) return; const c = g.c; c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]); }
function Ci(g, x, y, r, fill, stroke, lw = 2) { const c = g.c; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function Rc(g, x, y, w, h, fill, stroke, lw = 2, r = 0) {
  const c = g.c; c.beginPath(); if (r && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function niceStep(raw) { if (!(raw > 0)) return 1; const p = 10 ** Math.floor(Math.log10(raw)), n = raw / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; }
/* แกนกราฟ box=[x,y,w,h] xr=[min,max] yr=[min,max] → { X(x), Y(y) } */
function Axes(g, box, xr, yr, xl = '', yl = '') {
  const [bx, by, bw, bh] = box; let [x0, x1] = xr, [y0, y1] = yr;
  if (x1 - x0 < 1e-12) x1 = x0 + 1; if (y1 - y0 < 1e-12) { y0 -= .5; y1 += .5; }
  const X = x => bx + (x - x0) / (x1 - x0) * bw, Y = y => by + bh - (y - y0) / (y1 - y0) * bh;
  const sx = niceStep((x1 - x0) / 5), sy = niceStep((y1 - y0) / 4);
  for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) { Ln(g, X(x), by, X(x), by + bh, 'rgba(15,27,51,.07)', 1); T(g, nf(x, 3), X(x), by + bh + 14, COL.m, 10, 'center'); }
  for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { Ln(g, bx, Y(y), bx + bw, Y(y), 'rgba(15,27,51,.07)', 1); T(g, nf(y, 3), bx - 5, Y(y) + 3, COL.m, 10, 'right'); }
  Ln(g, bx, by + bh, bx + bw, by + bh, COL.m, 1.5); Ln(g, bx, by, bx, by + bh, COL.m, 1.5);
  if (y0 < 0 && y1 > 0) Ln(g, bx, Y(0), bx + bw, Y(0), 'rgba(15,27,51,.35)', 1, [4, 4]);
  if (xl) T(g, xl, bx + bw, by + bh + 28, COL.k, 11, 'right'); if (yl) T(g, yl, bx, by - 6, COL.k, 11, 'left');
  return { X, Y };
}
function wl2rgb(nm) {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else if (nm <= 780) { r = 1; }
  const f = nm < 420 ? .3 + .7 * (nm - 380) / 40 : nm > 700 ? .3 + .7 * (780 - nm) / 80 : 1;
  return [r, g, b].map(x => Math.round(255 * Math.pow(Math.max(0, x * f), .8)));
}

/* ---------------- บทที่ 1 ---------------- */
SIMS.measure = {
  ch: 1, title: 'การวัดและความคลาดเคลื่อน', desc: 'วัดซ้ำหลายครั้ง หาค่าเฉลี่ย x̄ และความคลาดเคลื่อน Δx = (xmax − xmin)/2',
  vars: [
    { k: 'tv', label: 'ความยาวจริง', unit: 'cm', min: 5, max: 20, step: .5, val: 12 },
    { k: 'res', label: 'ความละเอียดเครื่องมือ', options: [{ v: .5, t: '0.5 cm (หยาบ)' }, { v: .1, t: '0.1 cm (ไม้บรรทัด)' }, { v: .05, t: '0.05 cm (ละเอียด)' }], val: .1 },
    { k: 'sd', label: 'ความผันผวนของการวัด', unit: 'cm', min: .02, max: .5, step: .02, val: .2 },
    { k: 'n', label: 'จำนวนครั้งที่วัด', unit: 'ครั้ง', min: 3, max: 30, step: 1, val: 8 }],
  calc(v) {
    const r = rng(7), xs = [];
    for (let i = 0; i < v.n; i++) { const e = (r() + r() + r() - 1.5) * 2 * v.sd; xs.push(+(Math.round((v.tv + e) / v.res) * v.res).toFixed(3)); }
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length, mx = Math.max(...xs), mn = Math.min(...xs), dx = (mx - mn) / 2;
    return { xs, mean, mx, mn, dx, rel: dx / mean * 100 };
  },
  draw(g, v) {
    const d = this.calc(v), half = Math.max(.8, 4 * v.sd + 2 * v.res), x0 = v.tv - half, x1 = v.tv + half, bx = 50, bw = g.W - 100, by = g.H * .72;
    const X = x => bx + (x - x0) / (x1 - x0) * bw;
    Ln(g, bx, by, bx + bw, by, COL.m, 2);
    const st = niceStep((x1 - x0) / 8);
    for (let x = Math.ceil(x0 / st) * st; x <= x1; x += st) { Ln(g, X(x), by - 5, X(x), by + 5, COL.m, 1.5); T(g, nf(x, 2), X(x), by + 22, COL.m, 11, 'center'); }
    Ln(g, X(v.tv), 30, X(v.tv), by, COL.g, 2, [6, 5]); T(g, 'ค่าจริง', X(v.tv), 24, COL.g, 12, 'center');
    const cnt = {}; d.xs.forEach(x => { const k = x.toFixed(3); cnt[k] = (cnt[k] || 0) + 1; Ci(g, X(x), by - 14 - 18 * (cnt[k] - 1), 8, COL.b, '#fff', 2); });
    Rc(g, X(d.mn), by + 40, Math.max(2, X(d.mx) - X(d.mn)), 14, 'rgba(245,158,11,.35)', COL.o, 1.5, 4);
    T(g, `ช่วง xmin–xmax  (Δx = ${nf(d.dx, 3)} cm)`, (X(d.mn) + X(d.mx)) / 2, by + 74, COL.o, 12, 'center');
    Ln(g, X(d.mean), 60, X(d.mean), by + 30, COL.r, 2.5); T(g, `x̄ = ${nf(d.mean, 3)}`, X(d.mean), 54, COL.r, 12, 'center');
  },
  out(v) { const d = this.calc(v); return [['ค่าเฉลี่ย x̄', nf(d.mean, 3) + ' cm'], ['Δx = (max−min)/2', nf(d.dx, 3) + ' cm'], ['ผลการวัด', `${nf(d.mean, 2)} ± ${nf(d.dx, 2)} cm`], ['% คลาดเคลื่อน', nf(d.rel, 2) + ' %']]; },
  note: 'ลองเพิ่มจำนวนครั้งที่วัด และเปลี่ยนความละเอียดของเครื่องมือ แล้วดูว่า Δx เปลี่ยนอย่างไร'
};

/* ---------------- บทที่ 2 ---------------- */
SIMS.linear = {
  ch: 2, title: 'การเคลื่อนที่แนวตรงด้วยความเร่งคงตัว', desc: 'ดูกราฟ x–t และ v–t พร้อมการเคลื่อนที่ของรถ  v = u + at · Δx = ut + ½at²', anim: true,
  vars: [{ k: 'u', label: 'ความเร็วต้น u', unit: 'm/s', min: -10, max: 20, step: 1, val: 2 }, { k: 'a', label: 'ความเร่ง a', unit: 'm/s²', min: -5, max: 5, step: .5, val: 2 }],
  draw(g, v, t) {
    const T0 = 6, tt = t % T0, xs = s => v.u * s + .5 * v.a * s * s, vs = s => v.u + v.a * s;
    const S = [], V = []; for (let i = 0; i <= 60; i++) { const s = T0 * i / 60; S.push(xs(s)); V.push(vs(s)); }
    const xmin = Math.min(0, ...S), xmax = Math.max(0, ...S) + .001, tx = x => 50 + (x - xmin) / (xmax - xmin) * (g.W - 100);
    Ln(g, 40, 78, g.W - 40, 78, COL.m, 3); Ln(g, tx(0), 70, tx(0), 90, COL.g, 2); T(g, 'x = 0', tx(0), 108, COL.g, 11, 'center');
    Pl(g, S.map((x, i) => [tx(x), 66]), 'rgba(47,128,237,.25)', 5);
    Rc(g, tx(xs(tt)) - 22, 46, 44, 24, COL.b, '#fff', 2, 6); Ci(g, tx(xs(tt)) - 12, 74, 5, COL.k); Ci(g, tx(xs(tt)) + 12, 74, 5, COL.k);
    const vv = vs(tt); Ar(g, tx(xs(tt)), 40, tx(xs(tt)) + clamp(vv * 4, -90, 90), 40, COL.r);
    const hw = (g.W - 130) / 2, by = 150, bh = g.H - 200;
    const a1 = Axes(g, [50, by, hw, bh], [0, T0], [Math.min(...S, 0), Math.max(...S, 0)], 't (s)', 'x (m)');
    Pl(g, S.map((x, i) => [a1.X(T0 * i / 60), a1.Y(x)]), COL.b); Ci(g, a1.X(tt), a1.Y(xs(tt)), 6, COL.b, '#fff', 3);
    const a2 = Axes(g, [80 + hw, by, hw, bh], [0, T0], [Math.min(...V, 0), Math.max(...V, 0)], 't (s)', 'v (m/s)');
    Pl(g, V.map((x, i) => [a2.X(T0 * i / 60), a2.Y(x)]), COL.r); Ci(g, a2.X(tt), a2.Y(vv), 6, COL.r, '#fff', 3);
  },
  out(v, t) { const tt = t % 6; return [['เวลา t', nf(tt, 2) + ' s'], ['ตำแหน่ง x', nf(v.u * tt + .5 * v.a * tt * tt) + ' m'], ['ความเร็ว v', nf(v.u + v.a * tt) + ' m/s'], ['ความเร่ง a', nf(v.a) + ' m/s²']]; },
  note: 'ความชันของกราฟ x–t คือความเร็ว · ความชันของกราฟ v–t คือความเร่ง · พื้นที่ใต้กราฟ v–t คือการกระจัด'
};

/* ---------------- บทที่ 3 ---------------- */
SIMS.force = {
  ch: 3, title: 'แรงเสียดทานบนพื้นเอียง', desc: 'วิเคราะห์แรงบนวัตถุบนพื้นเอียง: น้ำหนัก แรงตั้งฉาก แรงเสียดทานสถิตและจลน์', anim: true,
  vars: [{ k: 'm', label: 'มวล m', unit: 'kg', min: 1, max: 20, step: 1, val: 5 }, { k: 'th', label: 'มุมเอียง θ', unit: '°', min: 0, max: 60, step: 1, val: 25 },
    { k: 'ms', label: 'สัมประสิทธิ์ความเสียดทานสถิต μs', unit: '', min: 0, max: 1, step: .05, val: .5 }, { k: 'mk', label: 'สัมประสิทธิ์ความเสียดทานจลน์ μk', unit: '', min: 0, max: 1, step: .05, val: .3 }],
  calc(v) {
    const th = v.th * Math.PI / 180, mk = Math.min(v.mk, v.ms), N = v.m * G10 * Math.cos(th), drive = v.m * G10 * Math.sin(th), fmax = v.ms * N, slide = drive > fmax + 1e-9;
    const f = slide ? mk * N : drive, a = slide ? G10 * Math.sin(th) - mk * G10 * Math.cos(th) : 0; return { th, N, drive, fmax, slide, f, a, mk };
  },
  draw(g, v, t) {
    const d = this.calc(v), yb = g.H - 50, Lh = d.th < .05 ? g.W - 140 : Math.min((g.W - 140) / Math.cos(d.th), (g.H - 110) / Math.sin(d.th)), ct = Math.cos(d.th), sn_ = Math.sin(d.th), A = [60, yb];
    g.c.fillStyle = '#e2e8f0'; g.c.beginPath(); g.c.moveTo(A[0], yb); g.c.lineTo(A[0] + Lh * ct, yb); g.c.lineTo(A[0] + Lh * ct, yb - Lh * sn_); g.c.closePath(); g.c.fill();
    Ln(g, A[0], yb, A[0] + Lh * ct, yb - Lh * sn_, COL.m, 3);
    let s = Lh * .7; if (d.slide) { const tau = (t % 3); s = Math.max(24, Lh * .8 - 22 * Math.max(.2, d.a) * tau * tau * 2); }
    const bw = 46, bh = 32, nx = -sn_, ny = -ct, cx = A[0] + s * ct + nx * bh / 2, cy = yb - s * sn_ + ny * bh / 2;
    g.c.save(); g.c.translate(cx, cy); g.c.rotate(-d.th); Rc(g, -bw / 2, -bh / 2, bw, bh, COL.b, '#fff', 2, 5); g.c.restore();
    const k = .34, u = [ct, -sn_], W_ = d.N / Math.cos(d.th || 1e-9) * 0 + v.m * G10;
    Ar(g, cx, cy, cx, cy + W_ * k, COL.k); T(g, 'W', cx + 8, cy + W_ * k, COL.k, 12);
    Ar(g, cx, cy, cx + nx * -d.N * k * -1 * 1, cy + ny * d.N * k * -1 * -1, COL.g); T(g, 'N', cx + nx * d.N * k - 14, cy + ny * d.N * k - 4, COL.g, 12);
    Ar(g, cx, cy, cx + u[0] * d.f * k, cy + u[1] * d.f * k, COL.r); T(g, 'f', cx + u[0] * d.f * k + 6, cy + u[1] * d.f * k - 6, COL.r, 12);
    T(g, d.slide ? 'วัตถุไถลลง (ใช้ μk)' : 'วัตถุอยู่นิ่ง (f = mg sinθ)', g.W - 20, 28, d.slide ? COL.r : COL.g, 14, 'right');
  },
  out(v) { const d = this.calc(v); return [['แรงตั้งฉาก N', nf(d.N) + ' N'], ['mg sinθ', nf(d.drive) + ' N'], ['f สถิตสูงสุด', nf(d.fmax) + ' N'], ['แรงเสียดทาน f', nf(d.f) + ' N'], ['ความเร่ง a', nf(d.a) + ' m/s²'], ['มุมวิกฤต', nf(Math.atan(v.ms) * 180 / Math.PI, 1) + '°']]; },
  note: 'วัตถุเริ่มไถลเมื่อ tanθ > μs · g = 10 m/s²'
};

/* ---------------- บทที่ 4 ---------------- */
SIMS.equilibrium = {
  ch: 4, title: 'คานและโมเมนต์ของแรง', desc: 'สมดุลต่อการหมุน ΣM = 0  ·  M = F × ระยะตั้งฉาก',
  vars: [{ k: 'm1', label: 'มวลซ้าย m₁', unit: 'kg', min: 1, max: 20, step: 1, val: 6 }, { k: 'd1', label: 'ระยะซ้าย d₁', unit: 'm', min: .5, max: 3, step: .1, val: 2 },
    { k: 'm2', label: 'มวลขวา m₂', unit: 'kg', min: 1, max: 20, step: 1, val: 8 }, { k: 'd2', label: 'ระยะขวา d₂', unit: 'm', min: .5, max: 3, step: .1, val: 1.5 }],
  draw(g, v) {
    const Ml = v.m1 * G10 * v.d1, Mr = v.m2 * G10 * v.d2, net = Ml - Mr, ang = clamp(net / (Ml + Mr) * .6, -.3, .3), ppm = (g.W - 160) / 6, cx = g.W / 2, cy = g.H * .6;
    g.c.fillStyle = '#cbd5e1'; g.c.beginPath(); g.c.moveTo(cx, cy); g.c.lineTo(cx - 30, cy + 90); g.c.lineTo(cx + 30, cy + 90); g.c.closePath(); g.c.fill();
    g.c.save(); g.c.translate(cx, cy); g.c.rotate(-ang);
    Rc(g, -3.2 * ppm, -8, 6.4 * ppm, 10, '#94a3b8', COL.m, 1.5, 3);
    [[-v.d1, v.m1, COL.b, 'm₁'], [v.d2, v.m2, COL.o, 'm₂']].forEach(([d, m, c, l]) => {
      const s = 18 + 7 * Math.cbrt(m) * 2, x = d * ppm; Rc(g, x - s / 2, -8 - s, s, s, c, '#fff', 2, 4); T(g, `${m} kg`, x, -8 - s / 2 + 4, '#fff', 12, 'center');
      Ar(g, x, 4, x, 4 + Math.min(80, m * G10 * .5), COL.k, 2); T(g, `d = ${nf(Math.abs(d), 1)} m`, x, 16 + Math.min(80, m * G10 * .5) + 12, COL.m, 11, 'center');
    });
    g.c.restore();
    T(g, net > .5 ? '◀ ด้านซ้ายหนักกว่า (หมุนทวนเข็ม)' : net < -.5 ? 'ด้านขวาหนักกว่า (หมุนตามเข็ม) ▶' : 'สมดุล ✅  ΣM = 0', cx, 40, Math.abs(net) < .5 ? COL.g : COL.r, 16, 'center');
  },
  out(v) { const Ml = v.m1 * G10 * v.d1, Mr = v.m2 * G10 * v.d2; return [['M ซ้าย', nf(Ml) + ' N·m'], ['M ขวา', nf(Mr) + ' N·m'], ['ΣM (ซ้าย−ขวา)', nf(Ml - Mr) + ' N·m'], ['d₂ ที่สมดุล', nf(v.m1 * v.d1 / v.m2, 2) + ' m']]; },
  note: 'โมเมนต์ = น้ำหนัก × ระยะจากจุดหมุน · ลองปรับ d₂ ให้ ΣM = 0 (ละเลยมวลคาน)'
};

/* ---------------- บทที่ 5 ---------------- */
SIMS.energy = {
  ch: 5, title: 'การอนุรักษ์พลังงานกล', desc: 'วัตถุไถลบนรางโค้ง: Ek + Ep = ค่าคงตัว (ไม่มีแรงต้าน) · ใส่แรงต้านเพื่อดูพลังงานสูญเสีย', anim: true,
  vars: [{ k: 'm', label: 'มวล m', unit: 'kg', min: .5, max: 5, step: .5, val: 2 }, { k: 'h0', label: 'ความสูงปล่อย h₀', unit: 'm', min: .5, max: 3.5, step: .1, val: 2.5 },
    { k: 'c', label: 'แรงต้าน (สัมประสิทธิ์หน่วง)', unit: 's⁻¹', min: 0, max: .6, step: .05, val: 0 }],
  draw(g, v) {
    const k = 1, st = g.st; if (st.x === undefined) { st.x = -Math.sqrt(v.h0 / k); st.xd = 0; }
    const acc = (x, xd) => -(2 * G10 * k * x + 4 * k * k * x * xd * xd) / (1 + 4 * k * k * x * x) - v.c * xd;
    const n = 20, h = Math.min(g.dt, .05) / n;
    for (let i = 0; i < n; i++) {
      const x = st.x, xd = st.xd, k1x = xd, k1v = acc(x, xd), k2x = xd + h / 2 * k1v, k2v = acc(x + h / 2 * k1x, xd + h / 2 * k1v), k3x = xd + h / 2 * k2v, k3v = acc(x + h / 2 * k2x, xd + h / 2 * k2v), k4x = xd + h * k3v, k4v = acc(x + h * k3x, xd + h * k3v);
      st.x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); st.xd += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
    }
    const y = k * st.x * st.x, Ep = v.m * G10 * y, Ek = .5 * v.m * st.xd * st.xd * (1 + 4 * k * k * st.x * st.x), E0 = v.m * G10 * v.h0;
    const tw = g.W * .58, ox = tw / 2 + 20, ppm = Math.min(tw / 4.4, (g.H - 90) / 4), base = g.H - 40; const px = x => ox + x * ppm, py = yy => base - yy * ppm;
    const pts = []; for (let x = -2.1; x <= 2.1; x += .05) pts.push([px(x), py(k * x * x)]);
    Pl(g, pts, COL.m, 4); Ln(g, px(-2.1), py(v.h0), px(2.1), py(v.h0), COL.l, 1.5, [5, 5]); T(g, 'h₀', px(2.1) + 4, py(v.h0) + 4, COL.m, 11);
    Ci(g, px(st.x), py(y) - 10, 10, COL.b, '#fff', 2.5);
    const bx = tw + 60, bw = 46, sc = (g.H - 110) / (10 * 3.5 * 5);
    [['Ek', Ek, COL.r], ['Ep', Ep, COL.b], ['E รวม', Ek + Ep, COL.g]].forEach(([l, e, c], i) => {
      const x = bx + i * (bw + 22), hh = e * sc; Rc(g, x, base - hh, bw, hh, c, null); T(g, l, x + bw / 2, base + 16, COL.k, 12, 'center'); T(g, nf(e, 1) + ' J', x + bw / 2, base - hh - 6, COL.k, 11, 'center');
    });
    Ln(g, bx - 8, base - E0 * sc, bx + 3 * (bw + 22), base - E0 * sc, COL.o, 1.5, [5, 4]); T(g, 'E เริ่มต้น', bx - 8, base - E0 * sc - 6, COL.o, 11);
    st.last = { Ek, Ep, E: Ek + Ep, E0, y };
  },
  out(v, t, g) { const l = g && g.st.last; return l ? [['Ek', nf(l.Ek, 1) + ' J'], ['Ep', nf(l.Ep, 1) + ' J'], ['Ek + Ep', nf(l.E, 1) + ' J'], ['พลังงานสูญเสีย', nf(l.E0 - l.E, 1) + ' J']] : []; },
  note: 'ไม่มีแรงต้าน: Ek + Ep คงที่ตลอด · มีแรงต้าน: พลังงานกลลดลงกลายเป็นความร้อน'
};

/* ---------------- บทที่ 6 ---------------- */
SIMS.collision = {
  ch: 6, title: 'การชนในหนึ่งมิติ', desc: 'โมเมนตัมรวมคงตัวเสมอ · ปรับสัมประสิทธิ์การคืนตัว e (0 = ชนติดกัน, 1 = ชนแบบยืดหยุ่น)', anim: true,
  vars: [{ k: 'm1', label: 'มวล m₁', unit: 'kg', min: 1, max: 10, step: 1, val: 2 }, { k: 'm2', label: 'มวล m₂', unit: 'kg', min: 1, max: 10, step: 1, val: 3 },
    { k: 'v1', label: 'ความเร็ว v₁', unit: 'm/s', min: -5, max: 5, step: .5, val: 4 }, { k: 'v2', label: 'ความเร็ว v₂', unit: 'm/s', min: -5, max: 5, step: .5, val: 0 },
    { k: 'e', label: 'สัมประสิทธิ์การคืนตัว e', unit: '', min: 0, max: 1, step: .1, val: 1 }],
  calc(v) {
    const p = v.m1 * v.v1 + v.m2 * v.v2, M = v.m1 + v.m2, v1p = (p + v.m2 * v.e * (v.v2 - v.v1)) / M, v2p = (p + v.m1 * v.e * (v.v1 - v.v2)) / M;
    const x1 = 3, x2 = 9, w = 1.2, hit = v.v1 > v.v2, tc = hit ? (x2 - x1 - w) / (v.v1 - v.v2) : Infinity; return { p, v1p, v2p, hit, tc, x1, x2, w, Ki: .5 * v.m1 * v.v1 ** 2 + .5 * v.m2 * v.v2 ** 2, Kf: .5 * v.m1 * v1p ** 2 + .5 * v.m2 * v2p ** 2 };
  },
  pos(v, d, s) { if (d.hit && s > d.tc) { const dt = s - d.tc; return [d.x1 + v.v1 * d.tc + d.v1p * dt, d.x2 + v.v2 * d.tc + d.v2p * dt, d.v1p, d.v2p]; } return [d.x1 + v.v1 * s, d.x2 + v.v2 * s, v.v1, v.v2]; },
  draw(g, v, t) {
    const d = this.calc(v), Tm = d.hit ? Math.max(3, d.tc * 2) : 3, tt = t % Tm, xs = []; for (let i = 0; i <= 40; i++) { const p = this.pos(v, d, Tm * i / 40); xs.push(p[0], p[1]); }
    const x0 = Math.min(...xs) - 2, x1 = Math.max(...xs) + 2, X = x => 40 + (x - x0) / (x1 - x0) * (g.W - 80), y = g.H * .55;
    Ln(g, 30, y + 26, g.W - 30, y + 26, COL.m, 3);
    const [a, b, va, vb] = this.pos(v, d, tt);
    [[a, v.m1, COL.b, va, 'm₁'], [b, v.m2, COL.o, vb, 'm₂']].forEach(([x, m, c, vel, l]) => {
      const w = 30 + 9 * m; Rc(g, X(x) - w / 2, y - 22, w, 48, c, '#fff', 2, 6); T(g, `${l}=${m}`, X(x), y + 6, '#fff', 12, 'center'); Ar(g, X(x), y - 40, X(x) + clamp(vel * 12, -110, 110), y - 40, COL.k, 2.5); T(g, nf(vel, 2) + ' m/s', X(x), y - 52, COL.k, 11, 'center');
    });
    T(g, d.hit ? (tt > d.tc ? 'หลังชน' : 'ก่อนชน') : 'ไม่เกิดการชน (v₁ ≤ v₂)', g.W / 2, 36, COL.m, 15, 'center');
    if (d.hit) { const bw = (g.W - 120) / 2; T(g, `p ก่อนชน = ${nf(d.p)}  ·  p หลังชน = ${nf(v.m1 * d.v1p + v.m2 * d.v2p)}  kg·m/s`, g.W / 2, g.H - 30, COL.g, 14, 'center'); }
  },
  out(v) { const d = this.calc(v); return [["v₁'", nf(d.v1p) + ' m/s'], ["v₂'", nf(d.v2p) + ' m/s'], ['p รวม', nf(d.p) + ' kg·m/s'], ['K ก่อน → หลัง', `${nf(d.Ki, 1)} → ${nf(d.Kf, 1)} J`]]; },
  note: 'e = 1 พลังงานจลน์รวมคงที่ · e = 0 ชนติดกัน พลังงานจลน์สูญเสียมากที่สุด · โมเมนตัมคงที่ทุกกรณี'
};

/* ---------------- บทที่ 7 ---------------- */
SIMS.projectile = {
  ch: 7, title: 'โพรเจกไทล์', desc: 'แยกการเคลื่อนที่ 2 แกน: แนวราบความเร็วคงตัว · แนวดิ่งความเร่ง g', anim: true,
  vars: [{ k: 'u', label: 'อัตราเร็วต้น u', unit: 'm/s', min: 5, max: 50, step: 1, val: 25 }, { k: 'th', label: 'มุมยิง θ', unit: '°', min: 0, max: 90, step: 1, val: 45 }, { k: 'h0', label: 'ความสูงเริ่มต้น', unit: 'm', min: 0, max: 30, step: 1, val: 0 },
    { k: 'g', label: 'ดาวเคราะห์', options: [{ v: 9.8, t: 'โลก 9.8 m/s²' }, { v: 3.7, t: 'ดาวอังคาร 3.7 m/s²' }, { v: 1.62, t: 'ดวงจันทร์ 1.62 m/s²' }], val: 9.8 }],
  calc(v) { const th = v.th * Math.PI / 180, ux = v.u * Math.cos(th), uy = v.u * Math.sin(th), tf = (uy + Math.sqrt(uy * uy + 2 * v.g * v.h0)) / v.g; return { ux, uy, tf, R: ux * tf, H: v.h0 + uy * uy / (2 * v.g) }; },
  draw(g, v, t) {
    const d = this.calc(v), tl = d.tf + .8, tt = Math.min(t % tl, d.tf), ax = Axes(g, [60, 30, g.W - 90, g.H - 80], [0, Math.max(d.R * 1.05, 1)], [0, Math.max(d.H * 1.15, 1)], 'x (m)', 'y (m)');
    const pts = []; for (let i = 0; i <= 80; i++) { const s = d.tf * i / 80; pts.push([ax.X(d.ux * s), ax.Y(v.h0 + d.uy * s - .5 * v.g * s * s)]); } Pl(g, pts, 'rgba(47,128,237,.45)', 2.5, [6, 5]);
    const x = d.ux * tt, y = v.h0 + d.uy * tt - .5 * v.g * tt * tt, vy = d.uy - v.g * tt, px = ax.X(x), py = ax.Y(y);
    Ci(g, px, py, 9, COL.b, '#fff', 3); Ar(g, px, py, px + d.ux * 2.2, py, COL.g, 2.5); Ar(g, px, py, px, py - vy * 2.2, COL.r, 2.5); Ar(g, px, py, px + d.ux * 2.2, py - vy * 2.2, COL.k, 2);
    T(g, 'vx', px + d.ux * 2.2 + 4, py + 14, COL.g, 12); T(g, 'vy', px + 6, py - vy * 2.2, COL.r, 12);
  },
  out(v) { const d = this.calc(v); return [['เวลาลอยในอากาศ', nf(d.tf) + ' s'], ['ระยะไกลสุดแนวราบ', nf(d.R) + ' m'], ['ความสูงสูงสุด', nf(d.H) + ' m'], ['vx (คงตัว)', nf(d.ux) + ' m/s']]; },
  note: 'ที่ h₀ = 0 มุม 45° ให้ระยะไกลที่สุด และมุม θ กับ 90°−θ ให้ระยะเท่ากัน'
};
SIMS.circular = {
  ch: 7, title: 'การเคลื่อนที่แบบวงกลม', desc: 'v = ωr · a꜀ = v²/r = ω²r ชี้เข้าหาศูนย์กลางเสมอ · เชื่อมโยงกับ SHM ผ่านภาพฉาย', anim: true,
  vars: [{ k: 'r', label: 'รัศมี r', unit: 'm', min: .5, max: 5, step: .5, val: 2 }, { k: 'w', label: 'อัตราเร็วเชิงมุม ω', unit: 'rad/s', min: .5, max: 6, step: .5, val: 2 }, { k: 'm', label: 'มวล m', unit: 'kg', min: .1, max: 5, step: .1, val: 1 }],
  draw(g, v, t) {
    const R = 30 + 24 * v.r, cx = g.W * .3, cy = g.H / 2, th = v.w * t, bx = cx + R * Math.cos(th), by = cy - R * Math.sin(th), sp = v.w * v.r, ac = v.w * v.w * v.r;
    Ci(g, cx, cy, R, null, COL.l, 2); Ci(g, cx, cy, 4, COL.m); Ln(g, cx, cy, bx, by, COL.m, 1.5, [4, 4]);
    Ar(g, bx, by, bx + clamp(sp * 6, 22, 90) * -Math.sin(th), by - clamp(sp * 6, 22, 90) * Math.cos(th), COL.g); T(g, 'v', bx + 12, by - 10, COL.g, 13);
    const L = clamp(ac * 5, 22, 90); Ar(g, bx, by, bx - L * Math.cos(th), by + L * Math.sin(th), COL.r); T(g, 'a꜀, F꜀', bx - L * Math.cos(th) - 8, by + L * Math.sin(th) - 8, COL.r, 12);
    Ci(g, bx, by, 11, COL.b, '#fff', 3);
    const gx = g.W * .58, gw = g.W * .38, ax = Axes(g, [gx, 60, gw, g.H - 150], [0, 4 * Math.PI / v.w], [-v.r, v.r], 't (s)', 'x = r cos ωt  (m)');
    const pts = []; for (let i = 0; i <= 100; i++) { const s = 4 * Math.PI / v.w * i / 100; pts.push([ax.X(s), ax.Y(v.r * Math.cos(v.w * s))]); } Pl(g, pts, COL.b);
    const tt = t % (4 * Math.PI / v.w); Ci(g, ax.X(tt), ax.Y(v.r * Math.cos(v.w * tt)), 6, COL.r, '#fff', 3);
    Ln(g, bx, by, bx, g.H - 40, 'rgba(47,128,237,.3)', 1.5, [3, 4]); Ci(g, bx, g.H - 40, 5, COL.r);
  },
  out(v) { const sp = v.w * v.r, ac = v.w * v.w * v.r; return [['T = 2π/ω', nf(2 * Math.PI / v.w) + ' s'], ['f = 1/T', nf(v.w / (2 * Math.PI)) + ' Hz'], ['v = ωr', nf(sp) + ' m/s'], ['a꜀ = ω²r', nf(ac) + ' m/s²'], ['F꜀ = mω²r', nf(v.m * ac) + ' N']]; },
  note: 'ภาพฉายของการเคลื่อนที่วงกลมบนแกนหนึ่ง คือการเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย (บทที่ 8)'
};

/* ---------------- บทที่ 8 ---------------- */
SIMS.shm = {
  ch: 8, title: 'มวลติดปลายสปริง (SHM)', desc: 'x = A cos ωt · ω = √(k/m) · พลังงานรวม ½kA² คงที่', anim: true,
  vars: [{ k: 'A', label: 'แอมพลิจูด A', unit: 'm', min: .02, max: .2, step: .01, val: .1 }, { k: 'k', label: 'ค่าคงตัวสปริง k', unit: 'N/m', min: 5, max: 100, step: 5, val: 20 }, { k: 'm', label: 'มวล m', unit: 'kg', min: .1, max: 2, step: .1, val: .5 }],
  draw(g, v, t) {
    const w = Math.sqrt(v.k / v.m), Tp = 2 * Math.PI / w, sc = Tp < 1.5 ? Tp / 1.5 : 1, tt = (t * sc) % (2 * Tp), x = v.A * Math.cos(w * tt), vel = -v.A * w * Math.sin(w * tt);
    const ppm = g.W * .24 / .2, eq = g.W * .42, y = 70, mx = eq + x * ppm;
    Rc(g, 36, y - 36, 8, 72, COL.m); const sp = []; const n = 14, x0 = 44, x1 = mx - 24; for (let i = 0; i <= n; i++) sp.push([x0 + (x1 - x0) * i / n, y + (i === 0 || i === n ? 0 : (i % 2 ? -14 : 14))]); Pl(g, sp, COL.m, 2.5);
    Rc(g, mx - 24, y - 24, 48, 48, COL.b, '#fff', 2, 6); Ln(g, eq, y + 34, eq, y + 54, COL.g, 2); T(g, 'x = 0', eq, y + 68, COL.g, 11, 'center');
    const ex = g.W * .74, Ek = .5 * v.m * vel * vel, Ep = .5 * v.k * x * x, Et = .5 * v.k * v.A * v.A, es = 70 / Et;
    [['Ek', Ek, COL.r], ['Ep', Ep, COL.b], ['E', Et, COL.g]].forEach(([l, e, c], i) => { const bx = ex + i * 56; Rc(g, bx, y + 40 - e * es, 34, e * es, c); T(g, l, bx + 17, y + 56, COL.k, 11, 'center'); });
    const ax = Axes(g, [60, 170, g.W - 100, g.H - 220], [0, 2 * Tp], [-1.05, 1.05], 't (s)', 'ค่าเทียบ (A, Aω, Aω²)');
    [[t2 => Math.cos(w * t2), COL.b, 'x'], [t2 => -Math.sin(w * t2), COL.r, 'v'], [t2 => -Math.cos(w * t2), COL.o, 'a']].forEach(([f, c, l], i) => { const p = []; for (let j = 0; j <= 120; j++) { const s = 2 * Tp * j / 120; p.push([ax.X(s), ax.Y(f(s))]); } Pl(g, p, c, 2); T(g, l, g.W - 50 - i * 30, 190, c, 13); });
    Ln(g, ax.X(tt), 170, ax.X(tt), g.H - 50, COL.l, 2);
    g.st.o = { x, vel, a: -w * w * x, w, Tp };
  },
  out(v, t, g) { const w = Math.sqrt(v.k / v.m), o = g && g.st.o; return [['ω = √(k/m)', nf(w) + ' rad/s'], ['T = 2π/ω', nf(2 * Math.PI / w, 3) + ' s'], ['f', nf(w / (2 * Math.PI)) + ' Hz'], ['v สูงสุด Aω', nf(v.A * w) + ' m/s'], ['a สูงสุด Aω²', nf(v.A * w * w) + ' m/s²'], ['E = ½kA²', nf(.5 * v.k * v.A * v.A, 3) + ' J']]; },
  note: 'ถ้าคาบสั้นกว่า 1.5 s การเล่นจะช้าลงเพื่อให้ตามองเห็น · ที่ปลายทาง v = 0, a สูงสุด · ที่สมดุล v สูงสุด, a = 0'
};

/* ---------------- บทที่ 9 ---------------- */
SIMS.waves = {
  ch: 9, title: 'การแทรกสอดของคลื่นน้ำจากแหล่งกำเนิดอาพันธ์', desc: 'ตำแหน่งปฏิบัพ: |S₁P − S₂P| = nλ · ตำแหน่งบัพ: (n − ½)λ (แหล่งกำเนิดเฟสตรงกัน)', anim: true,
  vars: [{ k: 'lam', label: 'ความยาวคลื่น λ', unit: 'cm', min: .6, max: 3, step: .1, val: 1.5 }, { k: 'd', label: 'ระยะห่างแหล่งกำเนิด d', unit: 'cm', min: 1, max: 8, step: .5, val: 4 },
    { k: 'ph', label: 'เฟสแหล่งกำเนิด', options: [{ v: 0, t: 'เฟสตรงกัน' }, { v: Math.PI, t: 'เฟสตรงข้าม' }], val: 0 }],
  draw(g, v, t) {
    const c = g.c, cell = 6, ppc = g.W / 24, k = 2 * Math.PI / v.lam, ph = 2 * Math.PI * .8 * t, s1 = [34, g.H / 2 - v.d / 2 * ppc], s2 = [34, g.H / 2 + v.d / 2 * ppc];
    for (let x = 0; x < g.W; x += cell) for (let y = 0; y < g.H; y += cell) {
      const r1 = Math.hypot(x - s1[0], y - s1[1]) / ppc, r2 = Math.hypot(x - s2[0], y - s2[1]) / ppc;
      const a = (Math.cos(k * r1 - ph) / (1 + r1 * .08) + Math.cos(k * r2 - ph + v.ph) / (1 + r2 * .08)) / 2, q = Math.round(235 * (1 - Math.min(1, Math.abs(a) * 1.1)));
      c.fillStyle = a > 0 ? `rgb(${q},${q + 10},255)` : `rgb(255,${q},${q})`; c.fillRect(x, y, cell, cell);
    }
    [s1, s2].forEach((s, i) => { Ci(g, s[0], s[1], 8, COL.k, '#fff', 2); T(g, 'S' + (i + 1), s[0] + 14, s[1] + 4, COL.k, 13); });
  },
  out(v) { const m = Math.floor(v.d / v.lam + 1e-9), anti = v.ph === 0 ? 2 * m + 1 : 2 * Math.floor(v.d / v.lam + .5 + 1e-9), nod = v.ph === 0 ? 2 * Math.floor(v.d / v.lam + .5 + 1e-9) : 2 * m + 1; return [['λ', nf(v.lam, 1) + ' cm'], ['d / λ', nf(v.d / v.lam, 2)], ['เส้นปฏิบัพ', anti + ' เส้น'], ['เส้นบัพ', nod + ' เส้น']]; },
  note: 'สีน้ำเงิน = สันคลื่น  สีแดง = ท้องคลื่น · บริเวณที่สลับสีตลอดเวลาคือปฏิบัพ · บริเวณสีจางนิ่งคือบัพ · เพิ่ม d หรือลด λ เส้นจะถี่ขึ้น'
};

/* ---------------- บทที่ 10 ---------------- */
SIMS.doubleslit = {
  ch: 10, title: 'การแทรกสอดและเลี้ยวเบนของแสง', desc: 'สลิตคู่: Δy = λL/d · เอนเวโลปจากการเลี้ยวเบนสลิตเดี่ยว: a sinθ = nλ',
  vars: [{ k: 'lam', label: 'ความยาวคลื่น λ', unit: 'nm', min: 400, max: 700, step: 10, val: 550 }, { k: 'd', label: 'ระยะห่างระหว่างสลิต d', unit: 'mm', min: .1, max: .5, step: .01, val: .25 },
    { k: 'a', label: 'ความกว้างสลิต a', unit: 'mm', min: .02, max: .2, step: .01, val: .06 }, { k: 'L', label: 'ระยะถึงฉาก L', unit: 'm', min: 1, max: 3, step: .1, val: 2 }],
  draw(g, v) {
    const lam = v.lam * 1e-9, d = v.d * 1e-3, a = v.a * 1e-3, dy = lam * v.L / d, yr = 4 * dy, rgb = wl2rgb(v.lam);
    const I = y => { const b = Math.PI * d * y / (lam * v.L), al = Math.PI * a * y / (lam * v.L), s = Math.abs(al) < 1e-9 ? 1 : Math.sin(al) / al; return Math.cos(b) ** 2 * s * s; };
    const bx = 50, bw = g.W - 100; for (let px = 0; px < bw; px += 2) { const y = (px / bw * 2 - 1) * yr, i = I(y); g.c.fillStyle = `rgb(${rgb.map(c => Math.round(c * i)).join(',')})`; g.c.fillRect(bx + px, 30, 3, 70); }
    Rc(g, bx, 30, bw, 70, null, COL.m, 1.5);
    const ax = Axes(g, [bx, 150, bw, g.H - 210], [-yr * 1e3, yr * 1e3], [0, 1.05], 'ตำแหน่งบนฉาก y (mm)', 'ความเข้มสัมพัทธ์');
    const p = [], pe = []; for (let i = 0; i <= 400; i++) { const y = (i / 400 * 2 - 1) * yr; p.push([ax.X(y * 1e3), ax.Y(I(y))]); const al = Math.PI * a * y / (lam * v.L); pe.push([ax.X(y * 1e3), ax.Y(Math.abs(al) < 1e-9 ? 1 : (Math.sin(al) / al) ** 2)]); }
    Pl(g, pe, COL.o, 1.5, [5, 4]); Pl(g, p, `rgb(${rgb.map(c => Math.round(c * .75)).join(',')})`, 2.5);
    T(g, 'เส้นประ = เอนเวโลปของสลิตเดี่ยว', bx + bw, 140, COL.o, 11, 'right');
  },
  out(v) { const lam = v.lam * 1e-9, d = v.d * 1e-3, a = v.a * 1e-3, dy = lam * v.L / d; return [['ระยะห่างแถบสว่าง Δy', nf(dy * 1e3, 2) + ' mm'], ['ขอบเอนเวโลปแรก λL/a', nf(lam * v.L / a * 1e3, 2) + ' mm'], ['แถบสว่างในเอนเวโลปกลาง ≈', nf(2 * d / a - 1, 0) + ' แถบ']]; },
  note: 'ลดระยะห่างสลิต d แถบจะกว้างขึ้น · เพิ่มความกว้างสลิต a เอนเวโลปจะแคบลง · เปลี่ยน λ เป็นสีแดงแถบจะกว้างกว่าสีน้ำเงิน'
};

/* ---------------- บทที่ 11 ---------------- */
SIMS.refraction = {
  ch: 11, title: 'การหักเหและการสะท้อนกลับหมด', desc: 'กฎของสเนลล์ n₁ sinθ₁ = n₂ sinθ₂ · มุมวิกฤต sinθc = n₂/n₁',
  vars: [{ k: 'n1', label: 'ดรรชนีหักเหตัวกลาง 1 (บน)', unit: '', min: 1, max: 2.5, step: .05, val: 1.5 }, { k: 'n2', label: 'ดรรชนีหักเหตัวกลาง 2 (ล่าง)', unit: '', min: 1, max: 2.5, step: .05, val: 1 }, { k: 'th', label: 'มุมตกกระทบ θ₁', unit: '°', min: 0, max: 89, step: 1, val: 35 }],
  calc(v) { const th1 = v.th * Math.PI / 180, s2 = v.n1 * Math.sin(th1) / v.n2, tir = s2 > 1, th2 = tir ? null : Math.asin(s2), tc = v.n1 > v.n2 ? Math.asin(v.n2 / v.n1) : null; return { th1, th2, tir, tc }; },
  draw(g, v) {
    const d = this.calc(v), cx = g.W / 2, cy = g.H / 2, R = Math.min(g.W / 2 - 40, g.H / 2 - 30);
    Rc(g, 0, 0, g.W, cy, `rgba(47,128,237,${.05 + .1 * (v.n1 - 1)})`); Rc(g, 0, cy, g.W, cy, `rgba(47,128,237,${.05 + .1 * (v.n2 - 1)})`);
    Ln(g, 0, cy, g.W, cy, COL.m, 2.5); Ln(g, cx, cy - R, cx, cy + R, COL.l, 1.5, [5, 5]); T(g, `n₁ = ${nf(v.n1)}`, 16, 28, COL.k, 14); T(g, `n₂ = ${nf(v.n2)}`, 16, g.H - 18, COL.k, 14);
    const s = Math.sin(d.th1), c = Math.cos(d.th1);
    Ar(g, cx - R * s, cy - R * c, cx - 2 * s, cy - 2 * c, COL.b, 3); Ar(g, cx, cy, cx + R * s * .9, cy - R * c * .9, d.tir ? COL.r : 'rgba(239,68,68,.45)', d.tir ? 3 : 2);
    if (!d.tir) Ar(g, cx, cy, cx + R * Math.sin(d.th2), cy + R * Math.cos(d.th2), COL.g, 3);
    T(g, 'θ₁', cx - 50 * s - 8, cy - 40 * c - 6, COL.b, 13, 'right'); if (!d.tir) T(g, 'θ₂', cx + 50 * Math.sin(d.th2) + 6, cy + 46 * Math.cos(d.th2), COL.g, 13);
    if (d.tir) T(g, 'สะท้อนกลับหมด (TIR)', g.W - 20, g.H - 18, COL.r, 16, 'right');
  },
  out(v) { const d = this.calc(v); return [['θ₂', d.tir ? 'ไม่มี (TIR)' : nf(d.th2 * 180 / Math.PI, 1) + '°'], ['มุมวิกฤต θc', d.tc ? nf(d.tc * 180 / Math.PI, 1) + '°' : 'ไม่มี (n₁ ≤ n₂)'], ['v₁ / v₂', nf(v.n2 / v.n1, 3)]]; },
  note: 'ลองตั้ง n₁ > n₂ แล้วเพิ่มมุมตกกระทบจนเกินมุมวิกฤต จะไม่มีแสงหักเหออกไป'
};
SIMS.lens = {
  ch: 11, title: 'เลนส์บาง: การเกิดภาพ', desc: '1/s + 1/s′ = 1/f · M = −s′/s · f > 0 เลนส์นูน · f < 0 เลนส์เว้า',
  vars: [{ k: 'f', label: 'ความยาวโฟกัส f', unit: 'cm', min: -15, max: 15, step: 1, val: 8 }, { k: 's', label: 'ระยะวัตถุ s', unit: 'cm', min: 2, max: 40, step: 1, val: 20 }, { k: 'h', label: 'ความสูงวัตถุ h', unit: 'cm', min: 1, max: 6, step: .5, val: 3 }],
  calc(v) { const f = v.f === 0 ? .5 : v.f, inv = 1 / f - 1 / v.s, inf = Math.abs(inv) < 1e-6, sp = inf ? Infinity : 1 / inv, M = inf ? Infinity : -sp / v.s; return { f, sp, M, inf }; },
  draw(g, v) {
    const d = this.calc(v), f = d.f, ppc = (g.W - 80) / 90, cx = g.W / 2, cy = g.H / 2, X = x => cx + x * ppc, Y = y => cy - y * ppc;
    Ln(g, 10, cy, g.W - 10, cy, COL.m, 1.5); Ln(g, X(0), Y(26), X(0), Y(-26), COL.b, 4);
    [-f, f].forEach((x, i) => { Ci(g, X(x), cy, 3.5, COL.o); T(g, 'F', X(x), cy + 18, COL.o, 12, 'center'); });
    Ar(g, X(-v.s), cy, X(-v.s), Y(v.h), COL.k, 3.5);
    const P1 = [0, v.h], dir1 = [Math.sign(f) * f, -Math.sign(f) * v.h], P2 = [0, 0], dir2 = [v.s, -v.h], y3 = -v.h * f / (v.s - f), P3 = [0, y3], dir3 = [1, 0];
    const xe = 46;
    [[P1, dir1, COL.r], [P2, dir2, COL.g], [P3, dir3, COL.p]].forEach(([P, dr, c]) => {
      Ln(g, X(-v.s), Y(v.h), X(P[0]), Y(P[1]), c, 1.8); const k = (xe - P[0]) / dr[0]; if (dr[0] > 1e-9) Ln(g, X(P[0]), Y(P[1]), X(xe), Y(P[1] + k * dr[1]), c, 1.8);
      if (!d.inf && d.sp < 0 && dr[0] > 1e-9) { const kb = (d.sp - P[0]) / dr[0]; Ln(g, X(P[0]), Y(P[1]), X(d.sp), Y(P[1] + kb * dr[1]), c, 1.3, [4, 4]); }
    });
    if (!d.inf) { const ix = d.sp, iy = d.M * v.h; if (Math.abs(ix) < 60 && Math.abs(iy) < 40) { const real = d.sp > 0; g.c.globalAlpha = real ? 1 : .55; Ar(g, X(ix), cy, X(ix), Y(iy), real ? COL.r : COL.m, 3.5); g.c.globalAlpha = 1; T(g, real ? 'ภาพจริง' : 'ภาพเสมือน', X(ix), cy + (iy > 0 ? 30 : -22), COL.k, 12, 'center'); } }
    else T(g, 'วัตถุอยู่ที่ f → ภาพที่ระยะอนันต์', g.W / 2, 28, COL.r, 14, 'center');
  },
  out(v) { const d = this.calc(v); if (d.inf) return [['s′', '∞'], ['M', '∞']]; return [["s′", nf(d.sp, 1) + ' cm'], ['M', nf(d.M, 2)], ['ชนิดภาพ', (d.sp > 0 ? 'จริง ' : 'เสมือน ') + (d.M < 0 ? 'หัวกลับ ' : 'หัวตั้ง ') + (Math.abs(d.M) > 1 ? 'ขยาย' : 'ย่อ')], ['ความสูงภาพ', nf(Math.abs(d.M * v.h), 1) + ' cm']]; },
  note: 'ลองเลื่อน s ให้น้อยกว่า f ของเลนส์นูน จะได้ภาพเสมือนหัวตั้งขยาย (แว่นขยาย) · เลนส์เว้าให้ภาพเสมือนย่อเสมอ'
};

/* ---------------- บทที่ 12 ---------------- */
SIMS.doppler = {
  ch: 12, title: 'ปรากฏการณ์ดอปเพลอร์และคลื่นกระแทก', desc: 'f′ = f·v/(v ∓ vₛ) · เลขมัค = vₛ/v · sinθ = 1/มัค', anim: true,
  vars: [{ k: 'vs', label: 'อัตราเร็วแหล่งกำเนิด vₛ', unit: 'm/s', min: 0, max: 600, step: 10, val: 170 }, { k: 'T', label: 'อุณหภูมิอากาศ', unit: '°C', min: -20, max: 40, step: 1, val: 25 }, { k: 'f', label: 'ความถี่ของแหล่งกำเนิด f', unit: 'Hz', min: 200, max: 1000, step: 20, val: 500 }],
  draw(g, v, t) {
    const vsnd = 331 + .6 * v.T, cv = 110, svs = v.vs / vsnd * cv, y = g.H / 2, x0 = g.W * .12, Tl = svs > 1 ? Math.min(5, (g.W * .78) / svs) : 5, tm = t % Tl, dtE = .22;
    for (let te = 0; te <= tm; te += dtE) { const r = cv * (tm - te); if (r < 1) continue; Ci(g, x0 + svs * te, y, r, null, `rgba(47,128,237,${Math.max(.15, 1 - r / 600)})`, 1.6); }
    const sx = x0 + svs * tm; Ci(g, sx, y, 9, COL.r, '#fff', 2.5); T(g, v.vs >= vsnd ? 'เหนือเสียง' : 'แหล่งกำเนิด', sx, y - 20, COL.r, 12, 'center');
    if (v.vs >= vsnd) { const a = Math.asin(vsnd / v.vs), L = 260; Ln(g, sx, y, sx - L * Math.cos(a), y - L * Math.sin(a), COL.o, 2.5); Ln(g, sx, y, sx - L * Math.cos(a), y + L * Math.sin(a), COL.o, 2.5); }
    T(g, '🧍 ผู้ฟังด้านหลัง', 14, g.H - 16, COL.m, 13); T(g, 'ผู้ฟังด้านหน้า 🧍', g.W - 14, g.H - 16, COL.m, 13, 'right');
  },
  out(v) { const c = 331 + .6 * v.T, M = v.vs / c; return [['อัตราเร็วเสียง v', nf(c, 1) + ' m/s'], ['เลขมัค', nf(M, 2)], ['f ด้านหน้า', v.vs < c ? nf(v.f * c / (c - v.vs), 0) + ' Hz' : 'ไม่ได้ยินก่อน'], ['f ด้านหลัง', nf(v.f * c / (c + v.vs), 0) + ' Hz'], ['มุมมัค θ', M > 1 ? nf(Math.asin(1 / M) * 180 / Math.PI, 1) + '°' : '–']]; },
  note: 'เมื่อ vₛ ≥ v คลื่นด้านหน้าซ้อนกันเป็นรูปกรวย (คลื่นกระแทก) · สภาพอากาศอุณหภูมิสูงเสียงเดินทางเร็วขึ้น'
};
SIMS.pipe = {
  ch: 12, title: 'คลื่นนิ่งในท่ออากาศ', desc: 'ท่อปลายปิดข้างเดียว fₙ = nv/4L (n = 1, 3, 5, …) · ท่อปลายเปิดสองข้าง fₙ = nv/2L (n = 1, 2, 3, …)', anim: true,
  vars: [{ k: 'ty', label: 'ชนิดท่อ', options: [{ v: 1, t: 'ปลายปิดหนึ่งด้าน' }, { v: 2, t: 'ปลายเปิดสองด้าน' }], val: 1 }, { k: 'L', label: 'ความยาวท่อ L', unit: 'm', min: .2, max: 2, step: .1, val: .8 }, { k: 'h', label: 'ลำดับฮาร์มอนิก', unit: '', min: 1, max: 5, step: 1, val: 1 }, { k: 'T', label: 'อุณหภูมิอากาศ', unit: '°C', min: 0, max: 40, step: 1, val: 20 }],
  calc(v) { const c = 331 + .6 * v.T, n = v.ty === 1 ? 2 * v.h - 1 : v.h, f = v.ty === 1 ? n * c / (4 * v.L) : n * c / (2 * v.L); return { c, n, f, lam: c / f }; },
  draw(g, v, t) {
    const d = this.calc(v), x0 = 80, x1 = g.W - 60, y = g.H * .45, hh = 70, W = x1 - x0, ph = Math.cos(2 * Math.PI * .7 * t);
    Rc(g, x0, y - hh, W, 2 * hh, 'rgba(47,128,237,.06)', COL.m, 3); if (v.ty === 1) Rc(g, x0 - 8, y - hh - 2, 10, 2 * hh + 4, COL.m);
    const shape = x => v.ty === 1 ? Math.sin(d.n * Math.PI * x / 2) : Math.cos(d.n * Math.PI * x);
    const env = [], env2 = [], cur = []; for (let i = 0; i <= 160; i++) { const x = i / 160, s = shape(x); env.push([x0 + x * W, y - s * hh * .9]); env2.push([x0 + x * W, y + s * hh * .9]); cur.push([x0 + x * W, y - s * hh * .9 * ph]); }
    Pl(g, env, COL.l, 1.5, [4, 4]); Pl(g, env2, COL.l, 1.5, [4, 4]); Pl(g, cur, COL.b, 3);
    for (let i = 0; i <= 40; i++) { const x = i / 40, s = shape(x); Ci(g, x0 + x * W + s * ph * 8, y + ((i % 5) - 2) * 22, 2.4, 'rgba(239,68,68,.6)'); }
    for (let i = 0; i <= 8; i++) { const x = i / 8; if (Math.abs(shape(x)) < .02) Ci(g, x0 + x * W, y + hh + 22, 5, COL.g); }
    T(g, v.ty === 1 ? 'ปลายปิด (บัพ)' : 'ปลายเปิด (ปฏิบัพ)', x0, y + hh + 50, COL.m, 12); T(g, 'ปลายเปิด (ปฏิบัพ)', x1, y + hh + 50, COL.m, 12, 'right'); T(g, '● = ตำแหน่งบัพ', g.W / 2, y + hh + 50, COL.g, 12, 'center');
  },
  out(v) { const d = this.calc(v); return [['v เสียง', nf(d.c, 1) + ' m/s'], ['n (ในสูตร)', d.n], ['ความถี่ fₙ', nf(d.f, 1) + ' Hz'], ['λ', nf(d.lam, 3) + ' m'], ['L เท่ากับ', nf(v.L / d.lam, 2) + ' λ']]; },
  note: 'ท่อปลายปิดมีเฉพาะฮาร์มอนิกคี่ · ท่อปลายเปิดมีทุกฮาร์มอนิก · ความยาวท่อสั้นลง ความถี่สูงขึ้น'
};

/* ---------------- บทที่ 13 ---------------- */
SIMS.efield = {
  ch: 13, title: 'สนามไฟฟ้าและกฎของคูลอมบ์', desc: 'F = kq₁q₂/r² · E = kQ/r² · ลูกศรแสดงทิศทางของสนามไฟฟ้าลัพธ์',
  vars: [{ k: 'q1', label: 'ประจุ q₁', unit: 'μC', min: -10, max: 10, step: 1, val: 5 }, { k: 'q2', label: 'ประจุ q₂', unit: 'μC', min: -10, max: 10, step: 1, val: -5 }, { k: 'd', label: 'ระยะห่าง d', unit: 'm', min: 1, max: 6, step: .5, val: 4 }],
  draw(g, v) {
    const k = 9e9, ppm = g.W / 14, cx = g.W / 2, cy = g.H / 2, Q = [[-v.d / 2, v.q1], [v.d / 2, v.q2]];
    for (let x = 26; x < g.W; x += 34) for (let y = 26; y < g.H; y += 34) {
      let ex = 0, ey = 0, near = false; Q.forEach(([qx, q]) => { const dx = (x - cx) / ppm - qx, dy = -(y - cy) / ppm, r = Math.hypot(dx, dy); if (r < .45) near = true; const e = k * q * 1e-6 / (r * r); ex += e * dx / r; ey += e * dy / r; });
      if (near) continue; const m = Math.hypot(ex, ey); if (m < 1) continue; const L = 13, ux = ex / m * L, uy = -ey / m * L, lv = clamp((Math.log10(m) - 2.5) / 3, 0, 1);
      Ar(g, x - ux / 2, y - uy / 2, x + ux / 2, y + uy / 2, `rgb(${Math.round(60 + 190 * lv)},${Math.round(130 - 70 * lv)},${Math.round(237 - 170 * lv)})`, 1.6);
    }
    Q.forEach(([qx, q], i) => { Ci(g, cx + qx * ppm, cy, 12 + Math.abs(q), q >= 0 ? COL.r : COL.b, '#fff', 3); T(g, q >= 0 ? '+' : '−', cx + qx * ppm, cy + 6, '#fff', 20, 'center'); T(g, `q${i + 1}`, cx + qx * ppm, cy - 24 - Math.abs(q), COL.k, 12, 'center'); });
  },
  out(v) { const k = 9e9, F = k * Math.abs(v.q1 * v.q2) * 1e-12 / (v.d * v.d), Em = k * (v.q1 - v.q2) * 1e-6 / ((v.d / 2) ** 2); return [['แรงระหว่างประจุ F', sn(F) + ' N'], ['ลักษณะแรง', v.q1 * v.q2 > 0 ? 'ผลักกัน' : v.q1 * v.q2 < 0 ? 'ดูดกัน' : '–'], ['E กึ่งกลาง (แนวแกน)', sn(Em) + ' N/C'], ['V กึ่งกลาง', sn(k * (v.q1 + v.q2) * 1e-6 / (v.d / 2)) + ' V']]; },
  note: 'สีเข้ม/แดงคือสนามแรง · ลองตั้ง q₁ = q₂ แล้วดูสนามที่จุดกึ่งกลางเป็นศูนย์ (ผลักกัน) · q₁ = −q₂ เป็นไดโพล'
};
SIMS.capacitor = {
  ch: 13, title: 'ตัวเก็บประจุแบบแผ่นขนาน', desc: 'C = κε₀A/d · Q = CΔV · U = ½QΔV',
  vars: [{ k: 'A', label: 'พื้นที่แผ่น A', unit: 'cm²', min: 10, max: 200, step: 10, val: 100 }, { k: 'd', label: 'ระยะห่างระหว่างแผ่น d', unit: 'mm', min: .5, max: 10, step: .5, val: 3 }, { k: 'V', label: 'ความต่างศักย์ ΔV', unit: 'V', min: 1, max: 24, step: 1, val: 12 }, { k: 'kp', label: 'ไดอิเล็กตริก κ', unit: '', min: 1, max: 10, step: .5, val: 1 }],
  calc(v) { const C = v.kp * 8.854e-12 * v.A * 1e-4 / (v.d * 1e-3), Q = C * v.V; return { C, Q, U: .5 * Q * v.V, E: v.V / (v.d * 1e-3) }; },
  draw(g, v) {
    const d = this.calc(v), w = 120 + Math.sqrt(v.A) * 14, gap = 24 + v.d * 14, cx = g.W / 2, y1 = g.H / 2 - gap / 2, y2 = g.H / 2 + gap / 2, n = clamp(Math.round(d.Q * 1e9 / 2.5), 3, 16);
    if (v.kp > 1) Rc(g, cx - w / 2 + 6, y1 + 6, w - 12, gap - 12, `rgba(245,158,11,${.12 + .03 * v.kp})`, COL.o, 1, 4);
    Rc(g, cx - w / 2, y1 - 8, w, 8, COL.r); Rc(g, cx - w / 2, y2, w, 8, COL.b);
    for (let i = 0; i < n; i++) { const x = cx - w / 2 + 10 + (w - 20) * (i + .5) / n; T(g, '+', x, y1 - 14, COL.r, 16, 'center'); T(g, '−', x, y2 + 26, COL.b, 16, 'center'); if (i % 2 == 0 || n < 8) Ar(g, x, y1 + 8, x, y2 - 6, 'rgba(100,116,139,.7)', 1.6); }
    Ln(g, cx, y1 - 8, cx, 40, COL.k, 2); Ln(g, cx, y2 + 8, cx, g.H - 40, COL.k, 2); Rc(g, cx - 40, 34, 80, 8, COL.k); T(g, `ΔV = ${v.V} V`, cx + 50, 42, COL.k, 14); T(g, `d = ${v.d} mm`, cx + w / 2 + 14, g.H / 2 + 4, COL.m, 12);
  },
  out(v) { const d = this.calc(v); return [['C', nf(d.C * 1e12, 1) + ' pF'], ['Q = CΔV', nf(d.Q * 1e9, 3) + ' nC'], ['U = ½QΔV', nf(d.U * 1e9, 2) + ' nJ'], ['E = ΔV/d', sn(d.E) + ' V/m']]; },
  note: 'ลดระยะห่าง d หรือเพิ่มพื้นที่ A หรือใส่ไดอิเล็กตริก ทำให้ความจุ C เพิ่มขึ้น'
};

/* ---------------- บทที่ 14 ---------------- */
SIMS.circuit = {
  ch: 14, title: 'วงจรไฟฟ้ากระแสตรง', desc: 'ε = ΔV + Ir · ต่ออนุกรม R = R₁+R₂ · ต่อขนาน 1/R = 1/R₁+1/R₂', anim: true,
  vars: [{ k: 'e', label: 'แรงเคลื่อนไฟฟ้า ε', unit: 'V', min: 1, max: 24, step: 1, val: 12 }, { k: 'r', label: 'ความต้านทานภายใน r', unit: 'Ω', min: 0, max: 3, step: .1, val: .5 }, { k: 'R1', label: 'R₁', unit: 'Ω', min: 1, max: 50, step: 1, val: 10 }, { k: 'R2', label: 'R₂', unit: 'Ω', min: 1, max: 50, step: 1, val: 20 }, { k: 'md', label: 'การต่อ', options: [{ v: 0, t: 'อนุกรม' }, { v: 1, t: 'ขนาน' }], val: 0 }],
  calc(v) { const par = v.md === 1, Rq = par ? v.R1 * v.R2 / (v.R1 + v.R2) : v.R1 + v.R2, I = v.e / (Rq + v.r), Vt = v.e - I * v.r, I1 = par ? Vt / v.R1 : I, I2 = par ? Vt / v.R2 : I; return { par, Rq, I, Vt, I1, I2 }; },
  draw(g, v, t) {
    const d = this.calc(v), xL = 90, yT = 90, yB = g.H - 90, xR = d.par ? g.W * .72 : g.W - 90, x1 = g.W * .42, x2 = g.W * .66;
    const paths = d.par ? [[[[xL, yB], [xL, yT], [x1, yT], [x1, yB], [xL, yB]], d.I1], [[[xL, yB], [xL, yT], [x2, yT], [x2, yB], [xL, yB]], d.I2]] : [[[[xL, yB], [xL, yT], [xR, yT], [xR, yB], [xL, yB]], d.I]];
    const rails = d.par ? [[xL, yT, x2, yT], [xL, yB, x2, yB], [xL, yT, xL, yB], [x1, yT, x1, yB], [x2, yT, x2, yB]] : [[xL, yT, xR, yT], [xL, yB, xR, yB], [xL, yT, xL, yB], [xR, yT, xR, yB]];
    rails.forEach(r => Ln(g, ...r, COL.m, 3));
    Rc(g, xL - 30, g.H / 2 - 22, 60, 44, '#fff'); Ln(g, xL - 22, g.H / 2 - 8, xL + 22, g.H / 2 - 8, COL.r, 4); Ln(g, xL - 11, g.H / 2 + 8, xL + 11, g.H / 2 + 8, COL.b, 4); T(g, '+', xL + 32, g.H / 2 - 4, COL.r, 16); T(g, `ε = ${v.e} V`, xL + 36, g.H / 2 + 20, COL.k, 12);
    const box = (x, y, vert, l) => { if (vert) Rc(g, x - 14, y - 32, 28, 64, '#fff', COL.o, 3, 4); else Rc(g, x - 32, y - 14, 64, 28, '#fff', COL.o, 3, 4); T(g, l, vert ? x + 22 : x, vert ? y + 4 : y - 22, COL.o, 13, vert ? 'left' : 'center'); };
    if (d.par) { box(x1, g.H / 2, true, `R₁=${v.R1}Ω`); box(x2, g.H / 2, true, `R₂=${v.R2}Ω`); } else { box((xL + xR) / 2 - 90, yT, false, `R₁=${v.R1}Ω`); box((xL + xR) / 2 + 90, yT, false, `R₂=${v.R2}Ω`); }
    paths.forEach(([pts, I]) => {
      let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
      const sp = 30, off = (t * clamp(I * 14, 6, 150)) % sp;
      for (let s = off; s < L; s += sp) { let a = s, i = 0; while (i < seg.length - 1 && a > seg[i]) { a -= seg[i]; i++; } const f = a / seg[i]; Ci(g, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 4.5, COL.b); }
    });
  },
  out(v) { const d = this.calc(v); return [['R รวม', nf(d.Rq, 2) + ' Ω'], ['I จากแหล่งกำเนิด', nf(d.I, 3) + ' A'], ['ΔV ขั้วแบตเตอรี่', nf(d.Vt, 2) + ' V'], ['I ผ่าน R₁ / R₂', `${nf(d.I1, 2)} / ${nf(d.I2, 2)} A`], ['P ที่ R₁ + R₂', nf(d.I1 * d.I1 * v.R1 + d.I2 * d.I2 * v.R2, 2) + ' W'], ['P สูญเสียที่ r', nf(d.I * d.I * v.r, 2) + ' W']]; },
  note: 'อนุกรม: กระแสเท่ากัน · ขนาน: ความต่างศักย์เท่ากัน · ลองเพิ่ม r จะเห็นความต่างศักย์ขั้วแบตเตอรี่ลดลงเมื่อกระแสมาก'
};

/* ---------------- บทที่ 15 ---------------- */
const MQ = [{ v: 5.686e-12, t: 'อิเล็กตรอน' }, { v: 1.0443e-8, t: 'โปรตอน' }, { v: 2.074e-8, t: 'อนุภาคแอลฟา' }];
SIMS.lorentz = {
  ch: 15, title: 'อนุภาคมีประจุในสนามแม่เหล็ก', desc: 'F = qvB sinθ · r = mv/(qB) · สนามพุ่งเข้าหน้าจอ (×)', anim: true,
  vars: [{ k: 'p', label: 'อนุภาค', options: MQ, val: 5.686e-12 }, { k: 'v', label: 'อัตราเร็ว v', unit: '×10⁶ m/s', min: .5, max: 10, step: .5, val: 3 }, { k: 'B', label: 'สนามแม่เหล็ก B', unit: 'mT', min: 1, max: 50, step: 1, val: 10 }],
  draw(g, v, t) {
    const rmm = v.p * v.v * 1e6 / (v.B * 1e-3) * 1000, pos = v.p > 5e-12 && Math.abs(v.p - 5.686e-12) > 1e-13, R = clamp(30 + 40 * Math.log10(Math.max(rmm, .1) + 1) , 24, 150), x0 = 60, y0 = g.H / 2;
    for (let x = x0 + 30; x < g.W - 20; x += 54) for (let y = 40; y < g.H - 20; y += 54) { T(g, '×', x, y, 'rgba(47,128,237,.35)', 18, 'center'); }
    Ln(g, 10, y0, x0, y0, COL.m, 2, [4, 4]); const sgn = pos ? -1 : 1, cx = x0, cy = y0 + sgn * R;
    Ci(g, cx, cy, R, null, COL.l, 2);
    const th = (t * 1.4) % (2 * Math.PI), px = cx + R * Math.sin(th), py = cy - sgn * R * Math.cos(th) * -1 * -1 + 0; const ppy = pos ? y0 - R + R * Math.cos(th) : y0 + R - R * Math.cos(th);
    const vx = Math.cos(th), vy = pos ? -Math.sin(th) : Math.sin(th);
    Ar(g, px, ppy, px + vx * 46, ppy + vy * 46, COL.g); T(g, 'v', px + vx * 52, ppy + vy * 52, COL.g, 13);
    const fx = -vy * (pos ? -1 : 1) * 0, cdx = cx - px, cdy = cy - ppy, cl = Math.hypot(cdx, cdy) || 1; Ar(g, px, ppy, px + cdx / cl * 40, ppy + cdy / cl * 40, COL.r); T(g, 'F', px + cdx / cl * 48, ppy + cdy / cl * 48, COL.r, 13);
    Ci(g, px, ppy, 9, pos ? COL.r : COL.b, '#fff', 2.5); T(g, pos ? '+' : '−', px, ppy + 5, '#fff', 14, 'center');
    T(g, `r = ${nf(rmm, 2)} mm`, g.W - 20, 30, COL.k, 16, 'right'); T(g, '(วาดรัศมีแบบย่อสเกล)', g.W - 20, 50, COL.m, 11, 'right');
  },
  out(v) { const r = v.p * v.v * 1e6 / (v.B * 1e-3); return [['r = mv/(qB)', nf(r * 1000, 3) + ' mm'], ['คาบ T = 2πm/(qB)', sn(2 * Math.PI * v.p / (v.B * 1e-3)) + ' s'], ['f = 1/T', sn(v.B * 1e-3 / (2 * Math.PI * v.p)) + ' Hz'], ['m/q', sn(v.p) + ' kg/C']]; },
  note: 'แรงแม่เหล็กตั้งฉากกับความเร็วเสมอ จึงไม่ทำงาน อัตราเร็วคงที่ · คาบไม่ขึ้นกับ v'
};
SIMS.acgen = {
  ch: 15, title: 'เครื่องกำเนิดไฟฟ้ากระแสสลับและหม้อแปลง', desc: 'ε = NBAω sinωt · V_rms = V₀/√2 · V₂/V₁ = N₂/N₁', anim: true,
  vars: [{ k: 'N', label: 'จำนวนรอบขดลวด N', unit: 'รอบ', min: 10, max: 500, step: 10, val: 100 }, { k: 'B', label: 'สนามแม่เหล็ก B', unit: 'T', min: .1, max: 1, step: .1, val: .5 }, { k: 'A', label: 'พื้นที่ขดลวด A', unit: 'cm²', min: 50, max: 500, step: 10, val: 200 }, { k: 'f', label: 'ความถี่การหมุน f', unit: 'Hz', min: 5, max: 60, step: 5, val: 50 },
    { k: 'Np', label: 'หม้อแปลง N_p', unit: 'รอบ', min: 50, max: 500, step: 50, val: 100 }, { k: 'Ns', label: 'หม้อแปลง N_s', unit: 'รอบ', min: 50, max: 2000, step: 50, val: 500 }],
  draw(g, v, t) {
    const w = 2 * Math.PI * v.f, V0 = v.N * v.B * v.A * 1e-4 * w, Tv = 2, th = 2 * Math.PI * (t % Tv) / Tv, cx = g.W * .2, cy = g.H * .38;
    for (let y = cy - 90; y <= cy + 90; y += 30) Ar(g, cx - 110, y, cx + 110, y, 'rgba(47,128,237,.3)', 1.5);
    const wd = 90 * Math.abs(Math.cos(th)) + 6; Rc(g, cx - wd / 2, cy - 55, wd, 110, 'rgba(245,158,11,.25)', COL.o, 3, 3); T(g, `Φ ∝ cosωt = ${nf(Math.cos(th), 2)}`, cx, cy + 90, COL.m, 12, 'center');
    const gx = g.W * .4, ax = Axes(g, [gx, 50, g.W - gx - 30, g.H * .48 - 40], [0, 2 * Tv], [-V0 * 1.1, V0 * 1.1], 't (วินาทีของภาพ)', 'ε (V)');
    const p = []; for (let i = 0; i <= 200; i++) { const s = 2 * Tv * i / 200; p.push([ax.X(s), ax.Y(V0 * Math.sin(2 * Math.PI * s / Tv))]); } Pl(g, p, COL.b);
    const tt = t % (2 * Tv); Ci(g, ax.X(tt), ax.Y(V0 * Math.sin(2 * Math.PI * tt / Tv)), 6, COL.r, '#fff', 3); Ln(g, ax.X(0), ax.Y(V0 / Math.SQRT2), ax.X(2 * Tv), ax.Y(V0 / Math.SQRT2), COL.g, 1.5, [5, 4]); T(g, 'V_rms', ax.X(2 * Tv), ax.Y(V0 / Math.SQRT2) - 4, COL.g, 11, 'right');
    const ty = g.H * .78, tx = g.W / 2; Rc(g, tx - 130, ty - 40, 260, 80, '#f1f5f9', COL.m, 2, 8); Rc(g, tx - 14, ty - 34, 28, 68, '#cbd5e1'); T(g, `N_p = ${v.Np}`, tx - 75, ty + 5, COL.b, 13, 'center'); T(g, `N_s = ${v.Ns}`, tx + 75, ty + 5, COL.r, 13, 'center');
    T(g, 'หม้อแปลง', tx, ty - 50, COL.k, 13, 'center'); T(g, v.Ns > v.Np ? 'เพิ่มความต่างศักย์ (step-up)' : v.Ns < v.Np ? 'ลดความต่างศักย์ (step-down)' : 'เท่าเดิม', tx, ty + 62, COL.m, 12, 'center');
  },
  out(v) { const w = 2 * Math.PI * v.f, V0 = v.N * v.B * v.A * 1e-4 * w; return [['ω = 2πf', nf(w, 1) + ' rad/s'], ['ε สูงสุด V₀', nf(V0, 1) + ' V'], ['V_rms = V₀/√2', nf(V0 / Math.SQRT2, 1) + ' V'], ['V_s (หม้อแปลงอุดมคติ)', nf(V0 / Math.SQRT2 * v.Ns / v.Np, 1) + ' V rms']]; },
  note: 'ฟลักซ์เปลี่ยนเร็วขึ้น (f มาก, N มาก, B มาก, A มาก) แรงเคลื่อนไฟฟ้าเหนี่ยวนำยิ่งมาก · หม้อแปลงใช้ได้กับไฟฟ้ากระแสสลับเท่านั้น'
};

/* ---------------- บทที่ 16 ---------------- */
SIMS.heating = {
  ch: 16, title: 'กราฟการให้ความร้อนแก่น้ำ', desc: 'Q = mcΔT (อุณหภูมิเปลี่ยน) · Q = mL (เปลี่ยนสถานะ ไม่เปลี่ยนอุณหภูมิ)', anim: true,
  vars: [{ k: 'm', label: 'มวลน้ำแข็ง m', unit: 'g', min: 50, max: 1000, step: 50, val: 200 }, { k: 'P', label: 'กำลังเครื่องทำความร้อน P', unit: 'W', min: 100, max: 2000, step: 100, val: 500 }, { k: 'T0', label: 'อุณหภูมิเริ่มต้น', unit: '°C', min: -30, max: -1, step: 1, val: -20 }],
  calc(v) { const m = v.m / 1000, q = [m * 2100 * (0 - v.T0), m * 3.34e5, m * 4186 * 100, m * 2.26e6, m * 2010 * 20]; const pts = [[0, v.T0]]; let s = 0, T = [v.T0, 0, 0, 100, 100, 120]; q.forEach((x, i) => { s += x; pts.push([s / 1e3, T[i + 1]]); }); return { q, pts, tot: s }; },
  draw(g, v, t) {
    const d = this.calc(v), ax = Axes(g, [70, 50, g.W - 110, g.H - 130], [0, d.tot / 1e3], [v.T0 - 5, 130], 'พลังงานที่ให้ Q (kJ)', 'อุณหภูมิ (°C)'), cols = [COL.b, COL.o, COL.g, COL.o, COL.r], nm = ['น้ำแข็งร้อนขึ้น', 'น้ำแข็งหลอม (0 °C)', 'น้ำร้อนขึ้น', 'น้ำเดือดกลายเป็นไอ (100 °C)', 'ไอน้ำร้อนขึ้น'];
    for (let i = 0; i < 5; i++) { Ln(g, ax.X(d.pts[i][0]), ax.Y(d.pts[i][1]), ax.X(d.pts[i + 1][0]), ax.Y(d.pts[i + 1][1]), cols[i], 4); }
    const f = clamp((t % 14) / 11, 0, 1), Q = f * d.tot / 1e3; let i = 0; while (i < 4 && Q > d.pts[i + 1][0]) i++; const a = d.pts[i], b = d.pts[i + 1], u = (Q - a[0]) / Math.max(1e-9, b[0] - a[0]), Tn = a[1] + (b[1] - a[1]) * u;
    Ci(g, ax.X(Q), ax.Y(Tn), 8, cols[i], '#fff', 3); T(g, `${nm[i]}  ·  T = ${nf(Tn, 0)} °C  ·  เวลา ${nf(Q * 1e3 / v.P, 0)} s`, g.W / 2, g.H - 22, cols[i], 14, 'center');
  },
  out(v) { const d = this.calc(v); return [['Q น้ำแข็งร้อนขึ้น', nf(d.q[0] / 1e3, 1) + ' kJ'], ['Q หลอมเหลว mL_f', nf(d.q[1] / 1e3, 1) + ' kJ'], ['Q น้ำร้อนขึ้น', nf(d.q[2] / 1e3, 1) + ' kJ'], ['Q กลายเป็นไอ mL_v', nf(d.q[3] / 1e3, 1) + ' kJ'], ['เวลาทั้งหมด', nf(d.tot / v.P / 60, 1) + ' นาที']]; },
  note: 'ช่วงราบ (อุณหภูมิคงที่) คือการเปลี่ยนสถานะ ใช้พลังงานเป็นความร้อนแฝง · c น้ำแข็ง 2100, น้ำ 4186, ไอน้ำ 2010 J/(kg·K) · L_f = 3.34×10⁵, L_v = 2.26×10⁶ J/kg'
};
SIMS.gasbox = {
  ch: 16, title: 'แก๊สอุดมคติและทฤษฎีจลน์', desc: 'PV = nRT · Ēk = (3/2)k_BT · v_rms = √(3RT/M)', anim: true,
  vars: [{ k: 'n', label: 'จำนวนโมล n', unit: 'mol', min: .05, max: .5, step: .05, val: .1 }, { k: 'T', label: 'อุณหภูมิ T', unit: 'K', min: 100, max: 800, step: 25, val: 300 }, { k: 'V', label: 'ปริมาตร V', unit: 'L', min: 1, max: 10, step: .5, val: 4 }],
  draw(g, v, t) {
    const st = g.st, N = Math.round(v.n * 200), bw = 40 + (g.W * .6 - 40) * v.V / 10, bh = g.H - 100, x0 = 40, y0 = 40, sp = 40 * Math.sqrt(v.T / 300);
    if (!st.p) st.p = [];
    while (st.p.length < N) st.p.push({ x: Math.random() * bw, y: Math.random() * bh, a: Math.random() * 7 });
    st.p.length = N;
    st.p.forEach(p => { p.x += Math.cos(p.a) * sp * (g.dt || 0) * 4; p.y += Math.sin(p.a) * sp * (g.dt || 0) * 4; if (p.x < 5) { p.x = 5; p.a = Math.PI - p.a; } if (p.x > bw - 5) { p.x = bw - 5; p.a = Math.PI - p.a; } if (p.y < 5) { p.y = 5; p.a = -p.a; } if (p.y > bh - 5) { p.y = bh - 5; p.a = -p.a; } });
    Rc(g, x0, y0, bw, bh, 'rgba(47,128,237,.04)', COL.m, 3); Rc(g, x0 + bw, y0, 10, bh, '#94a3b8');
    const hot = clamp((v.T - 100) / 700, 0, 1); st.p.forEach(p => Ci(g, x0 + p.x, y0 + p.y, 4, `rgb(${Math.round(47 + 190 * hot)},${Math.round(128 - 60 * hot)},${Math.round(237 - 170 * hot)})`));
    const P = v.n * 8.314 * v.T / (v.V / 1000) / 1000, bx = x0 + bw + 70; Rc(g, bx, y0, 36, bh, '#f1f5f9', COL.m, 1.5); const hh = clamp(P / 1500, 0, 1) * bh; Rc(g, bx, y0 + bh - hh, 36, hh, COL.r); T(g, 'P', bx + 18, y0 + bh + 18, COL.k, 13, 'center'); T(g, nf(P, 0) + ' kPa', bx + 18, y0 + bh - hh - 6, COL.k, 11, 'center');
  },
  out(v) { const P = v.n * 8.314 * v.T / (v.V / 1000), Ek = 1.5 * 1.381e-23 * v.T; return [['P = nRT/V', nf(P / 1000, 1) + ' kPa'], ['Ēk = (3/2)k_BT', sn(Ek) + ' J'], ['v_rms (N₂, M = 28 g/mol)', nf(Math.sqrt(3 * 8.314 * v.T / .028), 0) + ' m/s'], ['U = (3/2)nRT', nf(1.5 * v.n * 8.314 * v.T, 0) + ' J']]; },
  note: 'อุณหภูมิเพิ่ม อนุภาคเร็วขึ้น ชนผนังแรงขึ้น · ปริมาตรลด ชนผนังถี่ขึ้น ความดันเพิ่ม (กฎของบอยล์)'
};

/* ---------------- บทที่ 17 ---------------- */
SIMS.buoyancy = {
  ch: 17, title: 'แรงลอยตัวและหลักของอาร์คิมีดีส', desc: 'F_B = ρ_f V_จม g · ลอยเมื่อ ρ_วัตถุ < ρ_ของเหลว', anim: true,
  vars: [{ k: 'ro', label: 'ความหนาแน่นวัตถุ', unit: 'kg/m³', min: 100, max: 3000, step: 50, val: 700 }, { k: 'rf', label: 'ของเหลว', options: [{ v: 1000, t: 'น้ำ 1000' }, { v: 1025, t: 'น้ำทะเล 1025' }, { v: 900, t: 'น้ำมัน 900' }, { v: 13600, t: 'ปรอท 13600' }], val: 1000 }, { k: 'V', label: 'ปริมาตรวัตถุ', unit: 'cm³', min: 100, max: 2000, step: 100, val: 500 }],
  draw(g, v, t) {
    const tx = g.W * .2, tw = g.W * .6, ty = 40, th = g.H - 80, yl = ty + th * .3, s = 100, fr = Math.min(1, v.ro / v.rf), float = v.ro < v.rf, bob = float ? Math.sin(t * 2) * 3 : 0;
    Rc(g, tx, yl, tw, ty + th - yl, 'rgba(47,128,237,.18)'); Rc(g, tx, ty, tw, th, null, COL.m, 3); Ln(g, tx, yl, tx + tw, yl, COL.b, 2);
    const top = float ? yl - (1 - fr) * s + bob : ty + th - s, cx = tx + tw / 2 - s / 2;
    Rc(g, cx, top, s, s, '#a16207', '#fff', 2, 4); T(g, `ρ = ${v.ro}`, cx + s / 2, top + s / 2 + 4, '#fff', 12, 'center');
    const Wt = v.ro * v.V * 1e-6 * G10, Fb = v.rf * v.V * 1e-6 * G10 * (float ? fr : 1), k = 30 / Math.max(Wt, Fb, .1), mx = cx + s / 2, my = top + s / 2;
    Ar(g, mx - 16, my, mx - 16, my + Wt * k * 3 + 10, COL.k); T(g, 'W', mx - 28, my + Wt * k * 3 + 14, COL.k, 12); Ar(g, mx + 16, my, mx + 16, my - Fb * k * 3 - 10, COL.g); T(g, 'F_B', mx + 24, my - Fb * k * 3 - 8, COL.g, 12);
    T(g, float ? `ลอย · จมใต้น้ำ ${nf(fr * 100, 0)} %` : v.ro === v.rf ? 'ลอยเสมอระดับ' : 'จมลงก้นภาชนะ', g.W - 20, 30, float ? COL.g : COL.r, 15, 'right');
  },
  out(v) { const fl = v.ro < v.rf, Wt = v.ro * v.V * 1e-6 * G10; return [['น้ำหนัก W = ρVg', nf(Wt, 2) + ' N'], ['F_B สูงสุด (จมทั้งก้อน)', nf(v.rf * v.V * 1e-6 * G10, 2) + ' N'], ['สัดส่วนที่จม', fl ? nf(v.ro / v.rf * 100, 1) + ' %' : '100 %'], ['แรงลัพธ์ (ตอนจมสุด)', nf(Wt - v.rf * v.V * 1e-6 * G10, 2) + ' N']]; },
  note: 'ลอยนิ่ง: F_B = W ดังนั้นสัดส่วนที่จม = ρวัตถุ/ρของเหลว · ลองเปลี่ยนเป็นปรอท เหล็กก็ลอยได้'
};
SIMS.bernoulli = {
  ch: 17, title: 'สมการความต่อเนื่องและสมการแบร์นูลลี', desc: 'A₁v₁ = A₂v₂ · P + ½ρv² + ρgh = ค่าคงตัว', anim: true,
  vars: [{ k: 'A1', label: 'พื้นที่หน้าตัด A₁', unit: 'cm²', min: 5, max: 50, step: 5, val: 30 }, { k: 'A2', label: 'พื้นที่หน้าตัด A₂', unit: 'cm²', min: 5, max: 50, step: 5, val: 10 }, { k: 'v1', label: 'อัตราเร็ว v₁', unit: 'm/s', min: .5, max: 5, step: .5, val: 2 }, { k: 'P1', label: 'ความดันสัมบูรณ์ P₁', unit: 'kPa', min: 50, max: 300, step: 10, val: 150 }, { k: 'h', label: 'ท่อ 2 สูงกว่าท่อ 1', unit: 'm', min: -2, max: 2, step: .5, val: 0 }],
  calc(v) { const v2 = v.A1 * v.v1 / v.A2, P2 = v.P1 * 1e3 + .5 * 1000 * (v.v1 ** 2 - v2 ** 2) - 1000 * G10 * v.h; return { v2, P2: P2 / 1e3, Q: v.A1 * 1e-4 * v.v1 * 1000 }; },
  draw(g, v, t) {
    const d = this.calc(v), y1 = g.H * .55, y2 = y1 - v.h * 26, h1 = 6 * Math.sqrt(v.A1), h2 = 6 * Math.sqrt(v.A2), xa = 50, xb = g.W * .36, xc = g.W * .64, xd = g.W - 50, c = g.c;
    c.fillStyle = 'rgba(47,128,237,.16)'; c.strokeStyle = COL.m; c.lineWidth = 3; c.beginPath(); c.moveTo(xa, y1 - h1); c.lineTo(xb, y1 - h1); c.bezierCurveTo((xb + xc) / 2, y1 - h1, (xb + xc) / 2, y2 - h2, xc, y2 - h2); c.lineTo(xd, y2 - h2); c.lineTo(xd, y2 + h2); c.lineTo(xc, y2 + h2); c.bezierCurveTo((xb + xc) / 2, y2 + h2, (xb + xc) / 2, y1 + h1, xb, y1 + h1); c.lineTo(xa, y1 + h1); c.closePath(); c.fill(); c.stroke();
    [[xa, xb, y1, h1, v.v1], [xc, xd, y2, h2, d.v2]].forEach(([a, b, yc, hh, vv]) => { const len = b - a, sp = vv * 36; for (let r = -1; r <= 1; r++) for (let i = 0; i < 8; i++) { const x = a + (((i * len / 8 + t * sp) % len) + len) % len; Ci(g, x, yc + r * hh * .55, 3.2, COL.b); } });
    [[(xa + xb) / 2, v.P1, y1 - h1, 'P₁'], [(xc + xd) / 2, d.P2, y2 - h2, 'P₂']].forEach(([x, P, y, l]) => { const hh = clamp(P / 300, 0, 1) * 110; Rc(g, x - 14, y - 12 - hh, 28, hh, P > 0 ? COL.r : COL.o); T(g, `${l} = ${nf(P, 0)} kPa`, x, y - 18 - hh, COL.k, 12, 'center'); });
    T(g, `v₁ = ${nf(v.v1, 1)} m/s`, (xa + xb) / 2, y1 + h1 + 24, COL.m, 12, 'center'); T(g, `v₂ = ${nf(d.v2, 1)} m/s`, (xc + xd) / 2, y2 + h2 + 24, COL.m, 12, 'center');
    if (d.P2 < 0) T(g, 'P₂ < 0: ไม่สมจริง (เกิดโพรงอากาศ)', g.W / 2, 30, COL.r, 15, 'center');
  },
  out(v) { const d = this.calc(v); return [['v₂ = A₁v₁/A₂', nf(d.v2, 2) + ' m/s'], ['P₂', nf(d.P2, 1) + ' kPa'], ['อัตราการไหล Q = Av', nf(d.Q, 2) + ' L/s'], ['ΔP = P₂ − P₁', nf(d.P2 - v.P1, 1) + ' kPa']]; },
  note: 'ท่อแคบ ของไหลเร็วขึ้น ความดันลดลง (ผลของแบร์นูลลี) · ใช้ ρ = 1000 kg/m³ (น้ำ), g = 10 m/s²'
};
SIMS.stress = {
  ch: 17, title: 'ความเค้น ความเครียด และมอดุลัสของยัง', desc: 'σ = F/A · ε = ΔL/L₀ · Y = σ/ε', anim: false,
  vars: [{ k: 'Y', label: 'วัสดุ', options: [{ v: 200e9, t: 'เหล็กกล้า 200 GPa' }, { v: 110e9, t: 'ทองแดง 110 GPa' }, { v: 70e9, t: 'อะลูมิเนียม 70 GPa' }, { v: .05e9, t: 'ยาง 0.05 GPa' }], val: 200e9 }, { k: 'L0', label: 'ความยาวเดิม L₀', unit: 'm', min: .5, max: 3, step: .5, val: 1 }, { k: 'A', label: 'พื้นที่หน้าตัด A', unit: 'mm²', min: 1, max: 100, step: 1, val: 10 }, { k: 'F', label: 'แรงดึง F', unit: 'kN', min: 0, max: 10, step: .5, val: 2 }],
  calc(v) { const sg = v.F * 1e3 / (v.A * 1e-6), ep = sg / v.Y; return { sg, ep, dL: ep * v.L0 }; },
  draw(g, v) {
    const d = this.calc(v), top = 30, L = 150 * v.L0 / 1.5, ex = clamp(d.ep * 200, 0, .6), cx = g.W * .22; Rc(g, cx - 50, top - 14, 100, 14, COL.m);
    const w = 8 + Math.sqrt(v.A) * 2.5 * (1 - ex * .15); Rc(g, cx - w / 2, top, w, L * (1 + ex), '#94a3b8', COL.m, 1.5);
    const by = top + L * (1 + ex); Rc(g, cx - 24 - v.F * 2, by, 48 + v.F * 4, 28 + v.F * 3, COL.o, '#fff', 2, 4); T(g, `${v.F} kN`, cx, by + 20 + v.F, '#fff', 12, 'center');
    T(g, '(ขยายภาพการยืด ×200)', cx, g.H - 16, COL.m, 11, 'center');
    const emax = Math.max(d.ep * 1.5, 1e-4), ax = Axes(g, [g.W * .45, 60, g.W * .5, g.H - 130], [0, emax], [0, v.Y * emax / 1e6], 'ความเครียด ε', 'ความเค้น σ (MPa)'); Ln(g, ax.X(0), ax.Y(0), ax.X(emax), ax.Y(v.Y * emax / 1e6), COL.b, 3); Ci(g, ax.X(d.ep), ax.Y(d.sg / 1e6), 7, COL.r, '#fff', 3);
    T(g, 'ความชัน = Y', ax.X(emax * .6), ax.Y(v.Y * emax * .5 / 1e6) - 10, COL.b, 13);
  },
  out(v) { const d = this.calc(v); return [['σ = F/A', nf(d.sg / 1e6, 1) + ' MPa'], ['ε = σ/Y', sn(d.ep)], ['ΔL', nf(d.dL * 1000, 3) + ' mm'], ['พลังงานสะสม ½FΔL', nf(.5 * v.F * 1e3 * d.dL, 2) + ' J']]; },
  note: 'วัสดุที่ Y สูง (เหล็ก) ยืดน้อยกว่าเมื่อรับแรงเท่ากัน · ใช้ได้ในช่วงที่ยังเป็นสภาพยืดหยุ่นตามกฎของฮุก'
};

/* ---------------- บทที่ 18 ---------------- */
SIMS.emspectrum = {
  ch: 18, title: 'สเปกตรัมคลื่นแม่เหล็กไฟฟ้า', desc: 'c = fλ · E = hf = hc/λ · เลื่อนความยาวคลื่นเพื่อดูย่านต่าง ๆ',
  vars: [{ k: 'lg', label: 'log₁₀ λ (λ หน่วยเมตร)', unit: '', min: -12, max: 4, step: .1, val: -6.3 }],
  regions: [[-13, -11, 'รังสีแกมมา', '#7c3aed', 'รักษามะเร็ง ฆ่าเชื้อ'], [-11, -8, 'รังสีเอกซ์', '#6366f1', 'ถ่ายภาพกระดูก'], [-8, -6.4, 'ยูวี', '#a855f7', 'ฆ่าเชื้อ ผลิตวิตามิน D'], [-6.4, -6.15, 'แสงขาว', '#16a34a', 'การมองเห็น'], [-6.15, -3, 'อินฟราเรด', '#ef4444', 'รีโมต กล้องจับความร้อน'], [-3, -1, 'ไมโครเวฟ', '#f59e0b', 'เตาไมโครเวฟ เรดาร์ Wi-Fi'], [-1, 5, 'คลื่นวิทยุ', '#2f80ed', 'วิทยุ โทรทัศน์ โทรศัพท์มือถือ']],
  draw(g, v) {
    const bx = 40, bw = g.W - 80, by = 70, X = lg => bx + (lg + 13) / 18 * bw;
    this.regions.forEach(([a, b, n, c]) => { Rc(g, X(a), by, X(b) - X(a), 70, c + 'cc'); if (X(b) - X(a) > 46) T(g, n, (X(a) + X(b)) / 2, by + 40, '#fff', 13, 'center'); });
    for (let l = -12; l <= 4; l += 2) { Ln(g, X(l), by + 70, X(l), by + 80, COL.m, 1.5); T(g, '10^' + l, X(l), by + 96, COL.m, 10, 'center'); } T(g, 'ความยาวคลื่น λ (m)', bx + bw, by + 116, COL.k, 11, 'right');
    const lam = 10 ** v.lg, nm = lam * 1e9, rgb = nm >= 380 && nm <= 780 ? wl2rgb(nm) : null; const mx = X(v.lg); g.c.fillStyle = COL.k; g.c.beginPath(); g.c.moveTo(mx, by - 4); g.c.lineTo(mx - 9, by - 20); g.c.lineTo(mx + 9, by - 20); g.c.closePath(); g.c.fill();
    const cy = g.H - 120, p = []; const cyc = clamp(lam < 1e-9 ? 24 : 8, 3, 30); for (let i = 0; i <= 300; i++) { const x = bx + bw * i / 300; p.push([x, cy + 36 * Math.sin(2 * Math.PI * cyc * i / 300)]); } Pl(g, p, rgb ? `rgb(${rgb})` : COL.b, 3);
    T(g, '(ภาพคลื่นแสดงเพื่อประกอบ ไม่ได้สเกลตามจริง)', bx, g.H - 50, COL.m, 11);
  },
  info(v) { const lg = v.lg; return this.regions.find(r => lg >= r[0] && lg < r[1]) || this.regions[6]; },
  out(v) { const lam = 10 ** v.lg, r = this.info(v); return [['ย่าน', r[2]], ['λ', sn(lam) + ' m'], ['f = c/λ', sn(3e8 / lam) + ' Hz'], ['E = hc/λ', sn(1.2398e-6 / lam) + ' eV'], ['ใช้ประโยชน์', r[4]]]; },
  note: 'ทุกย่านเป็นคลื่นแม่เหล็กไฟฟ้า เดินทางในสุญญากาศด้วยอัตราเร็ว c = 3×10⁸ m/s · ความถี่สูง พลังงานโฟตอนสูง'
};

/* ---------------- บทที่ 19 ---------------- */
SIMS.photoelectric = {
  ch: 19, title: 'ปรากฏการณ์โฟโตอิเล็กทริก', desc: 'E_k,max = hf − φ · eV_s = E_k,max · f₀ = φ/h', anim: true,
  vars: [{ k: 'f', label: 'ความถี่แสง f', unit: '×10¹⁴ Hz', min: 2, max: 20, step: .5, val: 10 }, { k: 'phi', label: 'โลหะ (ฟังก์ชันงาน φ)', options: [{ v: 2.1, t: 'ซีเซียม 2.1 eV' }, { v: 2.3, t: 'โซเดียม 2.3 eV' }, { v: 4.3, t: 'สังกะสี 4.3 eV' }, { v: 5.6, t: 'แพลทินัม 5.6 eV' }], val: 2.3 }, { k: 'I', label: 'ความเข้มแสง', unit: '%', min: 10, max: 100, step: 10, val: 60 }, { k: 'V', label: 'ความต่างศักย์ที่ใส่ V (ขั้วเก็บ − ขั้วโลหะ)', unit: 'V', min: -5, max: 5, step: .1, val: 0 }],
  calc(v) { const E = .41357 * v.f, Ek = Math.max(0, E - v.phi); return { E, Ek, f0: v.phi / .41357, I: Ek > 0 ? v.I * (v.V >= 0 ? 1 : Math.max(0, 1 + v.V / Ek)) : 0 }; },
  draw(g, v, t) {
    const d = this.calc(v), nm = 3e8 / (v.f * 1e14) * 1e9, rgb = nm >= 380 && nm <= 780 ? wl2rgb(nm) : nm < 380 ? [150, 90, 220] : [160, 60, 60], tx = 50, tw = g.W * .5, ty = 110, th = 150, pc = `rgb(${rgb})`;
    Rc(g, tx, ty, tw, th, 'rgba(47,128,237,.05)', COL.m, 2.5, 14); Rc(g, tx + 14, ty + 20, 14, th - 40, '#94a3b8', COL.m, 1.5); Rc(g, tx + tw - 28, ty + 20, 14, th - 40, '#cbd5e1', COL.m, 1.5); T(g, 'โลหะ', tx + 21, ty - 8, COL.m, 12, 'center'); T(g, 'ขั้วเก็บ', tx + tw - 21, ty - 8, COL.m, 12, 'center');
    for (let i = 0; i < 4; i++) { const o = ((t * 90 + i * 40) % 160), x = tx - 20 + o * .55, y = 20 + o * .75; if (o < 140) { Ar(g, x, y, x + 14, y + 17, pc, 3); } }
    const ne = Math.round(d.I / 100 * 12), fr = d.Ek > 0 ? (v.V >= 0 ? 1 : Math.min(1, d.Ek / -v.V)) : 0;
    if (d.Ek > 0) for (let i = 0; i < ne; i++) { const s = (t * .5 + i / Math.max(1, ne)) % 1, pos = v.V < 0 && fr < 1 ? fr * Math.sin(Math.PI * s) : s, x = tx + 28 + pos * (tw - 56), y = ty + 40 + (i * 37 % (th - 80)); Ci(g, x, y, 4, COL.b); }
    T(g, d.Ek > 0 ? `✅ มีอิเล็กตรอนหลุด  E_k,max = ${nf(d.Ek, 2)} eV` : '❌ ไม่มีอิเล็กตรอนหลุด (hf < φ)', tx + tw / 2, ty + th + 34, d.Ek > 0 ? COL.g : COL.r, 14, 'center');
    const ax = Axes(g, [g.W * .62, 70, g.W * .33, g.H - 150], [-5, 5], [0, 105], 'V (V)', 'กระแส (% ของสูงสุด)');
    if (d.Ek > 0) { Pl(g, [[ax.X(-5), ax.Y(0)], [ax.X(-d.Ek), ax.Y(0)], [ax.X(0), ax.Y(v.I)], [ax.X(5), ax.Y(v.I)]], COL.b, 3); Ln(g, ax.X(-d.Ek), ax.Y(0), ax.X(-d.Ek), ax.Y(30), COL.r, 1.5, [4, 4]); T(g, 'V_s', ax.X(-d.Ek), ax.Y(36), COL.r, 12, 'center'); }
    Ci(g, ax.X(v.V), ax.Y(d.I), 6, COL.r, '#fff', 3);
  },
  out(v) { const d = this.calc(v); return [['E_โฟตอน = hf', nf(d.E, 2) + ' eV'], ['f₀ = φ/h', nf(d.f0 / 1e0, 2) + ' ×10¹⁴ Hz'], ['E_k,max', nf(d.Ek, 2) + ' eV'], ['ศักย์หยุดยั้ง V_s', nf(d.Ek, 2) + ' V']]; },
  note: 'ถ้า f < f₀ แม้เพิ่มความเข้มแสงก็ไม่มีอิเล็กตรอนหลุด · เพิ่มความเข้ม = จำนวนอิเล็กตรอนมากขึ้น · เพิ่ม f = E_k,max มากขึ้น (กราฟกระแสแบบอย่างง่าย)'
};
SIMS.bohr = {
  ch: 19, title: 'แบบจำลองอะตอมของบอร์และสเปกตรัมไฮโดรเจน', desc: 'Eₙ = −13.6/n² eV · hf = E_i − E_f · 1/λ = R_H(1/n_f² − 1/n_i²)', anim: true,
  vars: [{ k: 'ni', label: 'ระดับเริ่มต้น nᵢ', unit: '', min: 1, max: 7, step: 1, val: 3 }, { k: 'nf', label: 'ระดับสุดท้าย n_f', unit: '', min: 1, max: 7, step: 1, val: 2 }],
  calc(v) { const Ei = -13.6 / v.ni ** 2, Ef = -13.6 / v.nf ** 2, dE = Ei - Ef, em = dE > 0; return { Ei, Ef, dE, em, lam: dE === 0 ? Infinity : 1239.84 / Math.abs(dE) }; },
  draw(g, v, t) {
    const d = this.calc(v), lx = 40, lw = g.W * .3, y0 = 40, hh = g.H - 130, Y = E => y0 + (-E / 13.6) * hh * .92 * 0 + (E / -13.6) * 0; const yE = E => y0 + hh * (1 - (E + 13.6) / 13.6) * 1;
    for (let n = 1; n <= 7; n++) { const y = yE(-13.6 / n ** 2); Ln(g, lx, y, lx + lw, y, n === v.ni || n === v.nf ? COL.b : COL.m, n === v.ni || n === v.nf ? 3 : 1.5); T(g, `n=${n}  (${nf(-13.6 / n ** 2, 2)} eV)`, lx + lw + 6, y + 4, COL.m, 10); }
    const nm = d.lam, col = nm >= 380 && nm <= 780 ? `rgb(${wl2rgb(nm)})` : COL.p; if (d.dE !== 0) Ar(g, lx + lw / 2, yE(d.Ei), lx + lw / 2, yE(d.Ef), d.em ? col : COL.o, 3.5);
    const cx = g.W * .66, cy = g.H * .42, rn = n => Math.max(16, 150 * (n / 7) ** 2); for (let n = 1; n <= 7; n++) Ci(g, cx, cy, rn(n), null, n === v.ni || n === v.nf ? 'rgba(47,128,237,.6)' : COL.l, n === v.ni || n === v.nf ? 2 : 1); Ci(g, cx, cy, 8, COL.r);
    const ph = (t % 6), n = ph < 2 ? v.ni : ph < 3 ? v.ni + (v.nf - v.ni) * (ph - 2) : v.nf, a = t * 2.4 / Math.max(1, n); Ci(g, cx + rn(n) * Math.cos(a), cy - rn(n) * Math.sin(a), 8, COL.b, '#fff', 2.5);
    if (ph > 2 && ph < 4 && d.dE !== 0) { const q = (ph - 2) / 2, sx = cx + rn(v.nf) , pts = []; for (let i = 0; i < 60; i++) pts.push([sx + i * 2.5 + q * 80, cy - 90 + 12 * Math.sin(i * .6)]); Pl(g, pts, col, 3); }
    const by = g.H - 60, bx = 40, bw = g.W - 80; for (let px = 0; px < bw; px++) { g.c.fillStyle = `rgb(${wl2rgb(380 + 400 * px / bw)})`; g.c.fillRect(bx + px, by, 1.5, 22); }
    for (let k = v.nf + 1; k <= v.nf + 6; k++) { const l = 1239.84 / (13.6 * (1 / v.nf ** 2 - 1 / k ** 2)), x = bx + (l - 380) / 400 * bw; if (l >= 380 && l <= 780) { Ln(g, x, by - 8, x, by + 30, COL.k, k === v.ni ? 3 : 1.5); T(g, `${k}→${v.nf}`, x, by - 12, COL.k, 10, 'center'); } }
    T(g, 'สเปกตรัมที่มองเห็น (380–780 nm)', bx, by + 44, COL.m, 11);
  },
  out(v) { const d = this.calc(v), ser = ['', 'ไลแมน (UV)', 'บัลเมอร์ (แสงขาว)', 'พาเชน (IR)', 'แบรกเกต (IR)', 'พฟุนด์ (IR)', 'ฮัมฟรีส์ (IR)', ''][v.nf] || '–'; if (d.dE === 0) return [['สถานะ', 'ไม่เปลี่ยนระดับ']]; return [[d.em ? 'ปล่อยโฟตอน' : 'ดูดกลืนโฟตอน', nf(Math.abs(d.dE), 3) + ' eV'], ['λ', nf(d.lam, 1) + ' nm'], ['อนุกรม (n_f)', ser], ['ย่าน', d.lam < 380 ? 'อัลตราไวโอเลต' : d.lam > 780 ? 'อินฟราเรด' : 'แสงที่มองเห็น'], ['รัศมีวงโคจร', nf(.0529 * v.nf ** 2, 3) + ' nm (n_f)']]; },
  note: 'nᵢ > n_f อะตอมปล่อยโฟตอน · nᵢ < n_f อะตอมดูดกลืนโฟตอน · อนุกรมบัลเมอร์ (n_f = 2) เป็นแสงที่ตามองเห็น'
};

/* ---------------- บทที่ 20 ---------------- */
SIMS.decay = {
  ch: 20, title: 'การสลายของนิวเคลียสกัมมันตรังสี', desc: 'N = N₀e^(−λt) · T½ = ln2/λ · A = λN', anim: true,
  vars: [{ k: 'th', label: 'ครึ่งชีวิต T½', unit: 's', min: 1, max: 20, step: 1, val: 5 }, { k: 'N0', label: 'จำนวนนิวเคลียสเริ่มต้น N₀', unit: 'นิวเคลียส', min: 50, max: 300, step: 50, val: 200 }],
  draw(g, v, t) {
    const st = g.st; if (!st.u) { const r = rng(11); st.u = Array.from({ length: 300 }, () => r()); }
    const lam = Math.LN2 / v.th, tmax = 5 * v.th, tm = Math.min(tmax, (t % 14) / 11 * tmax), td = st.u.slice(0, v.N0).map(u => -Math.log(1 - u) / lam), left = td.filter(x => x > tm).length;
    const cols = Math.ceil(Math.sqrt(v.N0 * 1.4)), rows = Math.ceil(v.N0 / cols), cs = Math.min(18, (g.W * .4) / cols, (g.H - 100) / rows), x0 = 30, y0 = 40;
    td.forEach((x, i) => { const cx = x0 + (i % cols) * cs + cs / 2, cy = y0 + Math.floor(i / cols) * cs + cs / 2; Ci(g, cx, cy, cs * .36, x > tm ? COL.b : 'rgba(148,163,184,.35)'); });
    const ax = Axes(g, [g.W * .5, 50, g.W * .45, g.H - 120], [0, tmax], [0, v.N0 * 1.05], 't (s)', 'N (นิวเคลียสที่เหลือ)'), p = []; for (let i = 0; i <= 100; i++) { const s = tmax * i / 100; p.push([ax.X(s), ax.Y(v.N0 * Math.exp(-lam * s))]); } Pl(g, p, COL.o, 2.5, [6, 4]);
    const e = [[ax.X(0), ax.Y(v.N0)]]; for (let i = 1; i <= 80; i++) { const s = tm * i / 80; e.push([ax.X(s), ax.Y(td.filter(x => x > s).length)]); } Pl(g, e, COL.b, 2.5); Ci(g, ax.X(tm), ax.Y(left), 6, COL.r, '#fff', 3);
    for (let k = 1; k <= 4; k++) { Ln(g, ax.X(k * v.th), ax.Y(0), ax.X(k * v.th), ax.Y(v.N0 / 2 ** k), COL.l, 1.2, [3, 3]); T(g, `${k}T½`, ax.X(k * v.th), ax.Y(0) - 6, COL.m, 10, 'center'); }
    g.st.o = { tm, left, theo: v.N0 * Math.exp(-lam * tm) };
  },
  out(v, t, g) { const lam = Math.LN2 / v.th, o = g && g.st.o; if (!o) return []; return [['t', nf(o.tm, 1) + ' s'], ['N ที่เหลือ (จำลอง)', nf(o.left, 0)], ['N = N₀e^(−λt) (ทฤษฎี)', nf(o.theo, 1)], ['λ = ln2/T½', nf(lam, 4) + ' s⁻¹'], ['กัมมันตภาพ A = λN', nf(lam * o.left, 1) + ' Bq']]; },
  note: 'จุดสีน้ำเงินคือนิวเคลียสที่ยังไม่สลาย การสลายเป็นเรื่องสุ่ม จำนวนน้อยจะแกว่งจากเส้นทฤษฎี · ทุกครึ่งชีวิต จำนวนเหลือครึ่งหนึ่ง'
};

/* =========================================================
   ตัวเล่นห้องจำลอง (ทำงานเฉพาะในหน้า sim.html)
   ========================================================= */
(function simPlayer() {
  if (typeof document === 'undefined' || !document.getElementById('sCv')) return;
  const $ = s => document.querySelector(s), id = new URLSearchParams(location.search).get('id'), S = SIMS[id];
  const ctl = $('#sCtl'), cv = $('#sCv'), out = $('#sOut');
  if (!S) { $('#sTitle').textContent = 'ไม่พบห้องจำลองนี้'; $('#sDesc').textContent = 'กลับไปเลือกห้องจำลองจากหน้า “จำลอง”'; return; }
  const cur = (typeof PHYS_CURRICULUM !== 'undefined') && PHYS_CURRICULUM.find(c => c.no === S.ch);
  document.title = `SciVerse | ${S.title}`; $('#sTitle').textContent = S.title; $('#sDesc').textContent = S.desc;
  $('#sBadge').textContent = cur ? `⚛️ ฟิสิกส์ ม.${cur.grade} · เล่ม ${cur.book} · บทที่ ${cur.no} ${cur.title}` : '⚛️ ห้องจำลอง';
  const sibs = Object.keys(SIMS).filter(k => SIMS[k].ch === S.ch);
  $('#sPick').innerHTML = sibs.length > 1 ? sibs.map(k => `<a class="tab ${k === id ? 'active' : ''}" style="--acc:var(--phy)" href="sim.html?id=${k}">${SIMS[k].title}</a>`).join('') : '';
  const les = typeof LESSONS !== 'undefined' && LESSONS.filter(l => l.sims && l.sims.includes(id));
  $('#sLesson').innerHTML = les && les.length ? les.map(l => `<a class="btn sm" href="lessons.html?id=${l.id}">📖 บทเรียน: ${l.title}</a>`).join(' ') : '';
  $('#sNote').textContent = '💡 ' + (S.note || '');

  const v = {}; let g = { c: cv.getContext('2d'), W: 0, H: 0, dt: 0, st: {} }, t = 0, play = true, dirty = true, last = performance.now(), lastOut = '';
  ctl.innerHTML = S.vars.map(x => x.options
    ? `<div class="var-row"><label>${x.label}</label><select data-k="${x.k}">${x.options.map(o => `<option value="${o.v}" ${o.v == x.val ? 'selected' : ''}>${o.t}</option>`).join('')}</select></div>`
    : `<div class="var-row"><label>${x.label} <b><span data-o="${x.k}">${x.val}</span> ${x.unit || ''}</b></label><input type="range" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.val}"></div>`).join('')
    + `<div class="btn-row">${S.anim ? '<button class="btn sm primary" id="sPlay">⏸ หยุด</button>' : ''}<button class="btn sm" id="sReset">↺ เริ่มใหม่</button></div>`;
  const read = () => { ctl.querySelectorAll('[data-k]').forEach(i => { v[i.dataset.k] = parseFloat(i.value); const o = ctl.querySelector(`[data-o="${i.dataset.k}"]`); if (o) o.textContent = i.value; }); };
  read();
  ctl.addEventListener('input', () => { read(); g.st = {}; dirty = true; });
  ctl.addEventListener('change', () => { read(); g.st = {}; dirty = true; });
  const reset = () => { t = 0; g.st = {}; dirty = true; };
  $('#sReset').onclick = reset;
  if (S.anim) $('#sPlay').onclick = e => { play = !play; e.target.textContent = play ? '⏸ หยุด' : '▶ เล่น'; };

  function fit() {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); dirty = true; }
    g.c.setTransform(dpr, 0, 0, dpr, 0, 0); g.W = w; g.H = h;
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; fit();
    const run = S.anim && play; if (run) t += dt; g.dt = run ? dt : 0;
    if (run || dirty) {
      g.c.clearRect(0, 0, g.W, g.H);
      try { S.draw(g, v, t); const o = S.out(v, t, g), h = o.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join(''); if (h !== lastOut) { out.innerHTML = h; lastOut = h; } }
      catch (e) { console.error(e); g.c.fillStyle = COL.r; g.c.font = '14px Prompt'; g.c.fillText('เกิดข้อผิดพลาดในการจำลอง: ' + e.message, 20, 30); }
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
