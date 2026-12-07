/* =========================================================
   SciVerse — script.js
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function fitCanvas(cv) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
function niceStep(raw) { const p = 10 ** Math.floor(Math.log10(raw)), n = raw / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; }
function arrow(ctx, x1, y1, x2, y2, color) {
  if (Math.hypot(x2 - x1, y2 - y1) < 4) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 8 * Math.cos(a - .4), y2 - 8 * Math.sin(a - .4));
  ctx.lineTo(x2 - 8 * Math.cos(a + .4), y2 - 8 * Math.sin(a + .4)); ctx.fill();
}
function confetti() {
  const cols = ['#38bdf8', '#c084fc', '#4ade80', '#facc15'];
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('i'); s.className = 'confetti';
    s.style.left = Math.random() * 100 + 'vw'; s.style.background = cols[i % 4];
    s.style.animationDuration = 2 + Math.random() * 2 + 's'; s.style.animationDelay = Math.random() * .5 + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 5000);
  }
}

/* ================= NAV ================= */
window.addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 40));
$('#burger').onclick = () => { $('#burger').classList.toggle('open'); $('#navLinks').classList.toggle('open'); };
$('#navLinks a').forEach(a => a.onclick = () => { $('#burger').classList.remove('open'); $('#navLinks').classList.remove('open'); });
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $('#navLinks a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-50% 0px -50% 0px' });
$('section[id]').forEach(s => secObs.observe(s));

/* ================= REVEAL & COUNTER ================= */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; el.classList.add('show'); io.unobserve(el);
  setTimeout(() => el.style.transitionDelay = '', 1200);
}), { threshold: .12 });
const observeReveal = () => $('.reveal:not(.show)').forEach(el => io.observe(el));
function countUp(el) {
  const target = +el.dataset.count; let v = 0;
  const step = () => { v = Math.min(target, v + Math.ceil(target / 40)); el.textContent = v; if (v < target) requestAnimationFrame(step); };
  step();
}

