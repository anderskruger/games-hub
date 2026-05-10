'use strict';

/* ═══════════════════════════════════════════════════════════
   Captain Meow's Musical Voyage — Game Logic
   ═══════════════════════════════════════════════════════════ */

// ──────────────────────────────────────────────────────────
// AUDIO ENGINE  (Web Audio API — no external files needed)
// ──────────────────────────────────────────────────────────
let AC = null;

function getAC() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
}

/* Low-level tone helper */
function tone(freq, dur, type, vol, startAt) {
  const ac = getAC();
  const t  = startAt ?? ac.currentTime;
  const o  = ac.createOscillator();
  const g  = ac.createGain();
  o.connect(g); g.connect(ac.destination);
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol || 0.4, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.start(t); o.stop(t + dur + 0.015);
  return t + dur;
}

/* Pentatonic scale — C5 D5 E5 G5 A5 */
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.00];

/* Chord-building intervals: root, maj-3rd, perf-5th, octave, high-3rd */
const HARM = [1, 1.25, 1.5, 2, 2.5];

/* Volume for each harmony layer (quieter as chord grows) */
const HARM_VOL = [0.38, 0.30, 0.24, 0.18, 0.14];

/* ── Per-colour instrument timbres ── */

function playMarimba(freq, t, vol) {
  // Purple: warm woody mallet — sine body + 4th harmonic brightness
  tone(freq,   0.55, 'sine', vol * 0.88, t);
  tone(freq*4, 0.16, 'sine', vol * 0.12, t);
}

function playBell(freq, t, vol) {
  // Pink: glockenspiel — inharmonic partials, longer ring
  tone(freq,        0.90, 'sine', vol * 0.68, t);
  tone(freq * 2.76, 0.55, 'sine', vol * 0.22, t + 0.01);
  tone(freq * 5.40, 0.25, 'sine', vol * 0.10, t);
}

function playFlute(freq, t, vol) {
  // Gold: breathy flute — sine with slow attack + gentle vibrato
  // Scale down: flute sustains ~0.7s so perceived loudness is much higher than perc instruments
  const v   = vol * 0.42;
  const ac  = getAC();
  const osc = ac.createOscillator();
  const g   = ac.createGain();
  const lfo = ac.createOscillator();
  const lg  = ac.createGain();
  lfo.connect(lg); lg.connect(osc.frequency);
  osc.connect(g);  g.connect(ac.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(5.5, t);
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(freq * 0.008, t + 0.15);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v * 0.5,  t + 0.08);
  g.gain.linearRampToValueAtTime(v * 0.85, t + 0.20);
  g.gain.setValueAtTime(v * 0.82, t + 0.45);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
  lfo.start(t); lfo.stop(t + 0.74);
  osc.start(t); osc.stop(t + 0.74);
}

function playPizzicato(freq, t, vol) {
  // Teal: plucked string — instant attack, fast exponential decay
  const ac = getAC();
  const o  = ac.createOscillator();
  const g  = ac.createGain();
  const f  = ac.createBiquadFilter();
  o.connect(f); f.connect(g); g.connect(ac.destination);
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(freq, t);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(2400, t);
  f.frequency.exponentialRampToValueAtTime(350, t + 0.18);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
  o.start(t); o.stop(t + 0.30);
}

function playXylophone(freq, t, vol) {
  // Coral: bright xylophone — triangle body + upper harmonic sparkle, crisp
  tone(freq,   0.42, 'triangle', vol * 0.72, t);
  tone(freq*3, 0.22, 'sine',     vol * 0.20, t);
  tone(freq*5, 0.12, 'sine',     vol * 0.08, t);
}

function playColourTimbre(colorIdx, freq, t, vol) {
  switch (colorIdx) {
    case 0: playMarimba(freq,   t, vol); break;
    case 1: playBell(freq,      t, vol); break;
    case 2: playFlute(freq,     t, vol); break;
    case 3: playPizzicato(freq, t, vol); break;
    case 4: playXylophone(freq, t, vol); break;
  }
}

/* Chord-building fish sound: plays root+harmonics up to catchNum */
function playFishSound(colorIdx, catchNum) {
  const ac   = getAC();
  const t    = ac.currentTime;
  const base = PENTA[colorIdx % PENTA.length];
  const layers = Math.min((catchNum ?? 0) + 1, HARM.length);
  for (let i = 0; i < layers; i++) {
    playColourTimbre(colorIdx, base * HARM[i], t, HARM_VOL[i]);
  }
}

