{
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pip.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pip.' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem('pip.' + k); } catch {} }
};
const icons = {
  home: 'M4 11 L12 4 L20 11 M6 10 V20 H18 V10', speak: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16.5 9 Q18.5 12 16.5 15 M19 6 Q23 12 19 18',
  show: 'M8 5 L19 12 L8 19 Z', trace: 'M4 18 Q8 6 12 12 T20 6', pencil: 'M4 20 L5 15 L16 4 L20 8 L9 19 Z M14 6 L18 10',
  crayon: 'M9 21 V9 L12 3 L15 9 V21 Z M9 12 H15 M9 18 H15', brush: 'M20 4 L11 13 M11 13 C7 12 6 15 6 17 C6 19 5 20 3 20 C8 22 13 20 13 15 Z',
  eraser: 'M9 20 L3 14 L13 4 L20 11 L11 20 Z M8 9 L15 16 M9 20 H20', undo: 'M9 5 L4 10 L9 15 M4 10 H14 Q20 10 20 15 Q20 20 14 20',
  redo: 'M15 5 L20 10 L15 15 M20 10 H10 Q4 10 4 15 Q4 20 10 20', paper: 'M5 3 H15 L19 7 V21 H5 Z M15 3 V7 H19 M8 17 Q10 11 12 14 T16 12', ipad: 'M5 3 H19 V21 H5 Z M11 18 H13', music: 'M9 18 V6 L19 4 V16 M9 18 A3 2.5 0 1 1 9 17.9 M19 16 A3 2.5 0 1 1 19 15.9',
  tip: 'M12 3 A6 6 0 0 1 15 14.5 V17 H9 V14.5 A6 6 0 0 1 12 3 Z M10 21 H14', full: 'M4 9 V4 H9 M15 4 H20 V9 M20 15 V20 H15 M9 20 H4 V15',
  clear: 'M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 21 H17 L18 7'
};
/* Everyone has their own drawings, drafts and settings. The first person's are saved
   without a prefix. Real names and the title are typed in, or come back from a backup,
   and stay on the iPad: never write them in these files. */
