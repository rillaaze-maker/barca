import { NAME, INTRO, UI, QUESTIONS, RESULTS, DIMS, PLEA, ABOUT } from './copy.js';
import { ball, react, reduced } from './ball.js';

const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const t = (s, v = {}) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 150) : ms));
const LETTERS = ['الف', 'ب', 'پ', 'ت'];
const N = QUESTIONS.length;

// کلمه‌ها یکی‌یکی، با یه لرزشِ کوچیک، مثلِ نوشتن با قلم
const inkWords = (text, delay = 0, step = 90) =>
  esc(text).split(' ').map((w, i) => `<span class="w" style="animation-delay:${delay + i * step}ms">${w}</span>`).join(' ');

const params = new URLSearchParams(location.search);
const S = { name: (params.get('to') || NAME).trim().slice(0, 30), i: 0, answers: [], screen: 'intro', run: 0, plea: null, sheet: false };

// دکمه‌ی «برگشت»ِ اندروید: به جای بستنِ صفحه، یه قدم برمی‌گرده
let armed = false;
const arm = () => { if (!armed) { history.pushState({ quiz: 1 }, ''); armed = true; } };
addEventListener('popstate', () => {
  armed = false;
  if (S.sheet) { closeSheet(); arm(); return; }
  if (S.screen === 'intro') return;
  if (app.dataset.busy) { arm(); return; }
  if (S.screen === 'q' && S.i > 0) { S.i--; S.answers.pop(); question(-1); }
  else if (S.screen === 'plea') { S.plea = null; S.i = N - 1; S.answers.length = N - 1; question(-1); }
  else intro();
});

function swap(html, cls = '') {
  app.className = cls;
  app.innerHTML = html;
  app.classList.remove('enter');
  void app.offsetWidth;
  app.classList.add('enter');
  window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
}

/* ── شروع ─────────────────────────────────────────── */
function intro() {
  S.screen = 'intro';
  S.run++;
  S.plea = null;
  delete app.dataset.busy;
  const hi = S.name ? t(INTRO.hiName, { name: esc(S.name) }) : INTRO.hi;
  swap(`
    <section class="intro">
      <div class="hero">
        <div class="ball-wrap big">${ball('calm')}</div>
        <div class="bubble up"><b>${hi}</b><br>${esc(INTRO.bubble)}</div>
      </div>
      <h1 class="title">${inkWords(INTRO.title, 200, 110)}</h1>
      ${squiggle('amber')}
      <p class="small">${esc(INTRO.small)}</p>
      <input id="name" class="field" type="text" maxlength="30" autocomplete="off" placeholder="${esc(INTRO.namePh)}" value="${esc(S.name)}">
      <button class="btn solid big-btn" id="go">${esc(INTRO.start)} ${miniBall()}</button>
    </section>`, 'screen-intro');
  const b = $('.ball');
  setTimeout(() => react(b, 'hop'), 650);
  $('.ball-wrap').onclick = () => react(b, 'giggle');
  $('#go').onclick = () => {
    S.name = $('#name').value.trim().slice(0, 30);
    S.i = 0; S.answers = [];
    question();
  };
  $('#name').onkeydown = (e) => { if (e.key === 'Enter') $('#go').click(); };
}

/* ── سؤال‌ها ────────────────────────────────────────── */
function question(dir = 1) {
  const Q = QUESTIONS[S.i];
  S.screen = 'q';
  arm();
  swap(`
    <header class="qtop">
      <button class="back ${S.i ? '' : 'hide'}" id="back" aria-label="${esc(UI.back)}">${chev()}<span>${esc(UI.back)}</span></button>
      <span class="count">${esc(t(UI.of, { n: fa(S.i + 1), all: fa(N) }))}</span>
    </header>
    ${pitch(S.i / N)}
    <section class="qbox">
      <div class="qhead">
        <div class="ball-wrap mid ${dir > 0 ? 'roll-in' : ''}">${ball(S.i === N - 1 ? 'wow' : 'calm')}</div>
        <div class="bubble side" id="quip" aria-live="polite"></div>
      </div>
      <h2 class="qtext">${inkWords(Q.q, 150)}</h2>
      ${options(Q.o.map((o) => o.t))}
    </section>`, 'screen-q');
  $('#back').onclick = () => { if (!S.i) return; S.i--; S.answers.pop(); question(-1); };
  app.querySelectorAll('.opt').forEach((b) => (b.onclick = () => choose(+b.dataset.k)));
}

