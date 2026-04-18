// ============================================================
// GRAPHICS - Pixel art rendering helpers
// ============================================================

const GFX = (() => {
  const PLAYER_COLORS = [
    { base: '#2a7a2a', hat: '#1a5a1a', skin: '#f4c48d', hair: '#d2a85a' }, // green (P1)
    { base: '#b02020', hat: '#801010', skin: '#f4c48d', hair: '#2a1a0a' }, // red (P2)
    { base: '#2a4ab0', hat: '#1a3080', skin: '#f4c48d', hair: '#e4b455' }, // blue (P3)
    { base: '#7a2a9a', hat: '#5a1a7a', skin: '#f4c48d', hair: '#303030' }  // purple (P4)
  ];

  const TILE_COLORS = {
    grass:   { bg: '#4a8a3a', edge: '#2a6a1a' },
    beer:    { bg: '#d49820', edge: '#8a5a10' },
    trap:    { bg: '#5a2a3a', edge: '#3a1020' },
    speed:   { bg: '#3aa0c0', edge: '#1a6080' },
    drunk:   { bg: '#8a5aa0', edge: '#5a3070' },
    shield:  { bg: '#c4c4c4', edge: '#707070' },
    mini:    { bg: '#e4b040', edge: '#a06010' },
    start:   { bg: '#e44040', edge: '#801010' }
  };

  function clear(ctx, color = '#000') {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  // Draw a pixel-art tile with a border
  function drawTile(ctx, x, y, w, h, colors, label) {
    ctx.fillStyle = colors.edge;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = colors.bg;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x + 3, y + 3, w - 6, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x + 3, y + h - 5, w - 6, 2);
  }

  // Draw a character (Zelda-style chibi)
  function drawChar(ctx, x, y, colors, facing = 'down', bob = 0) {
    const px = Math.floor(x);
    const py = Math.floor(y) + Math.floor(bob);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(px, py + 24, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hat (pointy)
    ctx.fillStyle = colors.hat;
    ctx.fillRect(px - 6, py - 14, 12, 4);
    ctx.fillRect(px - 4, py - 18, 8, 4);
    ctx.fillRect(px - 2, py - 22, 4, 4);
    // Hair/face
    ctx.fillStyle = colors.skin;
    ctx.fillRect(px - 5, py - 10, 10, 8);
    // Eyes
    ctx.fillStyle = '#000';
    if (facing === 'down') {
      ctx.fillRect(px - 3, py - 7, 2, 2);
      ctx.fillRect(px + 1, py - 7, 2, 2);
    } else if (facing === 'up') {
      ctx.fillRect(px - 3, py - 9, 2, 1);
      ctx.fillRect(px + 1, py - 9, 2, 1);
    } else {
      ctx.fillRect(px - 1, py - 7, 2, 2);
    }
    // Tunic
    ctx.fillStyle = colors.base;
    ctx.fillRect(px - 6, py - 2, 12, 10);
    // Belt
    ctx.fillStyle = '#603010';
    ctx.fillRect(px - 6, py + 4, 12, 2);
    // Buckle
    ctx.fillStyle = '#e4b040';
    ctx.fillRect(px - 1, py + 4, 2, 2);
    // Arms
    ctx.fillStyle = colors.skin;
    ctx.fillRect(px - 8, py + 1, 2, 4);
    ctx.fillRect(px + 6, py + 1, 2, 4);
    // Legs
    ctx.fillStyle = '#603010';
    ctx.fillRect(px - 5, py + 8, 4, 6);
    ctx.fillRect(px + 1, py + 8, 4, 6);
    // Boots
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(px - 6, py + 13, 5, 3);
    ctx.fillRect(px + 1, py + 13, 5, 3);
  }

  // Draw a beer stein icon
  function drawStein(ctx, x, y, scale = 1) {
    const s = scale;
    const px = Math.floor(x), py = Math.floor(y);
    // Mug body (clay)
    ctx.fillStyle = '#d8d4c8';
    ctx.fillRect(px, py, 20 * s, 28 * s);
    // Handle
    ctx.fillStyle = '#c0bcb0';
    ctx.fillRect(px + 20 * s, py + 6 * s, 4 * s, 14 * s);
    ctx.fillRect(px + 24 * s, py + 10 * s, 2 * s, 6 * s);
    // Beer
    ctx.fillStyle = '#e4b040';
    ctx.fillRect(px + 2 * s, py + 4 * s, 16 * s, 16 * s);
    // Foam
    ctx.fillStyle = '#fff8e4';
    ctx.fillRect(px + 2 * s, py + 2 * s, 16 * s, 4 * s);
    ctx.fillRect(px + 4 * s, py, 4 * s, 2 * s);
    ctx.fillRect(px + 10 * s, py, 6 * s, 2 * s);
    // Shadow/edge
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(px, py + 26 * s, 20 * s, 2 * s);
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(px + 3 * s, py + 6 * s, 2 * s, 14 * s);
  }

  function drawPretzel(ctx, cx, cy, scale = 1) {
    const s = scale;
    ctx.fillStyle = '#8a4a10';
    // Simplified pretzel: two circles overlapping + knot
    const pts = [
      [-8,-4],[-6,-6],[-4,-8],[-2,-8],[0,-8],[2,-8],[4,-8],[6,-6],[8,-4],
      [8,0],[6,2],[4,4],[2,4],[0,4],[-2,4],[-4,4],[-6,2],[-8,0],
      [-3,-2],[3,-2],[-2,0],[2,0],[0,-4]
    ];
    for (const [dx, dy] of pts) {
      ctx.fillRect(cx + dx * s, cy + dy * s, 2 * s, 2 * s);
    }
    // Salt
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx - 4 * s, cy - 6 * s, s, s);
    ctx.fillRect(cx + 4 * s, cy - 4 * s, s, s);
    ctx.fillRect(cx, cy + 2 * s, s, s);
  }

  function drawSausage(ctx, x, y, rot = 0, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const s = scale;
    ctx.fillStyle = '#8a3a20';
    ctx.fillRect(-12 * s, -3 * s, 24 * s, 6 * s);
    ctx.fillStyle = '#a04a28';
    ctx.fillRect(-10 * s, -2 * s, 20 * s, 2 * s);
    ctx.fillStyle = '#6a2010';
    ctx.fillRect(-10 * s, 2 * s, 20 * s, s);
    // Tied ends
    ctx.fillStyle = '#4a1808';
    ctx.fillRect(-12 * s, -3 * s, 2 * s, 6 * s);
    ctx.fillRect(10 * s, -3 * s, 2 * s, 6 * s);
    ctx.restore();
  }

  function drawBarrel(ctx, x, y, scale = 1) {
    const s = scale;
    ctx.fillStyle = '#6a3010';
    ctx.fillRect(x - 12 * s, y - 14 * s, 24 * s, 28 * s);
    ctx.fillStyle = '#8a4818';
    ctx.fillRect(x - 10 * s, y - 12 * s, 20 * s, 24 * s);
    // Bands
    ctx.fillStyle = '#303030';
    ctx.fillRect(x - 12 * s, y - 10 * s, 24 * s, 2 * s);
    ctx.fillRect(x - 12 * s, y + 8 * s, 24 * s, 2 * s);
    // Staves
    ctx.fillStyle = '#4a2008';
    ctx.fillRect(x - 4 * s, y - 12 * s, s, 24 * s);
    ctx.fillRect(x + 2 * s, y - 12 * s, s, 24 * s);
  }

  function drawHeart(ctx, cx, cy, s = 2) {
    ctx.fillStyle = '#e02040';
    const pixels = [
      [-2,-2],[-1,-2],[1,-2],[2,-2],
      [-3,-1],[-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],[3,-1],
      [-3,0],[-2,0],[-1,0],[0,0],[1,0],[2,0],[3,0],
      [-2,1],[-1,1],[0,1],[1,1],[2,1],
      [-1,2],[0,2],[1,2]
    ];
    for (const [dx, dy] of pixels) ctx.fillRect(cx + dx * s, cy + dy * s, s, s);
  }

  function drawGrass(ctx, x, y, w, h) {
    // Green tiled ground
    ctx.fillStyle = '#3a7a2a';
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < w * h / 400; i++) {
      const rx = x + Math.random() * w;
      const ry = y + Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? '#2a6a1a' : '#4a8a3a';
      ctx.fillRect(rx, ry, 2, 2);
    }
  }

  function drawWood(ctx, x, y, w, h) {
    ctx.fillStyle = '#8a5020';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#6a3810';
    for (let i = 0; i < w; i += 20) {
      ctx.fillRect(x + i, y, 1, h);
    }
    ctx.fillStyle = '#a06028';
    for (let i = 0; i < h; i += 8) {
      ctx.fillRect(x, y + i, w, 1);
    }
  }

  function drawText(ctx, text, x, y, size = 20, color = '#fff', align = 'center', shadow = true) {
    ctx.font = `bold ${size}px 'Courier New', monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (shadow) {
      ctx.fillStyle = '#000';
      ctx.fillText(text, x + 2, y + 2);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  // Panel with border, Zelda-style
  function drawPanel(ctx, x, y, w, h, color = '#1a2a4a', borderColor = '#f4e4a4') {
    ctx.fillStyle = borderColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x + 4, y + 4, w - 8, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x + 4, y + h - 6, w - 8, 2);
  }

  function drawButton(ctx, x, y, w, h, text, hover = false, color = null) {
    const bg = color || (hover ? '#e4b040' : '#8a5020');
    const border = hover ? '#fff8d0' : '#f4e4a4';
    drawPanel(ctx, x, y, w, h, bg, border);
    drawText(ctx, text, x + w / 2, y + h / 2, 18, '#fff');
  }

  function drawDice(ctx, cx, cy, value, size = 48) {
    const x = cx - size / 2, y = cy - size / 2;
    ctx.fillStyle = '#f4f0e0';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#c4c0a0';
    ctx.fillRect(x, y + size - 4, size, 4);
    ctx.fillRect(x + size - 4, y, 4, size);
    ctx.strokeStyle = '#303030';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    ctx.fillStyle = '#303030';
    const d = size / 4;
    const dotR = Math.max(2, size / 14);
    const dots = {
      1: [[2,2]],
      2: [[1,1],[3,3]],
      3: [[1,1],[2,2],[3,3]],
      4: [[1,1],[1,3],[3,1],[3,3]],
      5: [[1,1],[1,3],[2,2],[3,1],[3,3]],
      6: [[1,1],[1,2],[1,3],[3,1],[3,2],[3,3]]
    };
    for (const [dx, dy] of dots[value] || []) {
      ctx.beginPath();
      ctx.arc(x + dx * d, y + dy * d, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDartboard(ctx, cx, cy, r) {
    // Concentric rings
    const colors = ['#303030', '#f4e4a4', '#e04040', '#303030', '#e04040', '#e4b040'];
    const rings = [r, r * 0.8, r * 0.6, r * 0.4, r * 0.2, r * 0.08];
    for (let i = 0; i < rings.length; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(cx, cy, rings[i], 0, Math.PI * 2);
      ctx.fill();
    }
    // Divisions
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  }

  function drawStars(ctx, t) {
    // Background stars / confetti
    for (let i = 0; i < 30; i++) {
      const x = (i * 137 + t * 10) % ctx.canvas.width;
      const y = (i * 73) % ctx.canvas.height;
      ctx.fillStyle = ['#ffcc66','#ff6666','#66ccff','#ccff66'][i % 4];
      ctx.fillRect(x, y, 2, 2);
    }
  }

  function drawBanner(ctx, x, y, w, h) {
    // Red/white checkered oktoberfest banner
    const cellW = w / 8;
    const cellH = h / 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#d42020' : '#f8f8f8';
        ctx.fillRect(x + c * cellW, y + r * cellH, cellW, cellH);
      }
    }
  }

  return {
    PLAYER_COLORS, TILE_COLORS,
    clear, drawTile, drawChar, drawStein, drawPretzel, drawSausage,
    drawBarrel, drawHeart, drawGrass, drawWood, drawText, drawPanel,
    drawButton, drawDice, drawDartboard, drawStars, drawBanner
  };
})();