const PEOPLE = [{ id: 'one', name: 'Artist 1', avatar: '', likes: [] }, { id: 'two', name: 'Artist 2', avatar: '', likes: ['heroes'] }];
let family = store.get('profiles', { rev: 0, list: PEOPLE });
let me = store.get('who', 'one');
const mine = {
  key: k => (me === 'one' ? '' : me + '.') + k,
  get: (k, d) => store.get(mine.key(k), d), set: (k, v) => store.set(mine.key(k), v), del: k => store.del(mine.key(k))
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`;

/* ---------- line art ---------- */
const line = (d, cls = '') => {
  const k = { '*': 'f', '~': 'thin' }[d[0]];
  return `<path class="ln ${k || ''} ${cls}" d="${k ? d.slice(1) : d}"/>`;
};
const photoOk = u => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u);
const fillArt = l => (l.photo && photoOk(l.photo) ? `<image href="${l.photo}" x="20" y="20" width="960" height="960"${l.color === false ? ' style="filter:grayscale(1)"' : ''}/>` : '') + l.fills.map(([d, c]) => `<path d="${d}" fill="${c}"/>`).join('');
const fullArt = l => fillArt(l) + l.steps.flatMap(s => s.lines).map(d => line(d)).join('');
const byId = id => LESSONS.find(l => l.id === id) || (id?.startsWith('scene.') ? scene(id) : id === 'myphoto' ? mine.get('draft.myphoto', null)?.made : undefined);
const FREE = { id: 'free', name: 'Free drawing', bg: '#ffd98a', steps: [], fills: [] };
const IDEAS = ['A snail with a very fancy house on its back.', 'Your family as animals.', 'A monster who loves pancakes.', 'A treehouse with a slide.',
  'The silliest hat in the world.', 'A robot walking its dog.', 'What lives at the bottom of the sea?', 'Your own pet dragon.', 'A garden where candy grows.', 'A house on the moon.'];

/* Draw the new lines one after another with a moving pencil, like a hand would. */
const HAND = ['<path d="M262 120 L345 48 L470 210 L372 292 Z" fill="#8d5fd6"/><path d="M92 -12 C130 -46 205 -48 250 -6 C292 32 322 74 338 112 L262 190 C214 176 160 172 128 136 C92 112 74 40 92 -12 Z" fill="#e3ab82"/><path d="M96 34 C76 38 74 66 94 74 L150 84 M104 76 C88 84 92 108 112 114 L166 118 M124 116 C116 130 128 146 146 148 L190 146" fill="#e3ab82"/><path d="M38 -64 C50 -84 72 -86 92 -78 L196 -44 C232 -28 220 22 182 14 L72 -28 C44 -34 30 -48 38 -64 Z" fill="#e3ab82"/>',
  '<path d="M26 -20 C28 -42 50 -46 68 -34 L156 22 C182 46 156 78 122 62 L44 10 C28 2 24 -8 26 -20 Z" fill="#edb990"/><path d="M34 -24 Q42 -34 54 -28" fill="none"/>'].map(p => `<g stroke="#3a2145" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${p}</g>`);
const TIP = '<g class="tip">' + HAND[0] + '<path d="M0 0 L22 -52 L52 -22 Z" fill="#fbe0bd"/><path d="M0 0 L9 -21 L21 -9 Z" fill="#3a2145"/><path d="M22 -52 L52 -22 L152 -122 L122 -152 Z" fill="#ffd24d"/><path d="M122 -152 L152 -122 L176 -146 Q184 -166 170 -172 Q160 -184 146 -176 Z" fill="#ff8fc0"/><path d="M0 0 L22 -52 L146 -176 Q160 -184 170 -172 Q184 -166 176 -146 L52 -22 Z M22 -52 L52 -22 M122 -152 L152 -122" fill="none" stroke="#3a2145" stroke-width="6" stroke-linejoin="round"/>' + HAND[1] + '</g>';
const still = matchMedia('(prefers-reduced-motion:reduce)');
function animate(svg, speed = 1, run = {}, done = () => {}) {
  svg.run = run;
  svg.querySelector('.tip')?.remove();
  if (still.matches) return done();
  let t0 = 0;
  const near = svg.viewBox.baseVal.width / 1000;     // zoomed in: keep the hand the same size
  const parts = [...svg.querySelectorAll('.new:not(.look *)')].map(p => {
    const n = p.getTotalLength(), thin = p.classList.contains('thin'), t = (thin ? Math.max(.2, n / 600) : Math.max(.5, n / 290)) / speed, o = { p, n, t0, t };
    t0 += t + (thin ? .08 : .45);   // a short rest between lines, like a real hand
    p.style.strokeDasharray = n + ' ' + (n + 40); p.style.strokeDashoffset = n + 20; p.style.fillOpacity = 0;
    return o;
  });
  const cap = 9 / speed;              // long stretches of shading speed up, so nobody waits
  if (t0 > cap && parts.length > 24) { const k = cap / t0; t0 = cap; for (const o of parts) { o.t0 *= k; o.t *= k; } }
  svg.insertAdjacentHTML('beforeend', TIP);
  const tip = svg.lastElementChild, from = performance.now() + 250;
  (function frame() {
    if (svg.run !== run || !tip.isConnected) return;
    const now = (performance.now() - from) / 1000;
    for (const o of parts) {
      const k = Math.min(1, Math.max(0, (now - o.t0) / o.t));
      if (k > 0 && !o.done) {
        o.p.style.strokeDashoffset = o.n * (1 - k);
        const q = o.p.getPointAtLength(o.n * k); tip.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${.8 * near})`);
        if (k === 1) { o.done = true; o.p.style.strokeDasharray = 'none'; o.p.style.fillOpacity = ''; }
      }
    }
    if (now < t0) requestAnimationFrame(frame); else { tip.remove(); done(); }
  })();
  if (parts[0]) { const q = parts[0].p.getPointAtLength(0); tip.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${.8 * near})`); }
}

/* On paper, every step has three beats: see where the line sits in the finished
   picture, watch it being drawn (close up if it is small), then it's your turn. */
const wait = ms => new Promise(r => setTimeout(r, ms));
async function demo(look, speed = 1) {
  const svg = $('demo'), run = svg.run = {}, on = () => svg.run === run && onPaper() && !$('lesson').hidden;
  const S = L.steps[D.step], fresh = S.lines.map(d => line(d, 'new')).join('');
  $('lesson').classList.remove('turn');
  svg.setAttribute('viewBox', '0 0 1000 1000'); svg.style.setProperty('--near', 1);
  svg.innerHTML = `<g class="old">${L.steps.slice(0, D.step).flatMap(s => s.lines).map(d => line(d)).join('')}</g><g class="fresh">${fresh}</g>`;
  const f = svg.querySelector('.fresh'), b = f.getBBox();
  if (D.step === 0) svg.insertAdjacentHTML('beforeend', sizeMark());
  if (look && !still.matches) {
    svg.querySelector('.old').classList.add('hide'); f.classList.add('hide');
    svg.insertAdjacentHTML('beforeend', `<g class="look"><g class="bg">${fullArt(L)}</g>${fresh}</g>`);
    await wait(1700); if (!on()) return;
    const g = svg.querySelector('.look'); g.style.opacity = 0; svg.querySelector('.old').classList.remove('hide');
    await wait(480); if (!on()) return;
    g.remove();
  }
  const w = Math.max(b.width, b.height), close = w < 330 && !still.matches, z = Math.max(430, w * 1.7);
  const fit1 = c => Math.max(0, Math.min(1000 - z, c - z / 2)), box = [fit1(b.x + b.width / 2), fit1(b.y + b.height / 2), z];
  if (close) { await zoom(svg, [0, 0, 1000], box, on); if (!on()) return; }
  f.classList.remove('hide');
  await new Promise(r => animate(svg, speed, run, r)); if (!on()) return;
  if (close) { await wait(500); if (!on()) return; await zoom(svg, box, [0, 0, 1000], on); if (!on()) return; }
  await Promise.race([talking, wait(12000)]); if (!on()) return;   // let Pip finish talking
  $('lesson').classList.add('turn');
}
function zoom(svg, a, b, on) {
  const from = performance.now();
  return new Promise(done => (function frame() {
    if (!on()) return done();
    const k = Math.min(1, (performance.now() - from) / 550), e = k * k * (3 - 2 * k), v = a.map((n, i) => n + (b[i] - n) * e);
    svg.setAttribute('viewBox', `${v[0]} ${v[1]} ${v[2]} ${v[2]}`); svg.style.setProperty('--near', .35 + .65 * v[2] / 1000);
    if (k < 1) requestAnimationFrame(frame); else done();
  })());
}
/* How big to draw it: the whole picture, marked against the edges of the page. */
function sizeMark() {
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  t.innerHTML = L.steps.flatMap(s => s.lines).map(d => line(d)).join(''); t.style.visibility = 'hidden'; $('demo').append(t);
  const b = t.getBBox(); t.remove();
  return `<rect class="mark" x="${b.x - 25}" y="${b.y - 25}" width="${b.width + 50}" height="${b.height + 50}" rx="30"/>`;
}

/* ---------- canvas ---------- */
const cPaint = $('c-paint'), cInk = $('c-ink'), paper = $('paper');
const xPaint = cPaint.getContext('2d'), xInk = cInk.getContext('2d');
const WIDTH = { pencil: [8, 14, 24], crayon: [28, 55, 95], brush: [16, 38, 75], eraser: [36, 70, 130] };
const COLORS = [['#3a2145', 'dark'], ['#8a5a3c', 'brown'], ['#e8394f', 'red'], ['#ff8a3c', 'orange'], ['#ffd24d', 'yellow'], ['#5dbb63', 'green'],
  ['#1f8a83', 'teal'], ['#4db8ee', 'light blue'], ['#3560d8', 'blue'], ['#8d5fd6', 'purple'], ['#ff8fc0', 'pink'], ['#f8cfae', 'peach'], ['#9a96a3', 'gray'], ['#ffffff', 'white']];
const inks = () => [...COLORS, ...(has('rainbowpen') ? [['rainbow', 'rainbow']] : []), ...(has('glitter') ? [['glitter', 'gold glitter']] : [])];
let tool = 'pencil', color = COLORS[0][0], size = 1;
let L = null, D = null;   // the lesson, and the drawing being made
let redo = [], live = null, livePointer = null;
let trace, aloud, where, rate = Math.max(.7, store.get('rate', .8));
function loadMine() { trace = mine.get('trace', true); aloud = mine.get('talk', true); where = mine.get('where', ''); }
loadMine();
let penSeen = store.get('pen', false), fingers = store.get('fingers', true);

const waxCache = {};
function wax(c) {
  if (waxCache[c]) return waxCache[c];
  const t = document.createElement('canvas'), n = t.width = t.height = 160, x = t.getContext('2d');
  x.fillStyle = c === 'glitter' ? '#d99a1c' : c; x.fillRect(0, 0, n, n);
  const im = x.getImageData(0, 0, n, n);
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  if (c === 'glitter') { for (let i = 0; i < im.data.length; i += 4) { const v = rnd(); if (v > .72) for (let j = 0; j < 3; j++) im.data[i + j] += (255 - im.data[i + j]) * (v > .9 ? .95 : .45); } }
  else for (let i = 3; i < im.data.length; i += 4) im.data[i] = rnd() < .22 ? 90 : 235;
  x.putImageData(im, 0, 0);
  return waxCache[c] = xPaint.createPattern(t, 'repeat');
}
/* A stroke is {t:tool, c:color, w:width, l:layer, p:[x,y,pressure,...]}. Layer: 0 paint, 1 ink, 2 both. */
const layers = (op, p, k) => op.l === 0 ? [p] : op.l === 1 ? [k] : [p, k];
function pen(x, op, pr, i = 0) {
  x.lineCap = x.lineJoin = 'round';
  x.globalCompositeOperation = op.t === 'eraser' ? 'destination-out' : 'source-over';
  x.strokeStyle = op.t === 'eraser' ? '#000' : op.c === 'rainbow' ? `hsl(${i * 7 % 360} 85% 58%)` : op.t === 'crayon' || op.c === 'glitter' ? wax(op.c) : op.t === 'eraser' ? '#000' : op.c;
  x.lineWidth = op.w * pr;
}
function segment(x, op, i) {      // i = point number; smooth curve through the middles
  const p = op.p, X = n => p[n * 3], Y = n => p[n * 3 + 1];
  pen(x, op, p[i * 3 + 2], i);
  x.beginPath();
  if (i === 0) { x.moveTo(X(0), Y(0)); x.lineTo(X(0) + .01, Y(0)); }
  else if (i === 1) { x.moveTo(X(0), Y(0)); x.lineTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2); }
  else {
    x.moveTo((X(i - 2) + X(i - 1)) / 2, (Y(i - 2) + Y(i - 1)) / 2);
    x.quadraticCurveTo(X(i - 1), Y(i - 1), (X(i - 1) + X(i)) / 2, (Y(i - 1) + Y(i)) / 2);
  }
  x.stroke();
}
function tail(x, op) {
  const p = op.p, n = p.length / 3 - 1;
  if (n < 1) return;
  pen(x, op, p[n * 3 + 2], n);
  x.beginPath(); x.moveTo((p[n * 3 - 3] + p[n * 3]) / 2, (p[n * 3 - 2] + p[n * 3 + 1]) / 2); x.lineTo(p[n * 3], p[n * 3 + 1]); x.stroke();
}
function paintAll(ops, a, b, px) {
  for (const x of [a, b]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, px, px); x.setTransform(px / 1000, 0, 0, px / 1000, 0, 0); }
  for (const op of ops) for (const x of layers(op, a, b)) {
    if (op.t === 'clear') { x.clearRect(0, 0, 1000, 1000); continue; }
    for (let i = 0; i < op.p.length / 3; i++) segment(x, op, i);
    tail(x, op);
  }
}
const repaint = () => { if (D) paintAll(D.ops, xPaint, xInk, cInk.width); };
function fit() {
  if ($('lesson').hidden) return;
  const s = Math.floor(Math.min($('stage').clientWidth, $('stage').clientHeight));
  if (s < 50) return;
  for (const el of [paper, $('demo')]) el.style.width = el.style.height = s + 'px';
  const px = Math.round(s * Math.min(devicePixelRatio || 1, 2));
  if (cInk.width !== px) { for (const c of [cPaint, cInk]) c.width = c.height = px; repaint(); }
}
const roStage = new ResizeObserver(fit); roStage.observe($('stage'));

function snapshot(px) {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };
  const a = mk(), b = mk(), out = mk(), x = out.getContext('2d');
  paintAll(D.ops, a.getContext('2d'), b.getContext('2d'), px);
  x.fillStyle = '#fff'; x.fillRect(0, 0, px, px); x.drawImage(a, 0, 0); x.drawImage(b, 0, 0);
  return out;
}
/* Kept under 200 KB, so a backup of many drawings stays a sensible size. */
function picture(make = snapshot) {
  for (const [px, q] of [[900, .88], [800, .8], [700, .7], [560, .6]]) {
    const u = make(px).toDataURL('image/jpeg', q);
    if (u.length < 200000 || px === 560) return u;
  }
}

const onPaper = () => L !== FREE && where === 'paper';
const coloring = () => L !== FREE && L.color && D.step >= L.steps.length;
function point(e, box) {
  const pr = e.pointerType === 'pen' && tool !== 'eraser' ? .55 + Math.min(1, e.pressure || .4) * .9 : 1;
  live.p.push(r1((e.clientX - box.left) / box.width * 1000), r1((e.clientY - box.top) / box.height * 1000), Math.round(pr * 100) / 100);
  for (const x of layers(live, xPaint, xInk)) segment(x, live, live.p.length / 3 - 1);
}
paper.addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault();
  if (e.pointerType === 'pen' && !penSeen) {   // Apple Pencil found: ignore resting hands from now on
    penSeen = true; fingers = false; store.set('pen', true); store.set('fingers', false); drawTools();
    toast('Pencil found! Fingers and palms won’t draw now.');
  }
  if (e.pointerType === 'touch' && !fingers) return;
  if (live) {
    if (e.pointerType !== 'pen') return;
    live = null; repaint();                    // a palm landed first: drop its mark
  }
  livePointer = e.pointerId;
  try { paper.setPointerCapture(e.pointerId); } catch {}
  const l = tool === 'eraser' ? (coloring() ? 0 : 2) : tool === 'pencil' ? 1 : 0;
  live = { t: tool, c: color, w: WIDTH[tool][size], l, p: [] };
  point(e, paper.getBoundingClientRect());
});
paper.addEventListener('pointermove', e => {
  if (!live || e.pointerId !== livePointer) return;
  const box = paper.getBoundingClientRect(), many = e.getCoalescedEvents?.() || [];
  for (const q of many.length ? many : [e]) point(q, box);
});
function lift(e) {
  if (!live || e.pointerId !== livePointer) return;
  for (const x of layers(live, xPaint, xInk)) tail(x, live);
  D.ops.push(live); live = null; redo = [];
  changed();
}
paper.addEventListener('pointerup', lift);
paper.addEventListener('pointercancel', e => { if (live && e.pointerId === livePointer) { live = null; repaint(); } });
for (const t of ['touchstart', 'touchmove']) paper.addEventListener(t, e => e.preventDefault(), { passive: false });
$('lesson').addEventListener('contextmenu', e => e.preventDefault());

let saveTimer;
function changed() {
  drawTools();
  clearTimeout(saveTimer); saveTimer = setTimeout(keepDraft, 400);
}
function keepDraft() { clearTimeout(saveTimer); if (D && (D.ops.length || D.step || D.made)) mine.set('draft.' + L.id, D); }
addEventListener('pagehide', keepDraft);
document.addEventListener('visibilitychange', () => { if (document.hidden) keepDraft(); });

/* ---------- tools ---------- */
function drawTools() {
  if (!D) return;
  const b = (id, html, label, on, extra = '') => `<button id="${id}" aria-label="${label}" ${on === null ? '' : `aria-pressed="${on}"`} ${extra}>${html}</button>`;
  const had = document.activeElement?.id;
  $('tools').innerHTML = ['pencil', 'crayon', 'brush', 'eraser'].map(t => b('t-' + t, icon(t), t, t === tool)).join('')
    + b('t-undo', icon('undo'), 'undo', null, D.ops.length ? '' : 'disabled') + b('t-redo', icon('redo'), 'redo', null, redo.length ? '' : 'disabled')
    + [10, 18, 28].map((d, i) => b('s-' + i, `<i style="width:${d}px;height:${d}px"></i>`, ['thin', 'medium', 'thick'][i], i === size, 'class="size"')).join('')
    + inks().map(([c, n], i) => b('c-' + i, '', n, c === color && tool !== 'eraser', `class="col ${i < COLORS.length ? '' : c}" style="--c:${i < COLORS.length ? c : '#fff'}"`)).join('')
    + b('t-clear', icon('clear'), 'clear the paper', null, D.ops.length ? '' : 'disabled')
    + (penSeen ? `<button id="t-finger" class="wide" aria-pressed="${fingers}">Finger drawing</button>` : '');
  if (had && $('tools').contains($(had))) $(had).focus({ preventScroll: true });
}
$('tools').addEventListener('click', e => {
  const id = e.target.closest('button')?.id;
  if (!id || live) return;
  const [k, v] = id.split('-');
  if (k === 's') size = +v;
  else if (k === 'c') { color = inks()[v][0]; if (tool === 'eraser') tool = coloring() ? 'crayon' : 'pencil'; }
  else if (v === 'undo') { redo.push(D.ops.pop()); repaint(); return changed(); }
  else if (v === 'redo') { D.ops.push(redo.pop()); repaint(); return changed(); }
  else if (v === 'clear') { D.ops.push({ t: 'clear', l: coloring() ? 0 : 2 }); redo = []; repaint(); toast('All clean! Tap undo to bring it back.'); return changed(); }
  else if (v === 'finger') { fingers = !fingers; store.set('fingers', fingers); }
  else tool = v;
  drawTools();
});

/* ---------- lesson ---------- */
function show(id) {
  for (const m of ['who', 'home', 'gallery', 'lesson']) $(m).hidden = m !== id;
  if (id !== 'lesson') { L = D = null; playMusic(false); try { sessionStorage.removeItem('pip.open'); } catch {} hush(); scrollTo(0, 0); }
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
/* The same picture can be easy (outline), medium (with shading) or hard (with every
   detail), and a pencil sketch or in color. Drawings begun before that have no choices. */
const layered = l => l.steps.some(s => s.part === 'Shading');
const PARTS = [[], ['Outline'], ['Outline', 'Shading'], ['Outline', 'Shading', 'Pattern']];
function make(l, { color = true, depth = 3 } = {}) {
  return { ...l, color, fills: color ? l.fills.filter(f => !(f[2] > depth)) : [], steps: layered(l) ? l.steps.filter(s => PARTS[depth].includes(s.part)) : l.steps };
}
const chips = (name, list, now) => `<div class="chips" role="group" data-set="${name}">${list.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
/* Before a new drawing: choose how to do it. A half-finished one just carries on. */
function begin(l) {
  if (l === FREE || mine.get('draft.' + l.id, null)) return open(l);
  const o = { color: true, depth: l.level, ...mine.get('opts', {}), where: where || 'paper' };
  const twin = LESSONS.find(x => x.of === l.id), draw = () => {
    const now = o.real && twin ? twin : l, v = make(now, o);
    sheet(`<h2></h2><div class="setup"><svg viewBox="0 0 1000 1000" aria-hidden="true" style="background:${v.color ? l.bg : '#f6f3ee'}"><g transform="translate(60 60) scale(.88)">${fullArt(v)}</g></svg><div>
      ${twin ? '<div><b>Style</b>' + chips('real', [[false, 'Cute'], [true, 'Realistic']], !!o.real) + '</div>' : ''}
      ${layered(now) ? '<div><b>Level</b>' + chips('depth', [[1, 'Easy'], [2, 'Medium'], [3, 'Hard']], o.depth) + '</div>' : ''}
      <div><b>Finish</b>${chips('color', [[false, 'Pencil sketch'], [true, 'Full color']], o.color)}</div>
      <div><b>Draw it on</b>${chips('where', [['paper', 'Real paper'], ['ipad', 'The iPad']], o.where)}</div></div></div>
      <div class="row"><button class="big" id="o-go">Let’s draw!</button><button class="big light" id="o-no">Not this one</button></div>`);
    $('card').querySelector('h2').textContent = l.name;
    $('card').querySelectorAll('[data-set]').forEach(g => g.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const t = b.dataset.v; o[g.dataset.set] = { true: true, false: false, 1: 1, 2: 2, 3: 3 }[t] ?? t; draw();
      $('card').querySelector(`[data-set="${g.dataset.set}"] [aria-pressed=true]`)?.focus({ preventScroll: true });
    });
    $('o-no').onclick = closeSheet;
    $('o-go').onclick = () => {
      closeSheet(); where = o.where; mine.set('where', where); mine.set('opts', { color: o.color, depth: o.depth, real: o.real });
      open(o.real && twin ? twin : l, o);
    };
  };
  draw();
}
function open(l, o) {
  D = mine.get('draft.' + l.id, null) || { id: newId(), step: 0, ops: [], color: o?.color, depth: o?.depth, made: l.id === 'myphoto' ? l : undefined };
  L = l === FREE ? FREE : l = make(l, D);
  if (!where) where = 'paper';
  D.step = Math.min(D.step, l.steps.length - (l.color === false ? 1 : 0));
  redo = []; live = null;
  try { sessionStorage.setItem('pip.open', l.id); sessionStorage.setItem('pip.opts', JSON.stringify({ color: D.color, depth: D.depth })); } catch {}
  show('lesson');
  $('lesson').style.setProperty('--bg', l.bg);
  $('l-name').textContent = l.name;
  if (l === FREE) $('say').textContent = 'You could draw: ' + IDEAS[Math.floor(Math.random() * IDEAS.length)];
  for (const id of ['example', 'b-trace', 'parts']) $(id).style.display = l === FREE ? 'none' : '';
  $('lesson').classList.toggle('onpaper', onPaper());
  fit(); repaint(); setStep(D.step, true);
}
function setWhere(w) {
  where = w; mine.set('where', w);
  $('lesson').classList.toggle('onpaper', onPaper());
  fit(); repaint(); setStep(D.step);
}
function askWhere() {
  sheet(`<h2>Where do you want to draw?</h2><div class="pick"><button id="w-paper">${icon('paper')}On real paper</button><button id="w-ipad">${icon('ipad')}On the iPad</button></div><p>You can switch any time.</p>`);
  $('w-paper').onclick = () => { closeSheet(); setWhere('paper'); };
  $('w-ipad').onclick = () => { closeSheet(); setWhere('ipad'); };
}
function partsOf(l) {
  const out = [];
  [...l.steps.map(s => s.part), ...(l.color ? ['Color'] : [])].forEach((name, i) => { const p = out.at(-1); if (p?.name === name) p.n++; else out.push({ name, from: i, n: 1 }); });
  return out;
}
$('parts').onclick = e => { const b = e.target.closest('button'); if (b) setStep(+b.dataset.s); };
/* At the end of a part, cheer, and make it fine to stop there. */
function partDone(next) {
  const was = L.steps[D.step].part;
  sheet(`<h2></h2><p></p><div class="row"><button class="big" id="q-next"></button><button class="big light" id="q-stop">I’m done for now</button></div>`);
  $('card').querySelector('h2').textContent = was + ' done!';
  $('card').querySelector('p').textContent = { Shading: 'Next, shading makes it look round and real.', Pattern: 'Next, small details bring it to life.', Color: 'You can leave it as a pencil drawing, or add color.' }[next] || '';
  $('q-next').textContent = next === 'Color' ? 'Add color' : next;
  $('q-next').onclick = () => { closeSheet(); setStep(D.step + 1); };
  $('q-stop').onclick = () => { closeSheet(); finish(); };
  confetti();
}
function setStep(n, first) {
  D.step = n; tipOpen = false; $('say').classList.remove('long');
  const S = L.steps, color_ = coloring();
  if (L !== FREE) {
    $('say').textContent = color_ ? (onPaper() ? 'Now color it in, any way you like. ' : 'Now color it in! Your lines stay on top, so be as messy as you like. ') + (L.yours || '') : S[n].say;
    $('card-say').textContent = n === 0 ? 'Make it as big as the dotted box.' : 'Take your time.';
    const parts = partsOf(L);
    $('parts').innerHTML = parts.map(p => `<button data-s="${p.from}" ${n >= p.from && n < p.from + p.n ? 'aria-current="step"' : ''}>${p.name}<span>${Array.from({ length: p.n }, (_, i) => `<i class="${p.from + i <= n ? 'on' : ''}"></i>`).join('')}</span></button>`).join('');
    $('example').innerHTML = color_ ? fullArt(L) : `<g opacity=".28">${fillArt(L)}</g>` + S.slice(0, n).flatMap(s => s.lines).map(d => line(d)).join('') + S[n].lines.map(d => line(d, 'new')).join('');
    if (color_) { $('demo').run = {}; $('demo').setAttribute('viewBox', '0 0 1000 1000'); $('demo').style.setProperty('--near', 1); $('demo').innerHTML = fullArt(L); $('lesson').classList.add('turn'); }
  }
  if (color_) { tool = 'crayon'; size = 1; if (color === COLORS[0][0]) color = COLORS[3][0]; }
  else if (first || tool !== 'eraser') { tool = 'pencil'; size = S[n]?.lines[0][0] === '~' ? 0 : 1; color = COLORS[0][0]; }   // thin pencil for shading
  $('b-back').disabled = n === 0;
  $('b-back').hidden = L === FREE;
  $('b-next').textContent = L === FREE || color_ || (n === S.length - 1 && !L.color) ? 'I’m done!' : n === S.length - 1 ? 'Color it!' : 'Next';
  helpers(); guide(true); changed();
  if (aloud) read();
}
function guide(play, speed) {
  const on = L !== FREE && !coloring();
  $('guide').innerHTML = on && trace ? L.steps[D.step].lines.map(d => line(d, 'new')).join('') : '';
  if (!on || !play) return;
  if (onPaper()) demo(!speed, speed); else animate($(trace ? 'guide' : 'example'), speed);
}
function helpers() {
  $('b-read').innerHTML = icon('speak') + `<span>${aloud ? 'Voice on' : 'Voice off'}</span>`; $('b-read').setAttribute('aria-pressed', aloud);
  $('b-show').innerHTML = L === FREE ? '<b>New idea</b>' : icon('show') + '<span>Show me</span>';
  $('b-show').hidden = coloring();
  $('b-tip').innerHTML = icon('tip') + '<span>Tip</span>'; $('b-tip').setAttribute('aria-pressed', tipOpen); $('b-tip').setAttribute('aria-label', 'Tip');
  $('b-tip').hidden = L === FREE || coloring() || L.steps[D.step].tell === L.steps[D.step].say;
  $('b-trace').innerHTML = icon('trace') + '<span>Tracing</span>'; $('b-trace').setAttribute('aria-pressed', trace);
  $('b-trace').hidden = coloring() || onPaper();
  const w = onPaper() ? 'On paper' : 'On iPad';
  $('b-where').innerHTML = icon(onPaper() ? 'paper' : 'ipad') + `<span>${w}</span>`; $('b-where').setAttribute('aria-label', w + '. Tap to switch'); $('b-where').hidden = L === FREE;
  $('b-music').innerHTML = icon('music'); $('b-music').setAttribute('aria-pressed', !!music);
  $('b-read').setAttribute('aria-label', 'Voice'); $('b-show').setAttribute('aria-label', L === FREE ? 'New idea' : 'Show me'); $('b-trace').setAttribute('aria-label', 'Tracing lines');
}
$('b-home').innerHTML = icon('home');
$('b-back').onclick = () => setStep(Math.max(0, D.step - 1));
$('b-next').onclick = () => {
  if (L === FREE || coloring() || (!L.color && D.step === L.steps.length - 1)) return finish();
  const next = L.steps[D.step + 1]?.part || 'Color';
  if (layered(L) && next !== L.steps[D.step].part) partDone(next); else setStep(D.step + 1);
};
$('b-show').onclick = () => {
  if (L !== FREE) { if (aloud) read(); return guide(true, .6); }   // a replay is slower, and says the step again
  const now = $('say').textContent, rest = IDEAS.filter(i => !now.endsWith(i));
  $('say').textContent = 'You could draw: ' + rest[Math.floor(Math.random() * rest.length)];
  if (aloud) read();
};
let tipOpen = false;
$('b-tip').onclick = () => {
  tipOpen = !tipOpen;
  const s = L.steps[D.step]; $('say').textContent = tipOpen ? s.tell : s.say; $('say').classList.toggle('long', tipOpen);
  helpers(); if (aloud && tipOpen) read();
};
$('b-where').onclick = askWhere;
$('b-trace').onclick = () => {
  trace = !trace; mine.set('trace', trace); helpers(); guide(true);
  toast(trace ? 'Follow the blue lines on the paper.' : 'Look at the small picture and draw it yourself!');
};
$('b-read').onclick = () => { aloud = !aloud; mine.set('talk', aloud); helpers(); aloud ? read() : hush(); };
document.querySelectorAll('[data-home]').forEach(b => b.onclick = goHome);
function goHome() { keepDraft(); show('home'); shelves(); }