function options(list) {
  return `<div class="opts">${list.map((txt, k) => `<button class="opt" data-k="${k}" style="animation-delay:${450 + k * 90}ms">
    <span class="letter">${LETTERS[k]}</span><span class="ot">${esc(txt)}</span>${tick()}
  </button>`).join('')}</div>`;
}

function say(text) {
  const q = $('#quip');
  q.classList.remove('show');
  void q.offsetWidth;
  q.innerHTML = inkWords(text, 0, 70);
  q.classList.add('show');
}

async function choose(k) {
  if (app.dataset.busy) return;
  app.dataset.busy = '1';
  const Q = QUESTIONS[S.i];
  const o = Q.o[k];
  const b = $('.qhead .ball');
  S.answers[S.i] = k;
  const opts = app.querySelectorAll('.opt');
  opts.forEach((el) => (el.disabled = true));
  movePitch((S.i + 1) / N);

  if (Q.trick) {
    // سؤالِ شوخی: «چیپس و ماست‌موسیر» درسته
    if (o.ok) {
      // اول الکی عصبانی (شعله‌ی فانوس روی سرش)، بعد شیرین
      opts.forEach((el, j) => el.classList.add(j === k ? 'picked' : 'dim'));
      say(Q.angry);
      react(b, 'fire', 1700);
      await wait(1750);
      opts[k].classList.remove('picked');
      opts[k].classList.add('right');
      say(Q.sweet);
      react(b, 'hop', 1600);
      confetti('fun', 18);
      await wait(2300);
    } else {
      // «باشه… ولی ما فکر می‌کنیم جوابتون یه چیزِ دیگه بود» + چشمک
      opts.forEach((el, j) => el.classList.add(j === k ? 'picked' : 'dim'));
      say(Q.other);
      react(b, 'giggle', 1900);
      await wait(900);
      const ok = Q.o.findIndex((x) => x.ok);
      opts[ok].classList.remove('dim');
      opts[ok].classList.add('hint-right');
      await wait(1600);
    }
  } else {
    opts.forEach((el, j) => el.classList.add(j === k ? 'picked' : 'dim'));
    say(o.q);
    react(b, o.r, 1600);
    await wait(o.r === 'sleepy' ? 1900 : 1500);
  }
  app.classList.add('leave');
  await wait(260);
  delete app.dataset.busy;
  if (S.screen !== 'q') return;
  S.i++;
  if (S.i < N) question(); else finish();
}

/* ── زمینِ کوچیکِ بالا: توپ به سمتِ دروازه می‌ره ─────── */
function pitch(p) {
  return `<div class="pitch" aria-hidden="true">
    <svg viewBox="0 0 300 24" preserveAspectRatio="none"><path class="line" d="M296 13c-40-1.4-82 .8-124-.3-40-1-80 1-120 .1" vector-effect="non-scaling-stroke"/></svg>
    <svg class="goal-mini" viewBox="0 0 24 30"><path class="nt" d="M7 9.4V26M11.6 9.2V26M16.2 9.4V26M4.6 14.4c5-.3 10-.3 14.8.1M4.6 19.6c5-.2 10-.2 14.8 0"/><path d="M3.2 26.6V8.2c6-.5 11.8-.5 17.6.1V26.6M1.4 26.8c7-.4 14-.4 21.2 0"/></svg>
    <span class="mb" style="--p:${p}">${miniBall()}</span>
  </div>`;
}
function movePitch(p) {
  const m = $('.pitch .mb');
  if (m) m.style.setProperty('--p', p);
}