/* Final chord bloom — all 5 harmony notes of the target colour ripple out */
function playChordBloom(colorIdx) {
  const ac   = getAC();
  const t    = ac.currentTime;
  const base = PENTA[colorIdx % PENTA.length];
  HARM.forEach((interval, i) => {
    playColourTimbre(colorIdx, base * interval, t + i * 0.07, HARM_VOL[i] * 1.35);
  });
}

/* Ascending arpeggio + final chord bloom */
function playSuccess() {
  const ac = getAC();
  const t  = ac.currentTime;
  PENTA.forEach((f, i) => tone(f, 0.45, 'sine', 0.34, t + i * 0.11));
  const bloom = t + PENTA.length * 0.11 + 0.08;
  [PENTA[0], PENTA[2], PENTA[4]].forEach(f => tone(f, 0.8, 'sine', 0.22, bloom));
  tone(PENTA[0] * 2, 0.8, 'sine', 0.14, bloom);
}

/* Cheerful "oops" slide + comedy thud */
function playOops() {
  const ac = getAC();
  const t  = ac.currentTime;
  const o  = ac.createOscillator();
  const g  = ac.createGain();
  o.connect(g); g.connect(ac.destination);
  o.type = 'sine';
  o.frequency.setValueAtTime(480, t);
  o.frequency.exponentialRampToValueAtTime(200, t + 0.45);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.35, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  o.start(t); o.stop(t + 0.52);
}

/* Gentle "boing" for tapping the wrong-colour fish */
function playWrongColor() {
  const ac = getAC();
  const t  = ac.currentTime;
  tone(330, 0.12, 'sine', 0.22, t);
  tone(260, 0.14, 'sine', 0.18, t + 0.11);
}

/* Synthesised meow (sawtooth + LFO vibrato + low-pass) */
function playMeow() {
  const ac  = getAC();
  const t   = ac.currentTime;
  const osc = ac.createOscillator();
  const flt = ac.createBiquadFilter();
  const g   = ac.createGain();
  const lfo = ac.createOscillator();
  const lg  = ac.createGain();

  lfo.connect(lg); lg.connect(osc.frequency);
  osc.connect(flt); flt.connect(g); g.connect(ac.destination);

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(370, t);
  osc.frequency.linearRampToValueAtTime(590, t + 0.13);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.42);

  flt.type = 'lowpass';
  flt.frequency.setValueAtTime(2200, t);
  flt.frequency.linearRampToValueAtTime(700, t + 0.42);
  flt.Q.value = 3;

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(7, t);
  lg.gain.setValueAtTime(18, t);

  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.05);
  g.gain.setValueAtTime(0.18, t + 0.32);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);

  lfo.start(t); osc.start(t);
  lfo.stop(t + 0.54); osc.stop(t + 0.54);
}

/* ── Background Music ──
   Sea shanty loop — D natural minor, 112 BPM, 8 bars.
   Accordion melody + bodhran thumps + off-beat ticks + bass. */
let bgActive = false;
let bgTimer  = null;

const SHANTY_BEAT = 0.536;  // 112 BPM
const SHANTY_BARS = 8;

const SHANTY = [
  // Bar 1 — strong D root, leap to A
  {f:293.66,d:0.536},{f:293.66,d:0.536},{f:293.66,d:0.536},{f:440.00,d:0.536},
  // Bar 2 — descend from C5
  {f:523.25,d:0.536},{f:440.00,d:0.536},{f:392.00,d:0.536},{f:392.00,d:0.536},
  // Bar 3 — ascend through F G A
  {f:349.23,d:0.536},{f:392.00,d:0.536},{f:440.00,d:0.536},{f:440.00,d:0.536},
  // Bar 4 — peak on D5, hold
  {f:587.33,d:1.072},{f:587.33,d:1.072},
  // Bar 5 — second phrase, A descending
  {f:440.00,d:0.536},{f:440.00,d:0.536},{f:392.00,d:0.536},{f:329.63,d:0.536},
  // Bar 6 — weave around D
  {f:349.23,d:0.536},{f:293.66,d:0.536},{f:329.63,d:0.536},{f:349.23,d:0.536},
  // Bar 7 — step-down walk home
  {f:392.00,d:0.536},{f:349.23,d:0.536},{f:329.63,d:0.536},{f:293.66,d:0.536},
  // Bar 8 — resolve and breathe
  {f:293.66,d:1.608},{f:0,d:0.536},
];