/* ================= HERO PARTICLES ================= */
(function heroParticles() {
  const c = $('#heroCanvas'), ctx = c.getContext('2d'), mouse = { x: -999, y: -999 };
  const colors = ['#38bdf8', '#c084fc', '#4ade80']; let W, H, pts = [];
  function resize() {
    W = c.width = c.offsetWidth; H = c.height = c.offsetHeight;
    pts = Array.from({ length: Math.min(90, W / 15 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: Math.random() * 2 + 1, c: colors[Math.random() * 3 | 0] }));
  }
  c.parentElement.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  c.parentElement.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  function loop() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = p.c; ctx.fill();
    });
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 110) { ctx.strokeStyle = `rgba(150,170,255,${(1 - d / 110) * .25})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    requestAnimationFrame(loop);
  }
  addEventListener('resize', resize); resize(); loop();
})();

/* ================= SUBJECTS & LESSONS ================= */
let curUpdate = null;
function renderSubjects() {
  $('#subjectGrid').innerHTML = Object.entries(SUBJECTS).map(([k, s], i) => `
    <div class="subject-card glass reveal" style="--c:${s.color};transition-delay:${i * .12}s" data-s="${k}">
      <span class="ico">${s.icon}</span><h3>${s.name}</h3><p>${s.desc}</p>
      <div class="meta">${LESSONS.filter(l => l.subject === k).length} บทเรียน →</div></div>`).join('');
  $('.subject-card').forEach(c => c.onclick = () => { selectSubject(c.dataset.s); $('#lessons').scrollIntoView(); });
  $('#subjectTabs').innerHTML = Object.entries(SUBJECTS).map(([k, s]) => `<button class="tab" data-s="${k}">${s.icon} ${s.name}</button>`).join('');
  $('#subjectTabs .tab').forEach(b => b.onclick = () => selectSubject(b.dataset.s));
}
function selectSubject(s) {
  $('#lessons').style.setProperty('--acc', SUBJECTS[s].color);
  $('#subjectTabs .tab').forEach(b => b.classList.toggle('active', b.dataset.s === s));
  const list = LESSONS.filter(l => l.subject === s);
  $('#lessonList').innerHTML = list.map(l => `<div class="lesson-item" data-id="${l.id}"><small>${l.level}</small>${l.title}</div>`).join('');
  $('.lesson-item').forEach(it => it.onclick = () => openLesson(it.dataset.id));
  openLesson(list[0].id);
}
function openLesson(id) {
  const L = LESSONS.find(l => l.id === id), v = $('#lessonView');
  $('.lesson-item').forEach(it => it.classList.toggle('active', it.dataset.id === id));
  v.style.animation = 'none'; v.offsetHeight; v.style.animation = '';
  v.innerHTML = `
    <div class="lesson-head">
      <div><span class="lv">${L.level}</span><h3>${L.title}</h3><p class="muted">${L.summary}</p></div>
      <div class="illus">${ILLUS[L.illus] || ''}</div>
    </div>
    <div class="tabs left" id="ltabs">
      <button class="tab active" data-p="content">📖 เนื้อหา</button>
      <button class="tab" data-p="example">✏️ ตัวอย่าง</button>
      <button class="tab" data-p="play">🎛️ ทดลองแทนค่า</button>
      <button class="tab" data-p="quiz">🧠 โจทย์ฝึกทำ</button>
    </div>
    <div class="panel active" data-p="content"><div class="lesson-body">${L.content}</div>
      <h4>📌 สรุปประเด็นสำคัญ</h4><ul class="keypoints">${L.keypoints.map(k => `<li>${k}</li>`).join('')}</ul>
      <p class="ref">📚 อ้างอิง: ${L.ref}</p></div>
    <div class="panel" data-p="example">${renderExample(L.example)}</div>
    <div class="panel" data-p="play">${renderPlayground(L.formula)}</div>
    <div class="panel" data-p="quiz"></div>`;
  $('#ltabs .tab').forEach(b => b.onclick = () => {
    $('#ltabs .tab').forEach(x => x.classList.toggle('active', x === b));
    $('#lessonView .panel').forEach(p => p.classList.toggle('active', p.dataset.p === b.dataset.p));
    if (b.dataset.p === 'example') $('#lessonView .example .step').forEach(s => { s.style.animation = 'none'; s.offsetHeight; s.style.animation = ''; });
    if (b.dataset.p === 'play' && curUpdate) curUpdate();
  });
  curUpdate = bindPlayground(L.formula);
  mountQuiz($('#lessonView .panel[data-p=quiz]'), L.quiz);
}
function renderExample(ex) {
  return `<div class="example"><div class="ex-q"><b>โจทย์:</b> ${ex.q}</div>
    ${ex.steps.map((s, i) => `<div class="step" style="animation-delay:${i * .35}s"><span class="step-num">${i + 1}</span><div>${s}</div></div>`).join('')}
    <div class="step answer" style="animation-delay:${ex.steps.length * .35}s">✅ <b>ตอบ</b> ${ex.answer}</div></div>`;
}

/* ---------- ทดลองแทนค่า ---------- */
function renderPlayground(f) {
  return `<div class="playground">
    <div><div class="formula-box">${f.display}</div>
      ${f.vars.map(v => v.options
        ? `<div class="var-row"><label>${v.label}</label><select data-k="${v.k}">${v.options.map(o => `<option value="${o.v}">${o.t}</option>`).join('')}</select></div>`
        : `<div class="var-row"><label>${v.label} (${v.k}) <b><span data-out="${v.k}">${v.val}</span> ${v.unit}</b></label>
           <input type="range" data-k="${v.k}" min="${v.min}" max="${v.max}" step="${v.step}" value="${v.val}"></div>`).join('')}
      <p class="hint">💡 เลื่อนค่าตัวแปร แล้วดูว่าผลลัพธ์ การแทนค่า และกราฟเปลี่ยนไปอย่างไร</p>
    </div>
    <div class="result-card"><small id="resLabel"></small><div class="result-main" id="resMain">-</div>
      <div class="extra" id="resExtra"></div><div class="steps" id="resSteps"></div>
      <div class="insight" id="resInsight"></div><canvas class="mini-chart" id="resChart"></canvas></div>
  </div>`;
}
function bindPlayground(f) {
  const root = $('#lessonView .panel[data-p=play]'), inputs = $('[data-k]', root);
  const update = () => {
    const vals = {};
    inputs.forEach(i => { vals[i.dataset.k] = parseFloat(i.value); const o = $(`[data-out="${i.dataset.k}"]`, root); if (o) o.textContent = i.value; });
    const r = f.calc(vals), m = $('#resMain');
    $('#resLabel').textContent = r.label;
    m.innerHTML = `${r.display ?? fmt(r.num, 3)} <small>${r.unit}</small>`;
    m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
    $('#resExtra').innerHTML = (r.extra || []).map(e => `<span>${e}</span>`).join('');
    $('#resSteps').innerHTML = r.steps.map(s => `<div>${s}</div>`).join('');
    $('#resInsight').innerHTML = '🔍 ' + r.insight;
    drawMiniChart($('#resChart'), f, vals);
  };
  inputs.forEach(i => i.addEventListener('input', update));
  update();
  return update;
}
function drawMiniChart(cv, f, vals) {
  const v = f.vars.find(x => x.k === f.chartVar);
  if (!v || !cv.clientWidth) return;
  const { ctx, w: W, h: H } = fitCanvas(cv), N = 60, xs = [], ys = [];
  for (let i = 0; i <= N; i++) { const x = v.min + (v.max - v.min) * i / N; xs.push(x); ys.push(f.calc({ ...vals, [v.k]: x }).num); }
  let ymin = Math.min(...ys, 0), ymax = Math.max(...ys); if (ymax === ymin) ymax = ymin + 1;
  const px = x => 34 + (x - v.min) / (v.max - v.min) * (W - 44), py = y => H - 22 - (y - ymin) / (ymax - ymin) * (H - 42);
  const acc = getComputedStyle(cv).getPropertyValue('--acc').trim() || '#38bdf8';
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(34, 18); ctx.lineTo(34, H - 22); ctx.lineTo(W - 8, H - 22); ctx.stroke();
  if (ymin < 0) { ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(34, py(0)); ctx.lineTo(W - 8, py(0)); ctx.stroke(); ctx.setLineDash([]); }
  ctx.strokeStyle = acc; ctx.lineWidth = 2.5; ctx.beginPath();
  xs.forEach((x, i) => i ? ctx.lineTo(px(x), py(ys[i])) : ctx.moveTo(px(x), py(ys[i]))); ctx.stroke();
  const cy = py(f.calc(vals).num), cx = px(vals[v.k]);
  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(cx, H - 22); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#fff'; ctx.shadowColor = acc; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#9aa3c7'; ctx.font = '12px Kanit';
  ctx.fillText(f.chartLabel, 40, 12); ctx.fillText(v.k, W - 20, H - 6);
}

/* ---------- โจทย์ฝึกทำ ---------- */
function mountQuiz(root, qs) {
  root.innerHTML = qs.map((q, i) => `<div class="quiz-q" data-i="${i}"><b>ข้อ ${i + 1}.</b> ${q.q}
    <div class="choices">${q.c.map((c, j) => `<button class="choice" data-j="${j}">${'กขคง'[j]}. ${c}</button>`).join('')}</div>
    <div class="explain">💡 ${q.e}</div></div>`).join('') + '<div class="quiz-score"></div>';
  let score = 0, done = 0;
  $('.quiz-q', root).forEach(box => {
    const q = qs[box.dataset.i];
    $('.choice', box).forEach(btn => btn.onclick = () => {
      if (box.dataset.done) return; box.dataset.done = 1; done++;
      if (+btn.dataset.j === q.a) { btn.classList.add('correct'); score++; }
      else { btn.classList.add('wrong'); $('.choice', box)[q.a].classList.add('correct'); }
      $('.explain', box).classList.add('show');
      if (done === qs.length) {
        const s = $('.quiz-score', root);
        s.innerHTML = `${score === qs.length ? '🎉' : '💪'} คุณได้ <b>${score}/${qs.length}</b> คะแนน &nbsp;<button class="btn sm">ทำใหม่</button>`;
        $('button', s).onclick = () => mountQuiz(root, qs);
        if (score === qs.length) confetti();
      }
    });
  });
}

/* ================= TABS (SIM / LAB) ================= */
function setupTabs(tabSel, panelSel, onChange) {
  $(tabSel).forEach(b => b.onclick = () => {
    $(tabSel).forEach(x => x.classList.toggle('active', x === b));
    $(panelSel).forEach(p => p.classList.toggle('active', p.dataset.panel === b.dataset.panel));
    onChange && onChange(b.dataset.panel);
  });
}
$('input[type=range][id]').forEach(r => r.addEventListener('input', () => { const o = $('#' + r.id + 'Out'); if (o) o.textContent = r.value; }));

/* ================= SIM 1: PROJECTILE ================= */
const PJ = { trails: [], ball: null };
function pjParams() {
  const th = +$('#pjAngle').value * Math.PI / 180, u = +$('#pjSpeed').value, g = +$('#pjG').value;
  return { th, u, g, T: 2 * u * Math.sin(th) / g, R: u * u * Math.sin(2 * th) / g, H: (u * Math.sin(th)) ** 2 / (2 * g) };
}
function pjPath(ctx, p, X, Y, color, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = dash ? 1.5 : 2; ctx.setLineDash(dash ? [6, 6] : []); ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const t = p.T * i / 60, x = p.u * Math.cos(p.th) * t, y = p.u * Math.sin(p.th) * t - .5 * p.g * t * t; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
  ctx.stroke(); ctx.setLineDash([]);
}
$('#pjFire').onclick = () => { PJ.ball = { ...pjParams(), t: 0, pts: [] }; };
$('#pjClear').onclick = () => { PJ.trails = []; PJ.ball = null; $('#pjLive').textContent = 'พร้อมยิง'; };
function pjDraw() {
  const cv = $('#pjCanvas'); if (!cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), p = pjParams();
  $('#pjR').textContent = fmt(p.R, 1) + ' m'; $('#pjH').textContent = fmt(p.H, 1) + ' m'; $('#pjT').textContent = fmt(p.T, 2) + ' s';
  const all = [...PJ.trails, p, PJ.ball].filter(Boolean);
  const maxR = Math.max(...all.map(a => a.R), 10) * 1.1, maxH = Math.max(...all.map(a => a.H), 5) * 1.25;
  const s = Math.min((w - 70) / maxR, (h - 60) / maxH), ox = 40, oy = h - 30, X = x => ox + x * s, Y = y => oy - y * s;
  ctx.clearRect(0, 0, w, h);
  const step = niceStep(Math.max(maxR, maxH) / 8);
  ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.fillStyle = '#64748b'; ctx.font = '11px Kanit'; ctx.lineWidth = 1;
  for (let x = 0; X(x) < w; x += step) { ctx.beginPath(); ctx.moveTo(X(x), oy); ctx.lineTo(X(x), 10); ctx.stroke(); ctx.fillText(Math.round(x) + ' m', X(x) - 10, oy + 18); }
  for (let y = step; Y(y) > 10; y += step) { ctx.beginPath(); ctx.moveTo(ox, Y(y)); ctx.lineTo(w, Y(y)); ctx.stroke(); ctx.fillText(Math.round(y), 6, Y(y) + 4); }
  ctx.fillStyle = 'rgba(74,222,128,.2)'; ctx.fillRect(0, oy, w, h - oy);
  pjPath(ctx, p, X, Y, 'rgba(255,255,255,.25)', true);
  PJ.trails.forEach((t, i) => pjPath(ctx, t, X, Y, `hsl(${190 + i * 35},90%,65%)`, false));
  ctx.save(); ctx.translate(X(0), Y(0)); ctx.rotate(-p.th); ctx.fillStyle = '#38bdf8'; ctx.fillRect(-4, -6, 34, 12); ctx.restore();
  ctx.beginPath(); ctx.arc(X(0), Y(0), 12, 0, 7); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.stroke();
  if (PJ.ball) {
    const b = PJ.ball; b.t = Math.min(b.t + b.T / 120, b.T);
    const x = b.u * Math.cos(b.th) * b.t, y = Math.max(0, b.u * Math.sin(b.th) * b.t - .5 * b.g * b.t * b.t);
    b.pts.push([x, y]);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.beginPath();
    b.pts.forEach(([a, c], i) => i ? ctx.lineTo(X(a), Y(c)) : ctx.moveTo(X(a), Y(c))); ctx.stroke();
    const vx = b.u * Math.cos(b.th), vy = b.u * Math.sin(b.th) - b.g * b.t;
    arrow(ctx, X(x), Y(y), X(x) + vx * 2, Y(y), '#38bdf8');
    arrow(ctx, X(x), Y(y), X(x), Y(y) - vy * 2, '#f472b6');
    ctx.beginPath(); ctx.arc(X(x), Y(y), 7, 0, 7); ctx.fillStyle = '#facc15'; ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0;
    $('#pjLive').textContent = `t = ${fmt(b.t)} s`;
    if (b.t >= b.T) { PJ.trails.push(b); if (PJ.trails.length > 5) PJ.trails.shift(); PJ.ball = null; $('#pjLive').textContent = 'ถึงพื้นแล้ว ✓'; }
  }
  ctx.fillStyle = '#9aa3c7'; ctx.font = '12px Kanit';
  ctx.fillText('➜ vx (ความเร็วแนวราบ คงที่)', w - 210, 22); ctx.fillText('➜ vy (ความเร็วแนวดิ่ง เปลี่ยนตาม g)', w - 210, 40);
}

/* ================= SIM 2: GAS ================= */
const GAS = { ps: [], hits: 0, last: performance.now() };
function gasSync() {
  const N = +$('#gasN').value;
  while (GAS.ps.length < N) {
    const a = Math.random() * Math.PI * 2;
    GAS.ps.push({ x: 30 + Math.random() * 300, y: 30 + Math.random() * 300, dx: Math.cos(a), dy: Math.sin(a), f: Math.min(2.5, Math.max(.25, Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * .8)) });
  }
  GAS.ps.length = N;
  const T = +$('#gasT').value, Vp = +$('#gasV').value, n = N * .02, V = Vp * .2;
  $('#gasP').textContent = fmt(n * .0821 * T / V) + ' atm';
  $('#gasMol').textContent = fmt(n) + ' mol';
  $('#gasVol').textContent = fmt(V, 1) + ' L';
}
['#gasN', '#gasT', '#gasV'].forEach(s => $(s).addEventListener('input', gasSync));
function gasDraw() {
  const cv = $('#gasCanvas'); if (!cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), T = +$('#gasT').value, Vp = +$('#gasV').value;
  const L = 20, Tp = 30, B = h - 20, R = L + (w - 70) * Vp / 100, base = Math.sqrt(T / 300) * 2.2, r = 4;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = `rgba(239,68,68,${Math.min(.18, (T - 100) / 5000)})`; ctx.fillRect(L, Tp, R - L, B - Tp);
  ctx.strokeStyle = 'rgba(192,132,252,.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(R, Tp); ctx.lineTo(L, Tp); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.fillStyle = '#e9d5ff'; ctx.fillRect(R, Tp - 6, 10, B - Tp + 12);
  ctx.fillStyle = 'rgba(233,213,255,.35)'; ctx.fillRect(R + 10, (Tp + B) / 2 - 4, w - R - 10, 8);
  GAS.ps.forEach(p => {
    const sp = base * p.f; p.x += p.dx * sp; p.y += p.dy * sp;
    if (p.x < L + r) { p.x = L + r; p.dx = Math.abs(p.dx); GAS.hits++; }
    if (p.x > R - r) { p.x = R - r; p.dx = -Math.abs(p.dx); GAS.hits++; }
    if (p.y < Tp + r) { p.y = Tp + r; p.dy = Math.abs(p.dy); GAS.hits++; }
    if (p.y > B - r) { p.y = B - r; p.dy = -Math.abs(p.dy); GAS.hits++; }
    const hue = 220 - Math.min(1, sp / 7) * 220;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = `hsl(${hue},90%,65%)`; ctx.fill();
  });
  const now = performance.now();
  if (now - GAS.last > 1000) { $('#gasHits').textContent = GAS.hits; GAS.hits = 0; GAS.last = now; }
  ctx.fillStyle = '#c4b5fd'; ctx.font = '13px Kanit'; ctx.fillText(`🌡 T = ${T} K (${T - 273} °C)`, L, 20);
}

/* ================= SIM 3: PUNNETT ================= */
const TRAITS = [
  { n: 'รูปร่างเมล็ดถั่วลันตา', D: 'R', d: 'r', dom: 'เมล็ดกลม', rec: 'เมล็ดย่น', cd: '#4ade80', cr: '#a16207' },
  { n: 'สีดอกถั่วลันตา', D: 'P', d: 'p', dom: 'ดอกสีม่วง', rec: 'ดอกสีขาว', cd: '#a855f7', cr: '#f1f5f9' },
  { n: 'ความสูงของลำต้น', D: 'T', d: 't', dom: 'ต้นสูง', rec: 'ต้นเตี้ย', cd: '#22c55e', cr: '#84cc16' }];
const PT = { exp: { dom: 0, rec: 0 } };
const ptG = (g, tr) => g.replace(/D/g, tr.D).replace(/d/g, tr.d);
function ptSetup() {
  const tr = TRAITS[$('#ptTrait').value];
  ['#ptP1', '#ptP2'].forEach(s => {
    const sel = $(s), prev = sel.value || 'Dd';
    sel.innerHTML = ['DD', 'Dd', 'dd'].map(g => `<option value="${g}">${ptG(g, tr)} (${g.includes('D') ? tr.dom : tr.rec})</option>`).join('');
    sel.value = prev;
  });
  ptRender();
}
function ptRender() {
  const tr = TRAITS[$('#ptTrait').value], g1 = $('#ptP1').value.split(''), g2 = $('#ptP2').value.split('');
  let html = '<div class="h">♀ \\ ♂</div>' + g2.map(a => `<div class="h">${ptG(a, tr)}</div>`).join('');
  const counts = {}, ph = { dom: 0, rec: 0 }; let k = 0;
  g1.forEach(a => {
    html += `<div class="h">${ptG(a, tr)}</div>`;
    g2.forEach(b => {
      const gt = [a, b].sort().join(''), isDom = gt.includes('D');
      counts[gt] = (counts[gt] || 0) + 1; isDom ? ph.dom++ : ph.rec++;
      html += `<div class="cell" style="animation-delay:${k++ * .12}s"><span class="dot" style="background:${isDom ? tr.cd : tr.cr}"></span>${ptG(gt, tr)}<small>${isDom ? tr.dom : tr.rec}</small></div>`;
    });
  });
  $('#ptGrid').innerHTML = html;
  const order = ['DD', 'Dd', 'dd'].filter(g => counts[g]);
  $('#ptRatio').innerHTML = `<div><b>จีโนไทป์</b> ${order.map(g => ptG(g, tr)).join(' : ')} = ${order.map(g => counts[g]).join(' : ')}</div>
    <div><b>ฟีโนไทป์</b> ${tr.dom} : ${tr.rec} = ${ph.dom} : ${ph.rec}</div>`;
  PT.exp = { dom: ph.dom / 4, rec: ph.rec / 4 }; $('#ptBars').innerHTML = '';
}
function ptSimulate() {
  const tr = TRAITS[$('#ptTrait').value], g1 = $('#ptP1').value.split(''), g2 = $('#ptP2').value.split('');
  let dom = 0;
  for (let i = 0; i < 100; i++) if (g1[Math.random() * 2 | 0] === 'D' || g2[Math.random() * 2 | 0] === 'D') dom++;
  $('#ptBars').innerHTML = [[tr.dom, dom, PT.exp.dom * 100, tr.cd], [tr.rec, 100 - dom, PT.exp.rec * 100, tr.cr]]
    .map(([n, v, e, c]) => `<div class="bar-row"><span>${n}</span><div class="bar-track"><div class="bar" style="background:${c}" data-w="${v}"></div></div><b>${v}</b><small>(คาด ${e})</small></div>`).join('')
    + '<p class="hint" style="text-align:center">💡 ผลสุ่มจริงใกล้เคียงแต่ไม่เท่ากับค่าคาดหวังพอดี ยิ่งมีลูกจำนวนมาก ผลยิ่งใกล้อัตราส่วนตามทฤษฎี</p>';
  setTimeout(() => $('#ptBars .bar').forEach(b => b.style.width = b.dataset.w + '%'), 40);
}
$('#ptTrait').innerHTML = TRAITS.map((t, i) => `<option value="${i}">${t.n} (${t.D}/${t.d})</option>`).join('');
$('#ptTrait').onchange = ptSetup; $('#ptP1').onchange = ptRender; $('#ptP2').onchange = ptRender; $('#ptSim').onclick = ptSimulate;

/* ================= LAB 1: TITRATION ================= */
const TI = { Ca: 0, Vb: 0, data: [] };
const INDICATORS = {
  php: { lo: 8.2, hi: 10, c1: [235, 240, 255], c2: [236, 72, 153], a1: .18, a2: .8, n1: 'ไม่มีสี', n2: 'ชมพู' },
  btb: { lo: 6.0, hi: 7.6, c1: [250, 204, 21], c2: [59, 130, 246], a1: .75, a2: .75, n1: 'เหลือง', n2: 'น้ำเงิน' },
  mo: { lo: 3.1, hi: 4.4, c1: [239, 68, 68], c2: [250, 204, 21], a1: .75, a2: .75, n1: 'แดง', n2: 'เหลือง' }};
function tiPH(Vb) {
  const na = TI.Ca * 25e-3, nb = .1 * Vb * 1e-3, Vt = (25 + Vb) * 1e-3;
  if (Math.abs(na - nb) < 1e-10) return 7;
  return na > nb ? -Math.log10((na - nb) / Vt) : 14 + Math.log10((nb - na) / Vt);
}
function indColor(pH) {
  const I = INDICATORS[$('#tiInd').value], t = Math.min(1, Math.max(0, (pH - I.lo) / (I.hi - I.lo)));
  const c = I.c1.map((v, i) => Math.round(v + (I.c2[i] - v) * t));
  return { css: `rgba(${c},${I.a1 + (I.a2 - I.a1) * t})`, name: t < .3 ? I.n1 : t > .7 ? I.n2 : 'กำลังเปลี่ยนสี' };
}
function tiReset() { TI.Ca = +(0.06 + Math.random() * .1).toFixed(3); TI.Vb = 0; TI.data = [[0, tiPH(0)]]; $('#tiFeedback').innerHTML = ''; $('#tiAns').value = ''; tiUpdate(); }
function tiAdd(v) {
  if (TI.Vb >= 50) return;
  TI.Vb = Math.min(50, +(TI.Vb + v).toFixed(2)); TI.data.push([TI.Vb, tiPH(TI.Vb)]);
  const d = $('#tiDrop'), f = $('#tiFlask');
  d.classList.remove('drip'); f.classList.remove('swirl'); void d.getBoundingClientRect();
  d.classList.add('drip'); f.classList.add('swirl');
  tiUpdate();
}
function tiUpdate() {
  const pH = tiPH(TI.Vb), col = indColor(pH), lv = TI.Vb / 50 * 200;
  $('#tiLiquid').setAttribute('fill', col.css); $('#tiLiquid').setAttribute('y', 372 - TI.Vb * .5);
  $('#tiBur').setAttribute('y', 22 + lv); $('#tiBur').setAttribute('height', 200 - lv);
  $('#tiV').textContent = TI.Vb.toFixed(2) + ' mL'; $('#tiPH').textContent = pH.toFixed(2);
  $('#tiColor').innerHTML = `<span class="swatch" style="background:${col.css}"></span> <small>${col.name}</small>`;
  tiChart();
}
function tiChart() {
  const cv = $('#tiChart'); if (!cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), X = v => 40 + v / 50 * (w - 55), Y = p => h - 30 - p / 14 * (h - 50), I = INDICATORS[$('#tiInd').value];
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(250,204,21,.08)'; ctx.fillRect(X(0), Y(I.hi), X(50) - X(0), Y(I.lo) - Y(I.hi));
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.fillStyle = '#64748b'; ctx.font = '11px Kanit'; ctx.lineWidth = 1;
  for (let v = 0; v <= 50; v += 10) { ctx.beginPath(); ctx.moveTo(X(v), Y(0)); ctx.lineTo(X(v), Y(14)); ctx.stroke(); ctx.fillText(v, X(v) - 6, h - 14); }
  for (let p = 0; p <= 14; p += 2) { ctx.beginPath(); ctx.moveTo(X(0), Y(p)); ctx.lineTo(X(50), Y(p)); ctx.stroke(); ctx.fillText(p, 18, Y(p) + 4); }
  ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(X(0), Y(7)); ctx.lineTo(X(50), Y(7)); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5; ctx.beginPath();
  TI.data.forEach(([v, p], i) => i ? ctx.lineTo(X(v), Y(p)) : ctx.moveTo(X(v), Y(p))); ctx.stroke();
  TI.data.forEach(([v, p]) => { ctx.beginPath(); ctx.arc(X(v), Y(p), 3, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); });
  ctx.fillStyle = '#9aa3c7'; ctx.font = '12px Kanit';
  ctx.fillText('pH', 10, 16); ctx.fillText('ปริมาตร NaOH (mL)', w - 130, h - 2); ctx.fillText('แถบเหลือง = ช่วงเปลี่ยนสีของอินดิเคเตอร์', 46, 16);
}
$('[data-add]').forEach(b => b.onclick = () => tiAdd(+b.dataset.add));
$('#tiReset').onclick = tiReset;
$('#tiInd').onchange = tiUpdate;
$('#tiCheck').onclick = () => {
  const v = parseFloat($('#tiAns').value), fb = $('#tiFeedback');
  if (isNaN(v)) { fb.innerHTML = '<div class="insight">กรุณากรอกคำตอบเป็นตัวเลข</div>'; return; }
  const err = Math.abs(v - TI.Ca) / TI.Ca * 100;
  if (err <= 3) { fb.innerHTML = `<div class="insight ok">🎉 ถูกต้อง! ค่าจริง = ${TI.Ca.toFixed(3)} M (คลาดเคลื่อน ${err.toFixed(1)}%)</div>`; confetti(); }
  else fb.innerHTML = `<div class="insight">❌ ยังไม่ถูก (คลาดเคลื่อน ${err.toFixed(1)}%)<br>ใบ้: ดูปริมาตร NaOH ตรงที่ pH พุ่งขึ้นเร็ว แล้วใช้ C<sub>HCl</sub> × 25.00 = 0.100 × V<sub>NaOH</sub></div>`;
};

/* ================= LAB 2: PENDULUM ================= */
const PD = { running: false, t: 0, rec: null, data: [], mysteryG: +(4 + Math.random() * 12).toFixed(2) };
const pdG = () => $('#pdPlace').value === 'mystery' ? PD.mysteryG : +$('#pdPlace').value;
$('#pdStart').onclick = () => { PD.running = !PD.running; $('#pdStart').textContent = PD.running ? '⏸ หยุด' : '▶ แกว่ง'; };
$('#pdRecord').onclick = () => {
  const L = +$('#pdL').value;
  PD.t = 0; PD.running = true; PD.rec = { target: 10 * 2 * Math.PI * Math.sqrt(L / pdG()), L };
  $('#pdRecord').disabled = true; $('#pdL').disabled = true; $('#pdStart').textContent = '⏸ หยุด';
};
$('#pdClear').onclick = () => { PD.data = []; pdTable(); };
$('#pdPlace').onchange = () => { PD.data = []; pdTable(); };
function pdDraw(dt) {
  const cv = $('#pdCanvas'); if (!cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), L = PD.rec ? PD.rec.L : +$('#pdL').value, T = 2 * Math.PI * Math.sqrt(L / pdG());
  if (PD.running) PD.t += dt * (PD.rec ? 4 : 1);
  const th0 = 12 * Math.PI / 180, th = th0 * Math.cos(2 * Math.PI * PD.t / T);
  const px = w / 2, py = 40, len = L / 2 * (h - 90), bx = px + len * Math.sin(th), by = py + len * Math.cos(th);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#475569'; ctx.fillRect(px - 60, py - 10, 120, 8);
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(px, py, len, Math.PI / 2 - th0, Math.PI / 2 + th0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + len + 20); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  const grd = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 14); grd.addColorStop(0, '#fff'); grd.addColorStop(1, '#38bdf8');
  ctx.fillStyle = grd; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(bx, by, 14, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#9aa3c7'; ctx.font = '13px Kanit'; ctx.fillText(`L = ${L.toFixed(1)} m`, 12, h - 12);
  if (PD.rec) {
    ctx.fillStyle = '#facc15'; ctx.font = '600 18px Kanit';
    ctx.fillText(`⏱ ${PD.t.toFixed(2)} s · รอบที่ ${Math.min(10, Math.floor(PD.t / T))}/10 (x4)`, 12, 26);
    if (PD.t >= PD.rec.target) {
      PD.data.push({ L: PD.rec.L, t10: +(PD.rec.target + (Math.random() - .5) * .2).toFixed(2) });
      PD.rec = null; $('#pdRecord').disabled = false; $('#pdL').disabled = false; pdTable();
    }
  }
}
function pdTable() {
  $('#pdTable tbody').innerHTML = PD.data.length ? PD.data.map((d, i) => { const T = d.t10 / 10; return `<tr><td>${i + 1}</td><td>${d.L.toFixed(1)}</td><td>${d.t10.toFixed(2)}</td><td>${T.toFixed(3)}</td><td>${(T * T).toFixed(3)}</td></tr>`; }).join('')
    : '<tr><td colspan="5" class="muted">ยังไม่มีข้อมูล กด “จับเวลา 10 รอบ”</td></tr>';
  pdChart();
  if (PD.data.length >= 3) {
    const pts = PD.data.map(d => [d.L, (d.t10 / 10) ** 2]);
    const k = pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0), gE = 4 * Math.PI ** 2 / k, gT = pdG();
    const errTxt = `(คลาดเคลื่อน ${(Math.abs(gE - gT) / gT * 100).toFixed(1)}%)`;
    $('#pdResult').innerHTML = `<div class="insight ok">📈 ความชันกราฟ T²–L = ${k.toFixed(3)} s²/m → g = 4π² / ความชัน = <b>${gE.toFixed(2)} m/s²</b>
      ${$('#pdPlace').value === 'mystery' ? `<details><summary>ดูเฉลย g ของดาวปริศนา</summary>g จริง = ${gT} m/s² ${errTxt}</details>` : `<br>ค่าจริง ${gT} m/s² ${errTxt}`}</div>`;
  } else $('#pdResult').innerHTML = '<p class="hint">💡 บันทึกอย่างน้อย 3 ค่า L ที่ต่างกัน แล้วระบบจะเขียนกราฟ T² กับ L และคำนวณค่า g ให้</p>';
}
function pdChart() {
  const cv = $('#pdChart'); if (!cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), pts = PD.data.map(d => [d.L, (d.t10 / 10) ** 2]);
  const maxX = 2.2, maxY = Math.max(1, ...pts.map(p => p[1])) * 1.15, X = x => 45 + x / maxX * (w - 60), Y = y => h - 35 - y / maxY * (h - 60);
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.fillStyle = '#64748b'; ctx.font = '11px Kanit'; ctx.lineWidth = 1;
  for (let x = 0; x <= 2; x += .5) { ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(maxY)); ctx.stroke(); ctx.fillText(x.toFixed(1), X(x) - 8, h - 18); }
  const st = niceStep(maxY / 5);
  for (let y = 0; y <= maxY; y += st) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(maxX), Y(y)); ctx.stroke(); ctx.fillText(+y.toFixed(2), 8, Y(y) + 4); }
  if (pts.length >= 2) {
    const k = pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0), xe = Math.min(maxX, maxY / k);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(xe), Y(k * xe)); ctx.stroke();
  }
  pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, 7); ctx.fillStyle = '#facc15'; ctx.fill(); });
  ctx.fillStyle = '#9aa3c7'; ctx.font = '12px Kanit'; ctx.fillText('T² (s²)', 8, 16); ctx.fillText('L (m)', w - 45, h - 2);
}

/* ================= EXAM ================= */
let EX = {}, EX_TIMER = null;
const EXAM_SETUP = $('#examBox').innerHTML;
function bindExamSetup() { $('#exStart').onclick = startExam; }
function startExam() {
  const s = $('#exSubject').value, pool = shuffle(EXAM.filter(q => s === 'all' || q.s === s)).slice(0, +$('#exCount').value);
  EX = { qs: pool, ans: Array(pool.length).fill(-1), time: pool.length * 90, done: false };
  $('#examBox').innerHTML = `
    <div class="exam-top"><div><b>ชุดข้อสอบ ${pool.length} ข้อ</b><div class="progress"><span id="exProg"></span></div></div><div class="timer" id="exTimer"></div></div>
    ${pool.map((q, i) => `<div class="quiz-q" data-i="${i}"><span class="tag" style="color:${SUBJECTS[q.s].color}">${SUBJECTS[q.s].name}</span>
      <p><b>ข้อ ${i + 1}.</b> ${q.q}</p>
      <div class="choices">${q.c.map((c, j) => `<button class="choice" data-j="${j}">${'กขคง'[j]}. ${c}</button>`).join('')}</div>
      <div class="explain">💡 ${q.e}</div></div>`).join('')}
    <div class="center"><button class="btn primary" id="exSubmit">📨 ส่งคำตอบ</button></div>`;
  $('#examBox .quiz-q').forEach(box => $('.choice', box).forEach(b => b.onclick = () => {
    if (EX.done) return;
    $('.choice', box).forEach(x => x.classList.remove('selected')); b.classList.add('selected');
    EX.ans[box.dataset.i] = +b.dataset.j;
    $('#exProg').style.width = EX.ans.filter(a => a >= 0).length / EX.qs.length * 100 + '%';
  }));
  $('#exSubmit').onclick = submitExam;
  clearInterval(EX_TIMER); tick(); EX_TIMER = setInterval(tick, 1000);
  $('#exam').scrollIntoView();
}
function tick() {
  const t = $('#exTimer'); if (!t) return;
  t.textContent = `⏱ ${String(EX.time / 60 | 0).padStart(2, '0')}:${String(EX.time % 60).padStart(2, '0')}`;
  t.classList.toggle('warn', EX.time <= 60);
  if (EX.time-- <= 0) submitExam();
}
function submitExam() {
  if (EX.done) return; EX.done = true; clearInterval(EX_TIMER);
  let score = 0; const per = {};
  $('#examBox .quiz-q').forEach(box => {
    const i = +box.dataset.i, q = EX.qs[i], a = EX.ans[i], btns = $('.choice', box);
    per[q.s] = per[q.s] || [0, 0]; per[q.s][1]++;
    if (a === q.a) { score++; per[q.s][0]++; btns[a].classList.add('correct'); }
    else { if (a >= 0) btns[a].classList.add('wrong'); btns[q.a].classList.add('correct'); }
    $('.explain', box).classList.add('show');
  });
  const pct = Math.round(score / EX.qs.length * 100);
  const msg = pct >= 80 ? '🏆 ยอดเยี่ยม! พร้อมสอบแล้ว' : pct >= 50 ? '👍 ดีมาก ทบทวนข้อที่ผิดอีกนิด' : '📚 ลองกลับไปทวนบทเรียนแล้วมาสู้ใหม่';
  $('#exSubmit').parentElement.remove();
  $('#examBox').insertAdjacentHTML('afterbegin', `<div class="result-box"><div class="big-score grad">${score}/${EX.qs.length}</div>
    <p>${pct}% · ${msg}</p>
    <p class="muted">${Object.entries(per).map(([s, [c, t]]) => `${SUBJECTS[s].name} ${c}/${t}`).join(' · ')}</p>
    <div class="btn-row" style="justify-content:center"><button class="btn primary" id="exAgain">ทำชุดใหม่</button></div></div>`);
  $('#exAgain').onclick = () => { $('#examBox').innerHTML = EXAM_SETUP; bindExamSetup(); };
  if (pct >= 80) confetti();
  $('#examBox').scrollIntoView({ behavior: 'smooth' });
}

/* ================= MEDIA & MODAL ================= */
function renderMedia() {
  $('#mediaGrid').innerHTML = MEDIA.map(m => `
    <div class="media-card glass reveal" style="--c:${SUBJECTS[m.s].color}" data-slug="${m.slug}">
      <div class="media-thumb"><span>${m.icon}</span>
        <img src="https://phet.colorado.edu/sims/html/${m.slug}/latest/${m.slug}-600.png" alt="${m.t}" loading="lazy" onerror="this.remove()">
        <button class="play">▶</button></div>
      <div class="info"><span class="tag">${SUBJECTS[m.s].name}</span><h4>${m.t}</h4><p>${m.d}</p></div></div>`).join('');
  $('.media-card').forEach(c => c.onclick = () => openModal(`https://phet.colorado.edu/sims/html/${c.dataset.slug}/latest/${c.dataset.slug}_all.html?locale=th`));
}
function openModal(url) { $('#modalFrame').src = url; $('#modal').classList.add('open'); }
function closeModal() { $('#modal').classList.remove('open'); setTimeout(() => $('#modalFrame').src = 'about:blank', 300); }
$('#modalClose').onclick = closeModal;
$('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ================= MAIN LOOP & INIT ================= */
let lastT = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  pjDraw(); gasDraw(); pdDraw(dt);
  requestAnimationFrame(loop);
}
setupTabs('#simTabs .tab', '#sims .sim-panel');
setupTabs('#labTabs .tab', '#lab .lab-panel', p => p === 'titration' ? tiChart() : pdChart());
addEventListener('resize', () => { tiChart(); pdChart(); curUpdate && curUpdate(); });

renderSubjects();
selectSubject('physics');
renderMedia();
gasSync();
ptSetup();
tiReset();
pdTable();
bindExamSetup();
$('#stLessons').dataset.count = LESSONS.length;
$('#stQuiz').dataset.count = EXAM.length + LESSONS.reduce((s, l) => s + l.quiz.length, 0);
setTimeout(() => $('[data-count]').forEach(countUp), 500);
observeReveal();
requestAnimationFrame(loop);