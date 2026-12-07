/* =========================================================
   SciVerse — app.js (Fixed Version)
   ========================================================= */
const $ = (s, el = document) => el ? el.querySelector(s) : null;
const $$ = (s, el = document) => el ? [...el.querySelectorAll(s)] : [];
const PAGE = document.body.dataset.page || 'home';
const DATA_OK = typeof LESSONS !== 'undefined' && typeof SUBJECTS !== 'undefined';
if (typeof fmt === 'undefined') window.fmt = (n, d = 2) => Number.isFinite(n) ? (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }) : '-';

/* ---------- ระบบแจ้งข้อผิดพลาด ---------- */
function showError(msg) {
  let box = $('#errBanner');
  if (!box) { box = document.createElement('div'); box.id = 'errBanner'; box.className = 'err-banner'; document.body.appendChild(box); }
  box.insertAdjacentHTML('beforeend', `<div>⚠️ ${msg}</div>`);
}
function safe(name, fn) {
  try { fn(); } catch (e) { console.error(`[${name}]`, e); showError(`ส่วน “${name}” โหลดไม่สำเร็จ: ${e.message}`); }
}
if (DATA_OK) {
  if (SUBJECTS.physics) SUBJECTS.physics.color = '#2f80ed';
  if (SUBJECTS.chemistry) SUBJECTS.chemistry.color = '#8b5cf6';
  if (SUBJECTS.biology) SUBJECTS.biology.color = '#16a34a';
} else if (['home', 'lessons', 'exam', 'media'].includes(PAGE)) {
  showError('ไม่พบข้อมูลจากไฟล์ <b>data.js</b> ตรวจสอบว่าไฟล์อยู่โฟลเดอร์เดียวกับหน้าเว็บ');
}

/* ---------- utilities ---------- */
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
  const cols = ['#2f80ed', '#ffd84d', '#8b5cf6', '#16a34a'];
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('i'); s.className = 'confetti';
    s.style.left = Math.random() * 100 + 'vw'; s.style.background = cols[i % 4];
    s.style.animationDuration = 2 + Math.random() * 2 + 's'; s.style.animationDelay = Math.random() * .5 + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 5000);
  }
}
function countUp(el, target, suffix = '') {
  if (!el) return;
  let v = 0;
  const step = () => { v = Math.min(target, v + Math.max(1, Math.ceil(target / 40))); el.textContent = v + suffix; if (v < target) requestAnimationFrame(step); };
  step();
}
function setupTabs(tabSel, panelSel, onChange) {
  const tabs = $$(tabSel);
  if (!tabs.length) return;
  const show = name => {
    tabs.forEach(x => x.classList.toggle('active', x.dataset.panel === name));
    $$(panelSel).forEach(p => p.classList.toggle('active', p.dataset.panel === name));
    onChange && onChange(name);
  };
  tabs.forEach(b => b.onclick = () => { show(b.dataset.panel); try { history.replaceState(null, '', '#' + b.dataset.panel); } catch (e) {} });
  const h = location.hash.slice(1);
  if (tabs.some(t => t.dataset.panel === h)) show(h);
}

/* ---------- ลูปแอนิเมชันกลาง ---------- */
const DRAWERS = [];
let lastT = performance.now();
function mainLoop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  for (let i = DRAWERS.length - 1; i >= 0; i--) {
    try { DRAWERS[i].fn(dt); }
    catch (e) { console.error(e); showError(`${DRAWERS[i].name} หยุดทำงาน: ${e.message}`); DRAWERS.splice(i, 1); }
  }
  requestAnimationFrame(mainLoop);
}

