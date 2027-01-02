import { RAW, GEMS, CLASSES, ALL, byName, deals, fix } from './skills.js';

const $ = (i) => document.getElementById(i);
let cls = 'all',
  off = new Set(),
  hist = [],
  items = [],
  strip = [],
  pos = 0,
  spinning = false,
  rolling = false,
  raf = 0,
  winner = null,
  pending = null,
  ac = null,
  lastTick = 0;
try {
  const d = JSON.parse(localStorage.getItem('poe2wheel') || '{}');
  off = new Set((d.off || []).map(fix).filter((n) => byName.has(n)));
  hist = (d.hist || []).map(fix).filter((n) => byName.has(n));
  $('once').checked = !!d.once;
  $('snd').checked = d.snd !== false;
  $('dmg').checked = !!d.dmg;
  if (CLASSES[d.cls]) cls = d.cls;
} catch (e) {}
$('cls').innerHTML =
  '<option value="all">All classes</option>' +
  Object.keys(GEMS)
    .map(
      (b) =>
        `<optgroup label="${b}">` +
        Object.entries(CLASSES)
          .filter(([, c]) => c.base === b)
          .map(([k, c]) => `<option value="${k}">${c.label}</option>`)
          .join('') +
        '</optgroup>',
    )
    .join('');
$('cls').value = cls;
const pool = () =>
  ALL.filter(
    (s) => (cls === 'all' || CLASSES[cls].skills.has(s.n)) && (!$('dmg').checked || deals(s)),
  );
const save = () => {
  try {
    localStorage.setItem(
      'poe2wheel',
      JSON.stringify({
        off: [...off],
        hist,
        cls,
        once: $('once').checked,
        snd: $('snd').checked,
        dmg: $('dmg').checked,
      }),
    );
  } catch (e) {}
};
// Anonymous counter, see functions/api/event.js. Skipped for visitors who ask not to be tracked.
const track = (event, value) => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  try {
    navigator.sendBeacon('/api/event', JSON.stringify({ event, value, cls, dmg: $('dmg').checked }));
  } catch (e) {}
};
const gem = (c) => {
  const P = (r, k) =>
      (50 + r * Math.cos((k * Math.PI) / 3 + 0.26)).toFixed(1) +
      ',' +
      (50 + r * Math.sin((k * Math.PI) / 3 + 0.26)).toFixed(1),
    L = ['55%,#000', '40%,#000', '80%,#000', '60%,#fff', '80%,#fff', '85%,#000'];
  return `<svg viewBox="0 0 100 100">${L.map((m, k) => `<polygon points="${P(48, k)} ${P(48, k + 1)} ${P(27, k + 1)} ${P(27, k)}" style="fill:color-mix(in srgb,${c} ${m})"/>`).join('')}<polygon points="${[0, 1, 2, 3, 4, 5].map((k) => P(27, k)).join(' ')}" style="fill:color-mix(in srgb,${c} 88%,#fff)"/></svg>`;
};
const GEM = Object.fromEntries(RAW.map(([t, c]) => [t, gem(c)]));
const reel = $('reel'),
  crate = $('crate');