/* Accordion-like melody: square wave through a warm lowpass */
function playBgMelody(freq, dur, t) {
  const ac = getAC();
  const o  = ac.createOscillator();
  const f  = ac.createBiquadFilter();
  const g  = ac.createGain();
  o.connect(f); f.connect(g); g.connect(ac.destination);
  o.type = 'square';
  o.frequency.setValueAtTime(freq, t);
  f.type = 'lowpass';
  f.frequency.value = 900;
  f.Q.value = 0.7;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.048, t + 0.025);
  g.gain.setValueAtTime(0.042, t + dur * 0.75);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.start(t); o.stop(t + dur + 0.01);
}

/* Bodhran thump on beats 1 & 3 */
function playBgThump(t) {
  const ac = getAC();
  const o  = ac.createOscillator();
  const g  = ac.createGain();
  o.connect(g); g.connect(ac.destination);
  o.type = 'sine';
  o.frequency.setValueAtTime(100, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.14);
  g.gain.setValueAtTime(0.13, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
  o.start(t); o.stop(t + 0.22);
}

/* Off-beat tick on beats 2 & 4 (like a clap or wood block) */
function playBgTick(t) {
  tone(740, 0.045, 'triangle', 0.016, t);
}

/* Bass accent — root D or 5th A, octave below melody */
function playBgBass(freq, t) {
  tone(freq * 0.5, 0.28, 'sine', 0.07, t);
}

function bgLoop() {
  if (!bgActive || !AC) return;
  const t0  = AC.currentTime;
  let   off = 0;

  // Melody
  SHANTY.forEach(({f, d}) => {
    if (f > 0) playBgMelody(f, d * 0.82, t0 + off);
    off += d;
  });

  // Rhythm + bass grid across all 8 bars
  for (let bar = 0; bar < SHANTY_BARS; bar++) {
    const bs = bar * SHANTY_BEAT * 4;
    playBgThump(t0 + bs);                                // beat 1 — thump
    playBgBass(293.66, t0 + bs);                         // beat 1 — bass D
    playBgTick(t0 + bs + SHANTY_BEAT);                   // beat 2 — tick
    playBgThump(t0 + bs + SHANTY_BEAT * 2);              // beat 3 — thump
    if (Math.random() < 0.6)                             // beat 3 — bass A (occasional)
      playBgBass(440.00, t0 + bs + SHANTY_BEAT * 2);
    playBgTick(t0 + bs + SHANTY_BEAT * 3);               // beat 4 — tick
  }

  bgTimer = setTimeout(bgLoop, off * 1000);
}

function startBgMusic() {
  if (bgActive) return;
  bgActive = true;
  bgLoop();
}

function stopBgMusic() {
  bgActive = false;
  clearTimeout(bgTimer);
}

// ──────────────────────────────────────────────────────────
// SLEEP SOUNDS  (snore + lullaby)
// ──────────────────────────────────────────────────────────
let sleepActive     = false;
let sleepSnoreTimer = null;
let sleepBgTimer    = null;

/* Same shanty melody but 1.81× slower ≈ 62 BPM — lullaby feel */
const LULLABY_SCALE = 1.81;

/* Cartoon cat snore: sawtooth inhale (rising) + exhale (falling) through lowpass */
function playSnore() {
  const ac = getAC();
  const t  = ac.currentTime;

  // Inhale — pitch rises like a breath drawing in
  const o1 = ac.createOscillator(), f1 = ac.createBiquadFilter(), g1 = ac.createGain();
  o1.connect(f1); f1.connect(g1); g1.connect(ac.destination);
  o1.type = 'sawtooth';
  f1.type = 'lowpass'; f1.frequency.value = 550; f1.Q.value = 2.2;
  o1.frequency.setValueAtTime(130, t);
  o1.frequency.exponentialRampToValueAtTime(230, t + 0.65);
  g1.gain.setValueAtTime(0, t);
  g1.gain.linearRampToValueAtTime(0.07, t + 0.12);
  g1.gain.exponentialRampToValueAtTime(0.001, t + 0.70);
  o1.start(t); o1.stop(t + 0.72);

  // Exhale — pitch falls, quieter
  const t2 = t + 0.88;
  const o2 = ac.createOscillator(), f2 = ac.createBiquadFilter(), g2 = ac.createGain();
  o2.connect(f2); f2.connect(g2); g2.connect(ac.destination);
  o2.type = 'sawtooth';
  f2.type = 'lowpass'; f2.frequency.value = 480; f2.Q.value = 1.8;
  o2.frequency.setValueAtTime(210, t2);
  o2.frequency.exponentialRampToValueAtTime(95, t2 + 0.80);
  g2.gain.setValueAtTime(0, t2);
  g2.gain.linearRampToValueAtTime(0.055, t2 + 0.10);
  g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.82);
  o2.start(t2); o2.stop(t2 + 0.85);
}