/* ---------- reading aloud ---------- */
/* The recorded voice comes first. If it fails, or hasn't started after a few seconds, the
   iPad's own voice takes over. voiceNote says what happened, for the test in For grown-ups. */
let voice = null, talking = Promise.resolve(), sayNo = 0, heard = 0, utter = null, voiceNote = '';
function hush() { sayNo++; try { voice?.stop(); } catch {} try { speechSynthesis.cancel(); } catch {} }
function read(text = $('say').textContent) { talking = speak(text); return talking; }
async function speak(text) {
  hush();
  const n = sayNo, on = () => n === sayNo;
  if (voice) {
    let slow;
    const late = new Promise(r => slow = setTimeout(() => { if (heard !== n) r('slow'); }, 6000));
    let said;
    try { said = Promise.resolve(voice.speak(text, { language: 'en', rate: Math.max(.7, rate) })); } catch (e) { said = Promise.reject(e); }
    const end = await Promise.race([said.then(() => 'ok', e => e?.code || 'error'), late]);
    clearTimeout(slow);
    if (!on() || end === 'viewer_stopped' || end === 'replaced') return false;
    if (end === 'ok') { voiceNote = 'The recorded voice is working.'; return true; }
    voiceNote = 'The recorded voice didn’t play (' + end + '). ';
    if (end === 'slow') try { voice.stop(); } catch {}
  } else voiceNote = 'The recorded voice isn’t available here. ';
  const ok = await deviceVoice(text);
  if (!on()) return false;
  voiceNote += ok ? 'The iPad’s own voice is working.' : 'The iPad’s own voice didn’t play either.';
  if (!ok) toast('Pip can’t talk right now. Tap Show me to try again.');
  return ok;
}
function deviceVoice(text) {
  if (!window.speechSynthesis) return Promise.resolve(false);
  utter = new SpeechSynthesisUtterance(text); utter.lang = 'en-US'; utter.rate = rate;
  return new Promise(r => {
    let began = false;
    const quiet = setTimeout(() => { if (!began) r(false); }, 4000), end = ok => { clearTimeout(quiet); r(ok); };
    utter.onstart = () => began = true; utter.onend = () => end(true); utter.onerror = () => end(false);
    speechSynthesis.speak(utter);
  });
}
/* iPads only let the built-in voice talk later if it was first used during a tap. */
addEventListener('click', () => { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {} }, { once: true, capture: true });

