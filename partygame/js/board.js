// ============================================================
// BOARD - Mario Party-style board game phase
// ============================================================

const Board = (() => {
  const TILE_TYPES = [
    'grass','beer','grass','trap','grass','mini','beer','grass',
    'speed','grass','drunk','grass','shield','beer','grass','mini',
    'grass','trap','grass','beer','grass','speed','drunk','grass'
  ];
  const NUM_TILES = TILE_TYPES.length;

  let tiles = [];   // positions around a loop
  let state = 'idle'; // idle, rolling, rollAnim, rollHold, moving, event, done
  let rolling = 0;
  let rollHoldT = 0;
  let rollValue = 1;
  let finalRollValue = 1;
  let moveQueue = 0;
  let moveTimer = 0;
  let eventTimer = 0;
  let eventMessage = '';
  let eventType = null;
  let particleList = [];
  let turnMessage = '';

  function init(canvasW, canvasH) {
    tiles = [];
    // Layout: path around edge of board area
    const padX = 90, padY = 140;
    const w = canvasW - padX * 2;
    const h = canvasH - padY * 2 - 40;
    const perSide = NUM_TILES / 4; // 6 per side
    for (let i = 0; i < NUM_TILES; i++) {
      let tx, ty;
      const side = Math.floor(i / perSide);
      const t = (i % perSide) / perSide;
      if (side === 0) { // top: left to right
        tx = padX + t * w; ty = padY;
      } else if (side === 1) { // right: top to bottom
        tx = padX + w; ty = padY + t * h;
      } else if (side === 2) { // bottom: right to left
        tx = padX + w - t * w; ty = padY + h;
      } else { // left: bottom to top
        tx = padX; ty = padY + h - t * h;
      }
      tiles.push({ x: tx, y: ty, type: TILE_TYPES[i] });
    }
  }

  function getTilePos(idx) {
    const i = ((idx % NUM_TILES) + NUM_TILES) % NUM_TILES;
    return tiles[i];
  }

  function startTurn(player) {
    state = 'rolling';
    rolling = 0;
    rollValue = 1;
    turnMessage = `${player.name}: press SPACE to roll`;
  }

  function beginRoll() {
    if (state !== 'rolling') return false;
    Audio.sfx.roll();
    state = 'rollAnim';
    rolling = 75; // frames (slower, more suspense)
    return true;
  }

  function update(game) {
    const player = game.players[game.currentPlayerIdx];

    if (state === 'rollAnim') {
      rolling--;
      // Cycle faster at first, slow down toward the end (visual ease-out)
      const progress = 1 - (rolling / 75);
      const interval = progress < 0.5 ? 2 : (progress < 0.8 ? 4 : 8);
      if (rolling % interval === 0) {
        rollValue = 1 + Math.floor(Math.random() * 6);
        Audio.sfx.click();
      }
      if (rolling <= 0) {
        finalRollValue = 1 + Math.floor(Math.random() * 6);
        rollValue = finalRollValue;
        Audio.sfx.beep(880, 0.2, 'square');
        state = 'rollHold';
        rollHoldT = 70; // ~1.2s to see the result
        turnMessage = `Rolled ${finalRollValue}!`;
      }
      return;
    }

    if (state === 'rollHold') {
      rollHoldT--;
      if (rollHoldT <= 0) {
        let actual = finalRollValue;
        // Apply modifiers
        if (player.speedBonus) { actual += 2; player.speedBonus = false; turnMessage = `+2 bonus!`; }
        if (player.drunkPenalty) { actual = Math.max(1, actual - 2); player.drunkPenalty = false; turnMessage = `-2 penalty!`; }
        moveQueue = actual;
        moveTimer = 0;
        state = 'moving';
        Audio.sfx.move();
      }
      return;
    }

    if (state === 'moving') {
      moveTimer++;
      if (moveTimer >= 18) {
        moveTimer = 0;
        if (moveQueue > 0) {
          player.pos = (player.pos + 1) % NUM_TILES;
          moveQueue--;
          Audio.sfx.move();
        } else {
          triggerTile(game, player);
        }
      }
      return;
    }

    if (state === 'event') {
      eventTimer--;
      if (eventTimer <= 0) {
        state = 'done';
      }
      return;
    }

    // particles update
    for (const p of particleList) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.life--;
    }
    particleList = particleList.filter(p => p.life > 0);
  }

  function addParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      particleList.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 5 - 2,
        color,
        life: 30 + Math.random() * 10
      });
    }
  }

  function triggerTile(game, player) {
    const tile = tiles[player.pos];
    eventType = tile.type;
    eventTimer = 100;
    state = 'event';
    switch (tile.type) {
      case 'beer':
        player.beers++;
        eventMessage = `+1 Bier! (${player.beers})`;
        Audio.sfx.beer();
        addParticles(tile.x, tile.y, '#e4b040', 20);
        break;
      case 'trap':
        if (player.shield) {
          player.shield = false;
          eventMessage = 'Schild absorbs falle!';
          Audio.sfx.pop();
        } else {
          player.skipTurn = true;
          eventMessage = 'Falle! Skip next turn';
          Audio.sfx.oof();
          addParticles(tile.x, tile.y, '#5a2a3a', 16);
        }
        break;
      case 'speed':
        player.speedBonus = true;
        eventMessage = 'Schnell! +2 next roll';
        Audio.sfx.beep(1200, 0.15, 'square');
        addParticles(tile.x, tile.y, '#3aa0c0', 16);
        break;
      case 'drunk':
        player.drunkPenalty = true;
        eventMessage = 'Betrunken! -2 next roll';
        Audio.sfx.beep(200, 0.2, 'sawtooth');
        addParticles(tile.x, tile.y, '#8a5aa0', 16);
        break;
      case 'shield':
        player.shield = true;
        eventMessage = 'Schild acquired!';
        Audio.sfx.beep(800, 0.15, 'triangle');
        addParticles(tile.x, tile.y, '#c4c4c4', 16);
        break;
      case 'mini':
        eventMessage = 'MINI-SPIEL ZEIT!';
        Audio.sfx.horn();
        addParticles(tile.x, tile.y, '#e4b040', 24);
        game.instantMinigame = true;
        break;
      default:
        eventMessage = '...';
        break;
    }
  }

  function getState() { return state; }
  function setState(s) { state = s; }
  function getRollValue() { return rollValue; }
  function getTurnMessage() { return turnMessage; }
  function getEventMessage() { return eventMessage; }

  function render(ctx, game, t) {
    // Background
    GFX.drawGrass(ctx, 0, 0, ctx.canvas.width, ctx.canvas.height);

    // Decorative tents
    for (let i = 0; i < 4; i++) {
      drawTent(ctx, 20 + i * 240, 8, t);
    }

    // Banner
    GFX.drawBanner(ctx, 0, 80, ctx.canvas.width, 24);

    // Center square — Oktoberfest logo area
    const cx = ctx.canvas.width / 2;
    const cy = ctx.canvas.height / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(cx - 180, cy - 80, 360, 160);
    GFX.drawPanel(ctx, cx - 180, cy - 80, 360, 160, '#3a1810', '#f4e4a4');
    GFX.drawText(ctx, 'ZELDAFEST', cx, cy - 40, 36, '#e4b040');
    GFX.drawText(ctx, 'PROSIT!', cx, cy + 5, 20, '#f4c488');

    // Draw a stein + pretzel decoration
    GFX.drawStein(ctx, cx - 80, cy + 25, 1);
    GFX.drawStein(ctx, cx + 50, cy + 25, 1);
    GFX.drawPretzel(ctx, cx, cy + 45, 1.5);

    // Tiles
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const col = GFX.TILE_COLORS[tile.type] || GFX.TILE_COLORS.grass;
      GFX.drawTile(ctx, tile.x - 24, tile.y - 24, 48, 48, col);
      drawTileIcon(ctx, tile.x, tile.y, tile.type, t);
    }

    // Players on board
    for (let i = 0; i < game.players.length; i++) {
      const p = game.players[i];
      const tile = tiles[p.pos];
      // Offset so multiple players on same tile don't overlap fully
      const offX = ((i % 2) * 2 - 1) * 8;
      const offY = (Math.floor(i / 2) * 2 - 0.5) * 6;
      const bob = Math.sin(t * 0.1 + i) * 1.5;
      GFX.drawChar(ctx, tile.x + offX, tile.y + offY, GFX.PLAYER_COLORS[i], 'down', bob);
      // Active arrow
      if (i === game.currentPlayerIdx && (state === 'rolling' || state === 'rollAnim' || state === 'rollHold')) {
        ctx.fillStyle = '#ffcc00';
        const by = tile.y - 44 + Math.sin(t * 0.2) * 2;
        ctx.beginPath();
        ctx.moveTo(tile.x, by + 8);
        ctx.lineTo(tile.x - 6, by);
        ctx.lineTo(tile.x + 6, by);
        ctx.closePath();
        ctx.fill();
      }
    }

    // HUD top
    drawHUD(ctx, game);

    // Dice if rolling
    if (state === 'rollAnim' || state === 'rolling' || state === 'rollHold') {
      const dx = cx, dy = cy - 140;
      // Pulse/glow during rollHold so the result pops
      if (state === 'rollHold') {
        const pulse = 0.5 + Math.sin(t * 0.4) * 0.5;
        ctx.save();
        ctx.globalAlpha = 0.3 + pulse * 0.4;
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(dx - 54, dy - 54, 108, 108);
        ctx.restore();
      }
      GFX.drawPanel(ctx, dx - 40, dy - 40, 80, 80, '#2a1810', '#f4e4a4');
      GFX.drawDice(ctx, dx, dy, rollValue, 56);
      if (state === 'rollHold') {
        GFX.drawText(ctx, `${finalRollValue}!`, dx, dy + 70, 22, '#ffcc00');
      }
    }

    // Particles
    for (const p of particleList) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }

    // Event popup
    if (state === 'event' && eventMessage) {
      const ew = 480, eh = 80;
      GFX.drawPanel(ctx, cx - ew/2, cy - eh/2, ew, eh, '#2a1810', '#f4e4a4');
      GFX.drawText(ctx, eventMessage, cx, cy, 22, '#fff');
    }

    // Turn prompt
    if (state === 'rolling' || state === 'rollHold') {
      GFX.drawPanel(ctx, 240, ctx.canvas.height - 80, 480, 56, '#2a1810', '#f4e4a4');
      GFX.drawText(ctx, turnMessage, ctx.canvas.width / 2, ctx.canvas.height - 52, 18, '#fff');
    }
  }

  function drawTent(ctx, x, y, t) {
    // Red/white striped tent
    ctx.fillStyle = '#d42020';
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.lineTo(x + 100, y + 60);
    ctx.lineTo(x + 90, y + 20);
    ctx.lineTo(x + 10, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4f4f4';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x + 10 + i * 20, y + 20, 10, 40);
    }
    // Flag
    ctx.fillStyle = '#2020e4';
    ctx.fillRect(x + 50, y + 0, 2, 20);
    ctx.fillStyle = ['#e4b040','#e02040','#20a040'][Math.floor(t / 20) % 3];
    ctx.fillRect(x + 52, y + 2, 12, 8);
  }

  function drawTileIcon(ctx, cx, cy, type, t) {
    switch (type) {
      case 'beer':
        GFX.drawStein(ctx, cx - 12, cy - 14, 1.2);
        break;
      case 'trap':
        ctx.fillStyle = '#000';
        ctx.fillRect(cx - 10, cy - 4, 20, 2);
        ctx.fillRect(cx - 10, cy - 8, 2, 4);
        ctx.fillRect(cx + 8, cy - 8, 2, 4);
        // Skull
        ctx.fillStyle = '#f4f0e0';
        ctx.fillRect(cx - 6, cy - 2, 12, 10);
        ctx.fillStyle = '#000';
        ctx.fillRect(cx - 4, cy + 1, 2, 2);
        ctx.fillRect(cx + 2, cy + 1, 2, 2);
        break;
      case 'speed':
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy - 8);
        ctx.lineTo(cx + 8, cy);
        ctx.lineTo(cx - 10, cy + 8);
        ctx.lineTo(cx - 4, cy);
        ctx.closePath();
        ctx.fill();
        break;
      case 'drunk':
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 4;
          const r = i * 0.6;
          const xp = cx + Math.cos(a) * r;
          const yp = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(xp, yp);
          else ctx.lineTo(xp, yp);
        }
        ctx.stroke();
        break;
      case 'shield':
        ctx.fillStyle = '#2060c0';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 12, cy - 6);
        ctx.lineTo(cx + 8, cy + 10);
        ctx.lineTo(cx - 8, cy + 10);
        ctx.lineTo(cx - 12, cy - 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e4b040';
        ctx.fillRect(cx - 2, cy - 6, 4, 12);
        ctx.fillRect(cx - 6, cy - 2, 12, 4);
        break;
      case 'mini':
        // Star
        ctx.fillStyle = '#fff';
        const pulse = 1 + Math.sin(t * 0.1) * 0.2;
        const pts = 5;
        ctx.beginPath();
        for (let i = 0; i < pts * 2; i++) {
          const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
          const r = (i % 2 === 0 ? 12 : 5) * pulse;
          const xp = cx + Math.cos(a) * r;
          const yp = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(xp, yp);
          else ctx.lineTo(xp, yp);
        }
        ctx.closePath();
        ctx.fill();
        break;
    }
  }

  function drawHUD(ctx, game) {
    // Top bar with player info
    GFX.drawPanel(ctx, 8, 8, ctx.canvas.width - 16, 64, '#2a1810', '#f4e4a4');
    const w = (ctx.canvas.width - 32) / game.players.length;
    for (let i = 0; i < game.players.length; i++) {
      const p = game.players[i];
      const x = 16 + i * w;
      // Panel for player
      if (i === game.currentPlayerIdx) {
        ctx.fillStyle = 'rgba(255,204,100,0.3)';
        ctx.fillRect(x, 16, w - 4, 48);
      }
      // Character portrait
      GFX.drawChar(ctx, x + 20, 46, GFX.PLAYER_COLORS[i]);
      // Name
      GFX.drawText(ctx, p.name, x + 40, 30, 14, '#fff', 'left', true);
      // Beers
      GFX.drawText(ctx, `x${p.beers}/${game.winBeers}`, x + 110, 48, 14, '#ffcc66', 'left', true);
      GFX.drawStein(ctx, x + 70, 36, 0.55);
      // Status icons
      let sx = x + 150;
      if (p.speedBonus) { ctx.fillStyle = '#3aa0c0'; ctx.fillRect(sx, 30, 10, 10); sx += 14; }
      if (p.drunkPenalty) { ctx.fillStyle = '#8a5aa0'; ctx.fillRect(sx, 30, 10, 10); sx += 14; }
      if (p.shield) { ctx.fillStyle = '#c4c4c4'; ctx.fillRect(sx, 30, 10, 10); sx += 14; }
      if (p.skipTurn) { ctx.fillStyle = '#e04040'; ctx.fillRect(sx, 30, 10, 10); sx += 14; }
    }
  }

  return {
    init, startTurn, beginRoll, update, render,
    getState, setState, getRollValue, getTurnMessage, getEventMessage,
    NUM_TILES, getTilePos
  };
})();