/* ================= COMMON ================= */
function initNav() {
  const nav = $('#nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
    addEventListener('scroll', onScroll); onScroll();
  }
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === (PAGE === 'simview' ? 'sims' : PAGE)));
  const burger = $('#burger'), navLinks = $('#navLinks');
  if (burger && navLinks) {
    burger.onclick = () => { burger.classList.toggle('open'); navLinks.classList.toggle('open'); };
  }
}
function initRangeOutputs() {
  $$('input[type=range][id]').forEach(r => r.addEventListener('input', () => { const o = $('#' + r.id + 'Out'); if (o) o.textContent = r.value; }));
}
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('reveal-pre'); e.target.classList.add('reveal-in'); io.unobserve(e.target);
  }), { threshold: .08 });
  $$('.reveal').forEach(el => { el.classList.add('reveal-pre'); io.observe(el); });
}
function initModal() {
  const modal = $('#modal');
  if (!modal) return;
  const close = () => { modal.classList.remove('open'); const f = $('#modalFrame'); if (f) f.src = 'about:blank'; };
  const btn = $('#modalClose'); if (btn) btn.onclick = close;
  modal.onclick = e => { if (e.target.id === 'modal') close(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
function openModal(url) {
  const modal = $('#modal'), frame = $('#modalFrame');
  if (modal && frame) { frame.src = url; modal.classList.add('open'); }
}

/* ================= HOME ================= */
function initHome() {
  safe('การ์ดวิชา', () => {
    const grid = $('#subjectGrid');
    if (!grid) return;
    grid.innerHTML = Object.entries(SUBJECTS).map(([k, s], i) => {
      const ls = LESSONS.filter(l => l.subject === k);
      return `<a class="subject-card card reveal" style="--c:${s.color};--d:${i * .1}s" href="lessons.html?s=${k}">
        <div class="s-ico">${s.icon}</div><h3>${s.name}</h3><p class="muted">${s.desc}</p>
        <ul class="s-topics">${ls.map(l => `<li>${l.title}</li>`).join('')}</ul>
        <div class="meta"><span>${ls.length} บทเรียน</span><span class="go">↗</span></div></a>`;
    }).join('');
  });
  safe('สถิติ', () => {
    const nQ = (typeof EXAM !== 'undefined' ? EXAM.length : 0) + LESSONS.reduce((s, l) => s + l.quiz.length, 0);
    setTimeout(() => { countUp($('#stLessons'), LESSONS.length); countUp($('#stQuiz'), nQ, '+'); }, 600);
  });
  safe('ค้นหา', initSearch);
}
function initSearch() {
  const inp = $('#searchInput'), box = $('#searchResults'), form = $('#searchForm');
  if (!inp || !box || !form) return;
  const items = [
    ...LESSONS.map(l => ({ t: l.title, d: `${SUBJECTS[l.subject].name} · ${l.level}`, ico: SUBJECTS[l.subject].icon, href: `lessons.html?id=${l.id}`, k: (l.title + ' ' + l.summary + ' ' + l.keypoints.join(' ')).toLowerCase() })),
    { t: 'จำลองโพรเจกไทล์', d: 'ห้องจำลอง · ฟิสิกส์', ico: '🎯', href: 'simulations.html#projectile', k: 'โพรเจกไทล์ projectile ยิง มุม การเคลื่อนที่' },
    { t: 'จำลองแก๊สในภาชนะ', d: 'ห้องจำลอง · เคมี', ico: '🎈', href: 'simulations.html#gas', k: 'แก๊ส ความดัน pv=nrt ทฤษฎีจลน์' },
    { t: 'ตารางพันเนตต์', d: 'ห้องจำลอง · ชีววิทยา', ico: '🧬', href: 'simulations.html#punnett', k: 'พันเนตต์ punnett เมนเดล พันธุกรรม' },
    { t: 'แล็บไทเทรตกรด-เบส', d: 'แล็บเสมือน · เคมี', ico: '🧪', href: 'lab.html#titration', k: 'ไทเทรต กรด เบส ph อินดิเคเตอร์' },
    { t: 'แล็บลูกตุ้มอย่างง่าย', d: 'แล็บเสมือน · ฟิสิกส์', ico: '⏱️', href: 'lab.html#pendulum', k: 'ลูกตุ้ม คาบ ค่า g ฮาร์มอนิก' },
    { t: 'แนวข้อสอบ A-Level', d: 'แนวข้อสอบ', ico: '📝', href: 'exam.html', k: 'ข้อสอบ a-level tcas สอบ' }
  ];
  const render = () => {
    const q = inp.value.trim().toLowerCase();
    const res = q ? items.filter(i => i.k.includes(q) || i.t.toLowerCase().includes(q)) : items;
    box.innerHTML = res.length
      ? res.slice(0, 6).map(i => `<a href="${i.href}"><span class="r-ico">${i.ico}</span><span><b>${i.t}</b><small>${i.d}</small></span></a>`).join('')
      : '<div class="r-empty">ไม่พบบทเรียนที่ค้นหา</div>';
    box.classList.add('show');
  };
  inp.addEventListener('focus', render); inp.addEventListener('input', render);
  document.addEventListener('click', e => { if (!e.target.closest('.search')) box.classList.remove('show'); });
  form.onsubmit = e => { e.preventDefault(); render(); const a = $('a', box); if (a) location.href = a.getAttribute('href'); };
}

/* ================= LESSONS ================= */
let curUpdate = null;
function initLessons() {
  const p = new URLSearchParams(location.search), L0 = LESSONS.find(l => l.id === p.get('id'));
  let s = L0 ? L0.subject : p.get('s');
  if (!SUBJECTS[s]) s = 'physics';
  const subTabs = $('#subjectTabs');
  if (subTabs) {
    subTabs.innerHTML = Object.entries(SUBJECTS).map(([k, v]) => `<button class="tab" data-s="${k}" style="--acc:${v.color}">${v.icon} ${v.name}</button>`).join('');
    $$('#subjectTabs .tab').forEach(b => b.onclick = () => selectSubject(b.dataset.s));
  }
  selectSubject(s, L0 && L0.id, p.get('tab'));
  addEventListener('resize', () => curUpdate && curUpdate());
}
function selectSubject(s, id, tab) {
  const main = $('#lessonsMain');
  if (main) main.style.setProperty('--acc', SUBJECTS[s].color);
  $$('#subjectTabs .tab').forEach(b => b.classList.toggle('active', b.dataset.s === s));
  const list = LESSONS.filter(l => l.subject === s);
  const lessonList = $('#lessonList');
  if (lessonList) {
    const L0 = id && LESSONS.find(l => l.id === id);
    let grade = (L0 && L0.grade) || window.__grade || 0;
    const draw = () => {
      const shown = list.filter(l => !grade || !l.grade || l.grade === grade);
      let lastKey = '', html = '';
      if (s === 'physics') html += `<div class="grade-chips">${[[0, 'ทั้งหมด'], [4, 'ม.4'], [5, 'ม.5'], [6, 'ม.6']].map(([g, n]) => `<button class="chip ${g === grade ? 'on' : ''}" data-g="${g}">${n}</button>`).join('')}</div>`;
      shown.forEach(l => {
        const key = l.grade ? `ม.${l.grade} · ฟิสิกส์ เล่ม ${l.book}` : '';
        if (key && key !== lastKey) { html += `<div class="lesson-group">${key}</div>`; lastKey = key; }
        html += `<div class="lesson-item" data-id="${l.id}"><small>${l.chapter ? 'บทที่ ' + l.chapter : l.level}</small>${l.title}</div>`;
      });
      lessonList.innerHTML = html;
      $$('.chip', lessonList).forEach(b => b.onclick = () => { grade = +b.dataset.g; window.__grade = grade; draw(); const cur = $('.lesson-item.active'); const first = $('.lesson-item'); if (!cur && first) openLesson(first.dataset.id); });
      $$('.lesson-item', lessonList).forEach(it => it.onclick = () => {
        openLesson(it.dataset.id);
        if (innerWidth < 980) { const v = $('#lessonView'); if (v) v.scrollIntoView({ behavior: 'smooth' }); }
      });
      const act = $('#lessonView .lv') && window.__curLesson; if (act) $$('.lesson-item', lessonList).forEach(it => it.classList.toggle('active', it.dataset.id === act));
    };
    draw();
  }
  openLesson(id || list[0].id, tab);
}
function openLesson(id, tab = 'content') {
  const L = LESSONS.find(l => l.id === id), v = $('#lessonView');
  if (!L || !v) return;
  window.__curLesson = id;
  $$('.lesson-item').forEach(it => it.classList.toggle('active', it.dataset.id === id));
  v.classList.remove('anim'); void v.offsetWidth; v.classList.add('anim');
  v.innerHTML = `
    <div class="lesson-head">
      <div><span class="lv">${L.level}</span><h3>${L.title}</h3><p class="muted">${L.summary}</p>
        ${(L.sims && typeof SIMS !== 'undefined' ? L.sims : (L.sims || [])).length ? `<p class="sim-links">🎛️ ห้องจำลอง: ${L.sims.map(k => `<a href="sim.html?id=${k}">${(typeof SIMS !== 'undefined' && SIMS[k]) ? SIMS[k].title : k}</a>`).join(' · ')}</p>` : ''}</div>
      <div class="illus">${(typeof ILLUS !== 'undefined' && ILLUS[L.illus]) || ''}</div>
    </div>
    <div class="tabs left" id="ltabs">
      <button class="tab" data-p="content">📖 เนื้อหา</button>
      <button class="tab" data-p="example">✏️ ตัวอย่าง</button>
      <button class="tab" data-p="play">🎛️ ทดลองแทนค่า</button>
      <button class="tab" data-p="quiz">🧠 โจทย์ฝึกทำ</button>
    </div>
    <div class="panel" data-p="content"><div class="lesson-body">${L.content}</div>
      <h4>📌 สรุปประเด็นสำคัญ</h4><ul class="keypoints">${L.keypoints.map(k => `<li>${k}</li>`).join('')}</ul>
      <p class="ref">📚 อ้างอิง: ${L.ref}</p></div>
    <div class="panel" data-p="example">${renderExample(L.example)}</div>
    <div class="panel" data-p="play">${renderPlayground(L.formula)}</div>
    <div class="panel" data-p="quiz"></div>`;
  const tabs = $$('#ltabs .tab');
  const show = name => {
    tabs.forEach(x => x.classList.toggle('active', x.dataset.p === name));
    $$('#lessonView .panel').forEach(p => p.classList.toggle('active', p.dataset.p === name));
    if (name === 'example') $$('#lessonView .step').forEach(s => { s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; });
    if (name === 'play' && curUpdate) curUpdate();
  };
  tabs.forEach(b => b.onclick = () => show(b.dataset.p));
  safe('ทดลองแทนค่า', () => { curUpdate = bindPlayground(L.formula); });
  safe('โจทย์ฝึกทำ', () => mountQuiz($('#lessonView .panel[data-p=quiz]'), L.quiz));
  show(['content', 'example', 'play', 'quiz'].includes(tab) ? tab : 'content');
  try { history.replaceState(null, '', `?id=${id}`); } catch (e) {}
}
function renderExample(ex) {
  return `<div class="example"><div class="ex-q"><b>โจทย์:</b> ${ex.q}</div>
    ${ex.steps.map((s, i) => `<div class="step" style="animation-delay:${i * .3}s"><span class="step-num">${i + 1}</span><div>${s}</div></div>`).join('')}
    <div class="step answer" style="animation-delay:${ex.steps.length * .3}s">✅ <b>ตอบ</b> ${ex.answer}</div></div>`;
}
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
  const root = $('#lessonView .panel[data-p=play]');
  if (!root) return null;
  const inputs = $$('[data-k]', root);
  const update = () => {
    const vals = {};
    inputs.forEach(i => { vals[i.dataset.k] = parseFloat(i.value); const o = $(`[data-out="${i.dataset.k}"]`, root); if (o) o.textContent = i.value; });
    const r = f.calc(vals), m = $('#resMain');
    const resLabel = $('#resLabel'), resExtra = $('#resExtra'), resSteps = $('#resSteps'), resInsight = $('#resInsight');
    if (resLabel) resLabel.textContent = r.label;
    if (m) {
      m.innerHTML = `${r.display ?? fmt(r.num, 3)} <small>${r.unit}</small>`;
      m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
    }
    if (resExtra) resExtra.innerHTML = (r.extra || []).map(e => `<span>${e}</span>`).join('');
    if (resSteps) resSteps.innerHTML = r.steps.map(s => `<div>${s}</div>`).join('');
    if (resInsight) resInsight.innerHTML = '🔍 ' + r.insight;
    drawMiniChart($('#resChart'), f, vals);
  };
  inputs.forEach(i => i.addEventListener('input', update));
  update();
  return update;
}
function drawMiniChart(cv, f, vals) {
  if (!cv || !cv.clientWidth) return;
  const v = f.vars.find(x => x.k === f.chartVar);
  if (!v) return;
  const { ctx, w: W, h: H } = fitCanvas(cv), N = 60, xs = [], ys = [];
  for (let i = 0; i <= N; i++) { const x = v.min + (v.max - v.min) * i / N; const y = f.calc({ ...vals, [v.k]: x }).num; if (Number.isFinite(y)) { xs.push(x); ys.push(y); } }
  if (xs.length < 2) return;
  let ymin = Math.min(...ys, 0), ymax = Math.max(...ys); if (ymax === ymin) ymax = ymin + 1;
  const px = x => 34 + (x - v.min) / (v.max - v.min) * (W - 44), py = y => H - 22 - (y - ymin) / (ymax - ymin) * (H - 42);
  const acc = getComputedStyle(cv).getPropertyValue('--acc').trim() || '#2f80ed';
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(15,27,51,.15)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(34, 18); ctx.lineTo(34, H - 22); ctx.lineTo(W - 8, H - 22); ctx.stroke();
  if (ymin < 0) { ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(34, py(0)); ctx.lineTo(W - 8, py(0)); ctx.stroke(); ctx.setLineDash([]); }
  ctx.strokeStyle = acc; ctx.lineWidth = 2.5; ctx.beginPath();
  xs.forEach((x, i) => i ? ctx.lineTo(px(x), py(ys[i])) : ctx.moveTo(px(x), py(ys[i]))); ctx.stroke();
  const cy = py(f.calc(vals).num), cx = px(vals[v.k]);
  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(15,27,51,.3)'; ctx.beginPath(); ctx.moveTo(cx, H - 22); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = acc; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#64748b'; ctx.font = '12px Prompt';
  ctx.fillText(f.chartLabel, 40, 13); ctx.fillText(v.k, W - 20, H - 6);
}
function mountQuiz(root, qs) {
  if (!root) return;
  root.innerHTML = qs.map((q, i) => `<div class="quiz-q" data-i="${i}"><b>ข้อ ${i + 1}.</b> ${q.q}
    <div class="choices">${q.c.map((c, j) => `<button class="choice" data-j="${j}">${'กขคง'[j]}. ${c}</button>`).join('')}</div>
    <div class="explain">💡 ${q.e}</div></div>`).join('') + '<div class="quiz-score"></div>';
  let score = 0, done = 0;
  $$('.quiz-q', root).forEach(box => {
    const q = qs[box.dataset.i];
    $$('.choice', box).forEach(btn => btn.onclick = () => {
      if (box.dataset.done) return; box.dataset.done = 1; done++;
      if (+btn.dataset.j === q.a) { btn.classList.add('correct'); score++; }
      else { btn.classList.add('wrong'); $$('.choice', box)[q.a].classList.add('correct'); }
      $('.explain', box).classList.add('show');
      if (done === qs.length) {
        const s = $('.quiz-score', root);
        if (s) {
          s.innerHTML = `${score === qs.length ? '🎉' : '💪'} คุณได้ <b>${score}/${qs.length}</b> คะแนน &nbsp;<button class="btn sm">ทำใหม่</button>`;
          const btnNew = $('button', s);
          if (btnNew) btnNew.onclick = () => mountQuiz(root, qs);
        }
        if (score === qs.length) confetti();
      }
    });
  });
}

/* ================= SIMULATIONS ================= */
const PJ = { trails: [], ball: null };
function pjParams() {
  const angEl = $('#pjAngle'), speedEl = $('#pjSpeed'), gEl = $('#pjG');
  const th = angEl ? +angEl.value * Math.PI / 180 : Math.PI / 4;
  const u = speedEl ? +speedEl.value : 20;
  const g = gEl ? +gEl.value : 9.8;
  return { th, u, g, T: 2 * u * Math.sin(th) / g, R: u * u * Math.sin(2 * th) / g, H: (u * Math.sin(th)) ** 2 / (2 * g) };
}
function pjPath(ctx, p, X, Y, color, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = dash ? 1.5 : 2.2; ctx.setLineDash(dash ? [6, 6] : []); ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const t = p.T * i / 60, x = p.u * Math.cos(p.th) * t, y = p.u * Math.sin(p.th) * t - .5 * p.g * t * t; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
  ctx.stroke(); ctx.setLineDash([]);
}
function pjDraw() {
  const cv = $('#pjCanvas'); if (!cv || !cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), p = pjParams();
  const rEl = $('#pjR'), hEl = $('#pjH'), tEl = $('#pjT');
  if (rEl) rEl.textContent = fmt(p.R, 1) + ' m';
  if (hEl) hEl.textContent = fmt(p.H, 1) + ' m';
  if (tEl) tEl.textContent = fmt(p.T, 2) + ' s';
  const all = [...PJ.trails, p, PJ.ball].filter(Boolean);
  const maxR = Math.max(...all.map(a => a.R), 10) * 1.1, maxH = Math.max(...all.map(a => a.H), 5) * 1.25;
  const s = Math.min((w - 70) / maxR, (h - 60) / maxH), ox = 40, oy = h - 30, X = x => ox + x * s, Y = y => oy - y * s;
  ctx.clearRect(0, 0, w, h);
  const step = niceStep(Math.max(maxR, maxH) / 8);
  ctx.strokeStyle = 'rgba(15,27,51,.06)'; ctx.fillStyle = '#94a3b8'; ctx.font = '11px Prompt'; ctx.lineWidth = 1;
  for (let x = 0; X(x) < w; x += step) { ctx.beginPath(); ctx.moveTo(X(x), oy); ctx.lineTo(X(x), 10); ctx.stroke(); ctx.fillText(Math.round(x) + ' m', X(x) - 10, oy + 18); }
  for (let y = step; Y(y) > 10; y += step) { ctx.beginPath(); ctx.moveTo(ox, Y(y)); ctx.lineTo(w, Y(y)); ctx.stroke(); ctx.fillText(Math.round(y), 6, Y(y) + 4); }
  ctx.fillStyle = 'rgba(22,163,74,.12)'; ctx.fillRect(0, oy, w, h - oy);
  pjPath(ctx, p, X, Y, 'rgba(15,27,51,.25)', true);
  PJ.trails.forEach((t, i) => pjPath(ctx, t, X, Y, `hsl(${215 + i * 28},80%,55%)`, false));
  ctx.save(); ctx.translate(X(0), Y(0)); ctx.rotate(-p.th); ctx.fillStyle = '#2f80ed'; ctx.fillRect(-4, -6, 34, 12); ctx.restore();
  ctx.beginPath(); ctx.arc(X(0), Y(0), 12, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#2f80ed'; ctx.lineWidth = 2; ctx.stroke();
  if (PJ.ball) {
    const b = PJ.ball; b.t = Math.min(b.t + b.T / 120, b.T);
    const x = b.u * Math.cos(b.th) * b.t, y = Math.max(0, b.u * Math.sin(b.th) * b.t - .5 * b.g * b.t * b.t);
    b.pts.push([x, y]);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5; ctx.beginPath();
    b.pts.forEach(([a, c], i) => i ? ctx.lineTo(X(a), Y(c)) : ctx.moveTo(X(a), Y(c))); ctx.stroke();
    const vx = b.u * Math.cos(b.th), vy = b.u * Math.sin(b.th) - b.g * b.t;
    arrow(ctx, X(x), Y(y), X(x) + vx * 2, Y(y), '#2f80ed');
    arrow(ctx, X(x), Y(y), X(x), Y(y) - vy * 2, '#ec4899');
    ctx.beginPath(); ctx.arc(X(x), Y(y), 7, 0, 7); ctx.fillStyle = '#f59e0b'; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
    const live = $('#pjLive'); if (live) live.textContent = `t = ${fmt(b.t)} s`;
    if (b.t >= b.T) { PJ.trails.push(b); if (PJ.trails.length > 5) PJ.trails.shift(); PJ.ball = null; if (live) live.textContent = 'ถึงพื้นแล้ว ✓'; }
  }
  ctx.fillStyle = '#64748b'; ctx.font = '12px Prompt';
  ctx.fillText('➜ vx ความเร็วแนวราบ (คงที่)', w - 220, 22); ctx.fillText('➜ vy ความเร็วแนวดิ่ง (เปลี่ยนตาม g)', w - 220, 40);
}

const GAS = { ps: [], hits: 0, last: performance.now() };
function gasSync() {
  const nEl = $('#gasN'), tEl = $('#gasT'), vEl = $('#gasV');
  if (!nEl || !tEl || !vEl) return;
  const N = +nEl.value;
  while (GAS.ps.length < N) {
    const a = Math.random() * Math.PI * 2;
    GAS.ps.push({ x: 30 + Math.random() * 300, y: 40 + Math.random() * 300, dx: Math.cos(a), dy: Math.sin(a), f: Math.min(2.5, Math.max(.25, Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * .8)) });
  }
  GAS.ps.length = N;
  const T = +tEl.value, Vp = +vEl.value, n = N * .02, V = Vp * .2;
  const pOut = $('#gasP'), molOut = $('#gasMol'), volOut = $('#gasVol');
  if (pOut) pOut.textContent = fmt(n * .0821 * T / V) + ' atm';
  if (molOut) molOut.textContent = fmt(n) + ' mol';
  if (volOut) volOut.textContent = fmt(V, 1) + ' L';
}
function gasDraw() {
  const cv = $('#gasCanvas'); if (!cv || !cv.offsetParent) return;
  const tEl = $('#gasT'), vEl = $('#gasV');
  if (!tEl || !vEl) return;
  const { ctx, w, h } = fitCanvas(cv), T = +tEl.value, Vp = +vEl.value;
  const L = 20, Tp = 32, B = h - 20, R = L + (w - 70) * Vp / 100, base = Math.sqrt(T / 300) * 2.2, r = 4;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = `rgba(239,68,68,${Math.min(.14, (T - 100) / 6000)})`; ctx.fillRect(L, Tp, R - L, B - Tp);
  ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(R, Tp); ctx.lineTo(L, Tp); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
  ctx.fillStyle = '#c4b5fd'; ctx.fillRect(R, Tp - 6, 10, B - Tp + 12);
  ctx.fillStyle = '#ddd6fe'; ctx.fillRect(R + 10, (Tp + B) / 2 - 4, w - R - 10, 8);
  GAS.ps.forEach(p => {
    const sp = base * p.f; p.x += p.dx * sp; p.y += p.dy * sp;
    if (p.x < L + r) { p.x = L + r; p.dx = Math.abs(p.dx); GAS.hits++; }
    if (p.x > R - r) { p.x = R - r; p.dx = -Math.abs(p.dx); GAS.hits++; }
    if (p.y < Tp + r) { p.y = Tp + r; p.dy = Math.abs(p.dy); GAS.hits++; }
    if (p.y > B - r) { p.y = B - r; p.dy = -Math.abs(p.dy); GAS.hits++; }
    const hue = 220 - Math.min(1, sp / 7) * 220;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = `hsl(${hue},80%,55%)`; ctx.fill();
  });
  const now = performance.now();
  if (now - GAS.last > 1000) { const hEl = $('#gasHits'); if (hEl) hEl.textContent = GAS.hits; GAS.hits = 0; GAS.last = now; }
  ctx.fillStyle = '#6d28d9'; ctx.font = '13px Prompt'; ctx.fillText(`🌡 T = ${T} K (${T - 273} °C)`, L, 20);
}

const TRAITS = [
  { n: 'รูปร่างเมล็ดถั่วลันตา', D: 'R', d: 'r', dom: 'เมล็ดกลม', rec: 'เมล็ดย่น', cd: '#22c55e', cr: '#a16207' },
  { n: 'สีดอกถั่วลันตา', D: 'P', d: 'p', dom: 'ดอกสีม่วง', rec: 'ดอกสีขาว', cd: '#a855f7', cr: '#f1f5f9' },
  { n: 'ความสูงของลำต้น', D: 'T', d: 't', dom: 'ต้นสูง', rec: 'ต้นเตี้ย', cd: '#16a34a', cr: '#84cc16' }];
const PT = { exp: { dom: 0, rec: 0 } };
const ptG = (g, tr) => g.replace(/D/g, tr.D).replace(/d/g, tr.d);
function ptSetup() {
  const tEl = $('#ptTrait');
  if (!tEl) return;
  const tr = TRAITS[tEl.value];
  ['#ptP1', '#ptP2'].forEach(s => {
    const sel = $(s);
    if (!sel) return;
    const prev = sel.value || 'Dd';
    sel.innerHTML = ['DD', 'Dd', 'dd'].map(g => `<option value="${g}">${ptG(g, tr)} (${g.includes('D') ? tr.dom : tr.rec})</option>`).join('');
    sel.value = prev;
  });
  ptRender();
}
function ptRender() {
  const tEl = $('#ptTrait'), p1El = $('#ptP1'), p2El = $('#ptP2'), gridEl = $('#ptGrid'), ratioEl = $('#ptRatio');
  if (!tEl || !p1El || !p2El || !gridEl) return;
  const tr = TRAITS[tEl.value], g1 = p1El.value.split(''), g2 = p2El.value.split('');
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
  gridEl.innerHTML = html;
  const order = ['DD', 'Dd', 'dd'].filter(g => counts[g]);
  if (ratioEl) {
    ratioEl.innerHTML = `<div><b>จีโนไทป์</b> ${order.map(g => ptG(g, tr)).join(' : ')} = ${order.map(g => counts[g]).join(' : ')}</div>
      <div><b>ฟีโนไทป์</b> ${tr.dom} : ${tr.rec} = ${ph.dom} : ${ph.rec}</div>`;
  }
  PT.exp = { dom: ph.dom / 4, rec: ph.rec / 4 };
  const bars = $('#ptBars'); if (bars) bars.innerHTML = '';
}
function ptSimulate() {
  const tEl = $('#ptTrait'), p1El = $('#ptP1'), p2El = $('#ptP2'), barsEl = $('#ptBars');
  if (!tEl || !p1El || !p2El || !barsEl) return;
  const tr = TRAITS[tEl.value], g1 = p1El.value.split(''), g2 = p2El.value.split('');
  let dom = 0;
  for (let i = 0; i < 100; i++) if (g1[Math.random() * 2 | 0] === 'D' || g2[Math.random() * 2 | 0] === 'D') dom++;
  barsEl.innerHTML = [[tr.dom, dom, PT.exp.dom * 100, tr.cd], [tr.rec, 100 - dom, PT.exp.rec * 100, tr.cr]]
    .map(([n, v, e, c]) => `<div class="bar-row"><span>${n}</span><div class="bar-track"><div class="bar" style="background:${c}" data-w="${v}"></div></div><b>${v}</b><small>(คาด ${e})</small></div>`).join('')
    + '<p class="hint" style="text-align:center">💡 ผลสุ่มจริงใกล้เคียงแต่ไม่เท่ากับค่าคาดหวังพอดี ยิ่งมีลูกจำนวนมาก ผลยิ่งใกล้อัตราส่วนตามทฤษฎี</p>';
  setTimeout(() => $$('#ptBars .bar').forEach(b => b.style.width = b.dataset.w + '%'), 40);
}
function initSims() {
  setupTabs('#simTabs .tab', '.sim-panel');
}

/* ================= LAB ================= */
const TI = { Ca: 0, Vb: 0, data: [] };
const INDICATORS = {
  php: { lo: 8.2, hi: 10, c1: [226, 232, 240], c2: [236, 72, 153], a1: .5, a2: .8, n1: 'ไม่มีสี', n2: 'ชมพู' },
  btb: { lo: 6.0, hi: 7.6, c1: [250, 204, 21], c2: [59, 130, 246], a1: .75, a2: .75, n1: 'เหลือง', n2: 'น้ำเงิน' },
  mo: { lo: 3.1, hi: 4.4, c1: [239, 68, 68], c2: [250, 204, 21], a1: .75, a2: .75, n1: 'แดง', n2: 'เหลือง' } };
function tiPH(Vb) {
  const na = TI.Ca * 25e-3, nb = .1 * Vb * 1e-3, Vt = (25 + Vb) * 1e-3;
  if (Math.abs(na - nb) < 1e-10) return 7;
  return na > nb ? -Math.log10((na - nb) / Vt) : 14 + Math.log10((nb - na) / Vt);
}
function indColor(pH) {
  const indEl = $('#tiInd'), key = indEl ? indEl.value : 'php';
  const I = INDICATORS[key] || INDICATORS.php;
  const t = Math.min(1, Math.max(0, (pH - I.lo) / (I.hi - I.lo)));
  const c = I.c1.map((v, i) => Math.round(v + (I.c2[i] - v) * t));
  return { css: `rgba(${c},${I.a1 + (I.a2 - I.a1) * t})`, name: t < .3 ? I.n1 : t > .7 ? I.n2 : 'กำลังเปลี่ยนสี' };
}
function tiReset() { TI.Ca = +(0.06 + Math.random() * .1).toFixed(3); TI.Vb = 0; TI.data = [[0, tiPH(0)]]; const fb = $('#tiFeedback'), ans = $('#tiAns'); if (fb) fb.innerHTML = ''; if (ans) ans.value = ''; tiUpdate(); }
function tiAdd(v) {
  if (TI.Vb >= 50) return;
  TI.Vb = Math.min(50, +(TI.Vb + v).toFixed(2)); TI.data.push([TI.Vb, tiPH(TI.Vb)]);
  const d = $('#tiDrop'), f = $('#tiFlask');
  if (d) { d.classList.remove('drip'); void d.getBoundingClientRect(); d.classList.add('drip'); }
  if (f) { f.classList.remove('swirl'); void f.getBoundingClientRect(); f.classList.add('swirl'); }
  tiUpdate();
}
function tiUpdate() {
  const pH = tiPH(TI.Vb), col = indColor(pH), lv = TI.Vb / 50 * 200;
  const liq = $('#tiLiquid'), bur = $('#tiBur'), vOut = $('#tiV'), phOut = $('#tiPH'), colOut = $('#tiColor');
  if (liq) { liq.setAttribute('fill', col.css); liq.setAttribute('y', 372 - TI.Vb * .5); }
  if (bur) { bur.setAttribute('y', 22 + lv); bur.setAttribute('height', 200 - lv); }
  if (vOut) vOut.textContent = TI.Vb.toFixed(2) + ' mL';
  if (phOut) phOut.textContent = pH.toFixed(2);
  if (colOut) colOut.innerHTML = `<span class="swatch" style="background:${col.css}"></span> <small>${col.name}</small>`;
  tiChart();
}
function tiChart() {
  const cv = $('#tiChart'); if (!cv || !cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), X = v => 40 + v / 50 * (w - 55), Y = p => h - 30 - p / 14 * (h - 50);
  const indEl = $('#tiInd'), I = INDICATORS[indEl ? indEl.value : 'php'] || INDICATORS.php;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(250,204,21,.16)'; ctx.fillRect(X(0), Y(I.hi), X(50) - X(0), Y(I.lo) - Y(I.hi));
  ctx.strokeStyle = 'rgba(15,27,51,.07)'; ctx.fillStyle = '#94a3b8'; ctx.font = '11px Prompt'; ctx.lineWidth = 1;
  for (let v = 0; v <= 50; v += 10) { ctx.beginPath(); ctx.moveTo(X(v), Y(0)); ctx.lineTo(X(v), Y(14)); ctx.stroke(); ctx.fillText(v, X(v) - 6, h - 14); }
  for (let p = 0; p <= 14; p += 2) { ctx.beginPath(); ctx.moveTo(X(0), Y(p)); ctx.lineTo(X(50), Y(p)); ctx.stroke(); ctx.fillText(p, 18, Y(p) + 4); }
  ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(15,27,51,.25)'; ctx.beginPath(); ctx.moveTo(X(0), Y(7)); ctx.lineTo(X(50), Y(7)); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 2.5; ctx.beginPath();
  TI.data.forEach(([v, p], i) => i ? ctx.lineTo(X(v), Y(p)) : ctx.moveTo(X(v), Y(p))); ctx.stroke();
  TI.data.forEach(([v, p]) => { ctx.beginPath(); ctx.arc(X(v), Y(p), 3.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 1.5; ctx.stroke(); });
  ctx.fillStyle = '#64748b'; ctx.font = '12px Prompt';
  ctx.fillText('pH', 10, 16); ctx.fillText('ปริมาตร NaOH (mL)', w - 130, h - 2); ctx.fillText('แถบเหลือง = ช่วงเปลี่ยนสีของอินดิเคเตอร์', 46, 16);
}
function tiCheck() {
  const ansEl = $('#tiAns'), fb = $('#tiFeedback');
  if (!ansEl || !fb) return;
  const v = parseFloat(ansEl.value);
  if (isNaN(v)) { fb.innerHTML = '<div class="insight">กรุณากรอกคำตอบเป็นตัวเลข</div>'; return; }
  const err = Math.abs(v - TI.Ca) / TI.Ca * 100;
  if (err <= 3) { fb.innerHTML = `<div class="insight ok">🎉 ถูกต้อง! ค่าจริง = ${TI.Ca.toFixed(3)} M (คลาดเคลื่อน ${err.toFixed(1)}%)</div>`; confetti(); }
  else fb.innerHTML = `<div class="insight">❌ ยังไม่ถูก (คลาดเคลื่อน ${err.toFixed(1)}%)<br>ใบ้: ดูปริมาตร NaOH ตรงที่ pH พุ่งขึ้นเร็ว แล้วใช้ C<sub>HCl</sub> × 25.00 = 0.100 × V<sub>NaOH</sub></div>`;
}

const PD = { running: false, t: 0, rec: null, data: [], mysteryG: +(4 + Math.random() * 12).toFixed(2) };
const pdG = () => { const p = $('#pdPlace'); return p && p.value === 'mystery' ? PD.mysteryG : +(p ? p.value : 9.8); };
function pdDraw(dt) {
  const cv = $('#pdCanvas'); if (!cv || !cv.offsetParent) return;
  const lEl = $('#pdL');
  const L = PD.rec ? PD.rec.L : (lEl ? +lEl.value : 1.0);
  const T = 2 * Math.PI * Math.sqrt(L / pdG());
  if (PD.running) PD.t += dt * (PD.rec ? 4 : 1);
  const th0 = 12 * Math.PI / 180, th = th0 * Math.cos(2 * Math.PI * PD.t / T);
  const { ctx, w, h } = fitCanvas(cv);
  const px = w / 2, py = 40, len = L / 2 * (h - 90), bx = px + len * Math.sin(th), by = py + len * Math.cos(th);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(px - 60, py - 10, 120, 8);
  ctx.strokeStyle = 'rgba(15,27,51,.12)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(px, py, len, Math.PI / 2 - th0, Math.PI / 2 + th0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + len + 20); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  const grd = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 14); grd.addColorStop(0, '#fff'); grd.addColorStop(1, '#2f80ed');
  ctx.fillStyle = grd; ctx.shadowColor = 'rgba(47,128,237,.5)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(bx, by, 14, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#64748b'; ctx.font = '13px Prompt'; ctx.fillText(`L = ${L.toFixed(1)} m`, 12, h - 12);
  if (PD.rec) {
    ctx.fillStyle = '#d97706'; ctx.font = '600 17px Prompt';
    ctx.fillText(`⏱ ${PD.t.toFixed(2)} s · รอบที่ ${Math.min(10, Math.floor(PD.t / T))}/10 (x4)`, 12, 26);
    if (PD.t >= PD.rec.target) {
      PD.data.push({ L: PD.rec.L, t10: +(PD.rec.target + (Math.random() - .5) * .2).toFixed(2) });
      PD.rec = null;
      const recBtn = $('#pdRecord'), lInput = $('#pdL');
      if (recBtn) recBtn.disabled = false;
      if (lInput) lInput.disabled = false;
      pdTable();
    }
  }
}
function pdTable() {
  const tb = $('#pdTable tbody');
  if (tb) {
    tb.innerHTML = PD.data.length
      ? PD.data.map((d, i) => { const T = d.t10 / 10; return `<tr><td>${i + 1}</td><td>${d.L.toFixed(1)}</td><td>${d.t10.toFixed(2)}</td><td>${T.toFixed(3)}</td><td>${(T * T).toFixed(3)}</td></tr>`; }).join('')
      : '<tr><td colspan="5" class="muted">ยังไม่มีข้อมูล กด “จับเวลา 10 รอบ”</td></tr>';
  }
  pdChart();
  const res = $('#pdResult');
  if (!res) return;
  if (PD.data.length >= 3) {
    const pts = PD.data.map(d => [d.L, (d.t10 / 10) ** 2]);
    const k = pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0), gE = 4 * Math.PI ** 2 / k, gT = pdG();
    const errTxt = `(คลาดเคลื่อน ${(Math.abs(gE - gT) / gT * 100).toFixed(1)}%)`;
    const pPlace = $('#pdPlace');
    res.innerHTML = `<div class="insight ok">📈 ความชันกราฟ T²–L = ${k.toFixed(3)} s²/m → g = 4π² / ความชัน = <b>${gE.toFixed(2)} m/s²</b>
      ${pPlace && pPlace.value === 'mystery' ? `<details><summary>ดูเฉลย g ของดาวปริศนา</summary>g จริง = ${gT} m/s² ${errTxt}</details>` : `<br>ค่าจริง ${gT} m/s² ${errTxt}`}</div>`;
  } else {
    res.innerHTML = '<p class="hint">💡 บันทึกอย่างน้อย 3 ค่า L ที่ต่างกัน แล้วระบบจะเขียนกราฟ T² กับ L และคำนวณค่า g ให้</p>';
  }
}
function pdChart() {
  const cv = $('#pdChart'); if (!cv || !cv.offsetParent) return;
  const { ctx, w, h } = fitCanvas(cv), pts = PD.data.map(d => [d.L, (d.t10 / 10) ** 2]);
  const maxX = 2.2, maxY = Math.max(1, ...pts.map(p => p[1])) * 1.15, X = x => 45 + x / maxX * (w - 60), Y = y => h - 35 - y / maxY * (h - 60);
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(15,27,51,.07)'; ctx.fillStyle = '#94a3b8'; ctx.font = '11px Prompt'; ctx.lineWidth = 1;
  for (let x = 0; x <= 2; x += .5) { ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(maxY)); ctx.stroke(); ctx.fillText(x.toFixed(1), X(x) - 8, h - 18); }
  const st = niceStep(maxY / 5);
  for (let y = 0; y <= maxY; y += st) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(maxX), Y(y)); ctx.stroke(); ctx.fillText(+y.toFixed(2), 8, Y(y) + 4); }
  if (pts.length >= 2) {
    const k = pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0), xe = Math.min(maxX, maxY / k);
    ctx.strokeStyle = '#2f80ed'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(xe), Y(k * xe)); ctx.stroke();
  }
  pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, 7); ctx.fillStyle = '#f59e0b'; ctx.fill(); });
  ctx.fillStyle = '#64748b'; ctx.font = '12px Prompt'; ctx.fillText('T² (s²)', 8, 16); ctx.fillText('L (m)', w - 45, h - 2);
}
function initLab() {
  safe('ไทเทรต', () => {
    $$('[data-add]').forEach(b => b.onclick = () => tiAdd(+b.dataset.add));
    const rBtn = $('#tiReset'), ind = $('#tiInd'), chk = $('#tiCheck');
    if (rBtn) rBtn.onclick = tiReset;
    if (ind) ind.onchange = tiUpdate;
    if (chk) chk.onclick = tiCheck;
    tiReset();
  });
  safe('ลูกตุ้ม', () => {
    const sBtn = $('#pdStart'), rBtn = $('#pdRecord'), cBtn = $('#pdClear'), pSel = $('#pdPlace');
    if (sBtn) sBtn.onclick = () => { PD.running = !PD.running; sBtn.textContent = PD.running ? '⏸ หยุด' : '▶ แกว่ง'; };
    if (rBtn) rBtn.onclick = () => {
      const lInput = $('#pdL'), L = lInput ? +lInput.value : 1.0;
      PD.t = 0; PD.running = true; PD.rec = { target: 10 * 2 * Math.PI * Math.sqrt(L / pdG()), L };
      rBtn.disabled = true; if (lInput) lInput.disabled = true;
      if (sBtn) sBtn.textContent = '⏸ หยุด';
    };
    if (cBtn) cBtn.onclick = () => { PD.data = []; pdTable(); };
    if (pSel) pSel.onchange = () => { PD.data = []; pdTable(); };
    pdTable(); DRAWERS.push({ name: 'ลูกตุ้ม', fn: pdDraw });
  });
  setupTabs('#labTabs .tab', '.lab-panel', p => p === 'titration' ? tiChart() : pdChart());
  addEventListener('resize', () => { tiChart(); pdChart(); });
}