/* ── حساب‌وکتاب: کل، و جدا برای هر بُعدِ روان‌شناختی ─────── */
function score() {
  let b = 0, r = 0;
  const dims = {};
  Object.keys(DIMS).forEach((key) => (dims[key] = { d: 0, max: 0 }));
  QUESTIONS.forEach((Q, i) => {
    if (Q.trick || !Q.d) return;
    const s = Q.o[S.answers[i]].s;
    b += s[0]; r += s[1];
    dims[Q.d].d += s[0] - s[1];
    dims[Q.d].max += Math.max(...Q.o.map((o) => Math.abs(o.s[0] - o.s[1])));
  });
  Object.values(dims).forEach((x) => (x.lean = x.max ? x.d / x.max : 0));
  const raw = b + r ? (100 * b) / (b + r) : 50;
  const pct = b > r ? Math.max(51, Math.round(raw)) : b < r ? Math.min(49, Math.round(raw)) : 50;
  let key = b === r ? 'tie' : raw >= 72 ? 'barcaBig' : b > r ? 'barca' : raw > 28 ? 'real' : 'realBig';
  const isReal = key === 'real' || key === 'realBig';
  if (isReal && S.plea === 'go') key = 'converted';
  const chips = Object.entries(dims)
    .filter(([, x]) => x.lean !== 0)
    .sort((a, c) => Math.abs(c[1].lean) - Math.abs(a[1].lean))
    .slice(0, 3)
    .map(([k, x]) => (x.lean > 0 ? DIMS[k].b : DIMS[k].r));
  return { b, r, pct, key, isReal, dims, chips };
}

function finish() {
  S.screen = 'end';
  const sc = score();
  if (sc.isReal && !S.plea) plea(); else ending();
}

/* ── سؤالِ ویژه: «مطمئنید که می‌خواید رئالی باشید؟» ─────── */
function plea() {
  S.screen = 'plea';
  arm();
  swap(`<section class="plea">
      <span class="tag">${esc(UI.special)}</span>
      <div class="ball-wrap big">${ball('tender')}</div>
      <h2 class="qtext">${inkWords(PLEA.q, 300, 110)}</h2>
      <div class="opts">
        <button class="opt stay" data-k="0" style="animation-delay:900ms"><span class="ot">${esc(PLEA.stay)}</span>${tick()}</button>
        <button class="opt go" data-k="1" style="animation-delay:1000ms"><span class="ot">${esc(PLEA.go)}</span>${tick()}</button>
      </div>
      <div class="bubble side" id="quip" aria-live="polite"></div>
    </section>`, 'screen-plea');
  const b = $('.ball');
  setTimeout(() => react(b, 'tender', 1400), 500);
  app.querySelectorAll('.opt').forEach((el) => (el.onclick = async () => {
    if (app.dataset.busy) return;
    app.dataset.busy = '1';
    const go = el.classList.contains('go');
    S.plea = go ? 'go' : 'stay';
    app.querySelectorAll('.opt').forEach((x) => { x.disabled = true; x.classList.add(x === el ? 'picked' : 'dim'); });
    say(go ? PLEA.goQ : PLEA.stayQ);
    react(b, go ? 'hop' : 'nod', 1500);
    if (go) confetti('barca', 16);
    await wait(1700);
    delete app.dataset.busy;
    if (S.screen !== 'plea') return;
    ending();
  }));
}

async function ending() {
  S.screen = 'end';
  const run = S.run;
  swap(`<section class="think">
      <div class="ball-wrap big spin">${ball('wow')}</div>
      <p class="think-t">${inkWords(UI.thinking, 100)}</p>
    </section>`, 'screen-think');
  await wait(1700);
  if (run !== S.run) return;
  await goal();
  if (run !== S.run) return;
  result();
}