/* ---------- quiet music: soft random notes from a five-note scale ---------- */
let music = null;
function playMusic(on) {
  if (music) { clearInterval(music.timer); music.ac.close().catch(() => {}); music = null; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!on || !AC) return;
  const ac = new AC(), out = ac.createGain(), echo = ac.createDelay(1), back = ac.createGain();
  out.gain.value = .12; echo.delayTime.value = .55; back.gain.value = .4;
  out.connect(ac.destination); out.connect(echo); echo.connect(back); back.connect(echo); back.connect(ac.destination);
  const notes = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]; let at = 3;
  const note = (f, long) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = long ? 'sine' : 'triangle'; o.frequency.value = f; o.connect(g); g.connect(out);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(long ? .5 : .7, t + (long ? .6 : .03)); g.gain.exponentialRampToValueAtTime(.0001, t + (long ? 4 : 1.8));
    o.start(t); o.stop(t + 4.2);
  };
  let beat = 0;
  const tick = () => {
    if (beat++ % 8 === 0) note([130.8, 110, 98, 146.8][(beat >> 3) % 4], true);
    if (Math.random() < .7) { at = Math.max(0, Math.min(7, at + Math.floor(Math.random() * 5) - 2)); note(notes[at]); }
  };
  ac.resume?.(); tick();
  music = { ac, timer: setInterval(tick, 620) };
}
$('b-music').onclick = () => { playMusic(!music); helpers(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && music) { playMusic(false); if (L) helpers(); } });