function snoreLoop() {
  if (!sleepActive || !AC) return;
  playSnore();
  sleepSnoreTimer = setTimeout(snoreLoop, 3600);
}

/* Lullaby — identical notes to the shanty, stretched to ~62 BPM.
   Soft sine melody + whisper-quiet perfect-5th harmony above. */
function lullabyLoop() {
  if (!sleepActive || !AC) return;
  const t0  = AC.currentTime;
  let   off = 0;

  SHANTY.forEach(({f, d}) => {
    const dur = d * LULLABY_SCALE;
    if (f > 0) {
      tone(f,       dur * 0.88, 'sine', 0.042, t0 + off);
      tone(f * 1.5, dur * 0.72, 'sine', 0.015, t0 + off + 0.04);
    }
    off += dur;
  });

  sleepBgTimer = setTimeout(lullabyLoop, off * 1000);
}

function startSleepSounds() {
  if (sleepActive) return;
  sleepActive = true;
  lullabyLoop();
  setTimeout(snoreLoop, 1400); // first snore after lullaby settles in
}

function stopSleepSounds() {
  sleepActive = false;
  clearTimeout(sleepSnoreTimer);
  clearTimeout(sleepBgTimer);
}

// ──────────────────────────────────────────────────────────
// CONSTANTS
// ──────────────────────────────────────────────────────────
const FISH_NAMES  = ['purple', 'pink', 'gold', 'teal', 'coral'];
const DAILY_LIMIT = 20;

// ──────────────────────────────────────────────────────────
// DAILY ROUND TRACKING
// ──────────────────────────────────────────────────────────
function todayKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function getDailyRounds() {
  try {
    const saved = JSON.parse(localStorage.getItem('mjau-daily') || '{}');
    return saved.date === todayKey() ? (saved.rounds || 0) : 0;
  } catch (e) { return 0; }
}

function incrementDailyRounds() {
  const rounds = getDailyRounds() + 1;
  try {
    localStorage.setItem('mjau-daily', JSON.stringify({ date: todayKey(), rounds }));
  } catch (e) {}
  return rounds;
}

