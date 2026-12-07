/* =========================================================
   SciVerse — data.js : เนื้อหาทั้งหมดอยู่ที่นี่ (แก้/เพิ่มบทเรียนได้)
   ========================================================= */
const fmt = (n, d = 2) => Number.isFinite(n) ? (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }) : '-';
const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sci = n => { if (!n) return '0'; const e = Math.floor(Math.log10(Math.abs(n))); return `${(n / 10 ** e).toFixed(2)}×10${String(e).replace(/./g, c => SUP[c])}`; };

const SUBJECTS = {
  physics:   { name: 'ฟิสิกส์',   icon: '⚛️', color: '#38bdf8', desc: 'การเคลื่อนที่ แรง พลังงาน คลื่น เข้าใจธรรมชาติผ่านสมการและการทดลอง' },
  chemistry: { name: 'เคมี',      icon: '🧪', color: '#c084fc', desc: 'โมล แก๊ส กรด-เบส มองโลกในระดับอนุภาคและปฏิกิริยาเคมี' },
  biology:   { name: 'ชีววิทยา',  icon: '🧬', color: '#4ade80', desc: 'พันธุศาสตร์ วิวัฒนาการ ไขความลับของสิ่งมีชีวิต' }
};

/* ---------- ภาพประกอบ SVG (เคลื่อนไหวได้) ---------- */
const ILLUS = {
  motion: `<svg viewBox="0 0 240 150">
    <rect x="0" y="105" width="240" height="30" fill="#1e293b"/>
    <line x1="0" y1="120" x2="240" y2="120" stroke="#facc15" stroke-dasharray="12 10" stroke-width="2"/>
    <g><animateTransform attributeName="transform" type="translate" values="-60 0;250 0" keyTimes="0;1" calcMode="spline" keySplines=".6 0 1 1" dur="3s" repeatCount="indefinite"/>
      <rect x="0" y="80" width="56" height="20" rx="6" fill="#38bdf8"/><rect x="12" y="67" width="30" height="16" rx="5" fill="#7dd3fc"/>
      <circle cx="14" cy="102" r="7" fill="#0f172a" stroke="#e2e8f0" stroke-width="2"/><circle cx="44" cy="102" r="7" fill="#0f172a" stroke="#e2e8f0" stroke-width="2"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">a คงตัว → v เพิ่มขึ้นสม่ำเสมอ</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">s = ut + 0.5at²</text></svg>`,
  force: `<svg viewBox="0 0 240 150">
    <rect x="0" y="110" width="240" height="6" fill="#475569"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 0;90 0;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="4s" repeatCount="indefinite"/>
      <rect x="40" y="70" width="50" height="40" rx="6" fill="#38bdf8"/><text x="58" y="96" font-size="16" fill="#0b1020" font-family="Kanit">m</text>
      <line x1="90" y1="88" x2="133" y2="88" stroke="#4ade80" stroke-width="4"/><polygon points="133,81 147,88 133,95" fill="#4ade80"/>
      <text x="108" y="78" fill="#4ade80" font-size="13" font-family="Kanit">F</text>
      <line x1="40" y1="106" x2="14" y2="106" stroke="#f87171" stroke-width="3"/><polygon points="14,101 3,106 14,111" fill="#f87171"/>
      <text x="16" y="98" fill="#f87171" font-size="12" font-family="Kanit">f</text></g>
    <text x="10" y="30" fill="#38bdf8" font-size="16" font-family="Kanit">ΣF = ma</text></svg>`,
  shm: `<svg viewBox="0 0 240 150">
    <line x1="120" y1="20" x2="120" y2="130" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 0;70 0;0 0;-70 0;0 0" keyTimes="0;.25;.5;.75;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <line x1="120" y1="70" x2="120" y2="110" stroke="#4ade80" stroke-width="6" stroke-linecap="round"/>
      <circle cx="120" cy="110" r="18" fill="#38bdf8"/>
      <text x="120" y="115" font-size="14" fill="#0f172a" font-family="Kanit" text-anchor="middle">m</text>
      <path d="M120 25 Q150 45 120 65 Q90 45 120 25" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">x = A cos(ωt) · a = −ω²x</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">T = 2π√(m/k)</text></svg>`,
  projectile: `<svg viewBox="0 0 240 150">
    <rect x="0" y="120" width="240" height="30" fill="#1e293b"/>
    <g><animateTransform attributeName="transform" type="translate" values="20 0;220 0" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <path d="M20 100 Q60 20 110 20 Q160 20 200 100" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4"/>
      <circle cx="40" cy="85" r="8" fill="#f59e0b"/><circle cx="80" cy="45" r="8" fill="#f59e0b"/><circle cx="120" cy="35" r="8" fill="#f59e0b"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">y = x tanθ − gx²/(2u²cos²θ)</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">R = u²sin2θ/g</text></svg>`,
  energy: `<svg viewBox="0 0 240 150">
    <rect x="0" y="110" width="240" height="6" fill="#475569"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 0;80 0;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <rect x="50" y="40" width="30" height="70" rx="5" fill="#38bdf8"/>
      <text x="58" y="82" font-size="14" fill="#0b1020" font-family="Kanit">m</text>
      <path d="M65 10 Q80 40 65 70" fill="none" stroke="#f59e0b" stroke-width="2"/>
      <text x="90" y="50" fill="#f59e0b" font-size="13" font-family="Kanit">U → K</text>
      <path d="M65 70 Q50 100 65 100" fill="none" stroke="#4ade80" stroke-width="2"/>
      <text x="20" y="85" fill="#4ade80" font-size="13" font-family="Kanit">K → U</text></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">พลังงานกล E = K + U คงตัว</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">K = 0.5mv²  U = mgh</text></svg>`,
  momentum: `<svg viewBox="0 0 240 150">
    <rect x="0" y="110" width="240" height="6" fill="#475569"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 0;100 0" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <rect x="20" y="70" width="40" height="40" rx="6" fill="#38bdf8"/><text x="32" y="96" font-size="14" fill="#0b1020" font-family="Kanit">m₁</text>
      <line x1="60" y1="88" x2="100" y2="88" stroke="#f59e0b" stroke-width="4"/><polygon points="100,81 114,88 100,95" fill="#f59e0b"/>
      <text x="78" y="78" fill="#f59e0b" font-size="13" font-family="Kanit">v₁</text>
      <rect x="120" y="70" width="40" height="40" rx="6" fill="#7dd3fc"/><text x="132" y="96" font-size="14" fill="#0b1020" font-family="Kanit">m₂</text></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">J = Δp = FΔt</text></svg>`,
  fluids: `<svg viewBox="0 0 240 150">
    <rect x="20" y="30" width="200" height="90" fill="rgba(56,189,248,.1)" stroke="#38bdf8" stroke-width="3"/>
    <line x1="20" y1="120" x2="220" y2="120" stroke="#38bdf8" stroke-width="3"/>
    <g fill="#7dd3fc"><animateTransform attributeName="transform" type="translate" values="0 0;0 50" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <circle cx="60" cy="70" r="5"/><circle cx="120" cy="50" r="5"/><circle cx="180" cy="80" r="5"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">P = P0 + ρgh · F_b = ρVg</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">Q = A₁v₁ = A₂v₂</text></svg>`,
  modern: `<svg viewBox="0 0 240 150">
    <circle cx="120" cy="75" r="30" fill="none" stroke="#c084fc" stroke-width="2" stroke-dasharray="6 4"/>
    <g><animateTransform attributeName="transform" type="rotate" values="0 120 75;360 120 75" dur="4s" repeatCount="indefinite"/>
      <circle cx="120" cy="45" r="10" fill="#c084fc"/>
      <circle cx="150" cy="75" r="10" fill="#c084fc"/>
      <circle cx="90" cy="75" r="10" fill="#c084fc"/>
      <circle cx="120" cy="105" r="10" fill="#c084fc"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">E = hf = hc/λ · E = mc²</text>
    <text x="10" y="48" fill="#c084fc" font-size="14" font-family="Kanit">ΔE = ±hf</text></svg>`,
  nuclear: `<svg viewBox="0 0 240 150">
    <circle cx="120" cy="75" r="35" fill="rgba(239,68,68,.1)" stroke="#ef4444" stroke-width="2"/>
    <g fill="#fca5a5"><animateTransform attributeName="transform" type="rotate" values="0 120 75;360 120 75" dur="6s" repeatCount="indefinite"/>
      <circle cx="120" cy="40" r="7"/><circle cx="155" cy="75" r="7"/><circle cx="85" cy="75" r="7"/><circle cx="120" cy="110" r="7"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">การสลายกัมมันตรังสี · ครึ่งชีวิต</text>
    <text x="10" y="48" fill="#ef4444" font-size="14" font-family="Kanit">N = N0e⁻λt · T0.5 = ln2/λ</text></svg>`,
  waves: `<svg viewBox="0 0 240 150">
    <g fill="#38bdf8"><animateTransform attributeName="transform" type="translate" values="0 0;-40 0" keyTimes="0;1" dur="2s" repeatCount="indefinite"/>
      <path d="M10 75 Q30 35 50 75 Q70 115 90 75 Q110 35 130 75 Q150 115 170 75 Q190 35 210 75 Q230 115 250 75" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <path d="M10 75 Q30 115 50 75 Q70 35 90 75 Q110 115 130 75 Q150 35 170 75 Q190 115 210 75 Q230 35 250 75" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="6 4"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">y = A sin(kx − ωt)</text>
    <text x="10" y="48" fill="#38bdf8" font-size="14" font-family="Kanit">v = fλ = ω/k</text></svg>`,
  optics: `<svg viewBox="0 0 240 150">
    <line x1="20" y1="75" x2="220" y2="75" stroke="#38bdf8" stroke-width="2"/>
    <path d="M20 75 Q60 75 120 10 Q180 75 220 75" fill="none" stroke="#c084fc" stroke-width="3" stroke-dasharray="8 4"/>
    <g><animateTransform attributeName="transform" type="translate" values="20 0;200 0" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <circle cx="50" cy="50" r="6" fill="#f59e0b"/><circle cx="120" cy="20" r="6" fill="#f59e0b"/><circle cx="190" cy="50" r="6" fill="#f59e0b"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">n₁sinθ₁ = n₂sinθ₂ · 1/f = 1/v + 1/u</text>
    <text x="10" y="48" fill="#c084fc" font-size="14" font-family="Kanit">θ_c = arcsin(n₂/n₁)</text></svg>`,
  electricity: `<svg viewBox="0 0 240 150">
    <rect x="20" y="30" width="200" height="90" fill="rgba(245,158,11,.06)" stroke="#f59e0b" stroke-width="3"/>
    <g fill="#fcd34d"><animateTransform attributeName="transform" type="translate" values="0 0;120 0" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <path d="M40 80 L40 60 L50 70 L40 60 L30 70" stroke="#f59e0b" stroke-width="3" fill="none"/>
      <path d="M80 80 L80 60 L90 70 L80 60 L70 70" stroke="#f59e0b" stroke-width="3" fill="none"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">F = kq₁q₂/r² · V = kq/r</text>
    <text x="10" y="48" fill="#f59e0b" font-size="14" font-family="Kanit">E = F/q · V = IR</text></svg>`,
  thermodynamics: `<svg viewBox="0 0 240 150">
    <path d="M20 120 L20 30 L120 30 L120 120 Z" fill="rgba(239,68,68,.1)" stroke="#ef4444" stroke-width="2"/>
    <path d="M120 30 L220 30 L220 120 L120 120 Z" fill="rgba(56,189,248,.1)" stroke="#38bdf8" stroke-width="2"/>
    <g fill="#fca5a5"><animateTransform attributeName="transform" type="translate" values="0 0;50 0" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <circle cx="70" cy="75" r="5"/><circle cx="110" cy="95" r="5"/><circle cx="85" cy="55" r="5"/></g>
    <g fill="#7dd3fc"><animateTransform attributeName="transform" type="translate" values="0 0;-50 0" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .6 1" dur="3s" repeatCount="indefinite"/>
      <circle cx="170" cy="75" r="5"/><circle cx="140" cy="55" r="5"/><circle cx="190" cy="95" r="5"/></g>
    <text x="10" y="28" fill="#94a3b8" font-size="13" font-family="Kanit">ΔU = Q − W · η = 1 − T_c/T_h</text>
    <text x="10" y="48" fill="#ef4444" font-size="14" font-family="Kanit">ΔS ≥ 0 · PV = nRT</text></svg>`,
  mole: `<svg viewBox="0 0 240 150">
    <path d="M70 20 L70 130 Q70 140 80 140 L140 140 Q150 140 150 130 L150 20" fill="rgba(192,132,252,.1)" stroke="#c084fc" stroke-width="3"/>
    <rect x="72" y="70" width="76" height="68" fill="rgba(192,132,252,.22)"/>
    <g fill="#f0abfc">
      <circle cx="90" cy="100" r="5"><animate attributeName="cy" values="100;84;100" dur="2s" repeatCount="indefinite"/></circle>
      <circle cx="110" cy="120" r="5"><animate attributeName="cx" values="110;128;110" dur="2.4s" repeatCount="indefinite"/></circle>
      <circle cx="130" cy="92" r="5"><animate attributeName="cy" values="92;118;92" dur="1.8s" repeatCount="indefinite"/></circle>
      <circle cx="100" cy="125" r="5"><animate attributeName="cx" values="100;84;100" dur="2.2s" repeatCount="indefinite"/></circle></g>
    <text x="162" y="62" fill="#c084fc" font-family="Kanit" font-size="15">1 mol</text>
    <text x="162" y="82" fill="#94a3b8" font-size="12" font-family="Kanit">6.02×10²³</text>
    <text x="162" y="98" fill="#94a3b8" font-size="12" font-family="Kanit">อนุภาค</text></svg>`,
  gas: `<svg viewBox="0 0 240 150">
    <rect x="20" y="30" width="200" height="90" fill="rgba(192,132,252,.06)" stroke="#c084fc" stroke-width="3"/>
    <rect y="32" width="10" height="86" fill="#e9d5ff"><animate attributeName="x" values="200;125;200" dur="4s" repeatCount="indefinite"/></rect>
    <g fill="#f0abfc">
      <circle cx="40" cy="50" r="4"><animate attributeName="cx" values="40;110;40" dur="1.6s" repeatCount="indefinite"/></circle>
      <circle cx="60" cy="100" r="4"><animate attributeName="cy" values="100;45;100" dur="1.2s" repeatCount="indefinite"/></circle>
      <circle cx="95" cy="70" r="4"><animate attributeName="cx" values="95;35;95" dur="1.4s" repeatCount="indefinite"/></circle>
      <circle cx="80" cy="85" r="4"><animate attributeName="cy" values="85;40;110;85" dur="1.8s" repeatCount="indefinite"/></circle></g>
    <text x="20" y="20" fill="#c084fc" font-family="Kanit" font-size="14">PV = nRT · V ลด → P เพิ่ม</text></svg>`,
  genetics: `<svg viewBox="0 0 240 150" font-family="Kanit" text-anchor="middle">
    <circle cx="70" cy="32" r="20" fill="#4ade80"/><text x="70" y="38" font-size="15" fill="#052e16">Rr</text>
    <text x="120" y="38" fill="#94a3b8" font-size="20">×</text>
    <circle cx="170" cy="32" r="20" fill="#4ade80"/><text x="170" y="38" font-size="15" fill="#052e16">Rr</text>
    <g stroke="rgba(255,255,255,.2)" stroke-dasharray="3 3"><line x1="70" y1="52" x2="45" y2="95"/><line x1="70" y1="52" x2="95" y2="95"/><line x1="170" y1="52" x2="145" y2="95"/><line x1="170" y1="52" x2="195" y2="95"/></g>
    <g><circle cx="45" cy="112" r="16" fill="#4ade80"><animate attributeName="r" values="0;16;16" keyTimes="0;.15;1" dur="4s" repeatCount="indefinite"/></circle><text x="45" y="117" font-size="12" fill="#052e16">RR</text></g>
    <g><circle cx="95" cy="112" r="16" fill="#4ade80"><animate attributeName="r" values="0;0;16;16" keyTimes="0;.1;.25;1" dur="4s" repeatCount="indefinite"/></circle><text x="95" y="117" font-size="12" fill="#052e16">Rr</text></g>
    <g><circle cx="145" cy="112" r="16" fill="#4ade80"><animate attributeName="r" values="0;0;16;16" keyTimes="0;.2;.35;1" dur="4s" repeatCount="indefinite"/></circle><text x="145" y="117" font-size="12" fill="#052e16">Rr</text></g>
    <g><circle cx="195" cy="112" r="16" fill="#facc15"><animate attributeName="r" values="0;0;16;16" keyTimes="0;.3;.45;1" dur="4s" repeatCount="indefinite"/></circle><text x="195" y="117" font-size="12" fill="#422006">rr</text></g>
    <text x="120" y="146" fill="#94a3b8" font-size="11">กลม : ย่น = 3 : 1</text></svg>`,
  popgen: (() => {
    let s = '<svg viewBox="0 0 240 150">';
    for (let i = 0; i < 40; i++) {
      const x = 22 + (i % 10) * 22, y = 22 + Math.floor(i / 10) * 25, r = Math.random();
      const c = r < .49 ? '#4ade80' : r < .91 ? '#a3e635' : '#facc15';
      s += `<circle cx="${x}" cy="${y}" r="8" fill="${c}"><animate attributeName="r" values="8;5.5;8" dur="${(2 + Math.random() * 2).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
    }
    return s + `<text x="20" y="128" fill="#94a3b8" font-family="Kanit" font-size="11">🟢 AA (p²)  🟩 Aa (2pq)  🟡 aa (q²)</text>
      <text x="20" y="146" fill="#4ade80" font-family="Kanit" font-size="13">p² + 2pq + q² = 1</text></svg>`;
  })()
};

/* ---------- บทเรียน ---------- */
const LESSONS = [
/* ================= ฟิสิกส์ ================= */
{
  id: 'kinematics', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'การเคลื่อนที่แนวตรง', illus: 'motion',
  summary: 'ปริมาณที่ใช้บอกการเคลื่อนที่ ความเร็ว ความเร่ง และสมการการเคลื่อนที่ด้วยความเร่งคงตัว',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. ปริมาณสเกลาร์และปริมาณเวกเตอร์</h4>
    <p><b>สเกลาร์</b> มีแต่ขนาด เช่น ระยะทาง อัตราเร็ว เวลา มวล · <b>เวกเตอร์</b> มีทั้งขนาดและทิศทาง เช่น การกระจัด ความเร็ว ความเร่ง แรง</p>
    <h4>2. ระยะทาง กับ การกระจัด</h4>
    <p>ระยะทาง = ความยาวตามเส้นทางที่เคลื่อนที่จริง · การกระจัด = เวกเตอร์จากจุดเริ่มต้นถึงจุดสุดท้าย เช่น วิ่งรอบสนาม 1 รอบ ระยะทาง 400 m แต่การกระจัด = 0</p>
    <h4>3. ความเร็วและความเร่ง</h4>
    <p>ความเร็ว v = Δs/Δt (m/s) · ความเร่ง a = Δv/Δt (m/s²) ถ้า a มีทิศตรงข้ามกับ v วัตถุจะเคลื่อนที่ช้าลง</p>
    <h4>4. สมการการเคลื่อนที่ด้วยความเร่งคงตัว</h4>
    <div class="formula-grid">
      <div class="formula-box">v = u + at</div><div class="formula-box">s = ((u + v)/2)·t</div>
      <div class="formula-box">s = ut + 0.5at²</div><div class="formula-box">v² = u² + 2as</div></div>
    <p>u = ความเร็วต้น, v = ความเร็วปลาย, a = ความเร่ง, s = การกระจัด, t = เวลา</p>
    <h4>5. การตกแบบเสรี</h4>
    <p>วัตถุที่เคลื่อนที่ภายใต้แรงโน้มถ่วงเพียงแรงเดียว มีความเร่ง g ≈ 9.8 m/s² (โจทย์มักใช้ 10 m/s²) มีทิศลงเสมอ</p>`,
  keypoints: ['ระยะทาง ≥ ขนาดของการกระจัดเสมอ', 'ความชันกราฟ s–t = ความเร็ว · ความชันกราฟ v–t = ความเร่ง', 'พื้นที่ใต้กราฟ v–t = การกระจัด', 'สมการทั้ง 4 ใช้ได้เฉพาะกรณีความเร่งคงตัว'],
  example: {
    q: 'รถยนต์เริ่มเคลื่อนที่จากหยุดนิ่งด้วยความเร่งคงตัว 2 m/s² เป็นเวลา 5 วินาที จงหาความเร็วและระยะทางที่ได้',
    steps: ['โจทย์ให้: u = 0 m/s (เริ่มจากหยุดนิ่ง), a = 2 m/s², t = 5 s', 'หาความเร็ว: v = u + at = 0 + (2)(5) = <b>10 m/s</b>', 'หาระยะทาง: s = ut + 0.5at² = 0 + 0.5(2)(5)² = <b>25 m</b>', 'ตรวจสอบ: v² = u² + 2as → 100 = 0 + 2(2)(25) = 100 ✓'],
    answer: 'ความเร็ว 10 m/s และระยะทาง 25 m'
  },
  formula: {
    display: 's = ut + 0.5at²  และ  v = u + at', chartVar: 't', chartLabel: 'กราฟ s–t',
    vars: [
      { k: 'u', label: 'ความเร็วต้น', unit: 'm/s', min: 0, max: 30, step: 1, val: 5 },
      { k: 'a', label: 'ความเร่ง', unit: 'm/s²', min: -5, max: 5, step: 0.5, val: 2 },
      { k: 't', label: 'เวลา', unit: 's', min: 0, max: 10, step: 0.5, val: 3 }],
    calc: ({ u, a, t }) => {
      const v = u + a * t, s = u * t + 0.5 * a * t * t;
      let ins;
      if (a === 0) ins = 'a = 0 → ความเร็วคงที่ ระยะทางเพิ่มขึ้นแบบเส้นตรง (s = ut)';
      else if (a > 0) ins = 'ความเร่งเป็นบวก วัตถุเร็วขึ้นเรื่อย ๆ กราฟ s–t จึงโค้งหงายขึ้น (พาราโบลา) เพราะมีพจน์ t²';
      else if (v < 0) ins = `ความเร็วติดลบ (${fmt(v)} m/s) แปลว่าวัตถุหยุดแล้ว<b>เคลื่อนที่ย้อนกลับ</b> โดยหยุดนิ่งชั่วขณะที่ t = ${fmt(-u / a)} s`;
      else ins = `ความเร่งเป็นลบ วัตถุกำลังชะลอตัว และจะหยุดที่ t = ${fmt(-u / a)} s`;
      return { label: 'การกระจัด s', num: s, unit: 'm',
        steps: ['s = ut + 0.5at²', `s = (${u})(${t}) + 0.5(${a})(${t})²`, `s = ${fmt(u * t)} + ${fmt(0.5 * a * t * t)}`, `s = <b>${fmt(s)} m</b>`],
        extra: [`v = u + at = ${fmt(v)} m/s`], insight: ins };
    }
  },
  quiz: [
    { q: 'ปล่อยวัตถุให้ตกแบบเสรีจากหยุดนิ่ง เมื่อเวลาผ่านไป 2 s วัตถุมีความเร็วเท่าใด (g = 10 m/s²)', c: ['10 m/s', '20 m/s', '30 m/s', '40 m/s'], a: 1, e: 'v = u + gt = 0 + 10(2) = 20 m/s' },
    { q: 'ข้อใดเป็นปริมาณเวกเตอร์', c: ['ระยะทาง', 'อัตราเร็ว', 'การกระจัด', 'เวลา'], a: 2, e: 'การกระจัดมีทั้งขนาดและทิศทาง จึงเป็นเวกเตอร์' },
    { q: 'รถวิ่งด้วยความเร็ว 20 m/s แล้วเบรกจนหยุดในเวลา 4 s ความเร่งของรถเป็นเท่าใด', c: ['5 m/s²', '−5 m/s²', '−4 m/s²', '−80 m/s²'], a: 1, e: 'a = (v − u)/t = (0 − 20)/4 = −5 m/s² (เครื่องหมายลบ = ชะลอตัว)' }]
},
{
  id: 'newton', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'แรงและกฎการเคลื่อนที่', illus: 'force',
  summary: 'กฎการเคลื่อนที่ 3 ข้อของนิวตัน น้ำหนัก และแรงเสียดทาน',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>กฎข้อที่ 1 (กฎความเฉื่อย)</h4>
    <p>วัตถุจะรักษาสภาพหยุดนิ่ง หรือเคลื่อนที่ด้วยความเร็วคงตัว ถ้าแรงลัพธ์ที่กระทำต่อวัตถุเป็นศูนย์</p>
    <h4>กฎข้อที่ 2</h4>
    <div class="formula-box">ΣF = ma</div>
    <p>ความเร่งแปรผันตรงกับแรงลัพธ์ และแปรผกผันกับมวล ทิศของความเร่งตรงกับทิศของแรงลัพธ์</p>
    <h4>กฎข้อที่ 3 (กิริยา–ปฏิกิริยา)</h4>
    <p>ทุกแรงกิริยาย่อมมีแรงปฏิกิริยาที่มีขนาดเท่ากัน ทิศตรงข้าม และ<b>กระทำต่อวัตถุคนละก้อน</b></p>
    <h4>น้ำหนักและแรงเสียดทาน</h4>
    <div class="formula-grid"><div class="formula-box">W = mg</div><div class="formula-box">f = μN</div></div>
    <p>แรงเสียดทานสถิตสูงสุดมีค่ามากกว่าแรงเสียดทานจลน์ (μs > μk) จึงต้องออกแรงมากกว่าตอนเริ่มดันวัตถุ</p>`,
  keypoints: ['มวลไม่เปลี่ยนตามสถานที่ แต่น้ำหนักเปลี่ยนตามค่า g', 'แรงคู่กิริยา–ปฏิกิริยาไม่หักล้างกัน เพราะกระทำต่อวัตถุต่างกัน', 'เขียนแผนภาพวัตถุอิสระ (Free-body diagram) ก่อนคำนวณทุกครั้ง', '1 N = 1 kg·m/s²'],
  example: {
    q: 'กล่องมวล 10 kg ถูกดึงด้วยแรง 50 N ในแนวราบ บนพื้นที่มีสัมประสิทธิ์ความเสียดทานจลน์ 0.2 จงหาความเร่ง (g = 10 m/s²)',
    steps: ['แรงปฏิกิริยาตั้งฉาก N = mg = 10 × 10 = 100 N', 'แรงเสียดทาน f = μN = 0.2 × 100 = 20 N', 'แรงลัพธ์ ΣF = 50 − 20 = 30 N', 'a = ΣF/m = 30/10 = <b>3 m/s²</b>'],
    answer: 'ความเร่ง 3 m/s² ในทิศของแรงดึง'
  },
  formula: {
    display: 'a = (F − μmg) / m', chartVar: 'F', chartLabel: 'กราฟ a–F',
    vars: [
      { k: 'F', label: 'แรงดึง', unit: 'N', min: 0, max: 200, step: 5, val: 50 },
      { k: 'm', label: 'มวล', unit: 'kg', min: 1, max: 50, step: 1, val: 10 },
      { k: 'mu', label: 'สัมประสิทธิ์ความเสียดทาน μ', unit: '', min: 0, max: 1, step: 0.05, val: 0.2 }],
    calc: ({ F, m, mu }) => {
      const f = mu * m * 9.8, net = F - f, a = net > 0 ? net / m : 0;
      const ins = net <= 0 ? 'แรงดึงยังไม่ชนะแรงเสียดทาน กล่องจึงอยู่นิ่ง (a = 0) เป็นไปตามกฎข้อที่ 1'
        : mu === 0 ? 'ไม่มีแรงเสียดทาน แรงทั้งหมดใช้เร่งวัตถุ → a = F/m'
        : 'ลองเพิ่มมวล m แล้วดู: ความเร่งลดลง 2 ทาง คือ a ∝ 1/m และแรงเสียดทานก็เพิ่มขึ้นตามน้ำหนัก';
      return { label: 'ความเร่ง a', num: a, unit: 'm/s²',
        steps: [`f = μmg = (${mu})(${m})(9.8) = ${fmt(f)} N`,
          net > 0 ? `ΣF = F − f = ${F} − ${fmt(f)} = ${fmt(net)} N` : `F (${F} N) ≤ f (${fmt(f)} N) → ΣF = 0`,
          `a = ΣF / m = <b>${fmt(a)} m/s²</b>`],
        extra: [`น้ำหนัก W = ${fmt(m * 9.8)} N`, `แรงเสียดทาน ${fmt(f)} N`], insight: ins };
    }
  },
  quiz: [
    { q: 'แรงลัพธ์ 20 N กระทำต่อวัตถุมวล 4 kg วัตถุจะมีความเร่งเท่าใด', c: ['4 m/s²', '5 m/s²', '16 m/s²', '80 m/s²'], a: 1, e: 'a = F/m = 20/4 = 5 m/s²' },
    { q: 'เมื่อผลักกำแพง กำแพงจะผลักเรากลับด้วยแรงขนาดเท่ากัน เป็นไปตามกฎข้อใด', c: ['กฎข้อที่ 1', 'กฎข้อที่ 2', 'กฎข้อที่ 3', 'กฎแรงโน้มถ่วง'], a: 2, e: 'กฎข้อที่ 3: แรงกิริยาและแรงปฏิกิริยามีขนาดเท่ากัน ทิศตรงข้าม' },
    { q: 'วัตถุมวล 2 kg บนดวงจันทร์ (g = 1.6 m/s²) มีน้ำหนักเท่าใด', c: ['2 N', '3.2 N', '19.6 N', '1.6 N'], a: 1, e: 'W = mg = 2 × 1.6 = 3.2 N ส่วนมวลยังคงเป็น 2 kg' }]
},
{
  id: 'shm', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย', illus: 'shm',
  summary: 'ลูกตุ้มอย่างง่าย และระบบมวล-สปริง คาบ ความถี่ พลังงาน และเฟสเซอร์',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. นิยาม SHM</h4>
    <p>การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย (SHM) คือ การเคลื่อนที่ไป-กลับรอบตำแหน่งสมดุล โดยมีแรงดึงกลับแปรผันตรงกับระยะขจัดและทิศเข้าหาสมดุล <b>F = −kx</b> ทำให้ได้ <b>a = −ω²x</b> โดย ω = √(k/m) หรือ ω = √(g/L)</p>
    <h4>2. สมการการเคลื่อนที่</h4>
    <div class="formula-grid">
      <div class="formula-box">x = A cos(ωt + φ)</div><div class="formula-box">v = −Aω sin(ωt + φ)</div>
      <div class="formula-box">a = −Aω² cos(ωt + φ) = −ω²x</div><div class="formula-box">T = 2π/ω = 2π√(m/k)</div></div>
    <p>A = แอมพลิจูด (ระยะขจัดสูงสุด) · ω = ความถี่เชิงมุม (rad/s) · φ = เฟสเริ่มต้น · T = คาบ (s)</p>
    <h4>3. ลูกตุ้มอย่างง่าย</h4>
    <p>สำหรับมุมเล็ก (θ ≤ 10°) sin θ ≈ θ ได้ <b>T = 2π√(L/g)</b> คาบไม่ขึ้นกับมวลและแอมพลิจูด (ในกรณีอุดมคติ)</p>
    <h4>4. พลังงานใน SHM</h4>
    <p>พลังงานศักย์ <b>U = 0.5kx²</b> · พลังงานจลน์ <b>K = 0.5mv²</b> · พลังงานกลรวม <b>E = 0.5kA²</b> คงตัว (เมื่อไม่มีแรงต้าน)</p>
    <h4>5. การหมดตัวและแรงขับ</h4>
    <p>มีแรงต้าน F<sub>d</sub> = −bv แอมพลิจูดลดลงแบบ exponential คาบเพิ่มขึ้นเล็กน้อย T<sub>d</sub> = 2π/√(ω² − (b/2m)²)</p>`,
  keypoints: ['F = −kx เป็นสมการกำหนด SHM ทั้งสปริงและลูกตุ้ม (มุมเล็ก)', 'ที่ x = 0: v = max, a = 0, K = max · ที่ x = ±A: v = 0, a = max, U = max', 'คาบ T ไม่ขึ้นกับแอมพลิจูด A (isochronism) · คาบสปริงขึ้นกับ √m · คาบลูกตุ้มขึ้นกับ √L', 'เฟสเซอร์: จุดหมุนบนวงกลมรัศมี A ด้วย ω คงตัว ให้เงาบนแกนเป็น SHM'],
  example: {
    q: 'ลูกตุ้มความยาว 1 m บนโลก (g = 9.8 m/s²) โยนจากมุม 5° จงหาคาบ และความถี่',
    steps: ['T = 2π√(L/g) = 2π√(1/9.8) = <b>2.01 s</b>', 'f = 1/T = 1/2.01 = <b>0.498 Hz</b>', 'ω = 2πf = √(g/L) = √9.8 = <b>3.13 rad/s</b>'],
    answer: 'คาบ 2.01 s ความถี่ 0.498 Hz'
  },
  formula: {
    display: 'T = 2π√(m/k)  หรือ  T = 2π√(L/g)', chartVar: 'm', chartLabel: 'กราฟ T–m (สปริง)',
    vars: [
      { k: 'm', label: 'มวล', unit: 'kg', min: 0.1, max: 5, step: 0.1, val: 1 },
      { k: 'k', label: 'ค่าคงที่สปริง k', unit: 'N/m', min: 10, max: 200, step: 5, val: 50 },
      { k: 'L', label: 'ความยาวเชือก L', unit: 'm', min: 0.2, max: 3, step: 0.1, val: 1 },
      { k: 'g', label: 'ความเร่งโน้มถ่วง g', unit: 'm/s²', min: 1.6, max: 25, step: 0.1, val: 9.8 }],
    calc: ({ m, k, L, g }) => {
      const wS = Math.sqrt(k / m), wP = Math.sqrt(g / L), TS = 2 * Math.PI / wS, TP = 2 * Math.PI / wP;
      return { label: 'คาบ T (สปริง)', num: TS, unit: 's',
        steps: ['ω = √(k/m) = √(' + k + '/' + m + ') = ' + fmt(wS) + ' rad/s', 'T = 2π/ω = ' + fmt(TS) + ' s', 'คาบลูกตุ้ม T = 2π√(L/g) = ' + fmt(TP) + ' s'],
        extra: ['f (สปริง) = ' + fmt(1/TS, 3) + ' Hz', 'f (ลูกตุ้ม) = ' + fmt(1/TP, 3) + ' Hz'],
        insight: 'เพิ่ม m คาบสปริงจะยาวขึ้น (T ∝ √m) · เพิ่ม k คาบจะสั้นลง (T ∝ 1/√k) · คาบลูกตุ้มขึ้นกับ L และ g เท่านั้น' };
    }
  },
  quiz: [
    { q: 'ระบบมวล-สปริง m = 0.5 kg, k = 200 N/m คาบ T เท่าใด', c: ['0.31 s', '0.44 s', '0.63 s', '0.89 s'], a: 0, e: 'T = 2π√(0.5/200) = 2π√0.0025 = 2π(0.05) ≈ 0.31 s' },
    { q: 'ข้อใดไม่ทำให้คาบลูกตุ้มเปลี่ยน (มุมเล็ก ไม่มีแรงต้าน)', c: ['เปลี่ยนความยาวเชือก', 'เปลี่ยนมวลลูกตุ้ม', 'เปลี่ยน g', 'โยนจากมุมที่ต่างกัน'], a: 1, e: 'T = 2π√(L/g) ไม่ขึ้นกับ m และ A (มุมเล็ก)' },
    { q: 'SHM แอมพลิจูด 0.2 m, ω = 5 rad/s ความเร่งสูงสุดเท่าใด', c: ['1 m/s²', '2.5 m/s²', '5 m/s²', '10 m/s²'], a: 2, e: 'a_max = Aω² = 0.2 × 25 = 5 m/s²' }]
},
{
  id: 'projectile', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'การเคลื่อนที่โพรเจกไทล์', illus: 'projectile',
  summary: 'การยิงวัตถุในแนวโค้งโพรเบิลลอยด์ แยกแกน x และ y ระยะตก ความสูงสุด เวลาบิน',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. แยกการเคลื่อนที่ 2 แกน</h4>
    <p>แกน x: ความเร็วคงที่ v<sub>x</sub> = u cos θ · แกน y: ตกเสรี v<sub>y</sub> = u sin θ − gt · a<sub>y</sub> = −g</p>
    <h4>2. สมการสำคัญ</h4>
    <div class="formula-grid">
      <div class="formula-box">x = (u cos θ)t</div><div class="formula-box">y = (u sin θ)t − 0.5gt²</div>
      <div class="formula-box">v<sub>y</sub> = u sin θ − gt</div><div class="formula-box">v² = u² − 2gy</div></div>
    <h4>3. ปริมาณเฉพาะของโพรเจกไทล์</h4>
    <div class="formula-grid">
      <div class="formula-box">เวลาบิน T = 2u sin θ / g</div><div class="formula-box">ความสูงสุด H = u² sin²θ / 2g</div>
      <div class="formula-box">ระยะตก R = u² sin 2θ / g</div><div class="formula-box">สมการโค้ง y = x tan θ − gx²/(2u² cos²θ)</div></div>
    <p>R สูงสุดที่ θ = 45° (ถ้าไม่มีแรงต้านอากาศ) · มุมคู่ (θ และ 90°−θ) ให้ R เท่ากัน</p>
    <h4>4. มีแรงต้านอากาศ</h4>
    <p>ระยะตกสั้นลง ความสูงลดลง โค้งไม่เป็นพาราโบล่าสมมาตร วัตถุตกแนวดิ่งสุดท้ายด้วยความเร็วปลาย</p>`,
  keypoints: ['แยกแกน x (v คงที่) และแกน y (a = −g) คิดแยกกัน · เวลา t เท่ากันทั้ง 2 แกน', 'ที่จุดสูงสุด v<sub>y</sub> = 0 แต่ v<sub>x</sub> ไม่เป็นศูนย์ · a = g ลงตลอด (แม้ที่ยอด)', 'มุม 45° ให้ระยะตกไกลสุด · มุมคู่ให้ระยะตกเท่ากัน', 'ความเร็วขณะถึงพื้น มีขนาดเท่าความเร็วเริ่มต้น (ไม่มีแรงต้าน)'],
  example: {
    q: 'ยิงลูกบอล u = 20 m/s, θ = 30° จงหา R, H, T (g = 10 m/s²)',
    steps: ['u<sub>x</sub> = 20 cos 30° = 17.32 m/s, u<sub>y</sub> = 20 sin 30° = 10 m/s', 'T = 2u<sub>y</sub>/g = 20/10 = <b>2 s</b>', 'H = u² sin²θ / 2g = 400 × 0.25 / 20 = <b>5 m</b>', 'R = u² sin 60° / g = 400 × 0.866 / 10 = <b>34.6 m</b>'],
    answer: 'R = 34.6 m, H = 5 m, T = 2 s'
  },
  formula: {
    display: 'R = u² sin 2θ / g', chartVar: 'theta', chartLabel: 'กราฟ R–θ',
    vars: [
      { k: 'u', label: 'ความเร็วเริ่มต้น u', unit: 'm/s', min: 5, max: 50, step: 1, val: 20 },
      { k: 'theta', label: 'มุมยิง θ', unit: '°', min: 0, max: 90, step: 1, val: 45 },
      { k: 'g', label: 'ความเร่งโน้มถ่วง g', unit: 'm/s²', min: 1.6, max: 25, step: 0.1, val: 9.8 }],
    calc: ({ u, theta, g }) => {
      const th = theta * Math.PI / 180, ux = u * Math.cos(th), uy = u * Math.sin(th);
      const T = 2 * uy / g, H = uy * uy / (2 * g), R = u * u * Math.sin(2 * th) / g;
      return { label: 'ระยะตก R', num: R, unit: 'm',
        steps: ['u<sub>y</sub> = u sin θ = ' + fmt(uy) + ' m/s', 'T = 2u<sub>y</sub>/g = ' + fmt(T) + ' s', 'H = u² sin²θ / 2g = ' + fmt(H) + ' m', 'R = u² sin 2θ / g = ' + fmt(R) + ' m'],
        extra: ['u<sub>x</sub> = ' + fmt(ux) + ' m/s', 'v สูงสุด = ' + fmt(u) + ' m/s'],
        insight: 'มุม 45° ให้ R สูงสุด · มุมคู่ (เช่น 30° และ 60°) ให้ R เท่ากัน · แรงต้านอากาศจะทำให้ R สั้นลงและมุมสูงสุดน้อยกว่า 45°' };
    }
  },
  quiz: [
    { q: 'ยิงวัตถุ u = 30 m/s, θ = 60° ระยะตกเท่าใด (g = 10)', c: ['45 m', '77.9 m', '90 m', '135 m'], a: 1, e: 'R = 900 × sin 120° / 10 = 90 × 0.866 = 77.9 m (เท่ากับมุม 30°)' },
    { q: 'ข้อใดเกี่ยวกับความเร็วที่จุดสูงสุดของโพรเจกไทล์', c: ['เป็นศูนย์', 'เท่ากับ u cos θ', 'เท่ากับ u sin θ', 'เท่ากับ u'], a: 1, e: 'ที่ยอด v<sub>y</sub> = 0, v<sub>x</sub> = u cos θ คงที่ ดังนั้น v = u cos θ' },
    { q: 'มีแรงต้านอากาศ มุมยิงให้ระยะตกไกลสุดจะเป็นอย่างไร', c: ['เท่า 45°', 'มากกว่า 45°', 'น้อยกว่า 45°', 'ขึ้นกับมวล'], a: 2, e: 'แรงต้านลดส่วนแนวดิ่งมากกว่า ทำให้มุมเหมาะสมน้อยกว่า 45°' }]
},
{
  id: 'energy', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'งานและพลังงาน', illus: 'energy',
  summary: 'งานของแรง พลังงานจลน์ พลังงานศักย์ กฎการรักษาพลังงาน พลังงาน',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. งานของแรง</h4>
    <p><b>W = F·s cos θ = F<sub>∥</sub> s</b> · งานเป็นสเกลาร์ หน่วย J · แรงตั้งฉากกับการกระจัดทำงานเป็นศูนย์</p>
    <h4>2. พลังงานจลน์และพลังงานศักย์</h4>
    <div class="formula-grid">
      <div class="formula-box">K = 0.5mv²</div><div class="formula-box">U<sub>g</sub> = mgh</div>
      <div class="formula-box">U<sub>s</sub> = 0.5kx²</div><div class="formula-box">W = ΔK</div></div>
    <h4>3. กฎการรักษาพลังงานกล</h4>
    <p>เมื่อมีแรงอนุรักษ์อย่างเดียว (ไม่มีแรงต้าน/เสียดทาน) <b>K + U = คงที่</b></p>
    <p>มีแรงไม่อนุรักษ์ (เช่น แรงเสียดทาน): <b>K<sub>f</sub> + U<sub>f</sub> = K<sub>i</sub> + U<sub>i</sub> + W<sub>nc</sub></b></p>
    <h4>4. พลังงาน (Power)</h4>
    <p><b>P = W/t = F·v</b> · หน่วย W (วัตต์) · 1 hp = 746 W</p>`,
  keypoints: ['งาน = พลังงานที่ถ่ายโอน · แรงตั้งฉากกับการเคลื่อนที่ทำงานเป็น 0', 'กฎ work-energy: W<sub>สุทธิ</sub> = ΔK', 'พลังงานกล E = K + U คงที่เมื่อไม่มีแรงเสียดทาน/ต้าน', 'พลังงาน = อัตราการทำงาน · P = Fv cos θ'],
  example: {
    q: 'กล่อง 5 kg ถูกดึงขึ้นรางเอียง 30° ด้วยแรง 50 N ขนานกับราง ระยะ 10 m μ = 0.2 หางานของทุกแรง (g = 10)',
    steps: ['W<sub>F</sub> = 50 × 10 = 500 J', 'W<sub>g</sub> = −mg sin 30° × 10 = −250 J', 'N = mg cos 30° = 43.3 N, f = 8.66 N, W<sub>f</sub> = −86.6 J', 'W<sub>สุทธิ</sub> = 500 − 250 − 86.6 = 163.4 J = ΔK'],
    answer: 'W<sub>F</sub> = 500 J, W<sub>g</sub> = −250 J, W<sub>f</sub> = −86.6 J, W<sub>สุทธิ</sub> = 163.4 J'
  },
  formula: {
    display: 'K = 0.5mv²,  U = mgh,  E = K + U', chartVar: 'h', chartLabel: 'กราฟ U–h',
    vars: [
      { k: 'm', label: 'มวล', unit: 'kg', min: 0.5, max: 10, step: 0.5, val: 2 },
      { k: 'v', label: 'ความเร็ว', unit: 'm/s', min: 0, max: 20, step: 1, val: 5 },
      { k: 'h', label: 'ความสูง h', unit: 'm', min: 0, max: 20, step: 1, val: 10 }],
    calc: ({ m, v, h }) => {
      const K = 0.5 * m * v * v, U = m * 9.8 * h, E = K + U;
      return { label: 'พลังงานกล E', num: E, unit: 'J',
        steps: ['K = 0.5mv² = 0.5 × ' + m + ' × ' + v + '² = ' + fmt(K) + ' J', 'U = mgh = ' + m + ' × 9.8 × ' + h + ' = ' + fmt(U) + ' J', 'E = K + U = ' + fmt(E) + ' J'],
        extra: ['P = Fv (ถ้ารู้แรงและความเร็ว)'],
        insight: 'K ขึ้นกับ v² (เพิ่ม v 2 เท่า → K เพิ่ม 4 เท่า) · U ขึ้นกับ h เส้นตรง · รวม E คงที่เมื่อไม่มีแรงเสียดทาน' };
    }
  },
  quiz: [
    { q: 'วัตถุ 2 kg โยนขึ้น v = 10 m/s พลังงานจลน์เริ่มต้นเท่าใด', c: ['10 J', '50 J', '100 J', '200 J'], a: 2, e: 'K = 0.5 × 2 × 10² = 100 J' },
    { q: 'กล่องเลื่อนลงรางลื่น ระยะ 5 m มวล 3 kg มุม 30° งานของแรงโน้มถ่วง (g = 10)', c: ['75 J', '150 J', '7.5 J', '750 J'], a: 0, e: 'W = mgh = mg(s sin θ) = 3 × 10 × (5 × 0.5) = 75 J' },
    { q: 'เครื่องยนต์กำลัง 2 hp ทำงานได้กี่ J ใน 10 s', c: ['14920 J', '7460 J', '1492 J', '74600 J'], a: 0, e: 'P = 2 × 746 = 1492 W, W = Pt = 1492 × 10 = 14920 J' }]
},
{
  id: 'momentum', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'โมเมนตัมและการชน', illus: 'momentum',
  summary: 'โมเมนตัม การดล (Impulse) การชนยืดหยุ่นและไม่ยืดหยุ่น การรักษาโมเมนตัม',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. โมเมนตัมและการดล</h4>
    <p><b>p = mv</b> (kg·m/s) · <b>J = FΔt = Δp</b> · การดล = พื้นที่ใต้กราฟ F–t</p>
    <h4>2. กฎการรักษาโมเมนตัม</h4>
    <p>ระบบปิด (ไม่มีแรงภายนอก): <b>Σp<sub>เริ่มต้น</sub> = Σp<sub>ปลาย</sub></b> · m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'</p>
    <h4>3. การชนแบบต่าง ๆ</h4>
    <ul><li><b>ชนยืดหยุ่น (Elastic):</b> รักษาทั้ง p และ K → v1' = ((m1-m2)v1 + 2m2v2)/(m1+m2), v2' = ((m2-m1)v2 + 2m1v1)/(m1+m2)</li>
    <li><b>ชนไม่ยืดหยุ่น (Inelastic):</b> รักษา p เท่านั้น K ลดลง · ชนติดกัน (Perfectly inelastic): v' = (m1v1 + m2v2)/(m1+m2)</li></ul>
    <h4>4. การชน 2 มิติ</h4>
    <p>แยกแกน x และ y: p<sub>xi</sub> = p<sub>xf</sub>, p<sub>yi</sub> = p<sub>yf</sub> · มุมการกระจายขึ้นกับค่าพารามิเตอร์ impact parameter</p>`,
  keypoints: ['โมเมนตัมเป็นเวกเตอร์ รักษาได้ทั้งขนาดและทิศทาง · แรงภายในระบบไม่เปลี่ยนโมเมนตัมรวม', 'J = Δp = F<sub>เฉลี่ย</sub>Δt · การชนเวลาสั้นแรงใหญ่ ใช้การดลคิดสะดวกกว่า', 'ชนยืดหยุ่น: K คงที่ · ชนไม่ยืดหยุ่น: K ไม่คงที่ (กลายเป็นความร้อน เสียง)', 'ชนติดกัน: v สุดท้ายเท่ากัน · ชนหัว-หัวยืดหยุ่น m₁=m₂: v1\'=v2, v2\'=v1 (แลกความเร็ว)'],
  example: {
    q: 'รถ A มวล 1000 kg วิ่ง 20 m/s ชนรถ B มวล 1500 kg หยุดนิ่ง แล้วติดกัน จงหาความเร็วหลังชน',
    steps: ['p<sub>เริ่มต้น</sub> = 1000 × 20 + 1500 × 0 = 20000 kg·m/s', 'm<sub>รวม</sub> = 2500 kg, v\' = p/m = 20000/2500 = <b>8 m/s</b>', 'K<sub>เริ่มต้น</sub> = 0.5×1000×20² = 200 kJ, K<sub>ปลาย</sub> = 0.5×2500×8² = 80 kJ (สูญเสีย 120 kJ)'],
    answer: 'ความเร็วหลังชน 8 m/s (ชนไม่ยืดหยุ่นติดกัน)'
  },
  formula: {
    display: 'p = mv,  J = FΔt = Δp,  m1v1 + m2v2 = m1v1\' + m2v2\'', chartVar: 'm1', chartLabel: 'กราฟ v\'–m₁',
    vars: [
      { k: 'm1', label: 'มวลวัตถุ 1', unit: 'kg', min: 1, max: 10, step: 1, val: 2 },
      { k: 'm2', label: 'มวลวัตถุ 2', unit: 'kg', min: 1, max: 10, step: 1, val: 3 },
      { k: 'v1', label: 'ความเร็วเริ่มต้น v₁', unit: 'm/s', min: -10, max: 10, step: 1, val: 5 },
      { k: 'v2', label: 'ความเร็วเริ่มต้น v₂', unit: 'm/s', min: -10, max: 10, step: 1, val: 0 }],
    calc: ({ m1, m2, v1, v2 }) => {
      const pTot = m1 * v1 + m2 * v2, vf = pTot / (m1 + m2);
      const v1e = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2), v2e = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
      const Kf_el = 0.5 * m1 * v1e * v1e + 0.5 * m2 * v2e * v2e, Kf_inel = 0.5 * (m1 + m2) * vf * vf;
      return { label: 'v\' (ชนติดกัน)', num: vf, unit: 'm/s',
        steps: ['p<sub>รวม</sub> = m₁v₁ + m₂v₂ = ' + fmt(pTot) + ' kg·m/s', 'v\' = p/(m₁+m₂) = ' + fmt(vf) + ' m/s', 'ชนยืดหยุ่น: v₁\' = ' + fmt(v1e) + ', v₂\' = ' + fmt(v2e)],
        extra: ['K สุดท้าย (ติดกัน) = ' + fmt(Kf_inel) + ' J', 'K สุดท้าย (ยืดหยุ่น) = ' + fmt(Kf_el) + ' J'],
        insight: 'ชนติดกันสูญเสีย K มากที่สุด · ชนยืดหยุ่น m₁=m₂ แลกความเร็วกัน · แรงภายนอก = 0 → p คงที่เสมอ' };
    }
  },
  quiz: [
    { q: 'ลูกบอล 0.2 kg โยนชิ้นผนัง v = 10 m/s แล้วกระเด้งกลับ −8 m/s การดลเท่าใด', c: ['0.4 N·s', '2 N·s', '3.6 N·s', '4 N·s'], a: 2, e: 'J = Δp = m(v\' − v) = 0.2 × (−8 − 10) = −3.6 N·s (ขนาด 3.6)' },
    { q: 'ชนยืดหยุ่นหัว-หัว m₁ = m₂, v₂ = 0 หลังชน v₁\' และ v₂\' เป็นอย่างไร', c: ['v₁\' = 0, v₂\' = v₁', 'v₁\' = v₁, v₂\' = 0', 'v₁\' = v₁/2, v₂\' = v₁/2', 'v₁\' = −v₁, v₂\' = 0'], a: 0, e: 'มวลเท่ากันชนยืดหยุ่นหัว-หัว จะแลกความเร็วกัน v₁\' = 0, v₂\' = v₁' },
    { q: 'ระบบปิด 2 วัตถุ พลังงานจลน์รวมลดลง โมเมนตัมจะเป็นอย่างไร', c: ['ลดลง', 'เพิ่มขึ้น', 'คงที่', 'เป็นศูนย์'], a: 2, e: 'โมเมนตัมรักษาเสมอในระบบปิด ไม่ว่าพลังงานจะสูญเสียหรือไม่' }]
},
{
  id: 'fluids', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'ของแข็งและของไหล', illus: 'fluids',
  summary: 'ความดันในของไหล อัตราไหล สมการความต่อเนื่อง ทฤษฎีเบอร์นูลลิ แรงลอย',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. ความดันในของไหล</h4>
    <p><b>P = P0 + ρgh</b> · ความดันเพิ่มตามความลึก · แรงดันกระทำทุกทิศ · หลักปาสกาล: ความดันส่งผ่านของไหลได้เท่ากันทุกทิศ</p>
    <h4>2. แรงลอย (Buoyant Force)</h4>
    <p><b>F<sub>b</sub> = ρVg</b> (น้ำหนักของไหลที่ถูกขับไล่) · วัตถุจม: F<sub>b</sub> = ρV<sub>วัตถุ</sub>g · วัตถุลอย: F<sub>b</sub> = mg</p>
    <h4>3. สมการความต่อเนื่อง</h4>
    <p>ของไหลไม่อัดตัวได้: <b>Q = A₁v₁ = A₂v₂ = คงที่</b> · ตรงที่แคบ → เร็วขึ้น</p>
    <h4>4. สมการเบอร์นูลลิ</h4>
    <p>ตามเส้นโค้งระบาย (streamline): <b>P + 0.5ρv² + ρgh = คงที่</b> · เร็วขึ้น → ดันลดลง (ผลลัพธ์: แรงดันลม, ปีกเครื่องบิน, วัดความเร็ว)</p>`,
  keypoints: ['ความดันเพิ่มตามความลึก P = P0 + ρgh · หน่วย Pa = N/m²', 'แรงลอย = น้ำหนักของไหลที่ถูกขับไล่ · จม: F<sub>b</sub> = ρVg, ลอย: F<sub>b</sub> = mg', 'สมการความต่อเนื่อง: A₁v₁ = A₂v₂ · ระดับเดียวกัน: P + 0.5ρv² = คงที่', 'เบอร์นูลลิ: v เร็ว → P ต่ำ (ปีกเครื่องบิน, ตัววัดความเร็ว Pitot tube)'],
  example: {
    q: 'ก้อนเหล็ก ρ = 7800 kg/m³ มวล 5 kg จมในน้ำ ρ = 1000 kg/m³ จงหาแรงลอยและน้ำหนักเหนื่อย (g = 10)',
    steps: ['V = m/ρ = 5/7800 = 6.41×10⁻⁴ m³', 'F<sub>b</sub> = ρ<sub>น้ำ</sub>Vg = 1000 × 6.41×10⁻⁴ × 10 = <b>6.41 N</b>', 'W = mg = 50 N, น้ำหนักเหนื่อย = W − F<sub>b</sub> = 50 − 6.41 = <b>43.59 N</b>'],
    answer: 'แรงลอย 6.41 N, น้ำหนักเหนื่อย 43.59 N'
  },
  formula: {
    display: 'P = P0 + ρgh,  F<sub>b</sub> = ρVg,  A₁v₁ = A₂v₂,  P + 0.5ρv² + ρgh = คงที่', chartVar: 'h', chartLabel: 'กราฟ P–h',
    vars: [
      { k: 'rho', label: 'ความหนาแน่น ρ', unit: 'kg/m³', min: 500, max: 15000, step: 100, val: 1000 },
      { k: 'h', label: 'ความลึก h', unit: 'm', min: 0, max: 50, step: 1, val: 10 },
      { k: 'A1', label: 'พื้นที่ตัดขวาง A₁', unit: 'm²', min: 0.001, max: 0.1, step: 0.001, val: 0.01 },
      { k: 'A2', label: 'พื้นที่ตัดขวาง A₂', unit: 'm²', min: 0.001, max: 0.1, step: 0.001, val: 0.005 }],
    calc: ({ rho, h, A1, A2 }) => {
      const P = 101325 + rho * 9.8 * h, v2 = 2; // v1 = 2 m/s assumed
      const v2c = 2 * A1 / A2;
      return { label: 'ความดัน P', num: P, unit: 'Pa',
        steps: ['P = P0 + ρgh = 101325 + ' + rho + ' × 9.8 × ' + h + ' = ' + fmt(P) + ' Pa', 'v₂ = v₁(A₁/A₂) = 2 × (' + A1 + '/' + A2 + ') = ' + fmt(v2c) + ' m/s'],
        extra: ['F<sub>b</sub> = ρVg (ขึ้นกับปริมาตรที่จม)'],
        insight: 'ความดันขึ้นกับความลึกและ ρ · ตัดขวางเล็กลง v เร็วขึ้น P ลดลง (เบอร์นูลลิ)' };
    }
  },
  quiz: [
    { q: 'ความดันที่ความลึก 10 m ในน้ำ (ρ = 1000 kg/m³, P0 = 1 atm)', c: ['101 kPa', '199 kPa', '201 kPa', '1013 kPa'], a: 1, e: 'P = 101325 + 1000×9.8×10 = 199325 Pa ≈ 199 kPa (gauge = 98 kPa)' },
    { q: 'ท่อแคบลงจาก A₁ = 10 cm² เป็น A₂ = 5 cm² v₁ = 2 m/s ค่า v₂ เท่าใด', c: ['1 m/s', '2 m/s', '4 m/s', '8 m/s'], a: 2, e: 'A₁v₁ = A₂v₂ → v₂ = v₁(A₁/A₂) = 2 × (10/5) = 4 m/s' },
    { q: 'ปีกเครื่องบินมีรูปร่างทำให้ลมไหลเหนือปีกเร็วกว่าใต้ปีก เกิดอะไรขึ้น', c: ['ความดันเหนือสูงกว่า', 'ความดันใต้สูงกว่า', 'ความดันเท่ากัน', 'ไม่มีผล'], a: 1, e: 'v เร็ว → P ต่ำ (เบอร์นูลลิ) ความดันใต้ปีกสูงกว่า → แรงยกขึ้น' }]
},
{
  id: 'modern', subject: 'physics', level: 'ม.5 · ฟิสิกส์ เล่ม 2', title: 'ธรรมชาติของฟิสิกส์', illus: 'modern',
  summary: 'ลักษณะคลื่นของสสาร เอฟเฟกต์โฟโตอิเล็กทริก โมเดลอะตอมของบอร์ สเปกตรัมไฮโดรเจน',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 2 (สสวท.)',
  content: `
    <h4>1. ลักษณะคลื่นของสสาร (de Broglie)</h4>
    <p><b>λ = h/p = h/mv</b> · สสารมีทั้งลักษณะอนุภาคและคลื่น · การแทรกสอดของอิเล็กตรอนยืนยันลักษณะคลื่น</p>
    <h4>2. เอฟเฟกต์โฟโตอิเล็กทริก</h4>
    <p>แสงเป็นอนุภาค (โฟตอน) พลังงาน <b>E = hf = hc/λ</b> · ฟังก์ชันงาน φ: พลังงานขั้นต่ำปลดอิเล็กตรอน · K<sub>max</sub> = hf − φ</p>
    <p>ความเข้มแสงเพิ่ม → จำนวนโฟตอนเพิ่ม → กระแสเพิ่ม · ความถี่เพิ่ม → พลังงานโฟตอนเพิ่ม → K<sub>max</sub> เพิ่ม</p>
    <h4>3. โมเดลอะตอมของบอร์</h4>
    <p>อิเล็กตรอนเดินวงโคจรที่กำหนด (ระดับพลังงาน) · mvr = n(h/2π) · ΔE = hf = E<sub>f</sub> − E<sub>i</sub></p>
    <h4>4. สเปกตรัมไฮโดรเจน</h4>
    <p>ซีรีส์ไลมัน (UV) n→1 · บัลเมอร์ (มองเห็น) n→2 · แพชเช่น (IR) n→3 · รีดแบร์ก: 1/λ = R(1/n<sub>f</sub>² − 1/n<sub>i</sub>²)</p>`,
  keypoints: ['λ = h/p = h/mv (de Broglie) · การแทรกสอดอิเล็กตรอน (Davisson-Germer)', 'K<sub>max</sub> = hf − φ · ไม่มีการปลดอิเล็กตรอนถ้า f < f0 = φ/h', 'บอร์: mvr = nħ · E<sub>n</sub> = −13.6/n² eV · ΔE = hf', 'ซีรีส์: ไลมัน n→1 (UV), บัลเมอร์ n→2 (Vis), แพชเช่น n→3 (IR)'],
  example: {
    q: 'แสงความถี่ 6×10¹⁴ Hz ส่องโลหะ φ = 2.0 eV จงหา K<sub>max</sub> ของอิเล็กตรอน (h = 4.14×10⁻¹⁵ eV·s)',
    steps: ['E<sub>โฟตอน</sub> = hf = 4.14×10⁻¹⁵ × 6×10¹⁴ = <b>2.484 eV</b>', 'K<sub>max</sub> = E − φ = 2.484 − 2.0 = <b>0.484 eV</b>', 'ความถี่ขั้นต่ำ f0 = φ/h = 2.0 / 4.14×10⁻¹⁵ = 4.83×10¹⁴ Hz'],
    answer: 'K<sub>max</sub> = 0.484 eV'
  },
  formula: {
    display: 'E = hf = hc/λ,  K<sub>max</sub> = hf − φ,  λ = h/p', chartVar: 'f', chartLabel: 'กราฟ K–f',
    vars: [
      { k: 'f', label: 'ความถี่แสง f', unit: '×10¹⁴ Hz', min: 3, max: 15, step: 1, val: 6 },
      { k: 'phi', label: 'ฟังก์ชันงาน φ', unit: 'eV', min: 1, max: 5, step: 0.1, val: 2 },
      { k: 'm', label: 'มวลอิเล็กตรอน (de Broglie)', unit: 'kg', min: 9.1e-31, max: 9.1e-31, step: 0, val: 9.11e-31 },
      { k: 'v', label: 'ความเร็วอิเล็กตรอน', unit: 'm/s', min: 1e5, max: 1e7, step: 1e5, val: 1e6 }],
    calc: ({ f, phi, m, v }) => {
      const h = 4.135667662e-15, E = h * f * 1e14, K = Math.max(0, E - phi), lambda = h / (m * v);
      return { label: 'K<sub>max</sub>', num: K, unit: 'eV',
        steps: ['E = hf = 4.14×10⁻¹⁵ × ' + f + '×10¹⁴ = ' + fmt(E, 3) + ' eV', 'K<sub>max</sub> = E − φ = ' + fmt(E, 3) + ' − ' + phi + ' = ' + fmt(K, 3) + ' eV', 'λ (de Broglie) = h/mv = ' + fmt(lambda * 1e10, 3) + ' Å'],
        extra: ['f0 = φ/h = ' + fmt(phi / 4.14, 3) + '×10¹⁴ Hz'],
        insight: 'K<sub>max</sub> แปรผันตรงกับ f (ความชัน = h) · ต่ำกว่า f₄ ไม่มีอิเล็กตรอนปลดออกเลย · de Broglie: mv ใหญ่ → λ เล็ก' };
    }
  },
  quiz: [
    { q: 'อิเล็กตรอนในอะตอมไฮโดรเจน n = 3 พลังงานเท่าใด', c: ['−1.51 eV', '−3.4 eV', '−13.6 eV', '−0.85 eV'], a: 0, e: 'E<sub>n</sub> = −13.6/n² = −13.6/9 = −1.51 eV' },
    { q: 'แสงสีเหลือง λ = 589 nm พลังงานโฟตอนเท่าใด (hc = 1240 eV·nm)', c: ['1.5 eV', '2.1 eV', '2.5 eV', '3.0 eV'], a: 1, e: 'E = hc/λ = 1240/589 ≈ 2.11 eV' },
    { q: 'ข้อใดอธิบายเอฟเฟกต์โฟโตอิเล็กทริกไม่ได้', c: ['K<sub>max</sub> ขึ้นกับความถี่', 'กระแสขึ้นกับความเข้ม', 'มีเวลาล่าช้าระหว่างส่องและปลด', 'มี f ขั้นต่ำ'], a: 2, e: 'การปลดอิเล็กตรอนเกิดขึ้นทันที ไม่มีเวลาล่าช้า (instantaneous)' }]
},
{
  id: 'nuclear', subject: 'physics', level: 'ม.5 · ฟิสิกส์ เล่ม 2', title: 'ฟิสิกส์นิวเคลียร์', illus: 'nuclear',
  summary: 'โครงสร้างนิวเคลียส การสลายกัมมันตรังสี ครึ่งชีวิต ฟิชชันและฟิวชัน พลังงานยึดเหนี่ยว',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 2 (สสวท.)',
  content: `
    <h4>1. โครงสร้างนิวเคลียส</h4>
    <p>นิวเคลียสประกอบด้วย โปรตอน (Z, +e) และ นิวตรอน (N, 0) · A = Z + N ·  = มวลอะตอม · １ u = 931.5 MeV/c²</p>
    <h4>2. การสลาย Radioactive</h4>
    <ul><li>α: <sup>A</sup><sub>Z</sub>X → <sup>A−4</sup><sub>Z−2</sub>Y + <sup>4</sup><sub>2</sub>He (โฮมอะตอม)</li>
    <li>β⁻: n → p + e⁻ + ν̅<sub>e</sub> (Z เพิ่ม 1, A คงที่)</li>
    <li>γ: นิวเคลียสในสถานะกระตุ้น → สถานะพื้น + โฟตอน γ</li></ul>
    <h4>3. กฎการสลายและครึ่งชีวิต</h4>
    <p><b>N = N0e⁻λt</b> · <b>T<sub>0.5</sub> = ln2/λ</b> · Activity A = λN = −dN/dt (Bq) · หลัง n ครึ่งชีวิต: N = N0/2ⁿ</p>
    <h4>4. ฟิชชันและฟิวชัน</h4>
    <p>ฟิชชัน: นิวเคลียสหนักแยกเป็น 2 นิวเคลียสเบา + n + พลังงาน (โรงไฟฟ้านิวเคลียร์) · รวมชาติ: นิวเคลียสเบารวมกัน (ดวงอาทิตย์, ไฮโดรเจนบอมบ์)</p>
    <h4>5. พลังงานยึดเหนี่ยวและข้อบกพร่องมวล</h4>
    <p><b>Δm = Zm<sub>p</sub> + Nm<sub>n</sub> − m<sub>นิวเคลียส</sub></b> · <b>E<sub>b</sub> = Δm c²</b> · พลังงานยึดเหนี่ยวต่อนิวเคลียสสูงสุดที่ Fe-56 ≈ 8.8 MeV/nucleon</p>`,
  keypoints: ['α: Z−2, A−4 · β⁻: Z+1, A คงที่ · γ: Z, A คงที่ (แค่พลังงาน)', 'N = N0e⁻λt · T<sub>0.5</sub> = ln2/λ · A = λN (Bq = 1 สลาย/วินาที)', 'ข้อบกพร่องมวล Δm → E = Δmc² · Fe-56 มี E<sub>b</sub>/A สูงสุด', 'ฟิชชัน: U-235 + n → Kr + Ba + 2-3n + ~200 MeV'],
  example: {
    q: 'โคบอลต์-60 T<sub>0.5</sub> = 5.27 ปี มวล 10 g เหลือกี่กรัมหลัง 15.81 ปี',
    steps: ['จำนวนครึ่งชีวิต n = 15.81 / 5.27 = <b>3</b>', 'm = m0/2ⁿ = 10 / 2³ = 10 / 8 = <b>1.25 g</b>', 'Activity A = λN = (ln2/T<sub>0.5</sub>) × (m/M)N<sub>A</sub>'],
    answer: 'เหลือ 1.25 g'
  },
  formula: {
    display: 'N = N0e⁻λt,  T<sub>0.5</sub> = ln2/λ,  E = Δmc²', chartVar: 't', chartLabel: 'กราฟ N–t',
    vars: [
      { k: 'T_half', label: 'ครึ่งชีวิต T<sub>0.5</sub>', unit: 'ปี', min: 0.1, max: 100, step: 0.1, val: 5.27 },
      { k: 't', label: 'เวลา t', unit: 'ปี', min: 0, max: 50, step: 0.5, val: 15.81 },
      { k: 'N0', label: 'จำนวนนิวเคลียสเริ่มต้น N0', unit: '×10²⁰', min: 1, max: 100, step: 1, val: 10 }],
    calc: ({ T_half, t, N0 }) => {
      const lambda = Math.log(2) / T_half, N = N0 * Math.exp(-lambda * t);
      return { label: 'N ที่เหลือ', num: N, unit: '×10²⁰',
        steps: ['λ = ln2/T<sub>0.5</sub> = 0.693/' + T_half + ' = ' + fmt(lambda, 4) + ' 1/ปี', 'N = N0e⁻λt = ' + N0 + ' × e^(−' + fmt(lambda, 4) + '×' + t + ') = ' + fmt(N, 3) + '×10²⁰', 'ส่วนที่เหลือ = ' + fmt(N/N0*100, 1) + '%'],
        extra: ['Activity A = λN = ' + fmt(lambda * N, 3) + '×10²⁰ Bq'],
        insight: 'หลัง 1 T<sub>0.5</sub> เหลือ 50% · หลัง 3 T<sub>0.5</sub> เหลือ 12.5% · λ ใหญ่ → สลายเร็ว · T<sub>0.5</sub> ไม่ขึ้นกับสภาพแวดล้อม' };
    }
  },
  quiz: [
    { q: 'ยูเรเนียม-235 จับนิวเคลียร์ช้าชน แล้วแยกเป็น Kr-92, Ba-141 และ n กี่เม็ด', c: ['1', '2', '3', '4'], a: 1, e: '235 + 1 = 92 + 141 + x → x = 3 นิวตรอน' },
    { q: 'สารหนึ่ง T<sub>0.5</sub> = 10 วัน มวล 80 g เหลือ 10 g ใช้เวลาเท่าใด', c: ['20 วัน', '30 วัน', '40 วัน', '50 วัน'], a: 1, e: '80 → 40 → 20 → 10 (3 ครึ่งชีวิต) = 3 × 10 = 30 วัน' },
    { q: 'พลังงานยึดเหนี่ยวต่อนิวเคลียสสูงสุดอยู่ที่ธาตุใด', c: ['U-238', 'Fe-56', 'He-4', 'C-12'], a: 1, e: 'Fe-56 มี E<sub>b</sub>/A ≈ 8.8 MeV สูงสุด → นิวเคลียสเสถียรที่สุด' }]
},
{
  id: 'atomic', subject: 'physics', level: 'ม.5 · ฟิสิกส์ เล่ม 2', title: 'โครงสร้างอะตอม', illus: 'modern',
  summary: 'โมเดลอะตอม ระดับพลังงาน ควอนตัมนัมเบอร์ การจัดเรียงอิเล็กตรอน สเปกตรัมแสงเอกซ์',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 2 (สสวท.)',
  content: `
    <h4>1. โมเดลอะตอม</h4>
    <p>ธอมสัน (พุดดิ้ง) → รutherford (นิวเคลียส) → บอร์ (ระดับพลังงาน) → โมเดลควอนตัม (เมฆอิเล็กตรอน)</p>
    <h4>2. ควอนตัมนัมเบอร์ 4 ตัว</h4>
    <ul><li>n = 1,2,3... (ระดับหลัก, ขนาดวงโคจร)</li><li>l = 0,1,...,n−1 (ซับเชลล์ s,p,d,f รูปร่าง)</li><li>m<sub>l</sub> = −l,..,+l (ออริบิตอล ทิศทางในอวกาศ)</li><li>m<sub>s</sub> = +0.5, −0.5 (สปิน)</li></ul>
    <h4>3. หลักการจัดเรียงอิเล็กตรอน</h4>
    <p>Aufbau: เติมพลังงานต่ำก่อน (1s, 2s, 2p, 3s, 3p, 4s, 3d...) · Pauli: 1 ออริบิตอล ≤ 2 e⁻ (สปินตรงข้าม) · Hund: เติมออริบิตอลซ้ำให้ได้ e⁻ เดี่ยวสุดก่อน (สปินขนาน)</p>
    <h4>4. สเปกตรัมแสงเอกซ์</h4>
    <p>อิเล็กตรอนชนเป้าหมาย → กระแสแรงดันสูง → แสงเอกซ์ · λ<sub>min</sub> = hc/eV (ขอบเขต Duane-Hunt) · เส้นเฉพาะ (Characteristic): e⁻ ชนปลด e⁻ ชั้นใน → e⁻ ชั้นนอกตกมาแทนปล่อยโฟตอน</p>`,
  keypoints: ['n = 1,2,3... · l = 0(s),1(p),2(d),3(f) · m<sub>l</sub> = −l..+l · m<sub>s</sub> = ±0.5', 'Aufbau: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁶... · Pauli: 2 e⁻/ออริบิตอล (สปินตรงข้าม)', 'Hund: เติมเดี่ยวก่อน แล้วคู่ · n+l กฎ: n+l น้อยก่อน, เท่ากัน n น้อยก่อน', 'X-ray: λ<sub>min</sub> = hc/eV (ต่อเนื่อง) + เส้นเฉพาะ Kα, Kβ (ขึ้นกับเป้าหมาย)'],
  example: {
    q: 'เขียนการจัดเรียงอิเล็กตรอนของ Fe (Z=26) และ Fe²⁺',
    steps: ['Fe: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶ = [Ar] 4s² 3d⁶', 'Fe²⁺: ถอด 4s² ก่อน → [Ar] 3d⁶', 'จำนวนอิเล็กตรอนเดี่ยวใน 3d: 4 ตัว (Hund\'s rule)'],
    answer: 'Fe: [Ar] 4s² 3d⁶, Fe²⁺: [Ar] 3d⁶ (มี e⁻ เดี่ยว 4 ตัว)'
  },
  formula: {
    display: 'λ = h/p,  E = hf,  λ<sub>min</sub> = hc/eV', chartVar: 'V', chartLabel: 'กราฟ λ<sub>min</sub>–V',
    vars: [
      { k: 'V', label: 'แรงดันเร่ง V', unit: 'kV', min: 10, max: 100, step: 5, val: 50 },
      { k: 'Z', label: 'หมายเลขอะตอมเป้าหมาย Z', unit: '', min: 10, max: 80, step: 1, val: 29 }],
    calc: ({ V, Z }) => {
      const lambda_min = 1.24 / V; // nm, V in kV
      const K_alpha = 1.24 / (13.6 * (Z-1)**2 * (1/1**2 - 1/2**2) / 1000); // approx in nm
      return { label: 'λ<sub>min</sub> (Duane-Hunt)', num: lambda_min, unit: 'nm',
        steps: ['λ<sub>min</sub> = hc/eV = 1240 eV·nm / (' + V + '×1000) = ' + fmt(lambda_min, 4) + ' nm', 'K<sub>α</sub> ประมาณ = ' + fmt(K_alpha, 4) + ' nm (ขึ้นกับ Z)'],
        extra: ['พลังงานโฟตอนสูงสุด = ' + fmt(V) + ' keV'],
        insight: 'λ<sub>min</sub> แปรผกผันกับ V · เส้นเฉพาะขึ้นกับ Z (วัสดุเป้าหมาย) · แรงดันเร่งเพิ่ม → λ<sub>min</sub> ลด (พลังงานเพิ่ม)' };
    }
  },
  quiz: [
    { q: 'ออริบิตอล 3d สามารถบรรจุอิเล็กตรอนได้สูงสุดกี่ตัว', c: ['5', '6', '10', '14'], a: 2, e: 'd มี l=2 → m<sub>l</sub> = −2,−1,0,1,2 (5 ออริบิตอล) × 2 e⁻ = 10' },
    { q: 'หลักการ Hund หมายถึงอะไร', c: ['เติมชั้นต่ำก่อน', 'เติมออริบิตอลซ้ำให้ได้ e⁻ เดี่ยวสุดก่อน', '1 ออริบิตอล 2 e⁻ สปินตรงข้าม', 'n+l น้อยก่อน'], a: 1, e: 'Hund: ในซับเชลล์เดียวกัน เติมออริบิตอลให้ได้ e⁻ เดี่ยวสปินขนานก่อน แล้วค่อยคู่' },
    { q: 'ท่อเอกซ์เร่งแรงดัน 40 kV ค่า λ<sub>min</sub> เท่าใด (hc = 1240 eV·nm)', c: ['0.031 nm', '0.062 nm', '0.31 nm', '0.015 nm'], a: 0, e: 'λ<sub>min</sub> = 1240 / 40000 = 0.031 nm' }]
},
/* ================= เคมี ================= */
{
  id: 'mole', subject: 'chemistry', level: 'ม.4 · เคมี เล่ม 2', title: 'โมลและสูตรเคมี', illus: 'mole',
  summary: 'ความสัมพันธ์ระหว่างโมล มวล จำนวนอนุภาค และปริมาตรแก๊ส',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี เล่ม 2 (สสวท.)',
  content: `
    <h4>โมล (mol) คืออะไร</h4>
    <p>โมลเป็นหน่วยบอกปริมาณสาร โดย <b>1 mol = 6.02×10²³ อนุภาค</b> (เลขอาโวกาโดร) อนุภาคอาจเป็นอะตอม โมเลกุล หรือไอออน</p>
    <h4>มวลโมลาร์ (M)</h4>
    <p>มวลของสาร 1 mol มีหน่วย g/mol ตัวเลขเท่ากับมวลอะตอมหรือมวลโมเลกุล เช่น H₂O: M = 2(1) + 16 = 18 g/mol</p>
    <h4>ความสัมพันธ์สำคัญ</h4>
    <div class="formula-box">n = m / M = N / (6.02×10²³) = V / 22.4</div>
    <p>m = มวล (g), N = จำนวนอนุภาค, V = ปริมาตรแก๊สที่ STP (0 °C, 1 atm) หน่วย dm³</p>`,
  keypoints: ['โมลเป็นตัวกลางเชื่อมระหว่างมวล จำนวนอนุภาค และปริมาตรแก๊ส', 'แก๊สใด ๆ 1 mol ที่ STP มีปริมาตร 22.4 dm³', 'มวลเท่ากัน สารที่มวลโมลาร์น้อยจะมีจำนวนโมลมากกว่า', 'ระวังหน่วย: g, g/mol, dm³'],
  example: {
    q: 'น้ำ (H₂O) 36 กรัม มีกี่โมล และมีกี่โมเลกุล (H = 1, O = 16)',
    steps: ['หามวลโมลาร์: M = 2(1) + 16 = 18 g/mol', 'n = m/M = 36/18 = <b>2 mol</b>', 'จำนวนโมเลกุล = 2 × 6.02×10²³ = <b>1.204×10²⁴ โมเลกุล</b>'],
    answer: '2 mol หรือ 1.204×10²⁴ โมเลกุล'
  },
  formula: {
    display: 'n = m / M', chartVar: 'm', chartLabel: 'กราฟ n–m',
    vars: [
      { k: 'M', label: 'เลือกสาร (มวลโมลาร์)', options: [{ t: 'H₂O (18 g/mol)', v: 18 }, { t: 'O₂ (32 g/mol)', v: 32 }, { t: 'CO₂ (44 g/mol)', v: 44 }, { t: 'NaCl (58.5 g/mol)', v: 58.5 }, { t: 'C₆H₁₂O₆ (180 g/mol)', v: 180 }] },
      { k: 'm', label: 'มวลของสาร', unit: 'g', min: 1, max: 360, step: 1, val: 36 }],
    calc: ({ M, m }) => {
      const n = m / M, N = n * 6.02e23, isGas = M === 32 || M === 44;
      const extra = [`อนุภาค ≈ ${sci(N)}`];
      if (isGas) extra.push(`V ที่ STP = ${fmt(n * 22.4)} dm³`);
      return { label: 'จำนวนโมล n', num: n, unit: 'mol',
        steps: ['n = m / M', `n = ${m} / ${M}`, `n = <b>${fmt(n, 3)} mol</b>`, `จำนวนอนุภาค = n × 6.02×10²³ = ${sci(N)}`],
        extra, insight: `ลองเปลี่ยนสารโดยใช้มวลเท่าเดิม: สารที่มวลโมลาร์น้อย (เช่น H₂O) จะมีจำนวนโมลและจำนวนอนุภาคมากกว่า${isGas ? ' · สารนี้เป็นแก๊ส จึงหาปริมาตรที่ STP ได้' : ''}` };
    }
  },
  quiz: [
    { q: 'แก๊ส CO₂ 88 g มีกี่โมล (C = 12, O = 16)', c: ['1 mol', '2 mol', '3 mol', '4 mol'], a: 1, e: 'M = 12 + 2(16) = 44 g/mol → n = 88/44 = 2 mol' },
    { q: 'แก๊ส O₂ 2 mol ที่ STP มีปริมาตรเท่าใด', c: ['11.2 dm³', '22.4 dm³', '44.8 dm³', '64 dm³'], a: 2, e: 'V = n × 22.4 = 2 × 22.4 = 44.8 dm³' },
    { q: 'มวลโมลาร์ของ NaCl เป็นเท่าใด (Na = 23, Cl = 35.5)', c: ['35.5 g/mol', '58.5 g/mol', '46 g/mol', '71 g/mol'], a: 1, e: '23 + 35.5 = 58.5 g/mol' }]
},
{
  id: 'gas', subject: 'chemistry', level: 'ม.5 · เคมี เล่ม 3', title: 'แก๊สและสมบัติของแก๊ส', illus: 'gas',
  summary: 'กฎของบอยล์ ชาร์ล เกย์-ลูสแซก และกฎแก๊สอุดมคติ PV = nRT',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี เล่ม 3 (สสวท.)',
  content: `
    <h4>กฎของบอยล์ (T, n คงที่)</h4><div class="formula-box">P₁V₁ = P₂V₂</div>
    <h4>กฎของชาร์ล (P, n คงที่)</h4><div class="formula-box">V₁/T₁ = V₂/T₂</div>
    <h4>กฎของเกย์-ลูสแซก (V, n คงที่)</h4><div class="formula-box">P₁/T₁ = P₂/T₂</div>
    <h4>กฎแก๊สอุดมคติ</h4><div class="formula-box">PV = nRT</div>
    <p>R = 0.0821 L·atm/mol·K และ<b>อุณหภูมิต้องเป็นเคลวินเสมอ</b> (K = °C + 273)</p>
    <h4>ทฤษฎีจลน์ของแก๊ส</h4>
    <p>อนุภาคแก๊สเคลื่อนที่อย่างอิสระและชนผนังภาชนะ ทำให้เกิดความดัน เมื่ออุณหภูมิสูงขึ้น อนุภาคเคลื่อนที่เร็วขึ้นและชนผนังแรงและบ่อยขึ้น</p>`,
  keypoints: ['P แปรผกผันกับ V (บอยล์)', 'V แปรผันตรงกับ T (ชาร์ล)', 'P แปรผันตรงกับ T (เกย์-ลูสแซก)', 'ทุกสูตรต้องใช้ T เป็นเคลวิน'],
  example: {
    q: 'แก๊ส 1 mol อยู่ในภาชนะขนาด 10 L ที่อุณหภูมิ 27 °C จะมีความดันเท่าใด',
    steps: ['เปลี่ยนหน่วย: T = 27 + 273 = 300 K', 'จาก PV = nRT → P = nRT/V', 'P = (1)(0.0821)(300)/10', 'P = <b>2.46 atm</b>'],
    answer: 'ความดันประมาณ 2.46 atm'
  },
  formula: {
    display: 'P = nRT / V', chartVar: 'V', chartLabel: 'กราฟ P–V (กฎของบอยล์)',
    vars: [
      { k: 'n', label: 'จำนวนโมล', unit: 'mol', min: 0.1, max: 5, step: 0.1, val: 1 },
      { k: 'T', label: 'อุณหภูมิ', unit: 'K', min: 100, max: 1000, step: 10, val: 300 },
      { k: 'V', label: 'ปริมาตร', unit: 'L', min: 1, max: 50, step: 1, val: 10 }],
    calc: ({ n, T, V }) => {
      const P = n * 0.0821 * T / V;
      const ins = P > 10 ? 'ความดันสูงมาก! เพราะอัดแก๊สในพื้นที่เล็ก อนุภาคจึงชนผนังถี่มาก'
        : 'ลองลด V ลงครึ่งหนึ่ง: P จะเพิ่มเป็น 2 เท่า (บอยล์) · ลองเพิ่ม T เป็น 2 เท่า: P ก็เพิ่มเป็น 2 เท่าเช่นกัน (เกย์-ลูสแซก)';
      return { label: 'ความดัน P', num: P, unit: 'atm',
        steps: ['P = nRT / V', `P = (${n})(0.0821)(${T}) / ${V}`, `P = ${fmt(n * 0.0821 * T)} / ${V}`, `P = <b>${fmt(P)} atm</b>`],
        extra: [`T = ${T - 273} °C`, `P = ${fmt(P * 101.325, 1)} kPa`], insight: ins };
    }
  },
  quiz: [
    { q: 'แก๊สปริมาตร 4 L ความดัน 1 atm ถูกอัดจนเหลือ 2 L ที่อุณหภูมิคงที่ ความดันใหม่เป็นเท่าใด', c: ['0.5 atm', '1 atm', '2 atm', '4 atm'], a: 2, e: 'P₁V₁ = P₂V₂ → (1)(4) = P₂(2) → P₂ = 2 atm' },
    { q: '27 °C เท่ากับกี่เคลวิน', c: ['246 K', '273 K', '300 K', '327 K'], a: 2, e: 'K = 27 + 273 = 300 K' },
    { q: 'ถ้าเพิ่มอุณหภูมิของแก๊สในภาชนะปิด (V และ n คงที่) ความดันจะเป็นอย่างไร', c: ['ลดลง', 'คงที่', 'เพิ่มขึ้น', 'เป็นศูนย์'], a: 2, e: 'P แปรผันตรงกับ T (กฎของเกย์-ลูสแซก)' }]
},
{
  id: 'waves', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'คลื่น', illus: 'waves',
  summary: 'คุณสมบัติคลื่น ความเร็ว ความถี่ ความยาวคลื่น การเลี้ยวเบน การแทรกสอด คลื่นนิ่ง',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. คุณสมบัติของคลื่น</h4>
    <p>คลื่นคือการแพร่กระจายของความรบกวน · <b>v = fλ</b> · f = 1/T · คลื่นข้าม (Transverse) สัญญาณตั้งฉากทิศเดินทาง · คลื่นแนวราบ (Longitudinal) สัญญาณขนานทิศเดินทาง</p>
    <h4>2. การเลี้ยวเบน (Refraction)</h4>
    <p>คลื่นเปลี่ยนสื่อ → ความเร็วเปลี่ยน → ทิศทางเปลี่ยน · <b>n₁sinθ₁ = n₂sinθ₂</b> (กฎของสเนล) · n = c/v · จากสื่อละลายไปสื่อหนาแน่น: v ลด, λ ลด, リーグ�งเข้าหาปกติ</p>
    <h4>3. การแทรกสอด (Interference)</h4>
    <p>สองคลื่นรวมกัน · <b>ร่วมเฟส: A<sub>r</sub> = A₁ + A₂</b> (เสริม) · <b>ตรงข้ามเฟส: A<sub>r</sub> = |A₁ − A₂|</b> (กั้น) · เงื่อนไข: ความถี่เท่ากัน เฟสคงที่</p>
    <h4>4. คลื่นนิ่ง (Standing Waves)</h4>
    <p>คลื่นสะท้อนกลับมารวมกับคลื่นติดต่อ · จุดนิ่ง (Node) และจุดขจัดสูงสุด (Antinode) · สายตรงปลายติด: L = nλ/2 · ท่อเปิด-ปิด: L = (2n−1)λ/4</p>
    <h4>5. เสียงและคลื่นแม่เหล็กไฟฟ้า</h4>
    <p>เสียง: คลื่นแนวราบ ต้องมีสื่อ v ≈ 340 m/s (อากาศ) · EM: คลื่นข้าม ไม่ต้องมีสื่อ c = 3×10⁸ m/s</p>`,
  keypoints: ['v = fλ = λ/T · f ไม่เปลี่ยนเมื่อเปลี่ยนสื่อ (v, λ เปลี่ยน)', 'เลี้ยวเบน: n₁sinθ₁ = n₂sinθ₂ · สื่อหนาแน่น → リーグ�งเข้าปกติ', 'แทรกสอด: ต้องมีเฟสคงที่ · เสริม/กั้น ขึ้นกับความต่างระยะทาง Δx = nλ หรือ (n+0.5)λ', 'คลื่นนิ่ง: สาย L=nλ/2, ท่อเปิด-ปิด L=(2n-1)λ/4'],
  example: {
    q: 'คลื่นความถี่ 440 Hz เดินทางในอากาศ v = 340 m/s จงหา λ และ T',
    steps: ['T = 1/f = 1/440 = <b>2.27 ms</b>', 'λ = v/f = 340/440 = <b>0.773 m</b>', 'k = 2π/λ = 8.13 rad/m, ω = 2πf = 2765 rad/s'],
    answer: 'λ = 0.773 m, T = 2.27 ms'
  },
  formula: {
    display: 'v = fλ,  n₁sinθ₁ = n₂sinθ₂,  L = nλ/2 (สาย)', chartVar: 'f', chartLabel: 'กราฟ λ–f',
    vars: [
      { k: 'v', label: 'ความเร็วคลื่น v', unit: 'm/s', min: 100, max: 500, step: 10, val: 340 },
      { k: 'f', label: 'ความถี่ f', unit: 'Hz', min: 100, max: 2000, step: 50, val: 440 },
      { k: 'n1', label: 'ดัชนีหักเห n₁', unit: '', min: 1, max: 2.5, step: 0.01, val: 1 },
      { k: 'n2', label: 'ดัชนีหักเห n₂', unit: '', min: 1, max: 2.5, step: 0.01, val: 1.5 }],
    calc: ({ v, f, n1, n2 }) => {
      const lambda = v / f, T = 1 / f;
      const theta1 = 30 * Math.PI / 180, theta2 = Math.asin(n1 * Math.sin(theta1) / n2);
      return { label: 'ความยาวคลื่น λ', num: lambda, unit: 'm',
        steps: ['λ = v/f = ' + v + '/' + f + ' = ' + fmt(lambda, 3) + ' m', 'T = 1/f = ' + fmt(T * 1000, 2) + ' ms', 'θ₂ = arcsin(n₁sinθ₁/n₂) = ' + fmt(theta2 * 180 / Math.PI, 1) + '°'],
        extra: ['k = 2π/λ = ' + fmt(2 * Math.PI / lambda, 2) + ' rad/m'],
        insight: 'f คงที่เมื่อเปลี่ยนสื่อ · v และ λ เปลี่ยนตามสัดส่วน · n ใหญ่ → v ช้า → λ สั้น → リーグ�งเข้าปกติ' };
    }
  },
  quiz: [
    { q: 'คลื่นเสียง f = 500 Hz ในอากาศ v = 340 m/s ความยาวคลื่นเท่าใด', c: ['0.34 m', '0.50 m', '0.68 m', '1.7 m'], a: 2, e: 'λ = v/f = 340/500 = 0.68 m' },
    { q: 'แสงจากอากาศ (n=1) เข้าสุข (n=1.33) มุมตก 30° มุมหักเหลือเท่าใด', c: ['22°', '30°', '42°', '15°'], a: 0, e: 'sinθ₂ = sin30°/1.33 = 0.376 → θ₂ ≈ 22°' },
    { q: 'สายความยาว 1 m ตรงปลายติด คลื่นนิ่งโหมด n=3 ความยาวคลื่นเท่าใด', c: ['0.33 m', '0.50 m', '0.67 m', '1.0 m'], a: 2, e: 'L = nλ/2 → 1 = 3λ/2 → λ = 2/3 = 0.67 m' }]
},
{
  id: 'sound', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'คลื่นเสียง', illus: 'waves',
  summary: 'คุณสมบัติเสียง ความเข้ม เสียงโดปเลอร์ เสียงสะท้อน สเปกตรัมเสียง',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. คุณสมบัติของเสียง</h4>
    <p>เสียงเป็นคลื่นแนวราบ ต้องมีสื่อ · ความเร็วในอากาศ v ≈ 331 + 0.6T (m/s, T ใน °C) · ในน้ำ v ≈ 1500 m/s · ในเหล็ก v ≈ 5000 m/s</p>
    <h4>2. ความเข้มของเสียงและระดับความดัง</h4>
    <p>I = P/A (W/m²) · <b>β = 10 log(I/I0)</b> dB โดย I0 = 10⁻¹² W/m² · เพิ่ม 10 dB = เพิ่ม I 10 เท่า · เพิ่ม 3 dB = เพิ่ม I 2 เท่า</p>
    <h4>3. เอฟเฟกต์โดปเลอร์</h4>
    <p>แหล่งเคลื่อนที่: f' = f · v/(v ∓ v<sub>s</sub>) · ผู้สังเกตเคลื่อนที่: f' = f · (v ± v<sub>o</sub>)/v · ลบบนสุด หารบนล่าง: เข้าหากัน → f' เพิ่ม</p>
    <h4>4. การสะท้อนและคลื่นนิ่งในท่อ</h4>
    <p>ปลายปิด: จุดนิ่ง (Node) · ปลายเปิด: จุดขจัดสูงสุด (Antinode) · ท่อเปิด-ปิด: f<sub>n</sub> = nv/4L (n คี่) · ท่อเปิด-เปิด: f<sub>n</sub> = nv/2L</p>
    <h4>5. เสียงโน้ตและอักษระดับ</h4>
    <p>โน้ตดอ (C4) = 261.63 Hz · ออกตาฟ = 2 เท่าความถี่ · สเกลเทมเพอร์: f<sub>n</sub> = 440 × 2<sup>(n−49)/12</sup></p>`,
  keypoints: ['v เสียงในอากาศ ≈ 340 m/s (ขึ้นกับอุณหภูมิ) · ในของแข็งเร็วกว่ามาก', 'β = 10 log(I/I0) dB · 0 dB = เงียบสุดที่ได้ยิน · 120 dB = เจ็บหู', 'โดปเลอร์: เข้าหากัน f\' ใช้สูงขึ้น · ทิ้งหากัน f\' ใช้ต่ำลง', 'ท่อเปิด-ปิด: เฉพาะโฮมอนิกคี่ f = nv/4L'],
  example: {
    q: 'รถพยาบาลเสียงไซเรน 800 Hz วิ่งเข้าหาคนยืนนิ่ง v = 30 m/s (v<sub>เสียง</sub> = 340 m/s) คนได้ยิน f\' เท่าใด',
    steps: ['f\' = f · v/(v − v<sub>s</sub>) = 800 × 340/(340 − 30) = 800 × 340/310', 'f\' = <b>877 Hz</b> (สูงกว่า 800 Hz)'],
    answer: 'f\' = 877 Hz'
  },
  formula: {
    display: 'β = 10 log(I/I0),  f\' = f v/(v ∓ v<sub>s</sub>)', chartVar: 'I', chartLabel: 'กราฟ β–I',
    vars: [
      { k: 'I', label: 'ความเข้ม I', unit: 'W/m²', min: 1e-12, max: 1e-3, step: 1e-6, val: 1e-6 },
      { k: 'fs', label: 'ความถี่แหล่ง f', unit: 'Hz', min: 100, max: 2000, step: 50, val: 800 },
      { k: 'vs', label: 'ความเร็วแหล่ง v<sub>s</sub>', unit: 'm/s', min: 0, max: 100, step: 5, val: 30 },
      { k: 'v', label: 'ความเร็วเสียง', unit: 'm/s', min: 300, max: 400, step: 1, val: 340 }],
    calc: ({ I, fs, vs, v }) => {
      const beta = 10 * Math.log10(I / 1e-12), fd = fs * v / (v - vs);
      return { label: 'ระดับความดัง β', num: beta, unit: 'dB',
        steps: ['β = 10 log(I/I0) = 10 log(' + I + '/10⁻¹²) = ' + fmt(beta, 1) + ' dB', 'f\' (โดปเลอร์ เข้า) = f v/(v−v<sub>s</sub>) = ' + fmt(fd, 1) + ' Hz'],
        extra: ['I = 10^(β/10) × 10⁻¹² W/m²'],
        insight: 'β สเกลลอการิทึม · I เพิ่ม 10 เท่า → β เพิ่ม 10 dB · โดปเลอร์: v<sub>s</sub> ใกล้ v → f\' → ∞' };
    }
  },
  quiz: [
    { q: 'เสียง 60 dB เพิ่มความเข้ม 100 เท่า ระดับใหม่เท่าใด', c: ['70 dB', '80 dB', '120 dB', '160 dB'], a: 1, e: 'I เพิ่ม 100 เท่า = 10² → β เพิ่ม 20 dB → 60 + 20 = 80 dB' },
    { q: 'แหล่งเสียง 500 Hz วิ่งออกห่างผู้สังเกต v<sub>s</sub> = 20 m/s (v = 340) f\' เท่าใด', c: ['470 Hz', '500 Hz', '530 Hz', '560 Hz'], a: 0, e: 'f\' = 500 × 340/(340+20) = 500 × 340/360 ≈ 472 Hz' },
    { q: 'ท่อเปิด-ปิดยาว 0.5 m ความถี่พื้นฐาน (v = 340 m/s) เท่าใด', c: ['170 Hz', '340 Hz', '680 Hz', '85 Hz'], a: 0, e: 'f₁ = v/4L = 340/(4×0.5) = 170 Hz' }]
},
{
  id: 'em-waves', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'คลื่นแม่เหล็กไฟฟ้า', illus: 'waves',
  summary: 'สเปกตรัมแม่เหล็กไฟฟ้า คุณสมบัติคลื่น EM การขั้ว การสะท้อน การหักเห',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. สเปกตรัมคลื่นแม่เหล็กไฟฟ้า</h4>
    <p>คลื่น EM ไม่ต้องมีสื่อ c = 3×10⁸ m/s · ระดิโอ (>1 m) → ไมโครเวฟ (1 mm−1 m) → ใต้แดง (700 nm−1 mm) → สว่าง (400−700 nm) → เหนือ (10−400 nm) → แกมมา (<10 nm)</p>
    <h4>2. การขั้ว (Polarization)</h4>
    <p>คลื่น EM เป็นคลื่นข้าม สามารถขั้วได้ · กรองขั้ว (Polaroid): I = I0 cos²θ (กฎมาลุส) · แสงสะท้อนจากพื้นน้ำ/กระจก → ขั้วบางส่วน</p>
    <h4>3. การสะท้อนและการหักเห</h4>
    <p>θ<sub>i</sub> = θ<sub>r</sub> (สะท้อน) · n₁sinθ₁ = n₂sinθ₂ (หักเห) · มุมครงคม θ<sub>c</sub> = arcsin(n₂/n₁) (n₁ > n₂) → สะท้อนภายในสมบูรณ์</p>
    <h4>4. การเลี้ยวเบนรอบสิ่งกีดขวาง</h4>
    <p>คลื่นก้าวรอบขอบ/รูเล็ก → แบนกระจาย · ขนาดรู ≈ λ แล้วเลี้ยวเบนชัด · ใช้อธิบายเงาไม่คมขอบ</p>`,
  keypoints: ['c = 3×10⁸ m/s ในสุญญากาศ · EM เป็นคลื่นข้าม มีสนาม E และ B สลับกัน', 'การขั้ว: เฉพาะคลื่นข้าม · มาลุส I = I0 cos²θ · แสงธรรมชาติไม่ขั้ว', 'มุมครงคม: n₁ > n₂, θ > θ<sub>c</sub> → สะท้อนภายในสมบูรณ์ (optical fiber)', 'พลังงาน EM: I = 0.5cε0E0² · ดัชนีหักเห n = c/v'],
  example: {
    q: 'แสงผ่านกรองขั้ว 2 ชิ้น มุมระหว่างแกน 60° ความเข้มที่ผ่านไปสัดส่วนเท่าใด',
    steps: ['I = I0 cos²θ = I0 cos²60° = I0 × (0.5)² = <b>0.25 I0</b>'],
    answer: '25% ของความเข้มเดิม'
  },
  formula: {
    display: 'c = fλ = 3×10⁸ m/s,  I = I0 cos²θ,  θ<sub>c</sub> = arcsin(n₂/n₁)', chartVar: 'theta', chartLabel: 'กราฟ I–θ (มาลุส)',
    vars: [
      { k: 'theta', label: 'มุมระหว่างกรอง θ', unit: '°', min: 0, max: 90, step: 5, val: 60 },
      { k: 'n1', label: 'ดัชนีหักเห n₁', unit: '', min: 1, max: 2.5, step: 0.01, val: 1.5 },
      { k: 'n2', label: 'ดัชนีหักเห n₂', unit: '', min: 1, max: 2.5, step: 0.01, val: 1.33 }],
    calc: ({ theta, n1, n2 }) => {
      const th = theta * Math.PI / 180, I_ratio = Math.cos(th) ** 2;
      const theta_c = n1 > n2 ? Math.asin(n2 / n1) * 180 / Math.PI : null;
      return { label: 'I/I0 (มาลุส)', num: I_ratio, unit: '×',
        steps: ['I = I0 cos²θ = I0 cos²' + theta + '° = ' + fmt(I_ratio, 3) + ' I0', 'มุมครงคม θ<sub>c</sub> = arcsin(' + n2 + '/' + n1 + ') = ' + (theta_c ? fmt(theta_c, 1) : 'ไม่มี') + '°'],
        extra: ['λ = c/f (คงที่ในสุญญากาศ)'],
        insight: 'θ = 90° → I = 0 (กั้นหมด) · θ = 0° → I = I0 (ผ่านหมด) · มุมครงคมมีเฉพาะ n₁ > n₂' };
    }
  },
  quiz: [
    { q: 'คลื่น EM ความถี่ 5×10¹⁴ Hz ความยาวคลื่นในสุญญากาศเท่าใด', c: ['400 nm', '500 nm', '600 nm', '700 nm'], a: 2, e: 'λ = c/f = 3×10⁸/5×10¹⁴ = 6×10⁻⁷ m = 600 nm (สีส้ม-แดง)' },
    { q: 'แสงสะท้อนจากน้ำ (n=1.33) มุมบรูว์สเตอร์ทำให้แสงขั้วได้ มุมเท่าใด', c: ['37°', '45°', '53°', '57°'], a: 2, e: 'tanθ<sub>B</sub> = n₂/n₁ = 1.33 → θ<sub>B</sub> ≈ 53°' },
    { q: 'ข้อใดไม่ใช่คลื่นแม่เหล็กไฟฟ้า', c: ['แสงสว่าง', 'รังสีแกมมา', 'เสียง', 'รังสีอินฟราเรด'], a: 2, e: 'เสียงเป็นกลไกคลื่น ต้องมีสื่อ ไม่ใช่คลื่น EM' }]
},
{
  id: 'ray-optics', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'แสงเชิงรังสี', illus: 'optics',
  summary: 'การสะท้อนจากกระจกแบน/โค้ง การหักเหจากเลนส์/ก้อนแก้ว รูปจริง/เสมือน การขยาย',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. กระจกแบน</h4>
    <p>θ<sub>i</sub> = θ<sub>r</sub> · รูปเสมือน อยู่หลังกระจก เท่ากับระยะห่างวัตถุ · ขนาดเท่าต้นฉบับ · กลับซ้าย-ขวา</p>
    <h4>2. กระจกโค้ง (Kirchhoff)</h4>
    <div class="formula-grid">
      <div class="formula-box">1/f = 1/v + 1/u</div><div class="formula-box">f = R/2</div>
      <div class="formula-box">M = −v/u = h'/h</div><div class="formula-box">P = 1/f (ไดออปเตอร์)</div></div>
    <p>กฎเครื่องหมาย: u บวก (หน้ากระจก), v บวก (หน้ากระจก/รูปจริง), v ลบ (หลังกระจก/รูปเสมือน), f บวก (กระจกเว้า/เลนส์นูน), f ลบ (กระจกนูน/เลนส์เว้า)</p>
    <h4>3. การหักเหและเลนส์บาง</h4>
    <p>กฎสเนล: n₁sinθ₁ = n₂sinθ₂ · เลนส์บาง: <b>1/f = 1/v + 1/u</b> · ใช้เครื่องหมายแบบเดียวกับกระจก · f บวก (เลนส์นูน), f ลบ (เลนส์เว้า)</p>
    <h4>4. รูปที่ได้จากเลนส์/กระจก</h4>
    <p>u > 2f: รูปจริง ย่อ กลับหัว · f < u < 2f: รูปจริง ขยาย กลับหัว · u < f: รูปเสมือน ขยาย ตรง · เลนส์เว้า: เสมือน ย่อ ตรงเสมอ</p>`,
  keypoints: ['1/f = 1/v + 1/u ใช้ได้ทั้งกระจกและเลนส์ (เครื่องหมายสำคัญ)', 'f = R/2 · กระจกเว้า f>0, กระจกนูน f<0 · เลนส์นูน f>0, เลนส์เว้า f<0', 'M = −v/u · M < 0 รูปจริงกลับหัว · M > 0 รูปเสมือนตรง · |M| > 1 ขยาย', 'P = 1/f (m⁻¹ = ไดออปเตอร์) · แว่นตา: มองใกล้ไม่ชัด→เลนส์นูน, มองไกลไม่ชัด→เลนส์เว้า'],
  example: {
    q: 'วัตถุสูง 5 cm วางห่างกระจกเว้า f = 10 cm ระยะ 30 cm จงหาตำแหน่งรูป ขนาด และลักษณะ',
    steps: ['1/f = 1/v + 1/u → 1/10 = 1/v + 1/30 → 1/v = 1/10 − 1/30 = 2/30 = 1/15', 'v = <b>15 cm</b> (บวก = รูปจริง อยู่หน้ากระจก)', 'M = −v/u = −15/30 = <b>−0.5</b> → h\' = M×h = −0.5×5 = <b>−2.5 cm</b>', 'รูปจริง ย่อ 0.5 เท่า กลับหัว'],
    answer: 'v = 15 cm, h\' = −2.5 cm (รูปจริง ย่อ กลับหัว)'
  },
  formula: {
    display: '1/f = 1/v + 1/u,  M = −v/u,  f = R/2', chartVar: 'u', chartLabel: 'กราฟ v–u',
    vars: [
      { k: 'f', label: 'ระยะโฟกัส f', unit: 'cm', min: -50, max: 50, step: 5, val: 10 },
      { k: 'u', label: 'ระยะวัตถุ u', unit: 'cm', min: -100, max: 100, step: 5, val: 30 },
      { k: 'h', label: 'ความสูงวัตถุ h', unit: 'cm', min: 1, max: 20, step: 1, val: 5 }],
    calc: ({ f, u, h }) => {
      if (Math.abs(f) < 1e-6) return { label: 'v', num: 0, unit: 'cm', steps: ['f = 0 ไม่ใช่เลนส์/กระจกที่ถูกต้อง'], extra: [], insight: '' };
      const v = 1 / (1/f - 1/u), M = -v / u, hp = M * h;
      const real = v > 0 && (f > 0 ? u > f : u < f);
      return { label: 'ระยะรูป v', num: v, unit: 'cm',
        steps: ['1/f = 1/v + 1/u → 1/v = 1/' + f + ' − 1/' + u + ' = ' + fmt(1/f - 1/u, 4), 'v = ' + fmt(v, 1) + ' cm (' + (v > 0 ? 'รูปจริง' : 'รูปเสมือน') + ')', 'M = −v/u = ' + fmt(M, 2) + ' → h\' = ' + fmt(hp, 1) + ' cm'],
        extra: ['f = ' + f + ' cm (' + (f > 0 ? 'เลนส์นูน/กระจกเว้า' : 'เลนส์เว้า/กระจกนูน') + ')'],
        insight: 'u > 2f: รูปจริง ย่อ กลับหัว · f < u < 2f: รูปจริง ขยาย กลับหัว · u < f (เลนส์นูน/กระจกเว้า): รูปเสมือน ขยาย ตรง' };
    }
  },
  quiz: [
    { q: 'เลนส์นูน f = 15 cm วัตถุ u = 20 cm รูปเกิดที่ไหน', c: ['v = 60 cm (จริง)', 'v = −60 cm (เสมือน)', 'v = 12 cm (จริง)', 'v = 7.5 cm (จริง)'], a: 0, e: '1/15 = 1/v + 1/20 → 1/v = 1/15 − 1/20 = 1/60 → v = 60 cm (บวก = จริง)' },
    { q: 'กระจกล้อม f = −10 cm วัตถุ u = 20 cm ลักษณะรูปเป็นอย่างไร', c: ['จริง ขยาย กลับหัว', 'เสมือน ย่อ ตรง', 'จริง ย่อ กลับหัว', 'เสมือน ขยาย กลับหัว'], a: 1, e: 'กระจกล้อม f<0 เสมอให้รูปเสมือน ย่อ ตรง v<0, M>0, |M|<1' },
    { q: 'แว่นตาคนตาสั้น f = −2 P ความสามารถแก้ไข P เท่าใด', c: ['−2 D', '−0.5 D', '+2 D', '+0.5 D'], a: 0, e: 'คนตาสั้นใช้เลนส์เว้า f<0 → P = 1/f = −2 D' }]
},
{
  id: 'wave-optics', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'แสงเชิงคลื่น', illus: 'optics',
  summary: 'การแทรกสอดยองอันดับ การเลี้ยวเบนรูเดียว/ช่องหลาย สายสีฟิล์มบาง คลื่นนิ่งแสง',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. การแทรกสอดของแสง (Young's Double Slit)</h4>
    <p>สองช่องบาง ระยะ d · จอห่าง L · เส้นสว่าง: <b>d sin θ = mλ</b> (m = 0, ±1, ±2...) · เส้นมืด: d sin θ = (m+0.5)λ · Δy = λL/d (ระยะห่างเส้น)</p>
    <h4>2. การเลี้ยวเบนรูเดียว (Single Slit)</h4>
    <p>รูละอักความกว้าง a · จุดมืด: <b>a sin θ = mλ</b> (m = ±1, ±2... ไม่มี m=0) · จุดสว่างกลางกว้าง 2 เท่าจุดรอง · ความเข้ม I = I0 (sin β/β)² โดย β = πa sin θ/λ</p>
    <h4>3. ช่องหลายและตาข่ายเลี้ยวเบน</h4>
    <p>N ช่อง · เส้นสว่างหลัก: d sin θ = mλ (เหมือน 2 ช่อง) แต่ว้างแคบและสว่างมากขึ้น · กว้างของเส้น ∝ 1/N · ความละเอียด R = λ/Δλ = mN</p>
    <h4>4. สายสีจากฟิล์มบาง (Thin Film)</h4>
    <p>ฟิล์มหนา t, ดัชนี n · สะท้อนบน-ล่างแตกต่างเฟส λ/2 · เสริม (สว่าง): 2nt = (m+0.5)λ · กั้น (มืด): 2nt = mλ · สีเปลี่ยนตามมุมมองและความหนา</p>
    <h4>5. การขั้วและอุปกรณ์แสง</h4>
    <p>โพลาโริด, เปรซึมนิคอล, แผ่นเวฟ λ/4, λ/2 · ใช้ในจอ LCD, กล้องถ่ายรูป, ไมโครสโคปขั้ว</p>`,
  keypoints: ['Double slit: d sin θ = mλ (สว่าง), (m+0.5)λ (มืด) · Δy = λL/d', 'Single slit: a sin θ = mλ (มืด, m≠0) · จุดกลางกว้าง 2×', 'Grating: d sin θ = mλ · แหลมกว่า 2 ช่อง · R = mN', 'Thin film: 2nt = (m+0.5)λ (สะท้อนเสริม), mλ (กั้น) · เฟสเปลี่ยน λ/2 ตอนสะท้อน n ต่ำ→สูง'],
  example: {
    q: 'แสง λ = 600 nm ผ่าน 2 ช่อง d = 0.2 mm จอห่าง L = 2 m ระยะห่างเส้นสว่าง Δy เท่าใด',
    steps: ['Δy = λL/d = (600×10⁻⁹)×2 / (0.2×10⁻³) = 1200×10⁻⁹ / 0.2×10⁻³', 'Δy = <b>6 mm</b>'],
    answer: 'Δy = 6 mm'
  },
  formula: {
    display: 'd sin θ = mλ,  a sin θ = mλ,  2nt = (m+0.5)λ,  Δy = λL/d', chartVar: 'd', chartLabel: 'กราฟ Δy–d',
    vars: [
      { k: 'lambda', label: 'ความยาวคลื่น λ', unit: 'nm', min: 300, max: 800, step: 10, val: 600 },
      { k: 'd', label: 'ระยะห่างช่อง d', unit: 'mm', min: 0.1, max: 2, step: 0.1, val: 0.2 },
      { k: 'L', label: 'ระยะจอ L', unit: 'm', min: 0.5, max: 5, step: 0.5, val: 2 },
      { k: 'a', label: 'ความกว้างรู a (single slit)', unit: 'mm', min: 0.05, max: 1, step: 0.05, val: 0.1 },
      { k: 'nt', label: 'nt (ฟิล์มบาง)', unit: 'nm', min: 100, max: 2000, step: 50, val: 500 }],
    calc: ({ lambda, d, L, a, nt }) => {
      const dy = (lambda * 1e-9 * L) / (d * 1e-3);
      const theta1 = Math.asin(lambda * 1e-9 / (d * 1e-3));
      const single_min = a > 0 ? Math.asin(lambda * 1e-9 / (a * 1e-3)) * 180 / Math.PI : 0;
      return { label: 'ระยะห่างเส้น Δy', num: dy * 1000, unit: 'mm',
        steps: ['Δy = λL/d = ' + lambda + '×10⁻⁹ × ' + L + ' / (' + d + '×10⁻³) = ' + fmt(dy * 1000, 1) + ' mm', 'θ₁ = arcsin(λ/d) = ' + fmt(theta1 * 180 / Math.PI, 2) + '°', 'Single slit มืดครั้งที่ 1: θ = ' + fmt(single_min, 2) + '°'],
        extra: ['Thin film เสริม: 2nt = (m+0.5)λ → ' + fmt(2 * nt / (lambda + 0.5), 1) + ' λ'],
        insight: 'd ใหญ่ → Δy เล็ก (เส้นแคบ) · L ใหญ่ → Δy ใหญ่ · λ ใหญ่ (สีแดง) → Δy ใหญ่กว่า λ เล็ก (สีน้ำเงิน)' };
    }
  },
  quiz: [
    { q: 'ตาข่าย 500 ช่อง/mm แสง λ = 500 nm มุมสั่ง m=1 เท่าใด', c: ['14.5°', '17.5°', '20.5°', '12.5°'], a: 0, e: 'd = 1/500 mm = 2000 nm, sinθ = mλ/d = 500/2000 = 0.25 → θ = 14.5°' },
    { q: 'ฟิล์มน้ำมันบนน้ำ (n=1.4) ให้สีสว่าง m=0 สีแดง λ=650 nm หนา t เท่าใด', c: ['116 nm', '232 nm', '290 nm', '580 nm'], a: 0, e: '2nt = (m+0.5)λ → t = λ/4n = 650/(4×1.4) = 116 nm' },
    { q: 'ช่องเดียว a = 0.1 mm แสง λ = 500 nm มุมมืดครั้งที่ 1 เท่าใด', c: ['0.29°', '0.57°', '1.15°', '2.3°'], a: 0, e: 'sinθ = λ/a = 500×10⁻⁹/0.1×10⁻³ = 0.005 → θ = 0.29°' }]
},
{
  id: 'static-electricity', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'ไฟฟ้าสถิต', illus: 'electricity',
  summary: 'ประจุไฟฟ้า กฎคูลอมบ์ สนามไฟฟ้า ความกว้างศักย์ ไฟฟ้าสถิตในตัวนำและตัวไม่นำ',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. ประจุไฟฟ้าและกฎคูลอมบ์</h4>
    <p>ประจุมี 2 ชนิด: + และ − · เหมือนกันกัน ตรงข้ามดึง · <b>F = k|q₁q₂|/r²</b> (k = 9×10⁹ N·m²/C²) · e = 1.6×10⁻¹⁹ C (ประจุพื้นฐาน)</p>
    <h4>2. สนามไฟฟ้า</h4>
    <p><b>E = F/q0 = k|q|/r²</b> (N/C) · เส้นสนาม: ออกจาก + เข้า − · จำนวนเส้น ∝ |q| · ระหว่างแผ่นแบนขนาน: E = σ/ε0 = V/d (สม่ำเสมอ)</p>
    <h4>3. ความกว้างศักย์ไฟฟ้า</h4>
    <p><b>V = kq/r</b> (V = J/C) · ความต่างศักย์ ΔV = −∫E·dl · พื้นที่เอกipotential: E = 0 ภายในตัวนำ · ขนานกับเส้นสนาม</p>
    <h4>4. ไฟฟ้าสถิตในตัวนำและตัวไม่นำ</h4>
    <p>ตัวนำ: ประจุอิสระเคลื่อนที่ได้ E<sub>ภายใน</sub> = 0 · การกระตุ้น: ประจุแยก · ตัวไม่นำ: ประจุล็อกติดอะตอม การขั้ว (Polarization)</p>
    <h4>5. คับแชสเตอร์</h4>
    <p><b>C = Q/V</b> (F = C/V) · แผ่นขนาน: C = ε0A/d · อนุกรม: 1/C = Σ1/C<sub>i</sub> · ขนาน: C = ΣC<sub>i</sub> · พลังงาน U = 0.5CV² = 0.5Q²/C</p>`,
  keypoints: ['F = kq₁q₂/r² · E = kq/r² · V = kq/r · k = 9×10⁹', 'E = 0 ภายในตัวนำ · พื้นที่เอกipotential ตั้งฉากกับ E', 'C = Q/V · แผ่นขนาน C = ε0A/d · อนุกรม: 1/C = Σ1/C<sub>i</sub>, ขนาน: C = ΣC<sub>i</sub>', 'U = 0.5CV² · พลังงานเก็บในสนามระหว่างแผ่น'],
  example: {
    q: 'แผ่นแบนขนาน A = 0.01 m², d = 1 mm, V = 12 V จงหา C, Q, U (ε0 = 8.85×10⁻¹²)',
    steps: ['C = ε0A/d = 8.85×10⁻¹² × 0.01 / 0.001 = <b>88.5 pF</b>', 'Q = CV = 88.5×10⁻¹² × 12 = <b>1.06 nC</b>', 'U = 0.5CV² = 0.5 × 88.5×10⁻¹² × 144 = <b>6.37 nJ</b>'],
    answer: 'C = 88.5 pF, Q = 1.06 nC, U = 6.37 nJ'
  },
  formula: {
    display: 'F = kq₁q₂/r²,  E = kq/r²,  V = kq/r,  C = ε0A/d', chartVar: 'r', chartLabel: 'กราฟ E–r',
    vars: [
      { k: 'q', label: 'ประจุ q', unit: 'μC', min: 0.1, max: 10, step: 0.1, val: 1 },
      { k: 'r', label: 'ระยะ r', unit: 'm', min: 0.01, max: 1, step: 0.01, val: 0.1 },
      { k: 'A', label: 'พื้นที่แผ่น A', unit: 'm²', min: 0.001, max: 0.1, step: 0.001, val: 0.01 },
      { k: 'd', label: 'ระยะห่างแผ่น d', unit: 'mm', min: 0.1, max: 10, step: 0.1, val: 1 }],
    calc: ({ q, r, A, d }) => {
      const k = 9e9, qc = q * 1e-6, E = k * qc / (r * r), V = k * qc / r;
      const C = 8.85e-12 * A / (d * 1e-3);
      return { label: 'สนามไฟฟ้า E', num: E, unit: 'N/C',
        steps: ['E = kq/r² = 9×10⁹ × ' + qc + ' / ' + r + '² = ' + fmt(E) + ' N/C', 'V = kq/r = ' + fmt(V) + ' V', 'C (แผ่นขนาน) = ' + fmt(C * 1e12, 1) + ' pF'],
        extra: ['U = 0.5CV² (ถ้ารู้ V)'],
        insight: 'E แปรผกผัน r² · V แปรผกผัน r · C ขึ้นกับ A/d (พื้นที่ใหญ่/ระยะใกล้ → C ใหญ่)' };
    }
  },
  quiz: [
    { q: 'ประจุ 2 μC และ 3 μC ห่าง 0.1 m แรงระหว่างกัน (k = 9×10⁹)', c: ['0.54 N', '5.4 N', '54 N', '540 N'], a: 1, e: 'F = 9×10⁹ × 2×10⁻⁶ × 3×10⁻⁶ / 0.01 = 5.4 N (ดึง)' },
    { q: 'ตัวนำทรงกลมเสียบสายดิน โดนประจุ +q ความเข้มสนามภายในตัวนำ', c: ['kq/r²', '0', 'kq/R²', '∞'], a: 1, e: 'E = 0 ภายในตัวนำเสมอ (ประจุลำเล็งกระจายบนผิว ทำให้สนามภายใน = 0)' },
    { q: 'คับแชสเตอร์ 2 ตัว C₁ = 4 μF, C₂ = 6 μF ต่อขนาน แล้วต่ออนุกรมกับ C₃ = 12 μF C<sub>eq</sub> เท่าใด', c: ['2 μF', '4 μF', '6 μF', '8 μF'], a: 1, e: 'ขนาน: 4+6=10 μF, อนุกรม: 1/C = 1/10 + 1/12 = 11/60 → C = 60/11 ≈ 5.45 μF' }]
},
{
  id: 'ohm-law', subject: 'physics', level: 'ม.4 · ฟิสิกส์ เล่ม 1', title: 'กระแสไฟฟ้าและกฎของโอห์ม', illus: 'electricity',
  summary: 'กระแสไฟฟ้า ความต้านทาน กฎของโอห์ม กำลังไฟฟ้า ตัวต้านทาน อนุกรมและขนาน',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 1 (สสวท.)',
  content: `
    <h4>1. กระแสไฟฟ้าและกฎของโอห์ม</h4>
    <p>I = Q/t (A = C/s) · <b>V = IR</b> (กฎโอห์ม) · R = ρL/A (ขึ้นกับวัสดุ ความยาว พื้นที่ตัดขวาง) · ρ เพิ่มตามอุณหภูมิ (โลหะ)</p>
    <h4>2. กำลังและพลังงานไฟฟ้า</h4>
    <p><b>P = VI = I²R = V²/R</b> (W) · W = Pt (J) · 1 kWh = 3.6×10⁶ J · ประสิทธิภาพ η = P<sub>out</sub>/P<sub>in</sub></p>
    <h4>3. ตัวต้านทาน อนุกรมและขนาน</h4>
    <p>อนุกรม: R = R₁ + R₂ + ... · I เหมือนกัน · V แบ่ง · ขนาน: 1/R = 1/R₁ + 1/R₂ + ... · V เหมือนกัน · I แบ่ง</p>
    <h4>4. เซลล์และแบตเตอรี่</h4>
    <p>EMF ε = พลังงานต่อประจุ (V) · แรงดันปลาย V = ε − Ir (r = ความต้านทานภายใน) · อนุกรม: ε<sub>รวม</sub> = Σε, r<sub>รวม</sub> = Σr · ขนาน: ε เหมือน, 1/r<sub>รวม</sub> = Σ1/r<sub>i</sub></p>
    <h4>5. กฎของคิรคฮอฟฟ์</h4>
    <p>จุด: ΣI<sub>เข้า</sub> = ΣI<sub>ออก</sub> · วง: ΣV = 0 (EMF บวก, IR ลบ ตามทิศกระแส) · ใช้แก้วงจรซับซ้อน</p>`,
  keypoints: ['V = IR · R = ρL/A (ρ เพิ่มตาม T ในโลหะ) · P = VI = I²R = V²/R', 'อนุกรม: R = ΣR, I คงที่ · ขนาน: 1/R = Σ1/R, V คงที่', 'เซลล์: V = ε − Ir · อนุกรม ε รวม, r รวม · ขนาน ε คงที่, r ลด', 'คิรคฮอฟฟ์: จุด ΣI=0, วง ΣV=0 (EMF +, IR − ตามทิศ I)'],
  example: {
    q: 'ตัวต้านทาน 3 ตัว 2Ω, 3Ω, 6Ω ต่อขนาน แล้วต่ออนุกรมกับ 4Ω และแบตเตอรี่ 12V จงหา I ทั้งวงจร',
    steps: ['ขนาน: 1/R = 1/2 + 1/3 + 1/6 = 1 → R<sub>ขนาน</sub> = 1 Ω', 'R<sub>รวม</sub> = 4 + 1 = 5 Ω', 'I = V/R = 12/5 = <b>2.4 A</b>'],
    answer: 'I = 2.4 A'
  },
  formula: {
    display: 'V = IR,  P = VI = I²R,  R = ρL/A', chartVar: 'R1', chartLabel: 'กราฟ I–R₁',
    vars: [
      { k: 'V', label: 'แรงดัน V', unit: 'V', min: 1, max: 24, step: 1, val: 12 },
      { k: 'R1', label: 'R₁', unit: 'Ω', min: 1, max: 100, step: 1, val: 2 },
      { k: 'R2', label: 'R₂', unit: 'Ω', min: 1, max: 100, step: 1, val: 3 },
      { k: 'R3', label: 'R₃', unit: 'Ω', min: 1, max: 100, step: 1, val: 6 },
      { k: 'R4', label: 'R₄ (อนุกรม)', unit: 'Ω', min: 1, max: 100, step: 1, val: 4 }],
    calc: ({ V, R1, R2, R3, R4 }) => {
      const Rpar = 1 / (1/R1 + 1/R2 + 1/R3), Rtot = Rpar + R4, I = V / Rtot, P = V * I;
      return { label: 'กระแส I', num: I, unit: 'A',
        steps: ['R<sub>ขนาน</sub> = 1/(1/' + R1 + ' + 1/' + R2 + ' + 1/' + R3 + ') = ' + fmt(Rpar, 2) + ' Ω', 'R<sub>รวม</sub> = ' + fmt(Rtot, 2) + ' Ω', 'I = V/R = ' + V + '/' + fmt(Rtot, 2) + ' = ' + fmt(I, 2) + ' A', 'P = VI = ' + fmt(P, 1) + ' W'],
        extra: ['V<sub>ขนาน</sub> = I×R<sub>ขนาน</sub> = ' + fmt(I * Rpar, 2) + ' V'],
        insight: 'R ขนาน < R ที่เล็กที่สุด · เพิ่ม R ขนาน → R รวมลด → I เพิ่ม · P = I²R แบ่งตามสัดส่วน R' };
    }
  },
  quiz: [
    { q: 'หลอดไฟ 60W, 220V กระแสที่ไหลเท่าใด', c: ['0.27 A', '0.55 A', '2.7 A', '3.7 A'], a: 0, e: 'I = P/V = 60/220 = 0.273 A' },
    { q: 'ตัวต้านทาน 10Ω ไหลกระแส 2A พลังงานที่ใช้ใน 1 นาทีเท่าใด', c: ['40 J', '400 J', '2400 J', '24000 J'], a: 2, e: 'P = I²R = 4 × 10 = 40 W, W = Pt = 40 × 60 = 2400 J' },
    { q: 'แบตเตอรี่ ε = 12V, r = 1Ω ต่อตัวต้านทาน 5Ω แรงดันปลายเท่าใด', c: ['10 V', '12 V', '2 V', '14 V'], a: 0, e: 'I = 12/(5+1) = 2 A, V = ε − Ir = 12 − 2×1 = 10 V' }]
},
{
  id: 'thermodynamics', subject: 'physics', level: 'ม.5 · ฟิสิกส์ เล่ม 2', title: 'ความร้อนและเทอร์โมไดนามิกส์', illus: 'thermodynamics',
  summary: 'ความร้อนและอุณหภูมิ กฎข้อที่ 1 และ 2 เอนโทรปี เครื่องยนต์ความร้อน ของแข็งและของไหล',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ฟิสิกส์ เล่ม 2 (สสวท.)',
  content: `
    <h4>1. ความร้อน อุณหภูมิ และความจุความร้อน</h4>
    <p>Q = mcΔT (ความจุความร้อนจำเพาะ c) · Q = mL (ความร้อนแฝง) · การถ่ายเทความร้อน: นำ, คลื่น, รังสี · สมดุลอุณหภูมิ: Q<sub>lost</sub> = Q<sub>gained</sub></p>
    <h4>2. กฎข้อที่ 1 ของเทอร์โมไดนามิกส์</h4>
    <p><b>ΔU = Q − W</b> · U = พลังงานภายใน · Q = ความร้อนเข้า (+) · W = งานออก (+) · กระบวนการ: อายโซเทอร์มมัล (T คงที่), แอดิอาบาติก (Q=0), อายโซบาริก (P คงที่), อายโซคอริก (V คงที่)</p>
    <h4>3. กฎข้อที่ 2 และเครื่องยนต์ความร้อน</h4>
    <p>ไม่มีกระบวนการใดทำให้ความร้อนไหลจากเย็นไปร้อนเอง · <b>η = 1 − Q<sub>c</sub>/Q<sub>h</sub> = W/Q<sub>h</sub></b> · เครื่องยนต์คาร์โน: η<sub>max</sub> = 1 − T<sub>c</sub>/T<sub>h</sub> (T ใน K) · ตู้เย็น: COP = Q<sub>c</sub>/W = T<sub>c</sub>/(T<sub>h</sub>−T<sub>c</sub>)</p>
    <h4>4. เอนโทรปี</h4>
    <p><b>ΔS = Q/T</b> (กระบวนการผันกลับได้) · กฎข้อที่ 2: ΔS<sub>universe</sub> ≥ 0 · เอนโทรปีวัดความไม่เป็นระบบ · ระบบปิด S เพิ่มหรือคงที่</p>
    <h4>5. ของแข็งและของไหล</h4>
    <p>ของแข็ง: อะตอมล็อกติด จับกันแน่น มีรูปทรงคงที่ · ของไหล: อะตอมเคลื่อนที่ได้ ไม่มีรูปทรงคงที่ · ความดัน P = F/A · เบอร์นูลลิ: P + 0.5ρv² + ρgh = คงที่</p>`,
  keypoints: ['ΔU = Q − W · Q = mcΔT, Q = mL · η = 1 − T<sub>c</sub>/T<sub>h</sub> (คาร์โน)', 'ΔS = Q/T (rev) · ΔS<sub>universe</sub> ≥ 0 · S วัดความไม่เป็นระบบ', 'แอดิอาบาติก: Q=0, PV^γ = คงที่ · อายโซเทอร์ม: T คงที่, ΔU=0', 'ของแข็งมีโครงสร้างแข็งแรง ของไหลไหลได้ (ของไหล = ของเหลว + แก๊ส)'],
  example: {
    q: 'เครื่องยนต์รับความร้อน Q<sub>h</sub> = 1000 J จากแหล่งร้อน 500 K ปล่อยความร้อน Q<sub>c</sub> = 600 J ไปที่ 300 K จงหา η และ W',
    steps: ['η = 1 − Q<sub>c</sub>/Q<sub>h</sub> = 1 − 600/1000 = <b>0.4 (40%)</b>', 'W = ηQ<sub>h</sub> = 0.4 × 1000 = <b>400 J</b>', 'η<sub>คาร์โน</sub> = 1 − 300/500 = 0.4 (ตรงกัน เพราะเป็นคาร์โน)'],
    answer: 'η = 40%, W = 400 J'
  },
  formula: {
    display: 'ΔU = Q − W,  η = 1 − T<sub>c</sub>/T<sub>h</sub>,  ΔS = Q/T', chartVar: 'Th', chartLabel: 'กราฟ η–T<sub>h</sub>',
    vars: [
      { k: 'Qh', label: 'ความร้อนเข้า Q<sub>h</sub>', unit: 'J', min: 100, max: 5000, step: 100, val: 1000 },
      { k: 'Qc', label: 'ความร้อนออก Q<sub>c</sub>', unit: 'J', min: 0, max: 4000, step: 100, val: 600 },
      { k: 'Th', label: 'อุณหภูมิแหล่งร้อน T<sub>h</sub>', unit: 'K', min: 200, max: 1000, step: 50, val: 500 },
      { k: 'Tc', label: 'อุณหภูมิแหล่งเย็น T<sub>c</sub>', unit: 'K', min: 100, max: 500, step: 50, val: 300 }],
    calc: ({ Qh, Qc, Th, Tc }) => {
      const eta = 1 - Qc / Qh, etaCarnot = 1 - Tc / Th, W = Qh - Qc;
      return { label: 'ประสิทธิภาพ η', num: eta * 100, unit: '%',
        steps: ['η = 1 − Q<sub>c</sub>/Q<sub>h</sub> = 1 − ' + Qc + '/' + Qh + ' = ' + fmt(eta * 100, 1) + '%', 'W = Q<sub>h</sub> − Q<sub>c</sub> = ' + W + ' J', 'η<sub>คาร์โน</sub> = 1 − T<sub>c</sub>/T<sub>h</sub> = 1 − ' + Tc + '/' + Th + ' = ' + fmt(etaCarnot * 100, 1) + '%'],
        extra: ['ΔS<sub>h</sub> = −' + fmt(Qh/Th, 3) + ' J/K, ΔS<sub>c</sub> = +' + fmt(Qc/Tc, 3) + ' J/K'],
        insight: 'η ≤ η<sub>คาร์โน</sub> เสมอ · T<sub>h</sub> ใหญ่ หรือ T<sub>c</sub> เล็ก → η ใกล้เคียง 1 · Q=0 (แอดิอาบาติก) → ΔS=0' };
    }
  },
  quiz: [
    { q: 'น้ำ 200 g ที่ 80°C ผสมน้ำ 300 g ที่ 20°C อุณหภูมิสุดท้าย (c = 4.18 J/g·K)', c: ['40°C', '44°C', '48°C', '52°C'], a: 1, e: 'm₁c(T₁−T) = m₂c(T−T₂) → 200(80−T) = 300(T−20) → 16000−200T = 300T−6000 → 500T = 22000 → T = 44°C' },
    { q: 'กระบวนการใดมี ΔS < 0 ได้ (ระบบ)', c: ['แอดิอาบาติก', 'อายโซเทอร์มมัล', 'การระบายความร้อน', 'ทุกข้อถูก'], a: 2, e: 'ระบบปล่อยความร้อน (Q<0) → ΔS<sub>sys</sub> = Q/T < 0 แต่ ΔS<sub>universe</sub> ≥ 0' },
    { q: 'แก๊สอุดมคติแอดิอาบาติก บีบอัดเร็ว (Q=0) อุณหภูมิจะเป็นอย่างไร', c: ['เพิ่มขึ้น', 'ลดลง', 'คงที่', 'ขึ้นกับแก๊ส'], a: 0, e: 'W<0 (ทำงานบนแก๊ส) ΔU = Q−W = −W > 0 → U เพิ่ม → T เพิ่ม (U ∝ T)' }]
},
/* ================= ชีววิทยา ================= */
{
  id: 'mendel', subject: 'biology', level: 'ม.4 · ชีววิทยา เล่ม 2', title: 'การถ่ายทอดลักษณะทางพันธุกรรม', illus: 'genetics',
  summary: 'กฎของเมนเดล จีโนไทป์ ฟีโนไทป์ และการคำนวณอัตราส่วนลูก',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ชีววิทยา เล่ม 2 (สสวท.)',
  content: `
    <h4>คำศัพท์สำคัญ</h4>
    <ul><li><b>แอลลีล</b> = รูปแบบต่าง ๆ ของยีน เช่น R (เด่น), r (ด้อย)</li>
    <li><b>ฮอมอไซกัส</b> = แอลลีลเหมือนกัน (RR, rr) · <b>เฮเทอโรไซกัส</b> = แอลลีลต่างกัน (Rr)</li>
    <li><b>จีโนไทป์</b> = ชุดของยีน · <b>ฟีโนไทป์</b> = ลักษณะที่แสดงออก</li></ul>
    <h4>กฎข้อที่ 1: กฎการแยก (Law of Segregation)</h4>
    <p>แอลลีลแต่ละคู่จะแยกจากกันไปสู่เซลล์สืบพันธุ์คนละเซลล์ เช่น Rr × Rr ได้ RR : Rr : rr = 1 : 2 : 1 และ กลม : ย่น = 3 : 1</p>
    <h4>กฎข้อที่ 2: กฎการรวมกลุ่มอย่างอิสระ</h4>
    <p>ยีนต่างคู่กันที่อยู่คนละโครโมโซม จะรวมกลุ่มกันอย่างอิสระ เช่น RrYy × RrYy ได้ฟีโนไทป์ 9 : 3 : 3 : 1</p>
    <h4>การผสมเพื่อทดสอบ (Test cross)</h4>
    <p>นำตัวที่แสดงลักษณะเด่นผสมกับตัวด้อย (rr) ถ้าลูกออกมามีลักษณะด้อยด้วย แสดงว่าตัวนั้นเป็นเฮเทอโรไซกัส</p>`,
  keypoints: ['ชนิดเซลล์สืบพันธุ์ = 2ⁿ (n = จำนวนคู่ยีนเฮเทอโรไซกัส)', 'ผสม 1 ลักษณะ (Aa × Aa) ได้ฟีโนไทป์ 3:1', 'ผสม 2 ลักษณะ (AaBb × AaBb) ได้ฟีโนไทป์ 9:3:3:1', 'ใช้ตารางพันเนตต์ช่วยหาอัตราส่วน (ลองในส่วน "จำลอง")'],
  example: {
    q: 'ผสมถั่วลันตาเมล็ดกลม Rr กับ Rr จงหาอัตราส่วนจีโนไทป์และฟีโนไทป์ของรุ่นลูก',
    steps: ['เซลล์สืบพันธุ์ของพ่อแม่แต่ละฝ่าย: R และ r', 'ตารางพันเนตต์: RR, Rr, Rr, rr', 'จีโนไทป์ RR : Rr : rr = <b>1 : 2 : 1</b>', 'ฟีโนไทป์ กลม : ย่น = <b>3 : 1</b>'],
    answer: 'จีโนไทป์ 1:2:1 และฟีโนไทป์ 3:1'
  },
  formula: {
    display: 'ชนิดเซลล์สืบพันธุ์ = 2ⁿ', chartVar: 'n', chartLabel: 'กราฟ 2ⁿ',
    vars: [{ k: 'n', label: 'จำนวนคู่ยีนเฮเทอโรไซกัส', unit: 'คู่', min: 1, max: 6, step: 1, val: 2 }],
    calc: ({ n }) => {
      const g = 2 ** n;
      const ins = Math.round(n) === 1 ? '1 คู่ยีน → ฟีโนไทป์ 3:1 (กฎการแยก)'
        : Math.round(n) === 2 ? '2 คู่ยีน → ฟีโนไทป์ 9:3:3:1 (กฎการรวมกลุ่มอย่างอิสระ)'
        : 'เพิ่มเพียง 1 คู่ยีน จำนวนแบบก็เพิ่มเป็น 2 เท่า (เพิ่มแบบเลขยกกำลัง) จึงทำให้พี่น้องแต่ละคนมีลักษณะต่างกันได้มาก';
      return { label: 'ชนิดเซลล์สืบพันธุ์', num: g, unit: 'แบบ',
        steps: [`ตัวอย่างจีโนไทป์: ${'AaBbCcDdEeFf'.slice(0, 2 * Math.round(n))}`, `ชนิดเซลล์สืบพันธุ์ = 2ⁿ = 2^${n} = <b>${fmt(g, 0)}</b>`,
          `ผสมตัวเอง → จีโนไทป์ = 3ⁿ = ${fmt(3 ** n, 0)} แบบ`, `ฟีโนไทป์ (ข่มสมบูรณ์) = 2ⁿ = ${fmt(g, 0)} แบบ`, `จำนวนช่องในตารางพันเนตต์ = 4ⁿ = ${fmt(4 ** n, 0)} ช่อง`],
        extra: [`จีโนไทป์ ${fmt(3 ** n, 0)} แบบ`, `ช่องตาราง ${fmt(4 ** n, 0)}`], insight: ins };
    }
  },
  quiz: [
    { q: 'จีโนไทป์ AaBb สร้างเซลล์สืบพันธุ์ได้กี่แบบ', c: ['2', '4', '8', '16'], a: 1, e: '2ⁿ = 2² = 4 แบบ ได้แก่ AB, Ab, aB, ab' },
    { q: 'ผสม Aa × aa ลูกที่แสดงลักษณะด้อยมีสัดส่วนเท่าใด', c: ['0', '1/4', '1/2', '3/4'], a: 2, e: 'ได้ Aa : aa = 1 : 1 → ลักษณะด้อย 1/2' },
    { q: 'ผสม AaBb × AaBb ได้อัตราส่วนฟีโนไทป์เท่าใด', c: ['3:1', '1:2:1', '9:3:3:1', '1:1:1:1'], a: 2, e: 'ผสม 2 ลักษณะ เมื่อทั้งสองคู่ยีนข่มสมบูรณ์ → 9:3:3:1' }]
},
{
  id: 'hardy', subject: 'biology', level: 'ม.4 · ชีววิทยา เล่ม 2', title: 'พันธุศาสตร์ประชากร (ฮาร์ดี-ไวน์เบิร์ก)', illus: 'popgen',
  summary: 'ความถี่แอลลีลในประชากร สมการฮาร์ดี-ไวน์เบิร์ก และการหาจำนวนพาหะ',
  ref: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี ชีววิทยา เล่ม 2 บทวิวัฒนาการ (สสวท.)',
  content: `
    <h4>ความถี่แอลลีล</h4>
    <p>ให้ p = ความถี่แอลลีลเด่น (A), q = ความถี่แอลลีลด้อย (a)</p>
    <div class="formula-grid"><div class="formula-box">p + q = 1</div><div class="formula-box">p² + 2pq + q² = 1</div></div>
    <p>p² = ความถี่ AA · 2pq = ความถี่ Aa (พาหะ) · q² = ความถี่ aa</p>
    <h4>เงื่อนไขของสมดุลฮาร์ดี-ไวน์เบิร์ก</h4>
    <ul><li>ประชากรมีขนาดใหญ่</li><li>ผสมพันธุ์แบบสุ่ม</li><li>ไม่มีการกลายพันธุ์</li><li>ไม่มีการอพยพเข้า-ออก</li><li>ไม่มีการคัดเลือกโดยธรรมชาติ</li></ul>
    <p>ถ้าขาดเงื่อนไขใดเงื่อนไขหนึ่ง ความถี่แอลลีลจะเปลี่ยน ซึ่งก็คือการเกิด<b>วิวัฒนาการ</b></p>`,
  keypoints: ['เริ่มคำนวณจาก q² (ฟีโนไทป์ด้อยที่นับได้จริง)', 'q = √(q²) แล้ว p = 1 − q', 'พาหะ = 2pq มักมีมากกว่าคนที่แสดงลักษณะด้อยหลายเท่า', 'ประชากรที่ไม่อยู่ในสมดุล = กำลังเกิดวิวัฒนาการ'],
  example: {
    q: 'ประชากร 10,000 คน มีผู้ป่วยโรคทางพันธุกรรมที่ควบคุมด้วยยีนด้อยบนออโตโซม 100 คน จะมีพาหะประมาณกี่คน',
    steps: ['q² = 100/10,000 = 0.01', 'q = √0.01 = 0.1 → p = 1 − 0.1 = 0.9', '2pq = 2(0.9)(0.1) = 0.18', 'จำนวนพาหะ = 0.18 × 10,000 = <b>1,800 คน</b>'],
    answer: 'พาหะประมาณ 1,800 คน (มากกว่าผู้ป่วย 18 เท่า!)'
  },
  formula: {
    display: 'q = √(q²) , p = 1 − q , พาหะ = 2pq', chartVar: 'q2pct', chartLabel: 'กราฟ % พาหะ เทียบกับ % ลักษณะด้อย',
    vars: [
      { k: 'q2pct', label: 'ร้อยละผู้แสดงลักษณะด้อย (q²)', unit: '%', min: 0.1, max: 64, step: 0.1, val: 1 },
      { k: 'N', label: 'ขนาดประชากร', unit: 'คน', min: 100, max: 20000, step: 100, val: 10000 }],
    calc: ({ q2pct, N }) => {
      const q2 = q2pct / 100, q = Math.sqrt(q2), p = 1 - q, c = 2 * p * q;
      const ins = q > 0.5 ? 'เมื่อ q > 0.5 จำนวนพาหะเริ่มลดลง เพราะคนส่วนใหญ่กลายเป็น aa ไปแล้ว (สังเกตยอดกราฟที่ q = 0.5)'
        : `แม้คนที่แสดงลักษณะด้อยมีเพียง ${q2pct}% แต่มีพาหะถึง ${fmt(c * 100)}% เพราะยีนด้อยส่วนใหญ่ "ซ่อน" อยู่ในพาหะ`;
      return { label: 'ความถี่พาหะ (2pq)', num: c * 100, unit: '%',
        steps: [`q² = ${fmt(q2, 4)} → q = √${fmt(q2, 4)} = ${fmt(q, 3)}`, `p = 1 − q = ${fmt(p, 3)}`,
          `2pq = 2(${fmt(p, 3)})(${fmt(q, 3)}) = <b>${fmt(c, 4)}</b>`, `ในประชากร ${fmt(N, 0)} คน → พาหะ ≈ <b>${fmt(Math.round(c * N), 0)} คน</b>`],
        extra: [`AA ${fmt(p * p * 100)}%`, `Aa ${fmt(c * 100)}%`, `aa ${fmt(q2pct)}%`], insight: ins };
    }
  },
  quiz: [
    { q: 'ประชากรหนึ่งมีความถี่จีโนไทป์ aa (q²) = 0.04 ค่า q และ p เป็นเท่าใด', c: ['q = 0.04, p = 0.96', 'q = 0.2, p = 0.8', 'q = 0.16, p = 0.84', 'q = 0.4, p = 0.6'], a: 1, e: 'q = √0.04 = 0.2 → p = 1 − 0.2 = 0.8' },
    { q: 'ข้อใดทำให้ประชากรไม่อยู่ในสมดุลฮาร์ดี-ไวน์เบิร์ก', c: ['ประชากรมีขนาดใหญ่', 'ผสมพันธุ์แบบสุ่ม', 'มีการอพยพเข้า-ออก', 'ไม่มีการกลายพันธุ์'], a: 2, e: 'การอพยพ (gene flow) ทำให้ความถี่แอลลีลเปลี่ยน' },
    { q: 'ถ้า p = 0.7 ความถี่ของจีโนไทป์ AA เป็นเท่าใด', c: ['0.21', '0.42', '0.49', '0.7'], a: 2, e: 'AA = p² = 0.7² = 0.49' }]
}
];

/* ---------- คลังแนวข้อสอบ ---------- */
const EXAM = [
  { s: 'physics', q: 'ขว้างลูกบอลขึ้นในแนวดิ่งด้วยความเร็วต้น 20 m/s ลูกบอลจะขึ้นไปได้สูงสุดกี่เมตร (g = 10 m/s²)', c: ['10 m', '20 m', '40 m', '200 m'], a: 1, e: 'ที่จุดสูงสุด v = 0 → 0 = u² − 2gs → s = 400/20 = 20 m' },
  { s: 'physics', q: 'วัตถุมวล 5 kg เดิมอยู่นิ่ง ถูกแรงลัพธ์ 10 N กระทำนาน 3 s จะมีความเร็วเท่าใด', c: ['2 m/s', '3 m/s', '6 m/s', '15 m/s'], a: 2, e: 'a = F/m = 2 m/s² → v = 0 + 2(3) = 6 m/s' },
  { s: 'physics', q: 'ยิงวัตถุจากพื้นด้วยอัตราเร็วเท่ากัน มุมยิงใดให้ระยะตกไกลที่สุด (ไม่คิดแรงต้านอากาศ)', c: ['30°', '45°', '60°', '90°'], a: 1, e: 'R = u²sin2θ/g มีค่ามากที่สุดเมื่อ sin2θ = 1 → θ = 45°' },
  { s: 'physics', q: 'คาบของลูกตุ้มอย่างง่าย (มุมแกว่งเล็ก) ขึ้นอยู่กับปริมาณใด', c: ['มวลลูกตุ้ม', 'แอมพลิจูด', 'ความยาวเชือกและค่า g', 'มวลและความยาวเชือก'], a: 2, e: 'T = 2π√(L/g) ไม่ขึ้นกับมวลและแอมพลิจูด (เมื่อมุมแกว่งเล็ก)' },
  { s: 'chemistry', q: 'สารละลาย HCl เข้มข้น 0.01 mol/dm³ มี pH เท่าใด', c: ['1', '2', '12', '0.01'], a: 1, e: 'HCl เป็นกรดแก่ แตกตัวสมบูรณ์ → [H₃O⁺] = 10⁻² → pH = 2' },
  { s: 'chemistry', q: 'ไทเทรต HCl 25.00 cm³ ด้วย NaOH 0.10 mol/dm³ ถึงจุดยุติใช้ NaOH 20.00 cm³ ความเข้มข้นของ HCl เป็นเท่าใด', c: ['0.08 M', '0.10 M', '0.125 M', '0.20 M'], a: 0, e: 'อัตราส่วนโมล 1:1 → C(25) = 0.10(20) → C = 0.08 mol/dm³' },
  { s: 'chemistry', q: 'แก๊ส N₂ 14 g มีจำนวนโมเลกุลเท่าใด (N = 14)', c: ['3.01×10²³', '6.02×10²³', '1.20×10²⁴', '8.43×10²⁴'], a: 0, e: 'M ของ N₂ = 28 → n = 0.5 mol → 0.5 × 6.02×10²³ = 3.01×10²³' },
  { s: 'chemistry', q: 'แก๊สปริมาตร 2 dm³ ที่ 300 K เมื่อเพิ่มอุณหภูมิเป็น 600 K ที่ความดันคงที่ ปริมาตรใหม่เป็นเท่าใด', c: ['1 dm³', '2 dm³', '4 dm³', '6 dm³'], a: 2, e: 'กฎของชาร์ล: 2/300 = V₂/600 → V₂ = 4 dm³' },
  { s: 'biology', q: 'จีโนไทป์ AaBbCc (ยีนอยู่คนละโครโมโซม) สร้างเซลล์สืบพันธุ์ได้กี่แบบ', c: ['3', '6', '8', '9'], a: 2, e: '2ⁿ = 2³ = 8 แบบ' },
  { s: 'biology', q: 'ตาบอดสีควบคุมด้วยยีนด้อยบนโครโมโซม X ถ้าแม่เป็นพาหะและพ่อตาปกติ ลูกชายมีโอกาสตาบอดสีเท่าใด', c: ['0', '1/4', '1/2', '1'], a: 2, e: 'แม่ XᴮXᵇ × พ่อ XᴮY → ลูกชายได้ Y จากพ่อ และได้ Xᵇ จากแม่ด้วยโอกาส 1/2' },
  { s: 'biology', q: 'ประชากรที่อยู่ในสมดุลฮาร์ดี-ไวน์เบิร์กมี q = 0.3 ความถี่ของพาหะ (Aa) เป็นเท่าใด', c: ['0.09', '0.21', '0.42', '0.49'], a: 2, e: 'p = 0.7 → 2pq = 2(0.7)(0.3) = 0.42' },
  { s: 'biology', q: 'กฎข้อที่ 1 ของเมนเดลกล่าวถึงเรื่องใด', c: ['การรวมกลุ่มอย่างอิสระ', 'การแยกของแอลลีล', 'การข่มไม่สมบูรณ์', 'การกลายพันธุ์'], a: 1, e: 'กฎการแยก: แอลลีลแต่ละคู่แยกจากกันไปสู่เซลล์สืบพันธุ์คนละเซลล์' }
];

/* ---------- สื่อ PhET ---------- */
const MEDIA = [
  { t: 'Projectile Motion', s: 'physics', slug: 'projectile-motion', icon: '🎯', d: 'ยิงวัตถุ ปรับมุม ความเร็ว และแรงต้านอากาศ' },
  { t: 'Forces and Motion: Basics', s: 'physics', slug: 'forces-and-motion-basics', icon: '🛒', d: 'แรงลัพธ์ แรงเสียดทาน และกฎของนิวตัน' },
  { t: 'Wave on a String', s: 'physics', slug: 'wave-on-a-string', icon: '〰️', d: 'คลื่นในเส้นเชือก ความถี่ และแอมพลิจูด' },
  { t: 'Gas Properties', s: 'chemistry', slug: 'gas-properties', icon: '🎈', d: 'ความดัน ปริมาตร อุณหภูมิของแก๊ส' },
  { t: 'pH Scale', s: 'chemistry', slug: 'ph-scale', icon: '🧪', d: 'ค่า pH ของสารในชีวิตประจำวัน' },
  { t: 'Build an Atom', s: 'chemistry', slug: 'build-an-atom', icon: '⚛️', d: 'สร้างอะตอมจากโปรตอน นิวตรอน อิเล็กตรอน' },
  { t: 'Natural Selection', s: 'biology', slug: 'natural-selection', icon: '🐇', d: 'การคัดเลือกโดยธรรมชาติและวิวัฒนาการ' },
  { t: 'Gene Expression Essentials', s: 'biology', slug: 'gene-expression-essentials', icon: '🧬', d: 'การแสดงออกของยีนและการสร้างโปรตีน' }
];