/* ---------- finishing and saving ---------- */
const PRAISE = ['Wow, look at that!', 'You did it!', 'That one belongs on the fridge!', 'Beautiful work!', 'Pip loves it!'];
function finish() {
  if (onPaper()) return askPhoto();
  if (!D.ops.some(o => o.p)) return toast('Draw something first!');
  keepDraft();
  const old = allArt().find(a => a.id === D.id);
  celebrate({ ...old, id: D.id, lesson: L.id, name: L.name, img: picture(), at: old?.at || Date.now() });
}
function celebrate(art) {
  art.who = me;
  const fresh = !allArt().some(a => a.id === art.id), was = xpOf(), ok = save(art), l = L;
  if (fresh) earn(was);
  if (l !== FREE) markDone(l.id);
  const say = PRAISE[Math.floor(Math.random() * PRAISE.length)];
  sheet(`<h2></h2><img alt="Your finished drawing" src="${art.img}"><p>${ok ? 'It’s in your journal. You can add stickers there!' : 'There was no room to save this one. Delete some old drawings, then tap I’m done again.'}</p><div class="row" style="align-items:center">${xpLine()}</div>
    <div class="row">${gifts() ? '<button class="big" id="f-gift">Pick a reward!</button>' : ''}<button class="big ${gifts() ? 'light' : ''}" id="f-next"></button><button class="big light" id="f-home">Pick another</button><button class="big light" id="f-art">Add stickers</button><button class="big light" id="f-more">Keep going</button></div>`);
  $('card').querySelector('h2').textContent = say;
  $('f-more').onclick = closeSheet;
  $('f-art').hidden = !ok;
  const leave = () => { closeSheet(); if (ok) { mine.del('draft.' + l.id); D = null; } };
  $('f-home').onclick = () => { leave(); show('home'); shelves(); };
  const next = upNext(l.id);
  $('f-next').textContent = 'Next up: ' + next.name;
  $('f-next').onclick = () => { leave(); show('home'); shelves(); begin(next); };
  $('f-art').onclick = () => { leave(); show('gallery'); gallery(); view(art); };
  if ($('f-gift')) $('f-gift').onclick = () => { leave(); show('home'); shelves(); rewards(); };
  if (aloud) read(say);
  confetti();
}
function markDone(id) { const d = mine.get('done', []); if (!d.includes(id)) mine.set('done', [...d, id]); }
function askPhoto() {
  const id = D.id, l = L;
  sheet(`<h2>Hooray, you finished!</h2><p>Take a photo of your drawing to keep it in your journal.</p>
    <div class="row"><label class="big file">Take a photo<input type="file" accept="image/*" id="p-photo"></label><button class="big light" id="p-skip">No photo</button><button class="big light" id="p-more">Keep going</button></div>`);
  $('p-photo').onchange = async e => {
    const img = await photo(e.target.files[0]);
    if (img && L === l) celebrate({ id, lesson: l.id, name: l.name, img, at: Date.now() });
  };
  $('p-more').onclick = closeSheet;
  $('p-skip').onclick = () => { closeSheet(); earn(xpOf()); markDone(l.id); mine.del('draft.' + l.id); D = null; show('home'); shelves(); };
  confetti();
}
/* Shrink a photo and center it on a square, so stickers always line up. */
async function photo(file) {
  if (!file) return null;
  const url = URL.createObjectURL(file), im = new Image();
  try {
    im.src = url; await im.decode();
    return picture(px => {
      const c = document.createElement('canvas'), x = c.getContext('2d'), k = px / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      c.width = c.height = px; x.fillStyle = '#efe8f3'; x.fillRect(0, 0, px, px); x.drawImage(im, (px - w) / 2, (px - h) / 2, w, h);
      return c;
    });
  } catch { toast('That picture didn’t open. Try another one.'); return null; }
  finally { URL.revokeObjectURL(url); }
}
function confetti() {
  for (let i = 0; i < 36; i++) {
    const b = document.createElement('div'); b.className = 'bit';
    b.style.cssText = `left:${Math.random() * 100}vw;background:${COLORS[2 + i % 9][0]};--x:${Math.random() * 160 - 80}px;--d:${Math.random() * .7}s`;
    b.onanimationend = () => b.remove(); document.body.append(b);
  }
}
let cloud = null, cloudArt = [], files = null, syncing = false;
const waiting = () => store.get('waiting', []);     // drawings not yet in the big store (see host.js)
function save(art) {
  art.rev = Date.now() + Math.random();
  const ok = store.set('waiting', [art, ...waiting().filter(a => a.id !== art.id)]);
  if (ok) sync(); else if (cloud) { cloud.doc(art.id).set(art).catch(() => toast('That drawing didn’t save. Try again in a moment.')); return true; }
  return ok;
}
async function sync() {
  if (!cloud || syncing) return;
  syncing = true;
  try {
    for (let a; a = waiting()[0];) {
      await cloud.doc(a.id).set(a);
      store.set('waiting', waiting().filter(b => !(b.id === a.id && b.rev === a.rev)));
    }
  } catch { /* stays on the iPad; tried again on the next save or visit */ }
  syncing = false;
}
function everyone() {                 // every drawing, whoever made it
  const w = waiting(), ids = new Set(w.map(a => a.id));
  return [...w, ...cloudArt.filter(a => !ids.has(a.id))].sort((a, b) => b.at - a.at);
}
const allArt = () => everyone().filter(a => (a.who || 'one') === me);
const safeImg = a => typeof a.img === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a.img);
const STICKERS = {
  star: '<path d="M50 6 L63 36 L95 39 L71 61 L78 93 L50 76 L22 93 L29 61 L5 39 L37 36 Z" fill="#ffd24d"/>',
  heart: '<path d="M50 90 C-20 45 15 -10 50 25 C85 -10 120 45 50 90 Z" fill="#f0506e"/>',
  flower: '<path d="M50 50 C20 10 80 10 50 50 C90 20 90 80 50 50 C80 90 20 90 50 50 C10 80 10 20 50 50 Z" fill="#ff8fc0"/><circle cx="50" cy="50" r="13" fill="#ffd24d"/>',
  crown: '<path d="M10 82 L6 28 L30 50 L50 14 L70 50 L94 28 L90 82 Z" fill="#ffb03a"/>',
  rainbow: '<path d="M6 78 A44 44 0 0 1 94 78 Z" fill="#f0506e"/><path d="M20 78 A30 30 0 0 1 80 78 Z" fill="#ffd24d"/><path d="M34 78 A16 16 0 0 1 66 78 Z" fill="#6cc7f5"/>',
  smile: '<circle cx="50" cy="50" r="42" fill="#ffd24d"/><path d="M36 38 V44 M64 38 V44 M30 60 Q50 80 70 60" fill="none"/>',
  paw: '<path d="M50 50 C70 50 84 72 74 84 C64 94 58 84 50 84 C42 84 36 94 26 84 C16 72 30 50 50 50 Z" fill="#b98058"/><circle cx="20" cy="46" r="10" fill="#b98058"/><circle cx="40" cy="26" r="11" fill="#b98058"/><circle cx="62" cy="26" r="11" fill="#b98058"/><circle cx="81" cy="46" r="10" fill="#b98058"/>',
  moon: '<path d="M62 8 C30 10 10 34 14 60 C18 88 54 100 82 78 C56 80 38 62 40 42 C41 26 50 14 62 8 Z" fill="#ffe27a"/>',
  bolt: '<path d="M58 5 L20 56 L46 56 L36 95 L80 40 L53 40 Z" fill="#ffb03a"/>',
  note: '<path d="M36 74 V20 L80 10 V64" fill="none"/><circle cx="25" cy="76" r="13" fill="#8d5fd6"/><circle cx="69" cy="66" r="13" fill="#8d5fd6"/>'
};
const sticker = k => `<svg viewBox="0 0 100 100" stroke="#3a2145" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${STICKERS[k]}</svg>`;
const myStickers = () => Object.keys(STICKERS).filter(k => !POOL.some(g => g.id === k) || has(k));
const stickersOf = a => (Array.isArray(a.stk) ? a.stk : []).filter(s => Object.hasOwn(STICKERS, s.k));
function framed(a) {        // the drawing with its stickers on top
  const f = document.createElement('div'), im = new Image(); f.className = 'photo';
  im.src = a.img; im.alt = a.name || 'Drawing'; f.append(im);
  stickersOf(a).forEach((s, i) => {
    f.insertAdjacentHTML('beforeend', sticker(s.k)); const e = f.lastElementChild;
    e.classList.add('stk'); e.dataset.i = i; e.style.left = +s.x + '%'; e.style.top = +s.y + '%';
  });
  return f;
}
function gallery() {
  const list = allArt().filter(safeImg);
  $('gallery-note').textContent = list.length ? 'Tap a drawing to add stickers and a note.' : 'Finish a drawing and it will show up here. You can add photos of any drawing, too.';
  $('pictures').replaceChildren(...list.map(a => {
    const b = document.createElement('button'); b.className = 'pic';
    b.append(framed(a), a.name || 'My drawing');
    if (a.note) { const p = document.createElement('p'); p.textContent = a.note; b.append(p); }
    b.onclick = () => view(a);
    return b;
  }));
}
$('g-photo').onchange = async e => {
  const img = await photo(e.target.files[0]); e.target.value = '';
  if (!img) return;
  const a = { id: newId(), lesson: 'photo', name: 'My drawing', img, at: Date.now(), who: me };
  if (save(a)) { gallery(); view(a); } else toast('There was no room to save this one.');
};
function view(a) {
  a = { ...a, stk: stickersOf(a).map(s => ({ ...s })) };
  sheet(`<div id="v-pic"></div><p id="v-when"></p><div class="row stks" role="group" aria-label="Stickers">${myStickers().map(k => `<button data-k="${k}" aria-label="${k} sticker" aria-pressed="false">${sticker(k)}</button>`).join('')}</div>
    <input type="text" id="v-note" maxlength="140" autocomplete="off" enterkeyhint="done" aria-label="Note" placeholder="Write a note about it">
    <div class="row"><button class="big" id="v-ok">Save to my journal</button>${files ? '<button class="big light" id="v-file">Download picture</button>' : ''}<button class="big light" id="v-del">Delete</button></div>`);
  let pick = null;
  const keep = () => { if (!save({ ...a })) toast('There was no room to save that.'); gallery(); };
  const when = (a.name || 'My drawing') + ', ' + new Date(a.at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  const draw = () => $('v-pic').replaceChildren(framed(a));
  draw(); $('v-when').textContent = when; $('v-note').value = a.note || '';
  $('card').querySelector('.stks').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    pick = b.dataset.k;
    $('card').querySelectorAll('.stks button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('v-when').textContent = 'Tap the picture to stick it on. Tap a sticker to peel it off.';
  };
  $('v-pic').onclick = e => {
    const old = e.target.closest('.stk'), r = $('v-pic').firstChild.getBoundingClientRect();
    if (!e.target.closest('.photo')) return;
    if (old) a.stk.splice(+old.dataset.i, 1);
    else if (pick && a.stk.length < 40) a.stk.push({ k: pick, x: r1((e.clientX - r.left) / r.width * 100), y: r1((e.clientY - r.top) / r.height * 100) });
    else return;
    draw(); keep();
  };
  const note = () => { const t = $('v-note').value.trim(); if (t !== (a.note || '')) { a.note = t; keep(); } };
  $('v-note').onchange = note;
  $('v-note').onkeydown = e => { if (e.key === 'Enter') { note(); $('v-note').blur(); toast('Saved to your journal!'); } };   // also puts the keyboard away
  $('v-ok').onclick = () => { note(); closeSheet(); toast('Saved to your journal!'); };
  if (files) $('v-file').onclick = () => download(a);
  let sure = false;
  $('v-del').onclick = async e => {
    if (!sure) { sure = true; e.target.textContent = 'Really delete it?'; return; }
    store.set('waiting', waiting().filter(b => b.id !== a.id));
    try { if (cloud) await cloud.doc(a.id).delete(); cloudArt = cloudArt.filter(b => b.id !== a.id); }
    catch { toast('Couldn’t delete it just now.'); }
    closeSheet(); gallery();
  };
}
async function download(a) {
  const bin = atob(a.img.split(',')[1]), u = Uint8Array.from(bin, c => c.charCodeAt(0));
  try { await files.save({ filename: (a.lesson || 'drawing') + '.jpg', data: new Blob([u], { type: 'image/jpeg' }) }); }
  catch (e) { if (!/declin|cancel|denied/.test(e?.code || '')) toast('That didn’t work. Try again.'); }
}

/* ---------- pop-ups ---------- */
let back = null;
function sheet(html) { back = document.activeElement; $('card').innerHTML = html; $('sheet').hidden = false; $('card').focus(); }
function closeSheet() { $('sheet').hidden = true; hush(); back?.focus?.({ preventScroll: true }); }
$('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });
let toastTimer;
function toast(t) { $('toast').textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').textContent = '', 3200); }

/* ---------- home ---------- */
const PATHS = [['sketch', 'Sketch like an artist'], ['skills', 'Drawing tricks'], ['animals', 'Animals'], ['birds', 'Birds'], ['cute', 'Cute things'], ['heroes', 'Heroes and monsters'], ['adventure', 'Magic and adventure'],
  ['christmas', 'Christmas'], ['halloween', 'Halloween'], ['thanksgiving', 'Thanksgiving'], ['bonus', 'Bonus drawings']];
const SEASON = { 9: 'halloween', 10: 'thanksgiving', 11: 'christmas' }[new Date().getMonth()];   // this month's holiday goes first
const LEVELS = ['', 'Easy', 'A little harder', 'Big challenge'];
let nextUp = null, level = 0;
const doneSet = () => new Set([...mine.get('done', []), ...allArt().map(a => a.lesson)]);
const person = () => family.list.find(p => p.id === me) || family.list[0];
const liked = p => (person().likes || []).includes(p);
const drafted = l => mine.get('draft.' + l.id, null) || LESSONS.some(x => x.of === l.id && mine.get('draft.' + x.id, null));
/* Next up: whatever is half finished, or else the easiest one not done yet. */
function upNext(notThis) {
  const done = doneSet(), ls = LESSONS.filter(l => l.id !== notThis && !l.of && (!l.bonus || has(l.id)));
  return LESSONS.find(l => l.id !== notThis && mine.get('draft.' + l.id, null)) || [...ls].sort((a, b) => a.level - b.level || liked(b.path) - liked(a.path)).find(l => !done.has(l.id)) || ls[Math.floor(Math.random() * ls.length)];
}
function shelves() {
  const done = doneSet();
  const inPath = p => LESSONS.filter(l => l.path === p && !l.of && (!level || l.level === level)).sort((a, b) => a.level - b.level);
  nextUp = upNext();
  $('go-next').textContent = 'Next up: ' + nextUp.name;
  $('go-who').innerHTML = face(person()) + '<span></span>'; $('go-who').lastChild.textContent = person().name;
  $('xp').innerHTML = xpLine() + (gifts() ? '<em>Pick a reward!</em>' : '');
  $('levels').innerHTML = ['All', ...LEVELS.slice(1)].map((t, i) => `<button data-n="${i}" aria-pressed="${i === level}">${t}</button>`).join('');
  $('shelves').innerHTML = [...PATHS].sort((a, b) => (b[0] === SEASON) - (a[0] === SEASON) || liked(b[0]) - liked(a[0])).map(([p, t]) => { const ls = inPath(p); return !ls.length ? '' : `<h2>${t} <span>${ls.filter(l => done.has(l.id)).length} of ${ls.length}</span></h2><div class="shelf">` +
    ls.map(l => {
      const shut = l.bonus && !has(l.id), tag = shut ? 'Reward' : drafted(l) ? 'Keep going' : done.has(l.id) || LESSONS.some(x => x.of === l.id && done.has(x.id)) ? 'Done!' : '';
      return `<button class="pic ${shut ? 'locked' : ''}" data-l="${l.id}"><svg viewBox="0 0 1000 1000" aria-hidden="true" style="background:${l.bg}"><g transform="translate(60 60) scale(.88)">${fullArt(l)}</g></svg>${l.name}<em>${LEVELS[l.level]}</em>${tag ? `<small>${tag}</small>` : ''}</button>`;
    }).join('') + '</div>'; }).join('');
}
$('shelves').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { const l = byId(b.dataset.l); if (l.bonus && !has(l.id)) return rewards(); begin(mine.get('draft.' + l.id, null) ? l : LESSONS.find(x => x.of === l.id && mine.get('draft.' + x.id, null)) || l); } };
$('levels').onclick = e => { const b = e.target.closest('button'); if (b) { level = +b.dataset.n; shelves(); } };
$('go-next').onclick = () => begin(nextUp);
$('go-free').onclick = () => open(FREE);
$('go-gallery').onclick = () => { show('gallery'); gallery(); };
$('go-help').onclick = () => {
  sheet(`<h2>For grown-ups</h2>
    <p>No ads, no purchases, no subscription. Every picture is unlocked.</p>
    ${installed ? '' : `<p>${TAB}</p>
    <p><b>Put it on the iPad’s Home Screen</b></p>
    <ol><li>Open this page in Safari.</li><li>Tap the Share button, then Add to Home Screen.</li><li>If you see Open as Web App, leave it on, then tap Add.</li></ol>`}
    <label><b>Name at the top</b> <input type="text" id="h-title" maxlength="30" autocomplete="off" enterkeyhint="done"></label>
    <p><b>On paper</b> shows each step large, so your child can draw it with a real pencil and add a photo at the end. <b>On iPad</b> lets them draw on the screen.</p>
    <p><b>Tracing</b> puts a blue guide on the iPad paper. Turn it off once a picture gets easy, since copying by eye is better practice.</p>
    <p><b>Voice speed</b></p>${chips('rate', [[.7, 'Very slow'], [.8, 'Slow'], [1, 'Normal']], rate)}
    <div class="row"><button class="big light" id="h-voice">Test the voice</button></div><p id="h-said" role="status"></p>
    <p><b>Apple Pencil:</b> after its first touch, fingers and palms stop drawing. The Finger drawing button turns them back on.</p>
    <p><b>Drawings:</b> saved only here, on this device. Nothing is sent anywhere. If the app’s icon is deleted or the iPad is lost, they can go with it, so save a backup now and then and keep it somewhere else.</p>
    <p>A backup holds both journals and profiles, but not unfinished drawings. You can put it back on any device. <span id="h-last"></span></p>
    <div class="row">${files ? '<button class="big light" id="h-save">Save a backup file</button>' : ''}<label class="big light file">Restore a backup<input type="file" accept=".json,application/json" id="h-load"></label></div>
    <div class="row"><button class="big" id="h-ok">Got it</button></div>`);
  const last = () => { const t = store.get('backedUp', 0); $('h-last').textContent = t ? 'Last backup: ' + new Date(t).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) + '.' : 'No backup has been saved from here yet.'; };
  last();
  $('h-title').value = $('title').textContent;
  $('h-title').onkeydown = e => { if (e.key === 'Enter') $('h-title').blur(); };
  $('h-title').onchange = () => { family = { ...family, rev: Date.now(), title: $('h-title').value.trim() }; store.set('profiles', family); keepFamily(); showTitle(); $('h-title').value = $('title').textContent; };
  if (files) $('h-save').onclick = async () => { await backup(); if ($('h-last')) last(); };
  $('h-load').onchange = async e => { await restore(e.target.files[0]); e.target.value = ''; if ($('h-title')) $('h-title').value = $('title').textContent; };
  $('card').querySelector('[data-set=rate]').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    rate = +b.dataset.v; store.set('rate', rate);
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    testVoice();
  };
  const testVoice = async () => {
    $('h-said').textContent = 'Listen for Pip…';
    const n = read('Hi, I’m Pip! This is how fast I will talk.'), mineNo = sayNo; await n;
    if (mineNo === sayNo && $('h-said')) $('h-said').textContent = voiceNote;
  };
  $('h-voice').onclick = testVoice;
  $('h-ok').onclick = closeSheet;
};