// ──────────────────────────────────────────────────────────
// TRANSLATIONS
// ──────────────────────────────────────────────────────────
const TRANSLATIONS = {
  sv: {
    htmlLang:    'sv',
    titleLine1:  'Kapten Mjaus',
    titleLine2:  'Musikresa!',
    tagline:     'Räkna fiskarna med mig! 🐟🎵',
    startBtn:    '⚓ Sätt igång! ⚓',
    catch:       'Fånga',
    fishSingular: 'fisk!',
    fishPlural:   'fiskar!',
    levelLabel:  'Nivå',
    celebTitle:  'Fantastiskt!',
    celebSub:    'Du fick dem alla! 🐾',
    oopsTitle:   'Hoppsan!',
    oopsSub:     'För många! Försök igen 🎵',
    sleepTitle:  'Kapten Mjau sover! 💤',
    sleepSub:    'Vilken bra dag! Du spelade 20 ronder. Kom tillbaka imorgon för ett nytt äventyr 🌙⭐',
    numWords:         ['', 'EN', 'TVÅ', 'TRE', 'FYRA', 'FEM'],
    colorNamesSingular: ['LILA', 'ROSA', 'GUL', 'BLÅ', 'ORANGE'],
    colorNamesPlural:   ['LILA', 'ROSA', 'GULA', 'BLÅ', 'ORANGE'],
  },
  da: {
    htmlLang:    'da',
    titleLine1:  'Kaptajn Miavs',
    titleLine2:  'Musikrejse!',
    tagline:     'Tæl fiskene med mig! 🐟🎵',
    startBtn:    '⚓ Lad os sejle! ⚓',
    catch:       'Fang',
    fishSingular: 'fisk!',
    fishPlural:   'fisk!',
    levelLabel:  'Niveau',
    celebTitle:  'Fantastisk!',
    celebSub:    'Du fik dem alle! 🐾',
    oopsTitle:   'Ups!',
    oopsSub:     'For mange! Prøv igen 🎵',
    sleepTitle:  'Kaptajn Miav sover! 💤',
    sleepSub:    'Sikke en god dag! Du spillede 20 runder. Kom tilbage i morgen for et nyt eventyr 🌙⭐',
    numWords:         ['', 'EN', 'TO', 'TRE', 'FIRE', 'FEM'],
    colorNamesSingular: ['LILLA', 'LYSERØD', 'GUL', 'BLÅ', 'ORANGE'],
    colorNamesPlural:   ['LILLA', 'LYSERØDE', 'GULE', 'BLÅ', 'ORANGE'],
  },
  en: {
    htmlLang:    'en',
    titleLine1:  "Captain Meow's",
    titleLine2:  'Musical Voyage!',
    tagline:     'Count the fish with me! 🐟🎵',
    startBtn:    "⚓ Let's Sail! ⚓",
    catch:       'Catch',
    fishSingular: 'fish!',
    fishPlural:   'fish!',
    levelLabel:  'Lvl',
    celebTitle:  'Amazing!',
    celebSub:    'You got them all! 🐾',
    oopsTitle:   'Oops!',
    oopsSub:     'Too many! Try again 🎵',
    sleepTitle:  'Captain Meow is sleeping! 💤',
    sleepSub:    'What a great day! You played 20 rounds. Come back tomorrow for a new adventure 🌙⭐',
    numWords:         ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'],
    colorNamesSingular: ['PURPLE', 'PINK', 'YELLOW', 'BLUE', 'ORANGE'],
    colorNamesPlural:   ['PURPLE', 'PINK', 'YELLOW', 'BLUE', 'ORANGE'],
  },
};

let currentLang = 'sv';
const t = () => TRANSLATIONS[currentLang];

function setLang(code) {
  currentLang = code;
  const T = t();

  // html[lang] attribute for accessibility
  document.documentElement.lang = T.htmlLang;

  // Static text
  $('title-h1').textContent        = T.titleLine1;
  $('title-h2').textContent        = T.titleLine2;
  $('tagline').textContent         = T.tagline;
  $('start-btn').textContent       = T.startBtn;
  $('bubble-top').textContent      = T.catch;
  $('bubble-bot').textContent      = T.fishPlural;
  $('level-label').textContent     = T.levelLabel;
  $('celebrate-title').textContent = T.celebTitle;
  $('celebrate-sub').textContent   = T.celebSub;
  $('oops-title').textContent      = T.oopsTitle;
  $('oops-sub').textContent        = T.oopsSub;
  $('sleep-title').textContent     = T.sleepTitle;
  $('sleep-sub').textContent       = T.sleepSub;

  // Active button highlight on all switchers
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('lang-active', btn.dataset.lang === code);
  });

  // Refresh dynamic in-round text if a round is running
  if (GS.screen === 'playing') {
    updateFishWord();
    updateBubbleColor();
  }
}

// ──────────────────────────────────────────────────────────
// GAME STATE
// ──────────────────────────────────────────────────────────
const GS = {
  screen:      'title', // 'title' | 'playing' | 'celebrate' | 'oops'
  target:      1,
  targetColor: 0,      // index into FISH_NAMES / COLOR_NAMES
  caught:      0,
  score:       0,
  level:       1,
  rounds:      0,
  busy:        false,
  fishEls:     [],
};

