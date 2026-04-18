// ============================================================
// AUDIO ENGINE - Procedural chiptune music + SFX
// ============================================================

const Audio = (() => {
  let ctx = null;
  let masterGain = null;
  let currentSong = null;
  let schedulerId = null;
  let nextNoteTime = 0;
  let currentStep = 0;
  let activeVoices = [];

  const N = {}; // note name -> freq
  const names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  for (let oct = 1; oct <= 7; oct++) {
    for (let i = 0; i < 12; i++) {
      const freq = 440 * Math.pow(2, (oct - 4) + (i - 9) / 12);
      N[names[i] + oct] = freq;
    }
  }

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.4;
    masterGain.connect(ctx.destination);
  }

  function resume() {
    init();
    if (ctx.state === 'suspended') ctx.resume();
  }

  function playTone(freq, time, duration, type = 'square', volume = 0.2, attack = 0.005, release = 0.05) {
    if (!ctx || !freq) return;
    const safeTime = Math.max(time, ctx.currentTime + 0.001);
    const dur = Math.max(duration, 0.02);
    const atk = Math.min(attack, dur * 0.3);
    const rel = Math.min(release, dur * 0.5);
    const sustainEnd = Math.max(safeTime + atk + 0.001, safeTime + dur - rel);
    const endTime = Math.max(sustainEnd + 0.001, safeTime + dur);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, safeTime);
    g.gain.setValueAtTime(0.0001, safeTime);
    g.gain.linearRampToValueAtTime(volume, safeTime + atk);
    g.gain.setValueAtTime(volume, sustainEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, endTime);
    osc.connect(g).connect(masterGain);
    osc.start(safeTime);
    osc.stop(endTime + 0.01);
    activeVoices.push({ osc, g, stopAt: endTime + 0.1 });
  }

  function playNoise(time, duration, volume = 0.2, filterFreq = 2000) {
    if (!ctx) return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    src.connect(filter).connect(g).connect(masterGain);
    src.start(time);
    src.stop(time + duration + 0.01);
  }

  // SFX
  function sfxBeep(freq = 880, dur = 0.08, type = 'square', vol = 0.2) {
    resume();
    playTone(freq, ctx.currentTime, dur, type, vol);
  }
  function sfxBlip() { sfxBeep(1000, 0.04, 'square', 0.15); }
  function sfxClick() { sfxBeep(1400, 0.03, 'square', 0.1); }
  function sfxRoll() {
    resume();
    for (let i = 0; i < 6; i++) {
      playTone(400 + Math.random() * 600, ctx.currentTime + i * 0.05, 0.04, 'square', 0.12);
    }
  }
  function sfxMove() { sfxBeep(600, 0.05, 'triangle', 0.15); }
  function sfxWin() {
    resume();
    const t = ctx.currentTime;
    [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, i) => {
      playTone(f, t + i * 0.08, 0.12, 'square', 0.2);
    });
  }
  function sfxLose() {
    resume();
    const t = ctx.currentTime;
    [N.C4, N.B3, N.A3, N.G3].forEach((f, i) => {
      playTone(f, t + i * 0.12, 0.16, 'triangle', 0.2);
    });
  }
  function sfxBeer() {
    resume();
    const t = ctx.currentTime;
    playTone(N.E5, t, 0.1, 'square', 0.2);
    playTone(N.G5, t + 0.08, 0.1, 'square', 0.2);
    playTone(N.C6, t + 0.16, 0.2, 'square', 0.22);
  }
  function sfxOof() {
    resume();
    const t = ctx.currentTime;
    playNoise(t, 0.15, 0.18, 300);
  }
  function sfxPop() {
    resume();
    const t = ctx.currentTime;
    playTone(800, t, 0.03, 'sine', 0.15);
    playTone(400, t + 0.02, 0.05, 'sine', 0.15);
  }
  function sfxShoot() {
    resume();
    playNoise(ctx.currentTime, 0.08, 0.2, 1500);
    playTone(600, ctx.currentTime, 0.04, 'square', 0.15);
  }
  function sfxChug() {
    resume();
    playTone(200 + Math.random() * 100, ctx.currentTime, 0.06, 'sawtooth', 0.12);
  }
  function sfxHorn() {
    resume();
    const t = ctx.currentTime;
    playTone(N.G3, t, 0.15, 'sawtooth', 0.25);
    playTone(N.C4, t + 0.12, 0.15, 'sawtooth', 0.25);
    playTone(N.E4, t + 0.24, 0.35, 'sawtooth', 0.25);
  }

  // MUSIC
  function stopSong() {
    if (schedulerId) { clearInterval(schedulerId); schedulerId = null; }
    currentSong = null;
  }

  function playSong(song) {
    resume();
    stopSong();
    currentSong = song;
    currentStep = 0;
    nextNoteTime = ctx.currentTime + 0.1;
    schedulerId = setInterval(scheduler, 25);
  }

  function scheduler() {
    if (!currentSong) return;
    const stepDur = 60 / currentSong.bpm / (currentSong.div || 4);
    while (nextNoteTime < ctx.currentTime + 0.15) {
      const step = currentStep % currentSong.length;
      for (const track of currentSong.tracks) {
        const n = track.pattern[step];
        if (n) {
          const freq = typeof n === 'string' ? N[n] : n.f ? (typeof n.f === 'string' ? N[n.f] : n.f) : null;
          const dur = (n.d || 1) * stepDur * 0.95;
          const vol = (n.v || track.volume || 0.15);
          if (n === 'NOISE' || (n && n.noise)) {
            playNoise(nextNoteTime, dur * 0.5, vol, n.filter || 2000);
          } else if (freq) {
            playTone(freq, nextNoteTime, dur, track.type || 'square', vol);
          }
        }
      }
      nextNoteTime += stepDur;
      currentStep++;
    }
  }

  // ============================================================
  // SONG DEFINITIONS
  // ============================================================

  // Helper: make a pattern from compact notation. '-' = rest
  function p(arr) { return arr.map(x => x === '-' ? null : x); }

  // 1. MENU THEME - cheerful oktoberfest waltz
  const SONG_MENU = {
    bpm: 140, div: 2, length: 32,
    tracks: [
      { type: 'square', volume: 0.15, pattern: p([
        'G4','-','B4','-','D5','-','B4','-',
        'G4','-','B4','-','D5','-','-','-',
        'A4','-','C5','-','E5','-','C5','-',
        'A4','-','D5','-','G5','-','-','-'
      ])},
      { type: 'triangle', volume: 0.18, pattern: p([
        'G2','-','D3','D3','G2','-','D3','D3',
        'G2','-','D3','D3','G2','-','D3','D3',
        'A2','-','E3','E3','A2','-','E3','E3',
        'D3','-','A3','A3','G2','-','D3','D3'
      ])}
    ]
  };

  // 2. BOARD THEME - oompah polka
  const SONG_BOARD = {
    bpm: 120, div: 2, length: 32,
    tracks: [
      { type: 'square', volume: 0.14, pattern: p([
        'E5','-','G5','-','E5','D5','C5','-',
        'D5','-','E5','-','G5','-','-','-',
        'F5','-','A5','-','F5','E5','D5','-',
        'E5','-','D5','-','C5','-','-','-'
      ])},
      { type: 'triangle', volume: 0.2, pattern: p([
        'C3','G3','C3','G3','C3','G3','C3','G3',
        'G2','D3','G2','D3','G2','D3','G2','D3',
        'F2','C3','F2','C3','F2','C3','F2','C3',
        'C3','G3','C3','G3','G2','D3','C3','-'
      ])}
    ]
  };

  // 3. VICTORY - triumphant
  const SONG_VICTORY = {
    bpm: 150, div: 2, length: 16,
    tracks: [
      { type: 'square', volume: 0.18, pattern: p([
        'C5','E5','G5','C6','E6','-','C6','-',
        'G5','C6','E6','G6','C6','-','-','-'
      ])},
      { type: 'triangle', volume: 0.2, pattern: p([
        'C3','-','G3','-','C3','-','G3','-',
        'C3','-','G3','-','C3','C3','C3','-'
      ])}
    ]
  };

  // Mini-game songs
  const SONG_STEIN = {
    bpm: 130, div: 2, length: 16,
    tracks: [
      { type: 'square', volume: 0.13, pattern: p([
        'A4','C5','E5','C5','A4','C5','E5','G5',
        'F5','A5','F5','E5','D5','C5','B4','A4'
      ])},
      { type: 'triangle', volume: 0.18, pattern: p([
        'A2','E3','A2','E3','A2','E3','A2','E3',
        'D3','A3','D3','A3','A2','E3','A2','-'
      ])}
    ]
  };

  const SONG_CHUG = {
    bpm: 180, div: 4, length: 16,
    tracks: [
      { type: 'square', volume: 0.12, pattern: p([
        'C5','E5','G5','E5','C5','E5','G5','C6',
        'B5','G5','E5','C5','D5','F5','A5','C6'
      ])},
      { type: 'triangle', volume: 0.2, pattern: p([
        'C3','C3','G3','G3','C3','C3','G3','G3',
        'F3','F3','C4','C4','G3','G3','C3','-'
      ])}
    ]
  };

  const SONG_PRETZEL = {
    bpm: 110, div: 2, length: 16,
    tracks: [
      { type: 'triangle', volume: 0.16, pattern: p([
        'D5','F#5','A5','F#5','D5','F#5','A5','D6',
        'C#6','A5','F#5','D5','E5','G5','B5','D6'
      ])},
      { type: 'triangle', volume: 0.18, pattern: p([
        'D3','-','A3','-','D3','-','A3','-',
        'G3','-','D4','-','A3','-','D3','-'
      ])}
    ]
  };

  const SONG_SAUSAGE = {
    bpm: 140, div: 2, length: 16,
    tracks: [
      { type: 'square', volume: 0.14, pattern: p([
        'E4','G4','B4','G4','E4','G4','B4','E5',
        'D5','B4','G4','E4','A4','C5','E5','A5'
      ])},
      { type: 'sawtooth', volume: 0.12, pattern: p([
        'E2','-','B2','-','E2','-','B2','-',
        'A2','-','E3','-','B2','-','E2','-'
      ])}
    ]
  };

  const SONG_MEMORY = {
    bpm: 90, div: 2, length: 16,
    tracks: [
      { type: 'sine', volume: 0.14, pattern: p([
        'C5','-','E5','-','G5','-','E5','-',
        'A5','-','G5','-','E5','-','C5','-'
      ])},
      { type: 'triangle', volume: 0.16, pattern: p([
        'C3','-','-','-','G3','-','-','-',
        'A3','-','-','-','G3','-','C3','-'
      ])}
    ]
  };

  const SONG_DARTS = {
    bpm: 100, div: 2, length: 16,
    tracks: [
      { type: 'square', volume: 0.12, pattern: p([
        'E4','-','G4','-','B4','-','E5','-',
        'D5','-','B4','-','G4','-','E4','-'
      ])},
      { type: 'triangle', volume: 0.14, pattern: p([
        'E2','-','B2','-','E2','-','B2','-',
        'A2','-','E3','-','B2','-','E2','-'
      ])}
    ]
  };

  const SONG_PONG = {
    bpm: 120, div: 2, length: 16,
    tracks: [
      { type: 'square', volume: 0.13, pattern: p([
        'G4','B4','D5','G5','D5','B4','G4','-',
        'A4','C5','E5','A5','E5','C5','A4','-'
      ])},
      { type: 'triangle', volume: 0.16, pattern: p([
        'G2','-','D3','-','G2','-','D3','-',
        'A2','-','E3','-','A2','-','D3','-'
      ])}
    ]
  };

  const SONG_BARREL = {
    bpm: 160, div: 4, length: 16,
    tracks: [
      { type: 'square', volume: 0.12, pattern: p([
        'A4','G#4','A4','B4','C5','B4','A4','G#4',
        'A4','E5','D5','C5','B4','A4','G#4','A4'
      ])},
      { type: 'sawtooth', volume: 0.15, pattern: p([
        'A2','A2','E3','E3','A2','A2','E3','E3',
        'D3','D3','A3','A3','A2','A2','E3','-'
      ])}
    ]
  };

  const SONG_TUG = {
    bpm: 140, div: 4, length: 16,
    tracks: [
      { type: 'square', volume: 0.14, pattern: p([
        'C4','E4','G4','C5','G4','E4','C4','-',
        'D4','F4','A4','D5','A4','F4','D4','-'
      ])},
      { type: 'triangle', volume: 0.2, pattern: p([
        'C3','C3','G3','G3','C3','C3','G3','G3',
        'D3','D3','A3','A3','D3','D3','A3','-'
      ])}
    ]
  };

  const SONG_CUCKOO = {
    bpm: 120, div: 2, length: 16,
    tracks: [
      { type: 'triangle', volume: 0.14, pattern: p([
        'G5','-','E5','-','G5','-','E5','-',
        'F5','-','D5','-','C5','-','E5','-'
      ])},
      { type: 'square', volume: 0.1, pattern: p([
        'C4','-','G4','-','C4','-','G4','-',
        'F4','-','C5','-','G4','-','C4','-'
      ])}
    ]
  };

  const MINIGAME_SONGS = [
    SONG_STEIN, SONG_CHUG, SONG_PRETZEL, SONG_SAUSAGE, SONG_MEMORY,
    SONG_DARTS, SONG_PONG, SONG_BARREL, SONG_TUG, SONG_CUCKOO
  ];

  return {
    resume, init, stopSong, playSong,
    songs: {
      menu: SONG_MENU, board: SONG_BOARD, victory: SONG_VICTORY,
      minigames: MINIGAME_SONGS
    },
    sfx: {
      beep: sfxBeep, blip: sfxBlip, click: sfxClick, roll: sfxRoll,
      move: sfxMove, win: sfxWin, lose: sfxLose, beer: sfxBeer,
      oof: sfxOof, pop: sfxPop, shoot: sfxShoot, chug: sfxChug, horn: sfxHorn
    }
  };
})();