/* ---------- backup: both journals and profiles in one file ---------- */
async function backup() {
  const art = everyone().filter(safeImg), data = JSON.stringify({ app: 'draw-with-pip', version: 1, saved: new Date().toISOString(), family, art });
  try { if (await files.save({ filename: 'drawings-backup.json', data: new Blob([data], { type: 'application/json' }) }) !== false) { store.set('backedUp', Date.now()); toast(art.length + (art.length === 1 ? ' drawing' : ' drawings') + ' in that backup.'); } }
  catch (e) { if (!/declin|cancel|denied/.test(e?.code || '')) toast('The backup didn’t save. Try again.'); }
}
async function restore(file) {
  if (!file) return;
  let d; try { d = JSON.parse(await file.text()); } catch {}
  if (!/^draw-with-[a-z]+$/.test(d?.app) || !Array.isArray(d.art)) return toast('That isn’t a backup from this app.');
  // Backups from the app's first home use other ids for the people, so match them by their place in the list.
  const old = Array.isArray(d.family?.list) ? d.family.list : [], place = id => Math.max(0, old.findIndex(p => p.id === id)), whose = id => (family.list[place(id)] || family.list[0]).id;
  const have = new Set(everyone().map(a => a.id)), text = (v, n) => typeof v === 'string' ? v.slice(0, n) : ''; let n = 0, failed = 0;
  for (const a of d.art) {
    if (!safeImg(a) || !/^[a-z0-9]{6,40}$/i.test(a.id) || have.has(a.id)) continue;
    const copy = { id: a.id, lesson: text(a.lesson, 80), name: text(a.name, 120), note: text(a.note, 140), img: a.img, at: +a.at || Date.now(), who: whose(a.who), stk: stickersOf(a).map(s => ({ k: s.k, x: +s.x || 0, y: +s.y || 0 })) };
    if (cloud) { try { await cloud.doc(copy.id).set(copy); n++; } catch { failed++; } } else if (store.set('waiting', [copy, ...waiting()])) n++; else failed++;
  }
  const better = (p, i) => {     // never lose experience or rewards already earned
    const q = old[i]; if (!q) return p;
    const got = [...new Set([...(p.got || []), ...(Array.isArray(q.got) ? q.got : [])])].filter(k => POOL.some(g => g.id === k));
    const likes = [...new Set([...(p.likes || []), ...(Array.isArray(q.likes) ? q.likes : [])])].filter(k => PATHS.some(x => x[0] === k));
    const ring = p.ring || (got.includes(q.ring) ? q.ring : ''), name = p.name === PEOPLE[i]?.name ? text(q.name, 20).trim() || p.name : p.name;
    return { ...p, name, likes, ring, avatar: p.avatar || (LESSONS.some(l => l.id === q.avatar) ? q.avatar : ''), xp: Math.max(p.xp || 0, +q.xp || 0), got };
  };
  const title = family.title || text(d.family?.title, 30) || (d.app === 'draw-with-pip' ? '' : d.app.split('-').map((w, i) => i === 1 ? w : w[0].toUpperCase() + w.slice(1)).join(' '));
  family = { rev: Date.now(), list: family.list.map(better), title }; store.set('profiles', family); keepFamily(); showTitle();
  if (!$('home').hidden) shelves();
  toast(failed ? `${n} drawings came back, but ${failed} didn’t fit.` : n ? `${n} ${n === 1 ? 'drawing' : 'drawings'} came back!` : 'Everything in that backup is already here.');
}

/* ---------- drawing experience ----------
   Every finished drawing counts, the same one again too. Each new level lets the
   child pick one of three rewards. The two left over come back at the next level. */
const POOL = [
  { id: 'rainbowpen', name: 'Rainbow marker' }, { id: 'paw', name: 'Paw sticker' }, { id: 'penguin', name: 'Penguin drawing' },
  { id: 'gold', name: 'Gold frame' }, { id: 'robot', name: 'Robot drawing' }, { id: 'moon', name: 'Moon sticker' },
  { id: 'glitter', name: 'Glitter marker' }, { id: 'donut', name: 'Donut drawing' }, { id: 'bolt', name: 'Lightning sticker' },
  { id: 'stripes', name: 'Dashed frame' }, { id: 'note', name: 'Music sticker' }
];
const NEEDS = [1, 3, 5, 8, 11, 15, 19, 24, 29, 35, 41];     // drawings needed for each level
const has = k => (person().got || []).includes(k);
const xpOf = () => Math.max(person().xp || 0, allArt().filter(a => a.lesson !== 'photo').length);
const levelOf = n => NEEDS.filter(x => x <= n).length;
const gifts = () => levelOf(xpOf()) - (person().got || []).length;   // rewards waiting to be picked
function earn(was) { setPerson({ xp: was + 1 }); }
function xpLine() {
  const n = xpOf(), v = levelOf(n), from = NEEDS[v - 1] || 0, to = NEEDS[v];
  return `<span>Artist level ${v}</span><span class="bar2"><i style="width:${to ? (n - from) / (to - from) * 100 : 100}%"></i></span><span>${to ? `${to - n} more ${to - n === 1 ? 'drawing' : 'drawings'} to level ${v + 1}` : 'Top level!'}</span>`;
}
function giftArt(g) {
  if (STICKERS[g.id]) return sticker(g.id);
  const l = LESSONS.find(l => l.id === g.id);
  if (l) return `<svg viewBox="0 0 1000 1000" aria-hidden="true">${fullArt(l)}</svg>`;
  return ['gold', 'stripes'].includes(g.id) ? face({ avatar: person().avatar || 'cat', ring: g.id }) : `<span class="blob ${g.id.replace('pen', '')}"></span>`;
}
function rewards() {
  const left = POOL.filter(g => !has(g.id)).slice(0, 3), pick = gifts() > 0 && left.length, tag = pick ? 'button' : 'div';
  sheet(`<h2>${pick ? 'Pick a reward!' : left.length ? 'Coming next' : 'You have every reward!'}</h2><div class="row" style="align-items:center">${xpLine()}</div>
    <div class="gifts">${left.map(g => `<${tag} data-g="${g.id}">${giftArt(g)}${g.name}</${tag}>`).join('')}</div>
    <p>${pick ? 'The ones you don’t pick will come back next time.' : left.length ? 'Finish more drawings and you can pick one of these. Drawing the same picture again counts too.' : ''}</p>
    <div class="row"><button class="big ${pick ? 'light' : ''}" id="r-ok">${pick ? 'Choose later' : 'Close'}</button></div>`);
  $('r-ok').onclick = closeSheet;
  if (pick) $('card').querySelector('.gifts').onclick = e => {
    const g = POOL.find(x => x.id === e.target.closest('[data-g]')?.dataset.g); if (!g) return;
    setPerson({ got: [...(person().got || []), g.id], ...(['gold', 'stripes'].includes(g.id) ? { ring: g.id } : {}) });
    closeSheet(); shelves(); confetti();
    toast(g.name + ' is yours! ' + (STICKERS[g.id] ? 'Find it in your journal.' : byId(g.id) ? 'Find it under Bonus drawings.' : ['gold', 'stripes'].includes(g.id) ? 'It’s on your picture now.' : 'Find it with the colors when you draw on the iPad.'));
  };
}
$('xp').onclick = rewards;

/* ---------- build a scene ----------
   Three pictures are moved and shrunk into one, front to back. Lines that would be
   hidden behind something nearer are cut away, so there is nothing to erase. */
const MAIN = ['frog', 'cat', 'bunny', 'puppy', 'dinosaur', 'ghost', 'snowman', 'turkey', 'turtle', 'flamingo'];
const SEAT = ['mushroom', 'pumpkin', 'cupcake', 'whale', 'turtle', ''];
const BEHIND = ['castle', 'tree', 'rocket', 'snowman', 'flamingo', 'pumpkin', 'mushroom', ''];
const scenes = {}, probe = document.createElement('canvas').getContext('2d');
const moved = (d, s, x, y) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, n => r1(n * s + (i++ % 2 ? y : x))); };
function trail(d, gap) {              // points along a path
  $('measure').innerHTML = `<path d="${d}"/>`;
  const p = $('measure').firstChild, n = p.getTotalLength(), k = Math.max(2, Math.ceil(n / gap));
  return Array.from({ length: k + 1 }, (_, i) => { const q = p.getPointAtLength(n * i / k); return [q.x, q.y]; });
}
const splitPaths = d => d.match(/M[^M]+/g);
function bounds(ds) {
  const pts = ds.flatMap(splitPaths).flatMap(d => trail(d, 20)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) };
}
const covered = (fronts, x, y) => fronts.some(p => probe.isPointInPath(p, x, y));
function visible(d, fronts) {         // what is left of a line once the things in front are drawn
  if (!fronts.length) return [d];
  const mark = /^[*~]/.test(d) ? d[0] : '', path = d.slice(mark.length), pts = trail(path, 5), hid = pts.map(([x, y]) => covered(fronts, x, y));
  if (!hid.includes(true)) return [d];
  if (mark === '*') return hid.filter(Boolean).length > pts.length * .2 ? [] : [d];
  const runs = []; let run = null;
  pts.forEach((p, i) => { if (hid[i]) run = null; else { if (!run) runs.push(run = []); run.push(p); } });
  if (runs.length > 1 && !hid[0] && !hid.at(-1) && /Z\s*$/.test(path)) runs[0] = [...runs.pop(), ...runs[0].slice(1)];
  return runs.filter(q => q.length > 4).map(q => mark + 'M' + q.map(p => p.map(r1).join(' ')).join(' L'));
}
function scene(id) {
  if (scenes[id]) return scenes[id];
  const [, a, b, c] = id.split('.'), get = k => LESSONS.find(l => l.id === k), A = get(a), B = get(b), C = get(c);
  if (!A) return;
  const outline = l => l.steps.filter(s => s.part === 'Outline');
  const place = (l, w, h, cx, bottom) => {
    const k = bounds([...outline(l).flatMap(s => s.lines).map(d => d.replace(/^[*~]/, ''))]), s = Math.min(w / (k.r - k.x), h / (k.b - k.y)), x = cx - (k.x + k.r) / 2 * s, y = bottom - k.b * s;
    return { l, top: k.y * s + y, fills: l.fills.filter(f => !f[2]).map(([d, col]) => [moved(d, s, x, y), col]), steps: outline(l).map(q => ({ ...q, lines: q.lines.map(d => moved(d, s, x, y)) })) };
  };
  const parts = [];
  if (B) {
    const seat = place(B, 470, 390, 370, 940), shape = seat.fills.map(f => new Path2D(f[0]));
    let y = seat.top; while (y < 900 && !(covered(shape, 370, y) && covered(shape, 330, y) && covered(shape, 410, y))) y += 4;
    parts.push(place(A, 430, y + 28 - 70, 370, y + 28), seat);
  } else parts.push(place(A, 540, 640, C ? 350 : 500, 930));
  if (C) parts.push(place(C, C.id === 'castle' ? 520 : 400, 560, 720, 800));
  const fronts = [], steps = [];
  const add = (part, list) => steps.push(...list.map(q => ({ part, say: q.say, tell: q.say, lines: q.lines.flatMap(d => visible(d, fronts)) })).filter(q => q.lines.length));
  for (const p of parts) {
    if (C && p === parts.at(-1)) add('Ground', [{ say: 'Draw the ground behind them.', lines: ['M30 812 Q500 770 970 812'] }]);
    add(p.l.name, p.steps); fronts.push(...p.fills.map(f => new Path2D(f[0])));
  }
  const names = parts.map(p => p.l.name.toLowerCase()), name = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
  return scenes[id] = { id, name: name[0].toUpperCase() + name.slice(1), bg: '#bfe6f7', level: 2, steps, yours: 'Add clouds, flowers, or a friend. It’s your story!',
    fills: [...(C ? [['M30 812 Q500 770 970 812 L970 965 L30 965 Z', '#9fdc9a']] : []), ...parts.reverse().flatMap(p => p.fills)] };
}
function sceneSheet() {
  const o = mine.get('scene', { a: 'frog', b: 'mushroom', c: 'castle' });
  const slot = (k, list) => `<div class="slot" data-slot="${k}">${list.map(id => { const l = id && byId(id); return `<button data-v="${id}">${l ? `<svg viewBox="0 0 1000 1000" aria-hidden="true">${fullArt(l)}</svg>${l.name}` : 'Nothing'}</button>`; }).join('')}</div>`;
  sheet(`<h2>Build a scene</h2><svg id="s-view" viewBox="0 0 1000 1000" role="img" aria-label="Your scene"></svg><b>Who is it about?</b>${slot('a', MAIN)}<b>Sitting on</b>${slot('b', SEAT)}<b>In the back</b>${slot('c', BEHIND)}
    <div class="row"><button class="big" id="s-go">Draw this!</button><button class="big light" id="s-no">Close</button></div>`);
  const id = () => ['scene', o.a, o.b, o.c].join('.');
  const draw = () => {
    if (o.b === o.a) o.b = ''; if (o.c === o.a || o.c === o.b) o.c = '';
    $('s-view').innerHTML = fullArt(scene(id()));
    $('card').querySelectorAll('.slot').forEach(g => g.querySelectorAll('button').forEach(b => { const v = b.dataset.v; b.setAttribute('aria-pressed', o[g.dataset.slot] === v); b.hidden = !!v && ((g.dataset.slot !== 'a' && v === o.a) || (g.dataset.slot === 'c' && v === o.b)); }));
  };
  $('card').querySelectorAll('.slot').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (b) { o[g.dataset.slot] = b.dataset.v; draw(); } });
  $('s-no').onclick = closeSheet;
  $('s-go').onclick = () => { mine.set('scene', o); closeSheet(); begin(scene(id())); };
  draw();
}
$('go-scene').onclick = sceneSheet;

