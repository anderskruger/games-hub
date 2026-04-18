// ============================================================
// GAME - Main state machine, setup screen, input, loop
// ============================================================

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Input state (exposed for debug)
  const input = window.__input = {
    down: new Set(),
    pressed: new Set(),
    mouseX: 0, mouseY: 0,
    mouseDown: false,
    mouseClicked: false,
    mouseClickConsumed: false
  };

  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!input.down.has(k)) input.pressed.add(k);
    input.down.add(k);
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    Audio.resume();
  });
  window.addEventListener('keyup', e => {
    input.down.delete(e.key.toLowerCase());
  });

  function updateMouse(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    input.mouseX = (e.clientX - rect.left) * sx;
    input.mouseY = (e.clientY - rect.top) * sy;
  }
  canvas.addEventListener('mousemove', updateMouse);
  canvas.addEventListener('mousedown', e => {
    updateMouse(e);
    input.mouseDown = true;
    input.mouseClicked = true;
    Audio.resume();
    const hint = document.getElementById('hint');
    if (hint) hint.style.display = 'none';
  });
  canvas.addEventListener('mouseup', e => {
    updateMouse(e);
    input.mouseDown = false;
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // Game state (expose globally for debug)
  const game = window.__game = {
    phase: 'title', // title, setup, board, minigame, result, victory
    numPlayers: 2,
    winBeers: 6,
    players: [],
    currentPlayerIdx: 0,
    round: 1,
    minigame: null,
    minigameIdx: -1,
    minigameIntroT: 0,
    resultT: 0,
    resultText: '',
    resultPlayer: -1,
    instantMinigame: false,
    titleT: 0
  };

  // Setup UI state
  const setup = {
    numPlayers: 2,
    winBeers: 6,
    hoverButton: -1
  };

  function startGame() {
    game.numPlayers = setup.numPlayers;
    game.winBeers = setup.winBeers;
    game.players = [];
    for (let i = 0; i < game.numPlayers; i++) {
      game.players.push({
        name: `Spieler ${i + 1}`,
        pos: 0,
        beers: 0,
        speedBonus: false,
        drunkPenalty: false,
        shield: false,
        skipTurn: false
      });
    }
    game.currentPlayerIdx = 0;
    game.round = 1;
    Board.init(canvas.width, canvas.height);
    game.phase = 'board';
    Audio.playSong(Audio.songs.board);
    Board.startTurn(game.players[0]);
  }

  function advancePlayerTurn(forceMinigame) {
    game.currentPlayerIdx++;
    let roundEnd = false;
    if (game.currentPlayerIdx >= game.players.length) {
      game.currentPlayerIdx = 0;
      game.round++;
      roundEnd = true;
    }
    if (forceMinigame || roundEnd) {
      startRandomMinigame();
    } else {
      startTurnOrSkip();
    }
  }

  function startTurnOrSkip() {
    const p = game.players[game.currentPlayerIdx];
    if (p.skipTurn) {
      p.skipTurn = false;
      game.resultText = `${p.name} ist betrunken (skip)!`;
      game.resultPlayer = game.currentPlayerIdx;
      game.resultT = 90;
      game.phase = 'skipShow';
    } else {
      Board.startTurn(p);
      Board.setState('rolling');
      game.phase = 'board';
    }
  }

  function startRandomMinigame() {
    game.minigameIdx = Math.floor(Math.random() * Minigames.count);
    game.minigame = Minigames.create(game.minigameIdx);
    game.minigame.init(game);
    game.minigameIntroT = 0;       // counts UP (for blinking prompt)
    game.minigameIntroLock = 45;   // ~0.75s lockout so we don't instantly skip
    game.phase = 'minigameIntro';
    Audio.stopSong();
  }

  function endMinigame() {
    const winner = game.minigame.winner;
    if (winner >= 0 && winner < game.players.length) {
      game.players[winner].beers++;
      game.resultText = `${game.players[winner].name} wins a Bier!`;
      game.resultPlayer = winner;
    } else {
      game.resultText = `No winner this time!`;
      game.resultPlayer = -1;
    }
    Audio.sfx.beer();
    game.resultT = 180;
    game.phase = 'minigameResult';

    // Check victory
    for (let i = 0; i < game.players.length; i++) {
      if (game.players[i].beers >= game.winBeers) {
        game.winnerIdx = i;
        game.phase = 'victoryDelay';
        game.resultT = 180;
        return;
      }
    }
  }

  function returnToBoard() {
    Audio.playSong(Audio.songs.board);
    startTurnOrSkip();
  }

  // ========== TITLE SCREEN ==========
  function renderTitle(t) {
    ctx.fillStyle = '#1a0f08';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Animated oktoberfest background
    for (let i = 0; i < 30; i++) {
      const x = (i * 47 + t * 0.3) % canvas.width;
      const y = (i * 29) % canvas.height;
      const sz = 3 + (i % 3);
      ctx.fillStyle = ['#e4b040','#e04040','#4a8a3a','#4a7ac0'][i % 4];
      ctx.globalAlpha = 0.2;
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.globalAlpha = 1;

    // Main banner
    GFX.drawBanner(ctx, 80, 100, canvas.width - 160, 50);

    const cx = canvas.width / 2;
    // Title
    const bob = Math.sin(t * 0.05) * 4;
    GFX.drawPanel(ctx, cx - 320, 180 + bob, 640, 140, '#2a1810', '#f4e4a4');
    GFX.drawText(ctx, 'ZELDAFEST', cx, 230 + bob, 64, '#e4b040');
    GFX.drawText(ctx, 'OKTOBERFEST PARTY', cx, 285 + bob, 22, '#f4c488');

    // Steins on sides
    GFX.drawStein(ctx, 120, 360 + Math.sin(t * 0.1) * 4, 3);
    GFX.drawStein(ctx, 760, 360 + Math.cos(t * 0.1) * 4, 3);
    GFX.drawPretzel(ctx, 400, 400, 3);
    GFX.drawPretzel(ctx, 560, 400, 3);

    // Press Space
    if (Math.floor(t / 30) % 2 === 0) {
      GFX.drawText(ctx, 'PRESS SPACE or CLICK to PLAY', cx, 560, 24, '#fff');
    }

    // Credits
    GFX.drawText(ctx, 'Inspired by Zelda SNES + Mario Party', cx, 640, 14, '#8a7a5a');
    GFX.drawText(ctx, 'Drink responsibly!', cx, 670, 14, '#8a7a5a');
  }

  // ========== SETUP SCREEN ==========
  function renderSetup(t) {
    ctx.fillStyle = '#1a0f08';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    GFX.drawGrass(ctx, 0, 600, canvas.width, 120);
    GFX.drawBanner(ctx, 0, 40, canvas.width, 20);

    const cx = canvas.width / 2;
    GFX.drawText(ctx, 'GAME SETUP', cx, 110, 40, '#e4b040');

    // Number of players
    GFX.drawText(ctx, 'HOW MANY SPIELERS?', cx, 180, 22, '#fff');
    const pOpts = [2, 3, 4];
    for (let i = 0; i < pOpts.length; i++) {
      const x = cx - 240 + i * 160;
      const selected = setup.numPlayers === pOpts[i];
      const hover = setup.hoverButton === `p${i}`;
      GFX.drawButton(ctx, x - 60, 210, 120, 60, `${pOpts[i]} PLAYERS`, hover, selected ? '#4a8a3a' : null);
    }

    // Win condition
    GFX.drawText(ctx, 'HOW MANY BIERS TO WIN?', cx, 320, 22, '#fff');
    const bOpts = [
      { val: 6, label: '6-PACK' },
      { val: 24, label: 'FLAK (24)' }
    ];
    for (let i = 0; i < bOpts.length; i++) {
      const x = cx - 160 + i * 320;
      const selected = setup.winBeers === bOpts[i].val;
      const hover = setup.hoverButton === `b${i}`;
      GFX.drawButton(ctx, x - 120, 350, 240, 60, bOpts[i].label, hover, selected ? '#4a8a3a' : null);
    }

    // Start button
    const startHover = setup.hoverButton === 'start';
    GFX.drawButton(ctx, cx - 140, 470, 280, 80, 'PROSIT! START!', startHover, '#e04040');

    // Player preview
    for (let i = 0; i < setup.numPlayers; i++) {
      const x = cx - 180 + i * 120;
      GFX.drawChar(ctx, x, 640, GFX.PLAYER_COLORS[i]);
      GFX.drawText(ctx, `P${i+1}`, x, 680, 14, '#fff');
    }
  }

  function updateSetup() {
    // Determine hover
    setup.hoverButton = -1;
    const cx = canvas.width / 2;
    const mx = input.mouseX, my = input.mouseY;

    const pOpts = [2, 3, 4];
    for (let i = 0; i < pOpts.length; i++) {
      const x = cx - 240 + i * 160;
      if (mx >= x - 60 && mx <= x + 60 && my >= 210 && my <= 270) {
        setup.hoverButton = `p${i}`;
        if (input.mouseClicked) {
          setup.numPlayers = pOpts[i];
          Audio.sfx.click();
        }
      }
    }
    const bOpts = [6, 24];
    for (let i = 0; i < bOpts.length; i++) {
      const x = cx - 160 + i * 320;
      if (mx >= x - 120 && mx <= x + 120 && my >= 350 && my <= 410) {
        setup.hoverButton = `b${i}`;
        if (input.mouseClicked) {
          setup.winBeers = bOpts[i];
          Audio.sfx.click();
        }
      }
    }
    if (mx >= cx - 140 && mx <= cx + 140 && my >= 470 && my <= 550) {
      setup.hoverButton = 'start';
      if (input.mouseClicked) {
        Audio.sfx.horn();
        startGame();
      }
    }
  }

  // ========== MINIGAME INTRO ==========
  function renderMinigameIntro(t) {
    GFX.drawWood(ctx, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    GFX.drawStars(ctx, t);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const bob = Math.sin(t * 0.1) * 6;
    GFX.drawPanel(ctx, cx - 360, cy - 200 + bob, 720, 400, '#2a1810', '#f4e4a4');
    GFX.drawText(ctx, 'MINI-SPIEL!', cx, cy - 140 + bob, 40, '#e4b040');
    GFX.drawText(ctx, game.minigame.name, cx, cy - 70 + bob, 36, '#ffffff');
    GFX.drawText(ctx, game.minigame.subtitle, cx, cy - 30 + bob, 20, '#ffcc66');

    // Multi-line desc
    const lines = game.minigame.desc.split('\n');
    for (let i = 0; i < lines.length; i++) {
      GFX.drawText(ctx, lines[i], cx, cy + 20 + i * 28 + bob, 18, '#fff');
    }

    // "Press SPACE to start" prompt — only after lockout, and blinking
    if ((game.minigameIntroLock || 0) <= 0) {
      if (Math.floor(t / 24) % 2 === 0) {
        GFX.drawText(ctx, 'PRESS SPACE or CLICK to START', cx, cy + 160 + bob, 22, '#ffcc66');
      }
    } else {
      GFX.drawText(ctx, 'Get ready...', cx, cy + 160 + bob, 20, '#8a7a5a');
    }
  }

  // ========== MINIGAME RESULT ==========
  function renderMinigameResult(t) {
    // keep last minigame rendered as background
    if (game.minigame) {
      game.minigame.render(ctx, game);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const bob = Math.sin(t * 0.1) * 4;
    GFX.drawPanel(ctx, cx - 340, cy - 140 + bob, 680, 280, '#2a1810', '#f4e4a4');
    GFX.drawText(ctx, 'WINNER!', cx, cy - 80 + bob, 40, '#e4b040');

    if (game.resultPlayer >= 0) {
      GFX.drawChar(ctx, cx, cy + bob, GFX.PLAYER_COLORS[game.resultPlayer]);
      GFX.drawText(ctx, game.resultText, cx, cy + 40 + bob, 22, '#fff');
      GFX.drawStein(ctx, cx + 40, cy - 10 + bob, 1.2);
      // Beer count
      const p = game.players[game.resultPlayer];
      GFX.drawText(ctx, `Beers: ${p.beers} / ${game.winBeers}`, cx, cy + 80 + bob, 20, '#ffcc66');
    } else {
      GFX.drawText(ctx, game.resultText, cx, cy + bob, 22, '#fff');
    }
  }

  function renderVictory(t) {
    ctx.fillStyle = '#1a0f08';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Confetti
    for (let i = 0; i < 100; i++) {
      const x = (i * 53 + t * 2) % canvas.width;
      const y = (i * 37 + t * 3) % canvas.height;
      ctx.fillStyle = ['#e4b040','#e04040','#4a8a3a','#4a7ac0','#fff'][i % 5];
      ctx.fillRect(x, y, 4, 4);
    }
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const bob = Math.sin(t * 0.1) * 6;
    GFX.drawPanel(ctx, cx - 360, cy - 220 + bob, 720, 440, '#2a1810', '#f4e4a4');
    GFX.drawText(ctx, 'CHAMPION!', cx, cy - 160 + bob, 56, '#e4b040');
    const w = game.winnerIdx;
    GFX.drawText(ctx, `${game.players[w].name}`, cx, cy - 80 + bob, 36, '#fff');
    // Big character
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(3, 3);
    GFX.drawChar(ctx, 0, 0, GFX.PLAYER_COLORS[w]);
    ctx.restore();
    GFX.drawStein(ctx, cx - 140, cy + 40 + bob, 2);
    GFX.drawStein(ctx, cx + 90, cy + 40 + bob, 2);
    GFX.drawText(ctx, `${game.players[w].beers} Biers Trunken!`, cx, cy + 140 + bob, 22, '#ffcc66');
    if (Math.floor(t / 30) % 2 === 0) {
      GFX.drawText(ctx, 'Click to play again', cx, cy + 185 + bob, 18, '#fff');
    }
  }

  function renderSkipShow(t) {
    Board.render(ctx, game, t);
    const cx = canvas.width / 2, cy = canvas.height / 2;
    GFX.drawPanel(ctx, cx - 260, cy - 60, 520, 120, '#2a1810', '#f4e4a4');
    GFX.drawText(ctx, game.resultText, cx, cy, 22, '#fff');
  }

  // ========== MAIN LOOP ==========
  let lastT = 0;
  let frameCount = 0;
  function loop(t) {
    const dt = t - lastT;
    lastT = t;
    frameCount++;

    // Handle phases
    if (game.phase === 'title') {
      game.titleT++;
      renderTitle(game.titleT);
      if (input.pressed.has(' ') || input.pressed.has('enter') || input.mouseClicked) {
        game.phase = 'setup';
        Audio.playSong(Audio.songs.menu);
        Audio.sfx.click();
      }
    } else if (game.phase === 'setup') {
      game.titleT++;
      updateSetup();
      renderSetup(game.titleT);
    } else if (game.phase === 'board') {
      // Handle input during rolling phase
      if (Board.getState() === 'rolling') {
        if (input.pressed.has(' ') || input.mouseClicked) {
          Board.beginRoll();
        }
      }
      Board.update(game);
      Board.render(ctx, game, frameCount);
      if (Board.getState() === 'done') {
        Board.setState('idle');
        const wasInstant = game.instantMinigame;
        game.instantMinigame = false;
        advancePlayerTurn(wasInstant);
      }
    } else if (game.phase === 'skipShow') {
      renderSkipShow(frameCount);
      game.resultT--;
      if (game.resultT <= 0) {
        advancePlayerTurn(false);
      }
    } else if (game.phase === 'minigameIntro') {
      renderMinigameIntro(frameCount);
      game.minigameIntroT++;
      if (game.minigameIntroLock > 0) game.minigameIntroLock--;
      const canSkip = game.minigameIntroLock <= 0;
      if (canSkip && (input.pressed.has(' ') || input.mouseClicked)) {
        Audio.sfx.horn();
        game.phase = 'minigame';
        const songIdx = game.minigame.song != null ? game.minigame.song : 0;
        Audio.playSong(Audio.songs.minigames[songIdx]);
      }
    } else if (game.phase === 'minigame') {
      game.minigame.update(game, input);
      game.minigame.render(ctx, game, input);
      if (game.minigame.done) {
        endMinigame();
        Audio.stopSong();
      }
    } else if (game.phase === 'minigameResult') {
      renderMinigameResult(frameCount);
      game.resultT--;
      if (game.resultT <= 0) {
        returnToBoard();
      }
    } else if (game.phase === 'victoryDelay') {
      renderMinigameResult(frameCount);
      game.resultT--;
      if (game.resultT <= 0) {
        game.phase = 'victory';
        Audio.playSong(Audio.songs.victory);
      }
    } else if (game.phase === 'victory') {
      renderVictory(frameCount);
      if (input.mouseClicked || input.pressed.has(' ')) {
        // Restart
        game.phase = 'title';
        game.titleT = 0;
        Audio.stopSong();
      }
    }

    // Clear per-frame input
    input.pressed.clear();
    input.mouseClicked = false;

    requestAnimationFrame(loop);
  }

  // Wrap loop to recover from per-frame errors without killing the game
  const origLoop = loop;
  loop = function(t) {
    try { origLoop(t); } catch (e) {
      console.error('frame error:', e);
      requestAnimationFrame(loop);
    }
  };

  requestAnimationFrame(loop);
})();