/* ── گُل! ───────────────────────────────────────────── */
async function goal() {
  const team = RESULTS[score().key].team;
  swap(`<section class="goal-stage ${team}">
      <svg class="goal" viewBox="0 0 220 120" aria-hidden="true">
        <g class="net"><path d="M24 30l24 82M56 26l16 88M88 24l8 90M120 24v90M152 24l-8 90M184 26l-16 88M196 30l-24 82M22 50c58-4 118-4 176 0M22 72c58-3 118-3 176 0M24 94c56-3 116-3 172 0"/></g>
        <path class="post" d="M16 116V20.6c62-2.4 126-2.4 188 .4V116"/>
        <path class="post ghost" d="M17.4 115.4V21.6c61.6-2 125-2 186.4.6V115"/>
        <path class="grass" d="M4 116.5c70-2 142-1.6 212 .4"/>
      </svg>
      <div class="kick-ball">${ball('wow')}</div>
      <p class="goal-t">${esc(UI.goal)}</p>
    </section>`, 'screen-goal');
  await wait(80);
  app.classList.add('kick');
  await wait(820);
  app.classList.add('scored');
  confetti(team, 28);
  await wait(1500);
}

/* ── نتیجه ──────────────────────────────────────────── */
function result() {
  const sc = score();
  const R = RESULTS[sc.key];
  const team = R.team;
  const over = S.name ? `${esc(S.name)}، ${esc(R.over)}` : esc(R.over);
  swap(`
    <section class="result">
      <article class="rcard ${team}" id="card">
        ${band(team)}
        <div class="ball-wrap card-ball">${ball('happy', '', { scarf: true })}</div>
        <p class="over">${over}</p>
        <h2 class="rtitle">${inkWords(R.title, 250, 120)}</h2>
        ${squiggle(team === 'barca' ? 'garnet' : 'gold')}
        <div class="meter" aria-label="${esc(UI.barca)} ${fa(sc.pct)}٪">
          <div class="mb-b" style="--w:${sc.pct}%"></div><div class="mb-r"></div>
        </div>
        <div class="meter-l"><span>${esc(UI.barca)} ${fa(sc.pct)}٪</span><span>${esc(UI.real)} ${fa(100 - sc.pct)}٪</span></div>
        <p class="rbody">${esc(R.body)}</p>
        <div class="spirit"><span class="lbl">${esc(UI.spirit)}</span><p>${esc(R.spirit)}</p></div>
        ${sc.chips.length ? `<div class="traits"><span class="lbl">${esc(UI.traits)}</span>
          <div class="chips">${sc.chips.map((x, i) => `<span class="chip" style="animation-delay:${1300 + i * 140}ms">${esc(x)}</span>`).join('')}</div>
        </div>` : ''}
        <p class="nudge">${esc(R.nudge)}</p>
        <p class="foot">${esc(UI.footer)}</p>
      </article>
      <button class="about-btn" id="about">${esc(UI.about)}</button>
      <p class="hint">${esc(UI.shot)}</p>
      <div class="row2">
        <button class="btn solid" id="share">${esc(UI.share)}</button>
        <button class="btn" id="again">${esc(UI.again)}</button>
      </div>
    </section>`, 'screen-result ' + team);
  const b = $('.card-ball .ball');
  setTimeout(() => react(b, 'hop', 1800), 700);
  $('.card-ball').onclick = () => react(b, 'giggle');
  setTimeout(() => confetti(team, 22), 300);
  $('#about').onclick = () => openSheet(sc);
  $('#again').onclick = () => { S.i = 0; S.answers = []; intro(); };
  $('#share').onclick = async () => {
    const text = t(UI.shareText, { title: R.title, pct: fa(sc.pct) });
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) { await navigator.share({ text, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + '\n' + url); toast(UI.copied); } catch (e) { toast(text); }
  };
}