// ──────────────────────────────────────────────────────────
// LEVEL / TARGET HELPERS
// ──────────────────────────────────────────────────────────
function maxNum()          { return Math.min(2 + GS.level, 5); }
function pickTarget()      { return Math.floor(Math.random() * maxNum()) + 1; }
function pickTargetColor() { return Math.floor(Math.random() * 5); }

// ──────────────────────────────────────────────────────────
// DOM SHORTCUTS
// ──────────────────────────────────────────────────────────
const $ = id  => document.getElementById(id);
const Q = sel => document.querySelector(sel);

// ──────────────────────────────────────────────────────────
// SCREEN MANAGEMENT
// ──────────────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}

function showOverlay(id) { $(id).classList.add('show'); }
function hideOverlay(id) { $(id).classList.remove('show'); }

// ──────────────────────────────────────────────────────────
// PAW-PRINT PROGRESS
// ──────────────────────────────────────────────────────────
function buildPawRow() {
  const row = $('paw-row');
  row.innerHTML = '';
  for (let i = 0; i < GS.target; i++) {
    const d = document.createElement('div');
    d.className   = 'paw-dot';
    d.dataset.idx = i;
    row.appendChild(d);
  }
}

function fillPaw(idx) {
  const dot = Q(`#paw-row .paw-dot[data-idx="${idx}"]`);
  if (!dot) return;
  dot.classList.add('caught');
  dot.innerHTML = '<img src="assets/paw-badge.png" alt="caught" draggable="false">';
}

// ──────────────────────────────────────────────────────────
// FISH SPAWNING
// ──────────────────────────────────────────────────────────
function clearFish() {
  $('ocean').querySelectorAll('.fish').forEach(f => f.remove());
  GS.fishEls = [];
}

/* Find non-overlapping positions for N fish inside the ocean div */
function calcPositions(n) {
  const ocean   = $('ocean');
  const W       = ocean.offsetWidth  || 320;
  const H       = ocean.offsetHeight || 220;
  const fishSz  = parseFloat(getComputedStyle(document.documentElement)
                    .getPropertyValue('--fish-sz')) || 90;
  const pad     = 8;
  const minGap  = fishSz * 1.08;
  const safeX   = W - fishSz - pad * 2;
  const safeY   = H - fishSz - pad * 2 - 36; // 36 = wave bar height

  const placed = [];

  for (let i = 0; i < n; i++) {
    let best  = null;
    let tries = 0;

    while (tries < 80) {
      tries++;
      const x = pad + Math.random() * safeX;
      const y = 36 + pad + Math.random() * safeY;
      const ok = placed.every(p => {
        const dx = p.x - x, dy = p.y - y;
        return Math.sqrt(dx*dx + dy*dy) >= minGap;
      });
      if (ok) { best = {x, y}; break; }
    }
    // Fallback — just place without gap check
    placed.push(best ?? {
      x: pad + Math.random() * safeX,
      y: 36 + pad + Math.random() * safeY,
    });
  }
  return placed;
}

function spawnFish() {
  clearFish();

  // One distractor fish of a different colour sits alongside the targets
  let distractorColor;
  do { distractorColor = Math.floor(Math.random() * 5); }
  while (distractorColor === GS.targetColor);

  // Build shuffled colour list: N target + 1 distractor
  const colorList = Array(GS.target).fill(GS.targetColor).concat(distractorColor);
  for (let i = colorList.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [colorList[i], colorList[j]] = [colorList[j], colorList[i]];
  }

  const total     = colorList.length;
  const positions = calcPositions(total);
  const ocean     = $('ocean');

  positions.forEach((pos, i) => {
    const ci       = colorList[i];
    const isTarget = ci === GS.targetColor;

    const el = document.createElement('div');
    el.className      = isTarget ? 'fish' : 'fish distractor';
    el.style.left     = pos.x + 'px';
    el.style.top      = pos.y + 'px';
    el.dataset.ci     = ci;
    el.dataset.caught = '0';
    el.dataset.target = isTarget ? '1' : '0';

    el.innerHTML = `<img src="assets/fish-${FISH_NAMES[ci]}.png" alt="${FISH_NAMES[ci]} fish" draggable="false">`;

    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      handleFishTap(el);
    });

    el.style.opacity   = '0';
    el.style.transform = 'scale(0) rotate(200deg)';
    ocean.appendChild(el);
    GS.fishEls.push(el);

    setTimeout(() => {
      el.style.transition = 'opacity 0.32s ease, transform 0.38s cubic-bezier(0.34,1.56,0.64,1)';
      el.style.opacity    = '1';
      el.style.transform  = 'scale(1) rotate(0deg)';
      setTimeout(() => {
        el.style.transition = '';
        const dur   = 1.8 + Math.random() * 1.2;
        const delay = Math.random() * 2;
        el.style.animation = `fishFloat ${dur}s ${delay}s ease-in-out infinite`;
      }, 420);
    }, i * 180 + 80);
  });
}