/* ================= EXAM ================= */
let EX = {}, EX_TIMER = null, EXAM_SETUP = '';
function initExam() {
  const box = $('#examBox');
  if (!box) return;
  EXAM_SETUP = box.innerHTML;
  const startBtn = $('#exStart');
  if (startBtn) startBtn.onclick = startExam;
}
function startExam() {
  const sEl = $('#exSubject'), cEl = $('#exCount'), box = $('#examBox');
  if (!sEl || !cEl || !box) return;
  const s = sEl.value, pool = shuffle(EXAM.filter(q => s === 'all' || q.s === s)).slice(0, +cEl.value);
  EX = { qs: pool, ans: Array(pool.length).fill(-1), time: pool.length * 90, done: false };
  box.innerHTML = `
    <div class="exam-top"><div><b>ชุดข้อสอบ ${pool.length} ข้อ</b><div class="progress"><span id="exProg"></span></div></div><div class="timer" id="exTimer"></div></div>
    ${pool.map((q, i) => `<div class="quiz-q" data-i="${i}"><span class="tag" style="color:${SUBJECTS[q.s].color}">${SUBJECTS[q.s].name}</span>
      <p><b>ข้อ ${i + 1}.</b> ${q.q}</p>
      <div class="choices">${q.c.map((c, j) => `<button class="choice" data-j="${j}">${'กขคง'[j]}. ${c}</button>`).join('')}</div>
      <div class="explain">💡 ${q.e}</div></div>`).join('')}
    <div class="center"><button class="btn primary" id="exSubmit">📨 ส่งคำตอบ</button></div>`;
  $$('#examBox .quiz-q').forEach(boxItem => $$('.choice', boxItem).forEach(b => b.onclick = () => {
    if (EX.done) return;
    $$('.choice', boxItem).forEach(x => x.classList.remove('selected')); b.classList.add('selected');
    EX.ans[boxItem.dataset.i] = +b.dataset.j;
    const prog = $('#exProg');
    if (prog) prog.style.width = EX.ans.filter(a => a >= 0).length / EX.qs.length * 100 + '%';
  }));
  const subBtn = $('#exSubmit');
  if (subBtn) subBtn.onclick = submitExam;
  clearInterval(EX_TIMER); tick(); EX_TIMER = setInterval(tick, 1000);
  box.scrollIntoView({ behavior: 'smooth' });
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
  $$('#examBox .quiz-q').forEach(box => {
    const i = +box.dataset.i, q = EX.qs[i], a = EX.ans[i], btns = $$('.choice', box);
    per[q.s] = per[q.s] || [0, 0]; per[q.s][1]++;
    if (a === q.a) { score++; per[q.s][0]++; btns[a].classList.add('correct'); }
    else { if (a >= 0) btns[a].classList.add('wrong'); btns[q.a].classList.add('correct'); }
    const exp = $('.explain', box); if (exp) exp.classList.add('show');
  });
  const pct = Math.round(score / EX.qs.length * 100);
  const msg = pct >= 80 ? '🏆 ยอดเยี่ยม! พร้อมสอบแล้ว' : pct >= 50 ? '👍 ดีมาก ทบทวนข้อที่ผิดอีกนิด' : '📚 ลองกลับไปทวนบทเรียนแล้วมาสู้ใหม่';
  const subBtn = $('#exSubmit');
  if (subBtn && subBtn.parentElement) subBtn.parentElement.remove();
  const box = $('#examBox');
  if (box) {
    box.insertAdjacentHTML('afterbegin', `<div class="result-box"><div class="big-score">${score}/${EX.qs.length}</div>
      <p>${pct}% · ${msg}</p>
      <p class="muted">${Object.entries(per).map(([s, [c, t]]) => `${SUBJECTS[s].name} ${c}/${t}`).join(' · ')}</p>
      <div class="btn-row" style="justify-content:center"><button class="btn primary" id="exAgain">ทำชุดใหม่</button></div></div>`);
    const againBtn = $('#exAgain');
    if (againBtn) againBtn.onclick = () => { box.innerHTML = EXAM_SETUP; initExam(); };
    if (pct >= 80) confetti();
    box.scrollIntoView({ behavior: 'smooth' });
  }
}