/* ── «پشتِ این تست چیه؟» ─────────────────────────────── */
function openSheet(sc) {
  if (S.sheet) return;
  S.sheet = true;
  arm();
  const dims = Object.entries(DIMS).map(([k, D]) => {
    const x = (1 - sc.dims[k].lean) * 50;
    return `<div class="dim">
      <h4>${esc(D.name)}</h4>
      <div class="dbar"><span class="dot" style="--x:${x.toFixed(1)}%"></span></div>
      <div class="dpoles"><span>${esc(D.b)}</span><span>${esc(D.r)}</span></div>
      <p>${esc(D.what)}</p>
      <p class="club">${esc(D.club)}</p>
      <p class="src">${esc(D.src)}</p>
    </div>`;
  }).join('');
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  const sh = document.createElement('div');
  sh.className = 'sheet';
  sh.setAttribute('role', 'dialog');
  sh.setAttribute('aria-modal', 'true');
  sh.setAttribute('aria-label', ABOUT.title);
  sh.innerHTML = `<div class="grab"></div><h3>${esc(ABOUT.title)}</h3>
    <p class="s-intro">${esc(ABOUT.intro)}</p>${dims}
    <div class="honest">${esc(ABOUT.honest)}</div>
    <button class="btn" id="closeSheet">${esc(UI.close)}</button>`;
  document.body.append(bg, sh);
  document.body.style.overflow = 'hidden';
  const close = () => history.back();
  bg.onclick = close;
  $('#closeSheet', sh).onclick = close;
}
function closeSheet() {
  S.sheet = false;
  document.querySelectorAll('.sheet, .sheet-bg').forEach((el) => el.remove());
  document.body.style.overflow = '';
}

function band(team) {
  const p = team === 'barca'
    ? '<rect width="22" height="100" fill="var(--c1)"/><rect x="22" width="22" height="100" fill="var(--c2)"/>'
    : '<rect width="44" height="100" fill="var(--real-soft)"/><rect x="18" width="3" height="100" fill="var(--c2)" opacity=".55"/><rect x="34" width="1.5" height="100" fill="var(--c3)" opacity=".5"/>';
  return `<svg class="band" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="bandp" width="44" height="100" patternUnits="userSpaceOnUse" patternTransform="skewX(-6)">${p}</pattern></defs>
    <path d="M0 0H300V84c-42 7-84-5-152 3S32 80 0 90z" fill="url(#bandp)"/>
    <path d="M0 90c32-10 80 5 148-3s110 4 152-3" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

/* ── کاغذریزه ──────────────────────────────────────── */
function confetti(kind, n) {
  if (reduced()) return;
  const layer = document.createElement('div');
  layer.className = 'confetti ' + kind;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'bit c' + (i % 3);
    c.style.left = Math.random() * 100 + '%';
    c.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    c.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    c.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
    c.style.animationDelay = Math.random() * 0.35 + 's';
    layer.appendChild(c);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3800);
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2200);
  setTimeout(() => el.remove(), 2600);
}

/* ── تیکه‌های کوچیکِ دست‌کشیده ───────────────────────── */
function squiggle(c) {
  return `<svg class="squiggle ${c}" viewBox="0 0 120 10" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 6.2c9-4.4 15 3.8 24-.2s15 4 24-.1 15 4.1 24 0 15 4 24 0 15 3.9 16-.4"/></svg>`;
}
function miniBall() {
  return `<svg class="mini" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#FFFDF7" d="M12.2 2.6c5.3.1 9.4 4.4 9.3 9.6-.1 5.2-4.4 9.3-9.6 9.2-5.2-.1-9.3-4.4-9.2-9.6.1-5.2 4.3-9.3 9.5-9.2z"/><path fill="currentColor" d="M12 8.2l3.4 2.4-1.3 3.9h-4.2l-1.3-3.9z"/><path d="M12 8.2V3M15.4 10.6l5-1.6M14.1 14.5l3 4.2M9.9 14.5l-3 4.2M8.6 10.6l-5-1.6"/></svg>`;
}
function chev() {
  return '<svg class="ico" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.6 11c3.1 3.1 6.1 6.1 9 9.2-3 3-6 6.1-8.9 9"/></svg>';
}
function tick() {
  return '<svg class="tick" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 20.9c2.4 2.4 4.8 4.8 7.2 7.2 4.2-5.4 8.5-10.8 12.8-16"/></svg>';
}

intro();