// ──────────────────────────────────────────────────────────
// FISH TAP HANDLER
// ──────────────────────────────────────────────────────────
function handleFishTap(el) {
  if (GS.screen !== 'playing') return;
  if (GS.busy)                 return;
  if (el.dataset.caught === '1') return;

  // ── Wrong colour: wobble and stay ──
  if (el.dataset.target === '0') {
    wrongColorFeedback(el);
    return;
  }

  // ── Correct colour: catch it ──
  el.dataset.caught      = '1';
  el.style.pointerEvents = 'none';
  el.style.zIndex        = '10';

  const ci = parseInt(el.dataset.ci, 10);
  playFishSound(ci, GS.caught);
  burstSparkles(el);

  el.style.animation  = 'none';
  el.style.transition = 'transform 0.32s ease, opacity 0.32s ease';
  el.style.transform  = 'scale(1.45) rotate(18deg)';
  el.style.opacity    = '0';
  setTimeout(() => el.remove(), 340);

  GS.caught++;
  fillPaw(GS.caught - 1);

  if (GS.caught === GS.target) {
    GS.busy = true;
    setTimeout(doSuccess, 460);
  }
}

function wrongColorFeedback(el) {
  if (el.dataset.wobbling === '1') return;
  el.dataset.wobbling = '1';
  playWrongColor();

  const saved = el.style.animation;
  el.style.animation = 'fishWobble 0.52s ease';
  setTimeout(() => {
    el.style.animation  = saved;
    el.dataset.wobbling = '0';
  }, 560);
}

// ──────────────────────────────────────────────────────────
// SPARKLE BURST  (JS-animated, no CSS custom properties)
// ──────────────────────────────────────────────────────────
function burstSparkles(el) {
  const rEl  = el.getBoundingClientRect();
  const rApp = $('app').getBoundingClientRect();
  const cx   = rEl.left - rApp.left + rEl.width  / 2;
  const cy   = rEl.top  - rApp.top  + rEl.height / 2;

  ['⭐','✨','🌟','💫','⭐','✨'].forEach((sym, i, arr) => {
    const s     = document.createElement('div');
    s.className = 'sparkle';
    s.textContent = sym;
    s.style.left  = cx + 'px';
    s.style.top   = cy + 'px';
    $('app').appendChild(s);

    const angle = (i / arr.length) * 2 * Math.PI;
    const dist  = 48 + Math.random() * 32;
    const dx    = Math.cos(angle) * dist;
    const dy    = Math.sin(angle) * dist;
    const rot   = (Math.random() - 0.5) * 360;

    requestAnimationFrame(() => {
      s.style.transition = 'transform 0.72s ease-out, opacity 0.72s ease-out';
      s.style.transform  = `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0)`;
      s.style.opacity    = '0';
    });

    setTimeout(() => s.remove(), 800);
  });
}

// ──────────────────────────────────────────────────────────
// CONFETTI
// ──────────────────────────────────────────────────────────
function spawnConfetti(container) {
  const colours = ['#FFD700','#FF69B4','#C870F8','#66E0FF','#FF9966','#FFFFFF'];
  for (let i = 0; i < 28; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.background    = colours[i % colours.length];
    c.style.left          = (Math.random() * 200 - 50) + 'px';
    c.style.top           = (Math.random() * 10 - 30)  + 'px';
    c.style.animationDelay = (Math.random() * 0.5) + 's';
    c.style.transform     = `rotate(${Math.random() * 360}deg)`;
    container.appendChild(c);
  }
  setTimeout(() => { container.innerHTML = ''; }, 1600);
}