/* ================= MEDIA ================= */
function initMedia() {
  const grid = $('#mediaGrid');
  if (!grid || typeof MEDIA === 'undefined') return;
  grid.innerHTML = MEDIA.map((m, i) => `
    <div class="media-card card reveal" style="--c:${SUBJECTS[m.s].color};--d:${(i % 4) * .08}s" data-slug="${m.slug}">
      <div class="media-thumb"><span>${m.icon}</span>
        <img src="https://phet.colorado.edu/sims/html/${m.slug}/latest/${m.slug}-600.png" alt="${m.t}" loading="lazy" onerror="this.remove()">
        <button class="play">▶</button></div>
      <div class="info"><span class="tag">${SUBJECTS[m.s].name}</span><h4>${m.t}</h4><p>${m.d}</p></div></div>`).join('');
  $$('.media-card').forEach(c => c.onclick = () => openModal(`https://phet.colorado.edu/sims/html/${c.dataset.slug}/latest/${c.dataset.slug}_all.html?locale=th`));
}

/* ================= START ================= */
safe('เมนู', initNav);
safe('ตัวเลื่อนค่า', initRangeOutputs);
safe('หน้าต่างสื่อ', initModal);
const PAGES = { home: initHome, lessons: initLessons, sims: initSims, lab: initLab, exam: initExam, media: initMedia };
if (PAGES[PAGE]) safe('หน้านี้', PAGES[PAGE]);
safe('แอนิเมชัน', initReveal);
if (DRAWERS.length) requestAnimationFrame(mainLoop);