/* ---------- draw a photo ----------
   All of this happens on the device; the photo is never sent anywhere. The lines are
   the photo's strongest edges, followed point by point and smoothed into strokes. */
const N = 240;                        // working size, in points across
function soften(g, r) {               // box blur, three times each way, close to a round blur
  for (let pass = 0; pass < 6; pass++) {
    const out = new Float32Array(N * N), down = pass % 2, at = (a, b) => down ? b * N + a : a * N + b;
    for (let a = 0; a < N; a++) for (let b = 0, sum = 0, n = 0; b < N + r; b++) {
      if (b < N) { sum += g[at(a, b)]; n++; }
      if (b > 2 * r) { sum -= g[at(a, b - 2 * r - 1)]; n--; }
      if (b >= r) out[at(a, b - r)] = sum / n;
    }
    g = out;
  }
  return g;
}
/* The strongest edges, as lists of points. This is the Canny method, looking at each color. */
function edges(px, r, high) {
  const size = N * N, mag = new Float32Array(size), gx = new Float32Array(size), gy = new Float32Array(size), grid = new Uint8Array(size);
  for (let c = 0; c < 3; c++) {
    const raw = new Float32Array(size); for (let i = 0; i < size; i++) raw[i] = px[i * 4 + c];
    const g = soften(raw, r);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, u = g[i + 1] - g[i - 1], v = g[i + N] - g[i - N], m = Math.hypot(u, v);
      if (m > mag[i]) { mag[i] = m; gx[i] = u; gy[i] = v; }
    }
  }
  const order = [...mag].filter(m => m > .5).sort((a, b) => a - b), top = Math.max(1.2, order[Math.floor(order.length * high)] || 9e9), low = top * .4;
  const around = [1, N + 1, N, N - 1, -1, -N - 1, -N, -N + 1];
  for (let i = N * 3; i < size - N * 3; i++) {      // keep only the crest of each edge
    if (mag[i] < low || i % N < 3 || i % N > N - 4) continue;
    const k = around[((Math.round(Math.atan2(gy[i], gx[i]) / (Math.PI / 4)) % 8) + 8) % 8];
    if (mag[i] >= mag[i + k] && mag[i] > mag[i - k]) grid[i] = 1;
  }
  const chains = [], step = (i, from) => {          // the next point, going as straight as possible
    let best = 0, most = -9;
    for (const k of around) if (grid[i + k]) {
      const a = [k > 1 ? 1 : k < -1 ? -1 : 0], dx = ((i + k) % N) - (i % N), dy = a[0], s = dx * from[0] + dy * from[1];
      if (s > most) { most = s; best = i + k; }
    }
    return best;
  };
  const walk = i => { const out = []; let from = [0, 0]; for (let n; n = step(i, from); i = n) { grid[n] = 0; out.push(n); const b = out[Math.max(0, out.length - 5)]; from = [n % N - b % N, Math.floor(n / N) - Math.floor(b / N)]; } return out; };
  for (let i = 0; i < size; i++) if (grid[i] && mag[i] > top) {
    grid[i] = 0; const a = walk(i), b = walk(i), q = [...b.reverse(), i, ...a];
    chains.push({ q: q.map(n => [n % N, Math.floor(n / N)]), power: q.reduce((t, n) => t + mag[n], 0) });
  }
  return chains;
}
const S = 960 / N;
function stroke1(q) {                 // average nearby points, then join every few with curves
  const loop = q.length > 24 && Math.hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < 5, n = q.length, get = i => loop ? q[(i + n) % n] : q[Math.min(n - 1, Math.max(0, i))];
  const soft = q.map((_, i) => [0, 1].map(k => { let t = 0; for (let j = -4; j <= 4; j++) t += get(i + j)[k]; return r1(20 + (t / 9 + .5) * S); }));
  const p = soft.filter((_, i) => i % 5 === 0 || i === n - 1); if (loop) p.push(p[0]);
  const mid = (a, b) => [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)].join(' ');
  return `M${p[0].join(' ')} L${mid(p[0], p[1])}` + p.slice(1, -1).map((a, i) => ` Q${a.join(' ')} ${mid(a, p[i + 2])}`).join('') + ` L${p.at(-1).join(' ')}`;
}
function darkLines(px, share) {       // slanted pencil lines over the darkest parts
  const raw = new Float32Array(N * N); for (let i = 0; i < N * N; i++) raw[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
  const g = soften(raw, 3), sorted = [...g].filter(v => v < 245).sort((a, b) => a - b), t = Math.min(110, sorted[Math.floor(sorted.length * share)] ?? 0), out = [];
  for (let c = 0; c < N * 1.8; c += 4) {
    let run = null;
    for (let x = 0; x <= N; x++) {
      const y = Math.round(c - x * .8), dark = x < N && y >= 0 && y < N && g[y * N + x] < t;
      if (dark) (run ||= [x, y, x, y]).splice(2, 2, x, y);
      if (run && (!dark || x === N)) { if (run[2] - run[0] > 4) out.push('~M' + run.map(v => r1(20 + (v + .5) * S)).join(' ').replace(/^(\S+ \S+) /, '$1 L')); run = null; }
    }
  }
  return out;
}
function photoLesson(shot, detail) {  // detail: 1 simple, 2 medium, 3 detailed
  const px = shot.getContext('2d').getImageData(0, 0, N, N).data, least = [0, 34, 22, 14][detail];
  const all = edges(px, [0, 4, 3, 2][detail], [0, .88, .84, .8][detail]).filter(c => c.q.length > least).sort((a, b) => b.power - a.power).slice(0, [0, 14, 32, 64][detail]);
  const steps = [], group = (part, say, list, size) => { for (let i = 0; i < list.length; i += size) { const t = i ? 'Now these lines.' : say; steps.push({ part, say: t, tell: t, lines: list.slice(i, i + size).map(c => stroke1(c.q)) }); } };
  const cut = Math.min(all.length, [0, 6, 9, 12][detail]);
  group('Big lines', 'Draw the biggest lines first.', all.slice(0, cut), 3);
  group('Details', 'Now add the smaller lines.', all.slice(cut).sort((a, b) => a.q[0][1] - b.q[0][1]), [0, 4, 6, 9][detail]);
  const dark = darkLines(px, .16);
  if (steps.length && dark.length > 3) steps.push({ part: 'Dark parts', say: 'Shade the darkest parts.', tell: 'Shade the darkest parts.', lines: dark });
  return { id: 'myphoto', name: 'My photo', bg: '#ffe3b0', level: 2, yours: 'Look at the photo. What colors do you see?', steps, fills: [], photo: shot.toDataURL('image/jpeg', .8) };
}
function photoSheet() {
  const half = mine.get('draft.myphoto', null);
  sheet(`<h2>Draw a photo</h2><p>The app turns the strongest lines in a photo into steps. It works best with one big, clear subject, good light and a plain background. The photo stays on this device.</p>
    <div class="row"><label class="big file">Choose a photo<input type="file" accept="image/*" id="d-file"></label>${half ? '<button class="big light" id="d-old">Keep going with the last one</button>' : ''}<button class="big light" id="d-no">Close</button></div>`);
  $('d-no').onclick = closeSheet;
  if (half) $('d-old').onclick = () => { closeSheet(); open(half.made); };
  $('d-file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    try { im.src = url; await im.decode(); } catch { return toast('That picture didn’t open. Try another one.'); } finally { URL.revokeObjectURL(url); }
    if ($('d-file')) cropSheet(im);
  };
}
function cropSheet(im) {
  const o = { zoom: 1, x: .5, y: .5, detail: 2, middle: false }, small = document.createElement('canvas'); small.width = small.height = N;
  sheet(`<h2>Make it fit</h2><div class="snap"><canvas id="d-crop" width="400" height="400" aria-label="Your photo. Drag to move it."></canvas><svg id="d-view" viewBox="0 0 1000 1000" role="img" aria-label="The drawing"></svg></div>
    <label class="slide">Zoom<input type="range" id="d-zoom" min="1" max="4" step=".05" value="1"></label>
    ${chips('detail', [[1, 'Simple'], [2, 'Medium'], [3, 'Detailed']], 2)}${chips('middle', [[false, 'Whole photo'], [true, 'Only the middle']], false)}
    <div class="row"><button class="big" id="d-go">Draw this!</button><button class="big light" id="d-no">Close</button></div>`);
  let made, timer;
  const paint = (c, px) => {
    const side = Math.min(im.naturalWidth, im.naturalHeight) / o.zoom, x = c.getContext('2d', { willReadFrequently: true }), w = im.naturalWidth - side, h = im.naturalHeight - side;
    x.fillStyle = '#fff'; x.fillRect(0, 0, px, px); x.imageSmoothingQuality = 'high'; x.drawImage(im, w * o.x, h * o.y, side, side, 0, 0, px, px);
    if (o.middle) {                   // fade the edges to white
      const k = px / 2, g = x.createRadialGradient(k, k, k * .8, k, k, k * .98); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, px, px);
    }
  };
  const draw = () => { paint($('d-crop'), 400); clearTimeout(timer); timer = setTimeout(() => { if (!$('d-view')) return; paint(small, N); made = photoLesson(small, o.detail); $('d-view').innerHTML = fullArt({ ...made, photo: '' }); }, 90); };
  $('d-zoom').oninput = e => { o.zoom = +e.target.value; draw(); };
  let from = null; const c = $('d-crop');
  c.onpointerdown = e => { from = [e.clientX, e.clientY, o.x, o.y]; try { c.setPointerCapture(e.pointerId); } catch {} };
  c.onpointermove = e => {
    if (!from) return;
    const side = Math.min(im.naturalWidth, im.naturalHeight) / o.zoom, k = side / c.clientWidth, lim = v => Math.min(1, Math.max(0, v)), w = im.naturalWidth - side, h = im.naturalHeight - side;
    if (w > 1) o.x = lim(from[2] - (e.clientX - from[0]) * k / w); if (h > 1) o.y = lim(from[3] - (e.clientY - from[1]) * k / h); draw();
  };
  c.onpointerup = c.onpointercancel = () => from = null;
  $('card').querySelectorAll('[data-set]').forEach(g => g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    o[g.dataset.set] = g.dataset.set === 'detail' ? +b.dataset.v : b.dataset.v === 'true';
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw();
  });
  $('d-no').onclick = closeSheet;
  $('d-go').onclick = () => {
    if (!made?.steps.length) return toast('I can’t find any shapes there. Try zooming in or another photo.');
    closeSheet(); mine.del('draft.myphoto'); begin(made);
  };
  draw();
}
$('go-photo').onclick = photoSheet;