$('lock').innerHTML = gem('#d1402f');
const rnd = (n) => {
  const r = new Uint32Array(1);
  crypto.getRandomValues(r);
  return Math.floor((r[0] / 2 ** 32) * n);
};
const fill = (n) => (items.length ? Array.from({ length: n }, () => items[rnd(items.length)]) : []);
const paint = () => {
  reel.innerHTML = strip
    .map((s) => `<div class="card" style="--c:${s.c}">${GEM[s.t]}<b>${s.n}</b></div>`)
    .join('');
};
// pos is measured in cards: 6.5 means the middle of card 6 sits on the marker
const place = () => {
  const c = reel.firstElementChild;
  if (c)
    reel.style.transform = `translate3d(${crate.clientWidth / 2 - pos * (c.offsetWidth + 8)}px,0,0)`;
};
function beep(f, len, vol, type = 'square', at = 0) {
  if (!ac || !$('snd').checked) return;
  const o = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime + at;
  o.type = type;
  o.frequency.value = f;
  v.gain.setValueAtTime(vol, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(v).connect(ac.destination);
  o.start(t);
  o.stop(t + len);
}
// Crate opening and reveal sounds. Downloaded with the page so the first crate sounds like the rest.
const files = {},
  buf = {};
for (const k of ['open', 'reveal'])
  files[k] = fetch(`sounds/${k}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);
// Decoding needs the audio context, which only exists after a click
function load() {
  for (const k in files)
    buf[k] ??= files[k].then((b) => b && ac.decodeAudioData(b)).catch(() => null);
}
// Resolves to false if the sound can't play, or isn't ready within half a second
async function play(k, vol) {
  if (!ac || !$('snd').checked) return false;
  const b = await Promise.race([buf[k], new Promise((r) => setTimeout(r, 500))]);
  if (!b) return false;
  const n = ac.createBufferSource(),
    v = ac.createGain();
  n.buffer = b;
  v.gain.value = vol;
  n.connect(v).connect(ac.destination);
  n.start();
  return true;
}
// low swell that builds under the last crawl of the reel and cuts out on the hit
let swell = null;
function rise(sec) {
  if (!ac || !$('snd').checked) return;
  const t = ac.currentTime,
    o = ac.createOscillator(),
    f = ac.createBiquadFilter(),
    v = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(55, t);
  o.frequency.exponentialRampToValueAtTime(165, t + sec);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(120, t);
  f.frequency.exponentialRampToValueAtTime(900, t + sec);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(0.13, t + sec);
  o.connect(f).connect(v).connect(ac.destination);
  o.start(t);
  o.stop(t + sec + 0.02);
  swell = o;
}
function burst(c) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  $('flash').animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
  crate.animate(
    [0, -7, 6, -4, 3, 0].map((y) => ({ transform: `translateY(${y}px)` })),
    { duration: 380 },
  );
  for (let i = 0; i < 34; i++) {
    const e = document.createElement('i'),
      a = Math.random() * 6.28,
      d = 120 + Math.random() * 340,
      z = 0.6 + Math.random() * 1.5;
    e.className = 'bit';
    e.style.background = i % 3 ? c : '#f0dcb0';
    crate.append(e);
    e.animate(
      [
        { transform: `translate(-50%,-50%) scale(${z})`, opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * 0.55 + 60}px) rotate(${d * 2}deg) scale(${z * 0.4})`,
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 900, easing: 'cubic-bezier(.1,.7,.3,1)' },
    ).onfinish = () => e.remove();
  }
}
function read() {
  $('name').textContent = winner
    ? winner.n
    : spinning
      ? 'Opening…'
      : items.length
        ? 'What’s inside?'
        : 'The crate is empty';
  $('name').className = winner ? 'won' : '';
  $('res').style.setProperty('--c', winner ? winner.c : '');
  $('tier').textContent = winner
    ? 'You got · ' + winner.t
    : spinning
      ? 'Good luck'
      : items.length
        ? 'Sealed'
        : 'Put some skills back below';
  $('drop').hidden = !winner || off.has(winner.n);
  $('spin').disabled = spinning || rolling || !items.length;
  $('roll').disabled = spinning || rolling;
  $('cls').disabled = rolling;
  $('spin').textContent = winner ? 'Open another' : 'Open crate';
}
function build() {
  cancelAnimationFrame(raf);
  try {
    if (spinning) swell?.stop();
  } catch (e) {}
  spinning = false;
  crate.classList.remove('open', 'done');
  items = pool().filter((s) => !off.has(s.n));
  $('count').textContent = items.length + ' of ' + pool().length + ' skills in the crate';
  strip = fill(17);
  pos = 8.5;
  paint();
  place();
  read();
  lists();
  save();
}
function lists() {
  $('tiers').innerHTML = RAW.map(([t, c]) => {
    const a = pool().filter((s) => s.t === t);
    if (!a.length) return '';
    const k = a.filter((s) => !off.has(s.n)).length;
    return `<button class="chip${k ? ' on' : ''}" data-t="${t}" aria-pressed="${k > 0}" style="--c:${c}"><i></i>${t} <span class="dim">${k === a.length ? k : k + '/' + a.length}</span></button>`;
  }).join('');
  const q = $('q').value.trim().toLowerCase(),
    f = pool().filter((s) => s.n.toLowerCase().includes(q));
  $('list').innerHTML =
    f
      .map(
        (s) =>
          `<button data-n="${s.n}" aria-pressed="${!off.has(s.n)}" style="--c:${s.c}"><i></i>${s.n}</button>`,
      )
      .join('') || '<p>No skill matches that.</p>';
  $('hist').innerHTML =
    hist.map((n) => `<li>${n}</li>`).join('') ||
    '<li style="all:unset" class="dim">Nothing yet. Open a crate.</li>';
}
// Browsers only allow sound after a click
function wake() {
  try {
    ac = ac || new (window.AudioContext || webkitAudioContext)();
    ac.resume();
    load();
  } catch (e) {}
}
function spin() {
  if (spinning || rolling) return;
  wake();
  const wasOpen = crate.classList.contains('open'),
    k = Math.floor(pos);
  let near = strip.slice(Math.max(0, k - 8), k + 9),
    from = pos - Math.max(0, k - 8);
  if (pending) {
    off.add(pending);
    pending = null;
    winner = null;
    build();
  }
  if (!items.length) return;
  winner = null;
  spinning = true;
  const end = near.length + 48,
    prize = items[rnd(items.length)];
  strip = [...near, ...fill(48), prize, ...fill(9)];
  pos = from;
  crate.classList.remove('done');
  crate.classList.add('open');
  paint();
  place();
  read();
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    to = end + 0.1 + (0.8 * rnd(1000)) / 1000,
    ms = still ? 0 : 7000,
    t0 = performance.now() + (wasOpen || still ? 0 : 550);
  let risen = still;
  play('open', 0.9);
  const step = (t) => {
    const p = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1,
      was = Math.floor(pos);
    pos = from + (to - from) * (1 - (1 - p) ** 4);
    place();
    if (Math.floor(pos) !== was && t - lastTick > 28) {
      lastTick = t;
      beep(1900, 0.018, 0.05);
      beep(420, 0.04, 0.07, 'triangle');
    }
    if (!risen && (1 - p) * ms < 1500) {
      risen = true;
      rise(1.5);
    }
    if (p < 1) {
      raf = requestAnimationFrame(step);
      return;
    }
    spinning = false;
    winner = prize;
    pos = to;
    crate.classList.add('done');
    reel.children[end].classList.add('win');
    burst(prize.c);
    play('reveal', 1).then((ok) => {
      if (!ok) [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.5, 0.07, 'triangle', i * 0.08));
    });
    if ($('once').checked) pending = winner.n;
    hist = [winner.n, ...hist].slice(0, 12);
    $('live').textContent = 'You got ' + winner.n;
    track('open', winner.n);
    read();
    lists();
    save();
  };
  raf = requestAnimationFrame(step);
}
function change(fn) {
  fn();
  pending = null;
  winner = null;
  build();
}
// Flicks through ascendancies and slows to a stop on a new one
const ASCENDANCIES = Object.keys(CLASSES).filter((k) => !CLASSES[k].label.endsWith('no ascendancy'));
async function roll() {
  if (spinning || rolling) return;
  wake();
  const others = ASCENDANCIES.filter((k) => k !== cls),
    pick = others[rnd(others.length)],
    steps = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 14;
  rolling = true;
  $('roll').classList.add('rolling');
  read();
  for (let i = 0; i < steps; i++) {
    const shown = others.filter((k) => k !== pick && k !== $('cls').value);
    $('cls').value = shown[rnd(shown.length)];
    beep(1900, 0.018, 0.05);
    beep(420, 0.04, 0.07, 'triangle');
    await new Promise((r) => setTimeout(r, 30 + i * i));
  }
  rolling = false;
  $('roll').classList.remove('rolling');
  $('cls').value = pick;
  change(() => {
    cls = pick;
  });
  [523, 784].forEach((f, i) => beep(f, 0.3, 0.07, 'triangle', i * 0.08));
  $('live').textContent = 'You rolled ' + CLASSES[pick].label;
  track('class-roll', pick);
  $('roll').focus({ preventScroll: true });
}
$('roll').onclick = roll;
$('spin').onclick = crate.onclick = spin;
$('snd').onchange = save;
$('dmg').onchange = () => {
  change(() => {});
  track('damage', $('dmg').checked ? 'on' : 'off');
};
$('drop').onclick = () => {
  track('remove', winner.n);
  change(() => off.add(winner.n));
};
$('once').onchange = () => {
  pending = $('once').checked && winner ? winner.n : null;
  save();
};
$('all').onclick = () => change(() => pool().forEach((s) => off.delete(s.n)));
$('q').oninput = lists;
$('cls').onchange = () => {
  change(() => {
    cls = $('cls').value;
  });
  track('class', cls);
};
$('tiers').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const t = b.dataset.t,
    on = b.getAttribute('aria-pressed') === 'true';
  change(() =>
    pool().forEach((s) => {
      if (s.t === t) on ? off.add(s.n) : off.delete(s.n);
    }),
  );
  track(on ? 'tier-off' : 'tier-on', t);
  document.querySelector(`[data-t="${t}"]`).focus();
};
$('list').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const n = b.dataset.n;
  if (!off.has(n)) track('remove', n);
  change(() => (off.has(n) ? off.delete(n) : off.add(n)));
  document.querySelector(`[data-n="${n}"]`)?.focus();
};
build();
const ro = new ResizeObserver(place);
ro.observe(crate);