// ──────────────────────────────────────────────────────────
// SLEEP SCREEN
// ──────────────────────────────────────────────────────────
function showSleepScreen() {
  stopBgMusic();
  GS.screen = 'sleep';
  hideOverlay('celebrate');
  clearFish();
  showScreen('sleep-screen');
  setTimeout(startSleepSounds, 700);
}

// ──────────────────────────────────────────────────────────
// GAME FLOW
// ──────────────────────────────────────────────────────────
function doSuccess() {
  GS.screen  = 'celebrate';
  GS.score  += GS.target * 10;
  GS.rounds++;
  if (GS.rounds % 4 === 0) GS.level = Math.min(GS.level + 1, 4);
  const dailyTotal = incrementDailyRounds();

  $('score').textContent = GS.score;
  $('level').textContent = GS.level;

  // Switch captain to excited pose
  const cap = $('captain-face');
  if (cap) cap.src = 'assets/captain-excited.png';

  playChordBloom(GS.targetColor);
  setTimeout(playMeow, 620);

  // Show closed chest first, then pop it open
  const chestEl = $('chest-icon');
  chestEl.src = 'assets/chest-closed.png';
  chestEl.style.animation = 'none';
  void chestEl.offsetHeight;
  chestEl.style.animation = '';

  spawnConfetti($('confetti-area'));
  showOverlay('celebrate');

  setTimeout(() => {
    chestEl.src = 'assets/chest-open.png';
    chestEl.style.animation = 'chestOpen 0.45s ease-out both';
  }, 520);

  setTimeout(dailyTotal >= DAILY_LIMIT ? showSleepScreen : nextRound, 2800);
}

function updateFishWord() {
  $('bubble-bot').textContent = GS.target === 1 ? t().fishSingular : t().fishPlural;
}

function updateBubbleColor() {
  const colorName = (GS.target === 1 ? t().colorNamesSingular : t().colorNamesPlural)[GS.targetColor];
  $('bubble-fish-thumb').src = `assets/fish-${FISH_NAMES[GS.targetColor]}.png`;
  $('bubble-fish-thumb').alt = colorName.toLowerCase() + ' fish';
}

function nextRound() {
  hideOverlay('celebrate');
  hideOverlay('oops');

  // Return captain to idle pose
  const cap = $('captain-face');
  if (cap) cap.src = 'assets/captain-idle.png';

  GS.target      = pickTarget();
  GS.targetColor = pickTargetColor();
  GS.caught = 0;
  GS.busy   = false;
  GS.screen = 'playing';

  // Animate new number in
  const numEl = $('bubble-num');
  numEl.style.animation = 'none';
  void numEl.offsetHeight;                      // force reflow
  numEl.style.animation = 'numPop 0.48s cubic-bezier(0.34,1.56,0.64,1) both';
  numEl.textContent = GS.target;
  updateFishWord();
  updateBubbleColor();

  buildPawRow();
  setTimeout(spawnFish, 180);
  setTimeout(playMeow,  260);
}

// ──────────────────────────────────────────────────────────
// START
// ──────────────────────────────────────────────────────────
function startGame() {
  getAC();    // Wake AudioContext on first user gesture
  if (getDailyRounds() >= DAILY_LIMIT) { showSleepScreen(); return; }

  GS.screen      = 'playing';
  GS.score       = 0;
  GS.level       = 1;
  GS.rounds      = 0;
  GS.target      = pickTarget();
  GS.targetColor = pickTargetColor();
  GS.caught      = 0;
  GS.busy        = false;

  $('score').textContent       = '0';
  $('level').textContent       = '1';
  $('bubble-num').textContent = GS.target;
  updateFishWord();
  updateBubbleColor();

  showScreen('game-screen');
  buildPawRow();
  startBgMusic();

  setTimeout(spawnFish, 420);
  setTimeout(playMeow,  320);
}

// ──────────────────────────────────────────────────────────
// INIT
// ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Apply default language (Swedish) — populates all text nodes
  setLang('sv');

  showScreen('title-screen');

  // Language switcher buttons (title + game screen share the same handler)
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      setLang(btn.dataset.lang);
    });
  });

  const startBtn = $('start-btn');

  function onStart(e) {
    e.preventDefault();
    startBtn.removeEventListener('pointerdown', onStart);
    startGame();
  }

  startBtn.addEventListener('pointerdown', onStart);
});