/* ---------- the name at the top ---------- */
const showTitle = () => document.title = $('title').textContent = family.title || 'Draw with Pip';
showTitle();
/* An iPad keeps a Home Screen app's drawings apart from Safari's, and Safari clears its own
   after a week or so without a visit. So drawings belong in the Home Screen app. */
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const TAB = 'Grown-ups: this is the browser version. Add it to the Home Screen and draw from that icon, because drawings made here don’t show up there.';
let ready = false;                    // true once the saved drawings have been read

/* ---------- who is drawing ---------- */
function face(p) {
  const l = byId(p.avatar);
  return `<svg class="face ${p.ring || ''}" viewBox="0 0 1000 1000" aria-hidden="true" style="background:${l ? l.bg : '#fff'}">${l ? `<g transform="translate(110 110) scale(.78)">${fullArt(l)}</g>` : '<circle cx="500" cy="380" r="170" fill="#d9cfe0"/><path d="M160 960 C160 640 840 640 840 960 Z" fill="#d9cfe0"/>'}</svg>`;
}
function whoPage() {
  show('who');
  $('faces').innerHTML = family.list.map((p, i) => `<button data-i="${i}">${face(p)}<span></span></button>`).join('');
  $('faces').querySelectorAll('span').forEach((s, i) => s.textContent = family.list[i].name);
  $('who-note').textContent = installed ? '' : TAB;
  $('who-load').hidden = !(installed && ready && !everyone().length && family.list.every(p => !p.avatar));
}
$('who-file').onchange = async e => { await restore(e.target.files[0]); e.target.value = ''; whoPage(); };
$('faces').onclick = e => { const b = e.target.closest('button'); if (b) become(family.list[b.dataset.i]); };
function become(p) {
  me = p.id; store.set('who', me); loadMine(); level = 0;
  try { sessionStorage.setItem('pip.in', 1); } catch {}
  show('home'); shelves();
  if (!p.avatar) editMe();
}
$('go-who').onclick = () => {
  sheet(`<div class="row" id="w-top"></div><div class="row"><button class="big" id="w-switch">Switch person</button><button class="big light" id="w-edit">Change my picture</button><button class="big light" id="w-no">Close</button></div>`);
  $('w-top').innerHTML = '<h2></h2>'; $('w-top').firstChild.textContent = 'Hi, ' + person().name + '!';
  $('w-switch').onclick = () => { closeSheet(); whoPage(); };
  $('w-edit').onclick = editMe; $('w-no').onclick = closeSheet;
};
function editMe() {
  const p = { ...person(), likes: [...(person().likes || [])] };
  sheet(`<h2>Pick your picture</h2><div class="avatars">${LESSONS.filter(l => !l.of && l.path !== 'skills' && (!l.bonus || has(l.id))).map(l => `<button data-a="${l.id}" aria-label="${l.name}" aria-pressed="${l.id === p.avatar}">${face({ avatar: l.id })}</button>`).join('')}</div>
    <label>Name <input type="text" id="e-name" maxlength="20" autocomplete="off" enterkeyhint="done"></label>
    ${['gold', 'stripes'].some(has) ? `<div><b>Frame</b>${chips('ring', [['', 'Plain'], ['gold', 'Gold'], ['stripes', 'Dashes']].filter(([k]) => !k || has(k)), p.ring || '')}</div>` : ''}
    <div><b>What do you like to draw?</b><div class="chips" id="e-likes">${PATHS.filter(([k]) => k !== 'bonus').map(([k, t]) => `<button data-k="${k}" aria-pressed="${p.likes.includes(k)}">${t}</button>`).join('')}</div></div>
    <div class="row"><button class="big" id="e-ok">Save</button></div>`);
  $('e-name').value = p.name;
  $('e-name').onkeydown = e => { if (e.key === 'Enter') $('e-name').blur(); };
  $('card').querySelector('.avatars').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    p.avatar = b.dataset.a; $('card').querySelectorAll('.avatars button').forEach(x => x.setAttribute('aria-pressed', x === b));
  };
  const ring = $('card').querySelector('[data-set=ring]');
  if (ring) ring.onclick = e => { const b = e.target.closest('button'); if (!b) return; p.ring = b.dataset.v; ring.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('e-likes').onclick = e => {
    const k = e.target.closest('button')?.dataset.k; if (!k) return;
    p.likes = p.likes.includes(k) ? p.likes.filter(x => x !== k) : [...p.likes, k];
    e.target.closest('button').setAttribute('aria-pressed', p.likes.includes(k));
  };
  $('e-ok').onclick = () => {
    p.name = $('e-name').value.trim() || p.name; if (!p.avatar) p.avatar = 'cat';
    setPerson(p); closeSheet(); shelves();
  };
}
function setPerson(p) {
  family = { ...family, rev: Date.now(), list: family.list.map(x => x.id === me ? { ...x, ...p } : x) };
  store.set('profiles', family); keepFamily();
}
function keepFamily() { if (cloud && family.rev) cloud.doc('profiles').set(family).catch(() => {}); }

/* ---------- full screen, where the browser allows it ---------- */
const fsOn = () => document.fullscreenElement || document.webkitFullscreenElement;
document.querySelectorAll('.full').forEach(b => {
  b.innerHTML = icon('full'); b.hidden = installed || !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  b.onclick = async () => {
    const d = document, h = d.documentElement;
    try { await (fsOn() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (h.requestFullscreen || h.webkitRequestFullscreen).call(h)); }
    catch { toast('Full screen isn’t allowed here.'); }
  };
});

const put = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${fullArt(byId(id))}</g>`;
const PIP = `<g transform="translate(905 50) rotate(12) scale(.92)" class="pip"><path d="M0 90 L0 300 Q50 325 100 300 L100 90 Z" fill="#ffd24d"/><path d="M66 90 L66 312 Q86 309 100 300 L100 90 Z" fill="#f5b52e"/>
  <path d="M0 90 L50 0 L100 90 Q50 112 0 90 Z" fill="#fbe0bd"/><path d="M34 29 L50 0 L66 29 Q50 38 34 29 Z" fill="#3a2145"/><path d="M0 300 Q50 325 100 300 L100 332 Q50 358 0 332 Z" fill="#cfd3dd"/><path d="M0 332 Q50 358 100 332 L100 352 Q98 382 50 384 Q2 382 0 352 Z" fill="#ff8fc0"/>
  <g class="ln" stroke-width="6" style="stroke-width:6"><path d="M0 90 L0 352 Q2 382 50 384 Q98 382 100 352 L100 90 L50 0 Z M0 90 Q50 112 100 90 M0 300 Q50 325 100 300 M0 332 Q50 358 100 332"/><path d="M32 205 Q50 226 68 205"/><path d="M0 220 Q-50 215 -64 165 M100 220 Q140 240 160 214"/></g>
  <ellipse cx="30" cy="170" rx="8" ry="12" fill="#3a2145"/><ellipse cx="70" cy="170" rx="8" ry="12" fill="#3a2145"/><ellipse cx="17" cy="196" rx="9" ry="6" fill="#ff9d8a"/><ellipse cx="83" cy="196" rx="9" ry="6" fill="#ff9d8a"/></g>`;
$('scene').innerHTML = `<circle cx="1090" cy="80" r="52" fill="#ffd24d"/><g fill="#fff" opacity=".85"><path d="M600 110 q10 -40 50 -32 q20 -40 64 -18 q50 -4 48 50 Z"/><path d="M960 170 q8 -30 38 -24 q16 -30 48 -14 q38 -3 36 38 Z"/></g>
  <path d="M0 370 Q300 270 640 330 T1200 300 V460 H0 Z" fill="#a5dfa0"/>${put('castle', 590, 112, .235)}
  <path d="M0 410 Q300 330 700 372 T1200 356 V460 H0 Z" fill="#79cf8b"/>${PIP}${put('dinosaur', 455, 232, .195)}${put('unicorn', 735, 225, .2)}${put('bunny', 1050, 245, .185)}`;

{
  let id = null, inside = false;
  try { id = sessionStorage.getItem('pip.open'); inside = !!sessionStorage.getItem('pip.in'); } catch {}
  if (!inside) whoPage();
  else { shelves(); const l = id === 'free' ? FREE : byId(id); if (l) { let o; try { o = JSON.parse(sessionStorage.getItem('pip.opts')); } catch {} open(l, o || {}); } }
}

/* ---------- voice, file saving and the drawing store come from host.js ---------- */
Host.connect({
  voice: v => { voice = v; try { v?.onState?.(s => { if (s?.state === 'speaking') heard = sayNo; }); } catch {} },
  files: f => files = f,
  cloud: c => { cloud = c; if (c) sync(); },
  docs(all) {
    const f = all.find(d => d.id === 'profiles');
    cloudArt = all.filter(d => d.img);
    if (f && Array.isArray(f.list) && f.rev > family.rev) {
      family = { rev: f.rev, list: f.list, title: f.title }; store.set('profiles', family); showTitle();
    } else if (family.rev > (f?.rev || 0)) keepFamily();
    ready = true;
    if (!$('who').hidden) whoPage(); if (!$('gallery').hidden) gallery(); if (!$('home').hidden) shelves();
  }
});
}
