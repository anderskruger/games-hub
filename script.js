// ============================================================
// THE ARCADE - landing page script
// Draws pixel-art thumbnails for each game card on <canvas>.
// ============================================================

(() => {
  const thumbs = document.querySelectorAll('.thumb-canvas');
  thumbs.forEach(c => {
    const kind = c.dataset.thumb;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (kind === 'party') drawPartyThumb(ctx, c.width, c.height);
    else if (kind === 'knight') drawKnightThumb(ctx, c.width, c.height);
    else if (kind === 'forest') drawForestThumb(ctx, c.width, c.height);
    else if (kind === 'meow') drawMeowThumb(ctx, c.width, c.height);
  });

  // Gently animate all thumbnails so the page feels alive
  let t = 0;
  function tick() {
    t++;
    thumbs.forEach(c => {
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const kind = c.dataset.thumb;
      if (kind === 'party') drawPartyThumb(ctx, c.width, c.height, t);
      else if (kind === 'knight') drawKnightThumb(ctx, c.width, c.height, t);
      else if (kind === 'forest') drawForestThumb(ctx, c.width, c.height, t);
      else if (kind === 'meow') drawMeowThumb(ctx, c.width, c.height, t);
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ==========================================================
  // Zeldafest — Oktoberfest thumbnail
  //   Sunset sky, grass, striped tent, stein + pretzel, pawns
  // ==========================================================
  function drawPartyThumb(ctx, W, H, t = 0) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.7);
    sky.addColorStop(0, '#5a2a3a');
    sky.addColorStop(0.5, '#c4643a');
    sky.addColorStop(1, '#e4b040');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H * 0.7);

    // Sun
    const sx = W * 0.75, sy = H * 0.35 + Math.sin(t * 0.02) * 1.5;
    ctx.fillStyle = '#ffe4a4';
    for (let r = 16; r > 0; r -= 2) {
      ctx.globalAlpha = 0.18;
      ctx.beginPath(); ctx.arc(sx, sy, r + 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffe4a4';
    ctx.beginPath(); ctx.arc(sx, sy, 14, 0, Math.PI * 2); ctx.fill();

    // Distant hills
    ctx.fillStyle = '#3a5a2a';
    for (let i = 0; i < 4; i++) {
      const hx = i * 90 - 20, hy = H * 0.62;
      ctx.beginPath();
      ctx.moveTo(hx, H * 0.7);
      ctx.quadraticCurveTo(hx + 45, hy, hx + 90, H * 0.7);
      ctx.fill();
    }

    // Grass foreground
    ctx.fillStyle = '#4a8a3a';
    ctx.fillRect(0, H * 0.7, W, H * 0.3);
    ctx.fillStyle = '#3a7a2a';
    for (let x = 0; x < W; x += 6) {
      if ((x + Math.floor(t * 0.05)) % 24 < 12) ctx.fillRect(x, H * 0.7 + 4, 3, 3);
    }

    // Striped tent (center-left)
    const tx = 40, ty = 60, tw = 110, th = 70;
    // Roof
    ctx.fillStyle = '#d42020';
    ctx.beginPath();
    ctx.moveTo(tx - 10, ty + 20);
    ctx.lineTo(tx + tw + 10, ty + 20);
    ctx.lineTo(tx + tw - 5, ty);
    ctx.lineTo(tx + 5, ty);
    ctx.closePath();
    ctx.fill();
    // Stripes body
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#d42020' : '#f4f4f4';
      ctx.fillRect(tx + i * (tw / 6), ty + 20, tw / 6, th - 20);
    }
    // Door arch
    ctx.fillStyle = '#2a1810';
    ctx.fillRect(tx + tw / 2 - 12, ty + 35, 24, 35);
    // Flag
    ctx.fillStyle = '#2020e4';
    ctx.fillRect(tx + tw / 2 - 1, ty - 18, 2, 20);
    const flagX = tx + tw / 2 + 1 + Math.sin(t * 0.1) * 1;
    ctx.fillStyle = '#e4b040';
    ctx.fillRect(flagX, ty - 15, 10, 6);

    // Banner
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(0, 14, W, 16);
    ctx.fillStyle = '#e4b040';
    ctx.fillRect(0, 16, W, 2);
    ctx.fillRect(0, 26, W, 2);
    ctx.fillStyle = '#ffe4a4';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OKTOBERFEST', W / 2, 22);

    // Pretzel (right)
    drawPretzel(ctx, 220, 110, 1.4);

    // Big stein with foam (left of pretzel)
    drawStein(ctx, 178, 140, 2.2, t);

    // Tiny player pawns hopping
    drawPawn(ctx, 60, 170 + (Math.sin(t * 0.12) > 0 ? -2 : 0), '#4a8a3a');
    drawPawn(ctx, 90, 170 + (Math.sin(t * 0.12 + 1) > 0 ? -2 : 0), '#c42030');
    drawPawn(ctx, 270, 170 + (Math.sin(t * 0.12 + 2) > 0 ? -2 : 0), '#3060c4');
    drawPawn(ctx, 300, 170 + (Math.sin(t * 0.12 + 3) > 0 ? -2 : 0), '#8a40a0');
  }

  function drawPretzel(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-6, 0, 10, Math.PI * 0.2, Math.PI * 1.8, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, 0, 10, Math.PI * 1.2, Math.PI * 0.8, true);
    ctx.stroke();
    ctx.strokeStyle = '#a0661a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-6, 0, 10, Math.PI * 0.2, Math.PI * 1.8, false);
    ctx.stroke();
    // Salt speckles
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-10 + i * 3, -7 + (i % 2) * 2, 1.5, 1.5);
    }
    ctx.restore();
  }

  function drawStein(ctx, cx, cy, scale, t) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Handle
    ctx.strokeStyle = '#c4c4c4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 0, 7, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // Mug body
    ctx.fillStyle = '#e4e4e4';
    ctx.fillRect(-10, -12, 20, 26);
    ctx.fillStyle = '#c4c4c4';
    ctx.fillRect(-10, -12, 2, 26);
    ctx.fillRect(8, -12, 2, 26);
    // Beer
    ctx.fillStyle = '#e4b040';
    ctx.fillRect(-8, -6, 16, 18);
    // Foam
    ctx.fillStyle = '#fff';
    ctx.fillRect(-10, -12, 20, 6);
    for (let i = 0; i < 4; i++) {
      const bx = -8 + i * 5;
      const by = -14 + Math.sin(t * 0.1 + i) * 1;
      ctx.fillRect(bx, by, 4, 3);
    }
    // Bubble
    ctx.fillStyle = '#ffe4a4';
    ctx.fillRect(-4, 2, 2, 2);
    ctx.fillRect(4, 6, 2, 2);
    ctx.restore();
  }

  function drawPawn(ctx, x, y, color) {
    // tiny chibi character, 12x16
    // Head
    ctx.fillStyle = '#f4c48a';
    ctx.fillRect(x - 4, y - 10, 8, 8);
    // Hair/cap
    ctx.fillStyle = color;
    ctx.fillRect(x - 5, y - 12, 10, 4);
    ctx.fillRect(x - 5, y - 10, 2, 2);
    ctx.fillRect(x + 3, y - 10, 2, 2);
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 2, y - 6, 1, 1);
    ctx.fillRect(x + 1, y - 6, 1, 1);
    // Body
    ctx.fillStyle = color;
    ctx.fillRect(x - 4, y - 2, 8, 6);
    // Legs
    ctx.fillStyle = '#552020';
    ctx.fillRect(x - 3, y + 4, 2, 3);
    ctx.fillRect(x + 1, y + 4, 2, 3);
  }

  // ==========================================================
  // Peasant to Knight — dark medieval RPG thumbnail
  //   Moonlit castle silhouette, lone figure, starry night
  // ==========================================================
  function drawKnightThumb(ctx, W, H, t = 0) {
    // Night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#050518');
    sky.addColorStop(0.6, '#0a1030');
    sky.addColorStop(1, '#1a1a2a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 50; i++) {
      const sx = (i * 37 + Math.floor(t * 0.05)) % W;
      const sy = (i * 23) % (H * 0.55);
      const twinkle = (Math.sin(t * 0.1 + i) + 1) * 0.5;
      ctx.globalAlpha = 0.3 + twinkle * 0.7;
      ctx.fillRect(sx, sy, 1, 1);
    }
    ctx.globalAlpha = 1;

    // Moon
    const mx = W * 0.18, my = H * 0.25;
    ctx.fillStyle = '#ffeeaa';
    for (let r = 18; r > 0; r -= 3) {
      ctx.globalAlpha = 0.12;
      ctx.beginPath(); ctx.arc(mx, my, r + 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(mx, my, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ccaa88';
    ctx.fillRect(mx - 4, my - 3, 3, 3);
    ctx.fillRect(mx + 3, my + 2, 2, 2);

    // Distant mountains
    ctx.fillStyle = '#0a0820';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.72);
    for (let x = 0; x <= W; x += 30) {
      const peak = H * 0.55 + Math.sin(x * 0.05) * 18;
      ctx.lineTo(x, peak);
    }
    ctx.lineTo(W, H * 0.72);
    ctx.closePath();
    ctx.fill();

    // Castle silhouette (right side)
    const cx = W * 0.65, cy = H * 0.55;
    ctx.fillStyle = '#000';
    // Main keep
    ctx.fillRect(cx, cy, 80, 50);
    // Battlements on keep
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(cx + i * 10, cy - 4, 6, 4);
    }
    // Left tower
    ctx.fillRect(cx - 14, cy - 10, 18, 60);
    for (let i = 0; i < 2; i++) ctx.fillRect(cx - 14 + i * 10, cy - 14, 6, 4);
    // Right tower (taller)
    ctx.fillRect(cx + 70, cy - 22, 20, 72);
    for (let i = 0; i < 2; i++) ctx.fillRect(cx + 70 + i * 11, cy - 26, 7, 4);
    // Tower roof spires
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 14);
    ctx.lineTo(cx - 5, cy - 26);
    ctx.lineTo(cx + 6, cy - 14);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 68, cy - 26);
    ctx.lineTo(cx + 80, cy - 40);
    ctx.lineTo(cx + 92, cy - 26);
    ctx.closePath(); ctx.fill();
    // Windows (flickering)
    ctx.fillStyle = Math.sin(t * 0.15) > 0 ? '#ffaa33' : '#cc7722';
    ctx.fillRect(cx + 20, cy + 18, 4, 6);
    ctx.fillRect(cx + 40, cy + 18, 4, 6);
    ctx.fillRect(cx - 9, cy + 10, 3, 6);
    ctx.fillRect(cx + 77, cy - 5, 4, 7);

    // Ground
    ctx.fillStyle = '#0a0a16';
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
    // Faint path
    ctx.fillStyle = '#1a1a28';
    ctx.beginPath();
    ctx.moveTo(W * 0.2, H);
    ctx.lineTo(cx + 20, H * 0.75);
    ctx.lineTo(cx + 30, H * 0.75);
    ctx.lineTo(W * 0.28, H);
    ctx.closePath();
    ctx.fill();

    // Knight silhouette (foreground left) - hooded figure with sword
    const fx = 55, fy = H * 0.78;
    // Cloak body
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(fx - 14, fy + 30);
    ctx.lineTo(fx - 8, fy);
    ctx.lineTo(fx + 8, fy);
    ctx.lineTo(fx + 14, fy + 30);
    ctx.closePath();
    ctx.fill();
    // Hood
    ctx.fillRect(fx - 7, fy - 14, 14, 12);
    ctx.beginPath();
    ctx.moveTo(fx - 9, fy - 2);
    ctx.lineTo(fx, fy - 18);
    ctx.lineTo(fx + 9, fy - 2);
    ctx.closePath();
    ctx.fill();
    // Face shadow (gleam of eyes)
    ctx.fillStyle = '#cc2222';
    ctx.fillRect(fx - 3, fy - 8, 2, 1);
    ctx.fillRect(fx + 1, fy - 8, 2, 1);
    // Sword at side
    ctx.fillStyle = '#445566';
    ctx.fillRect(fx + 12, fy + 2, 2, 22);
    ctx.fillStyle = '#998866';
    ctx.fillRect(fx + 11, fy, 4, 3);

    // Title banner
    ctx.fillStyle = '#080818';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#334477';
    ctx.fillRect(0, H - 22, W, 1);
    ctx.fillStyle = '#aaccff';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A CHOICE-DRIVEN RPG', W / 2, H - 11);
  }

  // ==========================================================
  // Forest Guardian — peaceful woodland thumbnail
  //   Day-lit forest clearing with swaying trees, sun rays,
  //   drifting leaves, and a flitting bird
  // ==========================================================
  function drawForestThumb(ctx, W, H, t = 0) {
    // Sky to canopy gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#b8d890');
    sky.addColorStop(0.35, '#6da855');
    sky.addColorStop(0.75, '#2d5a2b');
    sky.addColorStop(1, '#0d1a0d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun rays slanting through canopy (animated)
    const rayOffset = (t * 0.3) % 40;
    ctx.save();
    for (let i = -2; i < 10; i++) {
      const x = i * 40 + rayOffset;
      ctx.fillStyle = `rgba(255, 240, 180, ${0.06 + 0.03 * Math.sin(t * 0.02 + i)})`;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 24, 0);
      ctx.lineTo(x + 80, H);
      ctx.lineTo(x + 56, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant haze of trees (darkest back layer)
    ctx.fillStyle = '#1a3a1a';
    for (let i = 0; i < 12; i++) {
      const tx = (i * 28) % W;
      const th = 60 + (i * 13) % 40;
      ctx.beginPath();
      ctx.arc(tx, H * 0.55, th, 0, Math.PI, true);
      ctx.fill();
    }

    // Mid-ground trees (3 tall swaying ones)
    drawTree(ctx, W * 0.18, H * 0.7, 0.9, t, '#2a4a1a', '#1a2a0a'); // oak-like
    drawTree(ctx, W * 0.52, H * 0.75, 1.1, t + 30, '#3a5a2a', '#223318'); // pine-like
    drawTree(ctx, W * 0.82, H * 0.7, 0.85, t + 60, '#2d5528', '#16220c'); // willow-like

    // Foreground grass / forest floor
    ctx.fillStyle = '#1a2a10';
    ctx.fillRect(0, H * 0.82, W, H * 0.18);
    // Ferns / blades
    ctx.strokeStyle = '#2d5a2b';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 30; i++) {
      const gx = (i * 11 + 5) % W;
      const gy = H * 0.82 + (i % 4) * 3;
      const sway = Math.sin(t * 0.05 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy + 12);
      ctx.lineTo(gx + sway, gy);
      ctx.stroke();
    }
    // Glowing firefly / spirit dots
    for (let i = 0; i < 6; i++) {
      const fx = (i * 57 + t * 0.6) % W;
      const fy = H * 0.4 + Math.sin(t * 0.04 + i * 1.3) * 20 + i * 12;
      ctx.fillStyle = `rgba(255, 250, 180, ${0.4 + 0.4 * Math.sin(t * 0.1 + i)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 250, 180, 0.15)`;
      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flitting bird
    const bx = (t * 1.2) % (W + 40) - 20;
    const by = H * 0.22 + Math.sin(t * 0.05) * 8;
    const wingUp = Math.sin(t * 0.35) > 0;
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(bx, by, 3, 2);
    // wings
    if (wingUp) {
      ctx.fillRect(bx - 3, by - 2, 3, 2);
      ctx.fillRect(bx + 3, by - 2, 3, 2);
    } else {
      ctx.fillRect(bx - 3, by + 1, 3, 2);
      ctx.fillRect(bx + 3, by + 1, 3, 2);
    }

    // Drifting leaves
    for (let i = 0; i < 5; i++) {
      const lx = ((i * 73 + t * 0.8) % (W + 30)) - 15;
      const ly = ((i * 41 + t * 0.4) % (H * 0.7)) + 10;
      const wob = Math.sin(t * 0.08 + i) * 2;
      ctx.fillStyle = ['#c4b040', '#8a6b30', '#a04028', '#c4a060'][i % 4];
      ctx.fillRect(lx + wob, ly, 3, 2);
      ctx.fillRect(lx + wob + 1, ly - 1, 1, 1);
    }

    // Title banner
    ctx.fillStyle = '#0a1508';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#2d5a1b';
    ctx.fillRect(0, H - 22, W, 1);
    ctx.fillStyle = '#b8d8a0';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A PEACEFUL FOREST', W / 2, H - 11);
  }

  // ==========================================================
  // Captain Meow's Musical Voyage — ocean kids game thumbnail
  //   Night sea, pirate ship with cat captain, jumping fish,
  //   floating musical notes
  // ==========================================================
  function drawMeowThumb(ctx, W, H, t = 0) {
    // Sky gradient — deep indigo to midnight blue
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
    sky.addColorStop(0, '#0a0820');
    sky.addColorStop(1, '#0a2040');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H * 0.55);

    // Stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 53) % W;
      const sy = (i * 31) % (H * 0.45);
      const twinkle = (Math.sin(t * 0.08 + i) + 1) * 0.5;
      ctx.globalAlpha = 0.3 + twinkle * 0.7;
      ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
    ctx.globalAlpha = 1;

    // Moon
    const mx = W * 0.82, my = H * 0.16;
    ctx.fillStyle = '#ffeebb';
    for (let r = 18; r > 0; r -= 3) {
      ctx.globalAlpha = 0.1;
      ctx.beginPath(); ctx.arc(mx, my, r + 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
    // Moon face (cat-themed: two dot eyes)
    ctx.fillStyle = '#cc9944';
    ctx.fillRect(mx - 4, my - 2, 2, 2);
    ctx.fillRect(mx + 2, my - 2, 2, 2);

    // Ocean body
    const ocean = ctx.createLinearGradient(0, H * 0.55, 0, H);
    ocean.addColorStop(0, '#0a3a5a');
    ocean.addColorStop(1, '#051a2a');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);

    // Moon reflection on water
    ctx.fillStyle = '#ffeebb';
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.08 - i * 0.015;
      ctx.fillRect(mx - 4 + i * 0.5, H * 0.55 + i * 5, 8 - i, 2);
    }
    ctx.globalAlpha = 1;

    // Animated waves
    const waveOff = (t * 0.8) % W;
    for (let layer = 0; layer < 3; layer++) {
      const wy = H * (0.55 + layer * 0.06);
      ctx.strokeStyle = `rgba(100,200,240,${0.15 - layer * 0.04})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = -20; x < W + 20; x += 4) {
        const y = wy + Math.sin((x + waveOff + layer * 40) * 0.05) * 3;
        x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // --- Pirate ship ---
    const shipX = W * 0.38, shipY = H * 0.52;
    const bob = Math.sin(t * 0.04) * 2;

    // Hull
    ctx.fillStyle = '#6a3a10';
    ctx.beginPath();
    ctx.moveTo(shipX - 50, shipY + bob);
    ctx.lineTo(shipX - 42, shipY + 22 + bob);
    ctx.lineTo(shipX + 42, shipY + 22 + bob);
    ctx.lineTo(shipX + 50, shipY + bob);
    ctx.closePath();
    ctx.fill();
    // Hull highlight stripe
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(shipX - 48, shipY + bob + 2, 96, 4);
    // Porthole
    ctx.fillStyle = '#ffeeaa';
    ctx.beginPath(); ctx.arc(shipX - 16, shipY + 12 + bob, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(shipX + 16, shipY + 12 + bob, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cc8822';
    ctx.beginPath(); ctx.arc(shipX - 16, shipY + 12 + bob, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(shipX + 16, shipY + 12 + bob, 3, 0, Math.PI * 2); ctx.fill();

    // Mast
    ctx.fillStyle = '#4a2808';
    ctx.fillRect(shipX - 2, shipY - 50 + bob, 4, 52);

    // Sail (puffed with wind)
    const sailPuff = Math.sin(t * 0.05) * 3;
    ctx.fillStyle = '#eee8d8';
    ctx.beginPath();
    ctx.moveTo(shipX, shipY - 48 + bob);
    ctx.lineTo(shipX, shipY - 10 + bob);
    ctx.quadraticCurveTo(shipX + 36 + sailPuff, shipY - 28 + bob, shipX, shipY - 48 + bob);
    ctx.fill();
    // Skull on sail
    ctx.fillStyle = '#cc2222';
    ctx.fillRect(shipX + 10, shipY - 36 + bob, 8, 6);
    ctx.fillRect(shipX + 12, shipY - 38 + bob, 4, 2);

    // Jolly Roger flag
    const flagSway = Math.sin(t * 0.12) * 2;
    ctx.fillStyle = '#111';
    ctx.fillRect(shipX - 1, shipY - 56 + bob, 16 + flagSway, 8);
    ctx.fillStyle = '#fff';
    ctx.fillRect(shipX + 4, shipY - 54 + bob, 4, 4);

    // --- Cat captain on deck ---
    const catX = shipX - 10, catY = shipY - 2 + bob;
    // Body
    ctx.fillStyle = '#e08840';
    ctx.fillRect(catX - 5, catY - 12, 10, 10);
    // Head
    ctx.fillStyle = '#f0a060';
    ctx.fillRect(catX - 5, catY - 20, 10, 10);
    // Ears
    ctx.fillStyle = '#e08840';
    ctx.fillRect(catX - 5, catY - 22, 3, 3);
    ctx.fillRect(catX + 2, catY - 22, 3, 3);
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(catX - 3, catY - 17, 2, 2);
    ctx.fillRect(catX + 1, catY - 17, 2, 2);
    // Hat (captain's hat)
    ctx.fillStyle = '#111';
    ctx.fillRect(catX - 6, catY - 24, 12, 3);
    ctx.fillRect(catX - 3, catY - 28, 6, 5);
    // Tiny sword
    ctx.fillStyle = '#aaaacc';
    ctx.fillRect(catX + 5, catY - 10, 1, 10);
    ctx.fillStyle = '#887744';
    ctx.fillRect(catX + 3, catY - 10, 5, 2);

    // --- Jumping fish ---
    const fishColors = ['#ff6688', '#ffaa22', '#44ddbb', '#aa66ff', '#ff8844'];
    for (let i = 0; i < 4; i++) {
      const phase = t * 0.07 + i * 1.6;
      const arc = Math.sin(phase);
      if (arc < 0) continue; // only show when above water
      const fx = (W * 0.12 + i * (W * 0.22) + Math.cos(phase) * 10) % (W - 20) + 10;
      const fy = H * 0.6 - arc * 28;
      const angle = Math.atan2(-Math.cos(phase), 1) * (arc > 0.5 ? -1 : 1);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(angle * 0.8);
      ctx.fillStyle = fishColors[i % fishColors.length];
      // body
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // tail
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(14, -4);
      ctx.lineTo(14, 4);
      ctx.closePath();
      ctx.fill();
      // eye
      ctx.fillStyle = '#fff';
      ctx.fillRect(-6, -2, 3, 3);
      ctx.fillStyle = '#000';
      ctx.fillRect(-5, -1, 1, 1);
      ctx.restore();
    }

    // --- Floating musical notes ---
    const noteSymbols = ['♩', '♪', '♫', '♬'];
    for (let i = 0; i < 5; i++) {
      const nx = (W * 0.1 + i * (W * 0.2) + Math.sin(t * 0.03 + i) * 8) % W;
      const ny = H * 0.35 - ((t * 0.5 + i * 20) % (H * 0.35));
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 0.06 + i);
      ctx.fillStyle = ['#ffdd44', '#ff88cc', '#44eebb', '#ffaa44', '#cc88ff'][i];
      ctx.font = 'bold 12px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(noteSymbols[i % 4], nx, ny);
    }
    ctx.globalAlpha = 1;

    // Title banner
    ctx.fillStyle = '#050f1a';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#1a5a7a';
    ctx.fillRect(0, H - 22, W, 1);
    ctx.fillStyle = '#55ddee';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MUSICAL ADVENTURE', W / 2, H - 11);
  }

  function drawTree(ctx, x, baseY, scale, t, leafColor, shadowColor) {
    // Trunk
    const trunkW = 10 * scale;
    const trunkH = 50 * scale;
    const sway = Math.sin(t * 0.03) * 2 * scale;
    ctx.fillStyle = '#3a2818';
    ctx.fillRect(x - trunkW / 2, baseY - trunkH, trunkW, trunkH);
    // trunk shadow
    ctx.fillStyle = '#2a1808';
    ctx.fillRect(x - trunkW / 2, baseY - trunkH, 2, trunkH);

    // Canopy — stack of overlapping circles
    ctx.fillStyle = shadowColor;
    const cxp = x + sway;
    const canopyY = baseY - trunkH - 5;
    const r = 28 * scale;
    ctx.beginPath(); ctx.arc(cxp - r * 0.4, canopyY, r * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxp + r * 0.4, canopyY, r * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxp, canopyY - r * 0.5, r * 1.0, 0, Math.PI * 2); ctx.fill();
    // Highlight
    ctx.fillStyle = leafColor;
    ctx.beginPath(); ctx.arc(cxp - r * 0.3, canopyY - 2, r * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxp + r * 0.3, canopyY - 2, r * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxp, canopyY - r * 0.55, r * 0.85, 0, Math.PI * 2); ctx.fill();
  }
})();
