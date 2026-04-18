// ============================================================
// MINIGAMES - 10 unique games, each with its own music
// ============================================================

// Key assignments for simultaneous multi-player games
const PLAYER_KEYS = ['a', 'g', 'j', 'l'];
const PLAYER_KEYS_LEFT = ['a', 'g', 'j', 'l'];
const PLAYER_KEYS_RIGHT = ['d', 'h', 'k', ';'];

const Minigames = (() => {

  // ============================================================
  // 1. STEIN HOCH - hold stein aloft, mash to refill
  // ============================================================
  function makeStein() {
    return {
      name: 'STEIN HOCH',
      subtitle: 'Keep it up!',
      desc: `Mash your key to keep your stein high!\nP1:[A] P2:[G] P3:[J] P4:[L]`,
      multi: true,
      song: 0,
      init(game) {
        this.timer = 0;
        this.bars = game.players.map(() => 100);
        this.down = game.players.map(() => false);
        this.done = false;
        this.winner = -1;
        this.shake = game.players.map(() => 0);
      },
      update(game, input) {
        this.input = input;
        this.timer++;
        const alive = this.bars.map((b, i) => b > 0 && !this.down[i]);

        for (let i = 0; i < game.players.length; i++) {
          if (this.down[i]) continue;
          const key = PLAYER_KEYS[i];
          if (input.pressed.has(key)) {
            this.bars[i] = Math.min(100, this.bars[i] + 8);
            this.shake[i] = 5;
            Audio.sfx.click();
          }
          this.bars[i] -= 0.6 + this.timer * 0.002;
          if (this.shake[i] > 0) this.shake[i]--;
          if (this.bars[i] <= 0) {
            this.bars[i] = 0;
            this.down[i] = true;
            Audio.sfx.oof();
          }
        }

        const stillUp = alive.filter(Boolean).length;
        if (stillUp <= 1) {
          this.winner = alive.findIndex(Boolean);
          if (this.winner === -1) {
            // All down — last to fall wins
            this.winner = 0;
          }
          this.done = true;
        }
      },
      render(ctx, game) {
        GFX.drawWood(ctx, 0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawBanner(ctx, 0, 60, ctx.canvas.width, 20);
        GFX.drawText(ctx, 'STEIN HOCH!', ctx.canvas.width / 2, 40, 32, '#e4b040');

        const n = game.players.length;
        const slotW = ctx.canvas.width / n;
        for (let i = 0; i < n; i++) {
          const cx = slotW * (i + 0.5);
          const cy = 400;
          const sh = this.shake[i] ? (Math.random() - 0.5) * 4 : 0;

          // Key display
          GFX.drawPanel(ctx, cx - 40, 560, 80, 40, '#2a1810', '#f4e4a4');
          GFX.drawText(ctx, `[${PLAYER_KEYS[i].toUpperCase()}]`, cx, 580, 20, '#fff');

          // Bar
          const barH = 200;
          ctx.fillStyle = '#000';
          ctx.fillRect(cx - 20, cy - barH/2, 40, barH);
          const fill = this.bars[i] / 100 * barH;
          ctx.fillStyle = this.bars[i] > 40 ? '#4ae040' : this.bars[i] > 20 ? '#e4b040' : '#e04040';
          ctx.fillRect(cx - 18, cy + barH/2 - fill, 36, fill);

          // Character holding stein
          if (!this.down[i]) {
            GFX.drawChar(ctx, cx, cy - barH/2 - 40 + sh, GFX.PLAYER_COLORS[i], 'up');
            GFX.drawStein(ctx, cx - 10, cy - barH/2 - 90 + sh, 1.3);
          } else {
            // Fallen character
            ctx.save();
            ctx.translate(cx, cy + 100);
            ctx.rotate(Math.PI / 2);
            GFX.drawChar(ctx, 0, 0, GFX.PLAYER_COLORS[i]);
            ctx.restore();
            GFX.drawText(ctx, 'X_X', cx, cy + 130, 24, '#e04040');
          }

          // Player name
          GFX.drawText(ctx, game.players[i].name, cx, cy + 170, 16, '#fff');
        }
      }
    };
  }

  // ============================================================
  // 2. BIER CHUG - mash to empty mug
  // ============================================================
  function makeChug() {
    return {
      name: 'BIER CHUG',
      subtitle: 'Drink fastest!',
      desc: `Mash your key to chug!\nP1:[A] P2:[G] P3:[J] P4:[L]`,
      multi: true,
      song: 1,
      init(game) {
        this.levels = game.players.map(() => 100);
        this.timer = 0;
        this.done = false;
        this.winner = -1;
        this.anim = game.players.map(() => 0);
      },
      update(game, input) {
        this.input = input;
        this.timer++;
        for (let i = 0; i < game.players.length; i++) {
          if (this.levels[i] <= 0) continue;
          const key = PLAYER_KEYS[i];
          if (input.pressed.has(key)) {
            this.levels[i] -= 4;
            this.anim[i] = 8;
            Audio.sfx.chug();
          }
          if (this.anim[i] > 0) this.anim[i]--;
          if (this.levels[i] <= 0) {
            this.levels[i] = 0;
            if (this.winner === -1) {
              this.winner = i;
              this.done = true;
              Audio.sfx.beer();
            }
          }
        }
        if (this.timer > 900) {
          // timeout — lowest level wins
          let min = Infinity, w = 0;
          for (let i = 0; i < this.levels.length; i++) {
            if (this.levels[i] < min) { min = this.levels[i]; w = i; }
          }
          this.winner = w;
          this.done = true;
        }
      },
      render(ctx, game) {
        GFX.drawWood(ctx, 0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawText(ctx, 'BIER CHUG!', ctx.canvas.width / 2, 40, 32, '#e4b040');
        const n = game.players.length;
        const slotW = ctx.canvas.width / n;
        for (let i = 0; i < n; i++) {
          const cx = slotW * (i + 0.5);
          const cy = 340;

          // Giant stein drawn based on level
          const mugW = 120, mugH = 240;
          ctx.fillStyle = '#d8d4c8';
          ctx.fillRect(cx - mugW/2, cy - mugH/2, mugW, mugH);
          ctx.fillStyle = '#c0bcb0';
          ctx.fillRect(cx + mugW/2, cy - mugH/2 + 20, 16, 80);

          // Beer fill
          const lvl = this.levels[i] / 100;
          ctx.fillStyle = '#e4b040';
          ctx.fillRect(cx - mugW/2 + 8, cy - mugH/2 + 20 + (mugH - 40) * (1 - lvl), mugW - 16, (mugH - 40) * lvl);
          // Foam on top
          if (lvl > 0) {
            ctx.fillStyle = '#fff8e4';
            ctx.fillRect(cx - mugW/2 + 8, cy - mugH/2 + 20 + (mugH - 40) * (1 - lvl) - 6, mugW - 16, 6);
          }

          // Bubbles in beer
          if (this.anim[i] > 0) {
            for (let b = 0; b < 5; b++) {
              ctx.fillStyle = '#fff8e4';
              const bx = cx - 40 + b * 20;
              const by = cy + (this.timer + b * 10) % 100 - 40;
              ctx.beginPath();
              ctx.arc(bx, by, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Character
          GFX.drawChar(ctx, cx, cy + mugH/2 + 30, GFX.PLAYER_COLORS[i]);

          // Key display
          GFX.drawPanel(ctx, cx - 40, 620, 80, 40, '#2a1810', '#f4e4a4');
          GFX.drawText(ctx, `[${PLAYER_KEYS[i].toUpperCase()}]`, cx, 640, 20, '#fff');
          GFX.drawText(ctx, game.players[i].name, cx, 680, 14, '#fff');
        }
      }
    };
  }

  // ============================================================
  // 3. BREZEL CATCH - solo turn, arrow keys, catch pretzels
  // ============================================================
  function makePretzel() {
    return {
      name: 'BREZEL CATCH',
      subtitle: 'Arrow keys! Catch!',
      desc: `Use LEFT/RIGHT arrows to catch pretzels!\nAvoid the barrels!`,
      solo: true,
      song: 2,
      init(game) {
        this.turnIdx = 0;
        this.scores = game.players.map(() => 0);
        this.nextTurn();
      },
      nextTurn() {
        this.basketX = 480;
        this.items = [];
        this.timer = 0;
        this.turnDuration = 600;
        this.betweenTurns = 0;
        this.showResult = 0;
        this.playing = true;
      },
      update(game, input) {
        this.input = input;
        if (this.betweenTurns > 0) {
          this.betweenTurns--;
          if (this.betweenTurns === 0) {
            if (this.turnIdx >= game.players.length) {
              this.done = true;
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
            } else {
              this.nextTurn();
            }
          }
          return;
        }
        if (this.showResult > 0) {
          this.showResult--;
          if (this.showResult === 0) {
            this.turnIdx++;
            if (this.turnIdx >= game.players.length) {
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
              this.done = true;
            } else {
              this.betweenTurns = 60;
            }
          }
          return;
        }
        // Gameplay
        if (input.down.has('arrowleft') || input.down.has('a')) this.basketX -= 6;
        if (input.down.has('arrowright') || input.down.has('d')) this.basketX += 6;
        this.basketX = Math.max(60, Math.min(900, this.basketX));

        this.timer++;
        if (this.timer % 30 === 0) {
          const isBarrel = Math.random() < 0.3;
          this.items.push({
            x: 80 + Math.random() * 800,
            y: 80,
            vy: 3 + Math.random() * 3,
            barrel: isBarrel,
            rot: 0
          });
        }
        for (const item of this.items) {
          item.y += item.vy;
          item.rot += 0.1;
        }
        // Collision
        this.items = this.items.filter(item => {
          if (item.y > 580 && item.y < 620 && Math.abs(item.x - this.basketX) < 50) {
            if (item.barrel) {
              this.scores[this.turnIdx] = Math.max(0, this.scores[this.turnIdx] - 2);
              Audio.sfx.oof();
            } else {
              this.scores[this.turnIdx]++;
              Audio.sfx.beep(800, 0.1, 'square');
            }
            return false;
          }
          return item.y < 700;
        });

        if (this.timer >= this.turnDuration) {
          this.showResult = 90;
        }
      },
      render(ctx, game) {
        // Sky
        ctx.fillStyle = '#4a7ac0';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        // Clouds
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = '#f4f0e0';
          const cx = (i * 300 + 150 + this.timer * 0.3) % ctx.canvas.width;
          ctx.fillRect(cx - 30, 80, 60, 20);
          ctx.fillRect(cx - 20, 70, 40, 10);
        }
        // Ground
        GFX.drawGrass(ctx, 0, 600, ctx.canvas.width, 120);

        if (!this.done) {
          GFX.drawText(ctx, `${game.players[this.turnIdx].name}'s Turn`, ctx.canvas.width / 2, 40, 24, '#fff');
          GFX.drawText(ctx, `Score: ${this.scores[this.turnIdx]}`, ctx.canvas.width / 2, 70, 20, '#ffcc66');
          GFX.drawText(ctx, `Time: ${Math.max(0, Math.ceil((this.turnDuration - this.timer) / 60))}s`, 100, 70, 16, '#fff');

          // Items
          for (const item of this.items) {
            if (item.barrel) {
              GFX.drawBarrel(ctx, item.x, item.y, 1);
            } else {
              GFX.drawPretzel(ctx, item.x, item.y, 1.2);
            }
          }
          // Basket
          ctx.fillStyle = '#8a5020';
          ctx.fillRect(this.basketX - 50, 580, 100, 30);
          ctx.fillStyle = '#6a3810';
          for (let i = 0; i < 5; i++) {
            ctx.fillRect(this.basketX - 50 + i * 20, 580, 2, 30);
          }
          // Character with basket
          GFX.drawChar(ctx, this.basketX, 630, GFX.PLAYER_COLORS[this.turnIdx]);

          if (this.showResult > 0) {
            GFX.drawPanel(ctx, 260, 280, 440, 120, '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, `${game.players[this.turnIdx].name}: ${this.scores[this.turnIdx]} pts`, 480, 340, 28, '#fff');
          }
        }
      }
    };
  }

  // ============================================================
  // 4. WURST CLICK - solo, click sausages with mouse
  // ============================================================
  function makeSausage() {
    return {
      name: 'WURST CLICK',
      subtitle: 'Click the sausages!',
      desc: `Click falling sausages with MOUSE!\nAvoid the rotten (green) ones.`,
      solo: true,
      song: 3,
      init(game) {
        this.turnIdx = 0;
        this.scores = game.players.map(() => 0);
        this.nextTurn();
      },
      nextTurn() {
        this.items = [];
        this.timer = 0;
        this.turnDuration = 540;
        this.betweenTurns = 0;
        this.showResult = 0;
      },
      update(game, input) {
        this.input = input;
        if (this.betweenTurns > 0) {
          this.betweenTurns--;
          if (this.betweenTurns === 0) {
            if (this.turnIdx >= game.players.length) {
              this.done = true;
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
            } else this.nextTurn();
          }
          return;
        }
        if (this.showResult > 0) {
          this.showResult--;
          if (this.showResult === 0) {
            this.turnIdx++;
            if (this.turnIdx >= game.players.length) {
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
              this.done = true;
            } else {
              this.betweenTurns = 60;
            }
          }
          return;
        }
        this.timer++;
        if (this.timer % 25 === 0) {
          this.items.push({
            x: 80 + Math.random() * 800,
            y: -20,
            vy: 2 + Math.random() * 3,
            rot: (Math.random() - 0.5) * 0.5,
            vr: (Math.random() - 0.5) * 0.1,
            rotten: Math.random() < 0.25,
            alive: true
          });
        }
        for (const item of this.items) {
          if (!item.alive) continue;
          item.y += item.vy;
          item.rot += item.vr;
        }
        // Click handling
        if (input.mouseClicked) {
          const mx = input.mouseX, my = input.mouseY;
          for (const item of this.items) {
            if (item.alive && Math.hypot(item.x - mx, item.y - my) < 30) {
              item.alive = false;
              if (item.rotten) {
                this.scores[this.turnIdx] = Math.max(0, this.scores[this.turnIdx] - 2);
                Audio.sfx.oof();
              } else {
                this.scores[this.turnIdx]++;
                Audio.sfx.pop();
              }
              break;
            }
          }
        }
        this.items = this.items.filter(i => i.alive && i.y < 720);
        if (this.timer >= this.turnDuration) this.showResult = 90;
      },
      render(ctx, game) {
        ctx.fillStyle = '#3a1810';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        // Grill background
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = '#1a0808';
          ctx.fillRect(0, i * 40, ctx.canvas.width, 2);
        }
        // Fire glow at bottom
        for (let i = 0; i < 30; i++) {
          const fx = i * 33 + Math.sin(this.timer * 0.1 + i) * 10;
          const fh = 40 + Math.random() * 20;
          ctx.fillStyle = ['#e04010','#e4b040','#f8e460'][i % 3];
          ctx.globalAlpha = 0.5;
          ctx.fillRect(fx, ctx.canvas.height - fh, 30, fh);
        }
        ctx.globalAlpha = 1;

        if (!this.done) {
          GFX.drawText(ctx, `${game.players[this.turnIdx].name}'s Turn`, ctx.canvas.width / 2, 40, 24, '#fff');
          GFX.drawText(ctx, `Wursts: ${this.scores[this.turnIdx]}`, ctx.canvas.width / 2, 70, 20, '#ffcc66');
          for (const item of this.items) {
            if (!item.alive) continue;
            if (item.rotten) {
              ctx.save();
              ctx.translate(item.x, item.y);
              ctx.rotate(item.rot);
              ctx.fillStyle = '#4a7a20';
              ctx.fillRect(-12, -3, 24, 6);
              ctx.fillStyle = '#6a9a40';
              ctx.fillRect(-10, -2, 20, 2);
              ctx.restore();
            } else {
              GFX.drawSausage(ctx, item.x, item.y, item.rot, 1);
            }
          }
          // Crosshair
          const input = this.input || { mouseX: 0, mouseY: 0 };
          const mx = input.mouseX, my = input.mouseY;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx - 12, my); ctx.lineTo(mx - 4, my);
          ctx.moveTo(mx + 4, my); ctx.lineTo(mx + 12, my);
          ctx.moveTo(mx, my - 12); ctx.lineTo(mx, my - 4);
          ctx.moveTo(mx, my + 4); ctx.lineTo(mx, my + 12);
          ctx.stroke();

          if (this.showResult > 0) {
            GFX.drawPanel(ctx, 260, 280, 440, 120, '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, `${game.players[this.turnIdx].name}: ${this.scores[this.turnIdx]}`, 480, 340, 28, '#fff');
          }
        }
      }
    };
  }

  // ============================================================
  // 5. OOMPAH MEMORY - Simon Says, solo turns
  // ============================================================
  function makeMemory() {
    return {
      name: 'OOMPAH MEMORY',
      subtitle: 'Repeat the tune!',
      desc: `Use ARROW keys to repeat the pattern!\nUp, Down, Left, Right`,
      solo: true,
      song: 4,
      init(game) {
        this.turnIdx = 0;
        this.scores = game.players.map(() => 0);
        this.nextTurn();
      },
      nextTurn() {
        this.sequence = [];
        this.playerInput = [];
        this.state = 'showing';
        this.showIdx = 0;
        this.showTimer = 60;
        this.highlight = -1;
        this.done2 = false; // per-turn done
        this.endTimer = 0;
        this.addNote();
      },
      addNote() {
        this.sequence.push(Math.floor(Math.random() * 4));
      },
      update(game, input) {
        this.input = input;
        if (this.endTimer > 0) {
          this.endTimer--;
          if (this.endTimer === 0) {
            this.turnIdx++;
            if (this.turnIdx >= game.players.length) {
              this.done = true;
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
            } else {
              this.nextTurn();
            }
          }
          return;
        }
        if (this.state === 'showing') {
          this.showTimer--;
          if (this.showTimer === 40) {
            this.highlight = this.sequence[this.showIdx];
            const freqs = [523, 659, 392, 784];
            Audio.sfx.beep(freqs[this.highlight], 0.25, 'square', 0.25);
          }
          if (this.showTimer === 10) this.highlight = -1;
          if (this.showTimer <= 0) {
            this.showIdx++;
            if (this.showIdx >= this.sequence.length) {
              this.state = 'input';
              this.playerInput = [];
            } else {
              this.showTimer = 50;
            }
          }
        } else if (this.state === 'input') {
          const map = { 'arrowup': 0, 'arrowright': 1, 'arrowdown': 2, 'arrowleft': 3 };
          const freqs = [523, 659, 392, 784];
          for (const key of input.pressed) {
            if (key in map) {
              const dir = map[key];
              this.highlight = dir;
              setTimeout(() => { if (this.highlight === dir) this.highlight = -1; }, 200);
              Audio.sfx.beep(freqs[dir], 0.2, 'square', 0.22);
              const expected = this.sequence[this.playerInput.length];
              if (dir === expected) {
                this.playerInput.push(dir);
                if (this.playerInput.length === this.sequence.length) {
                  this.scores[this.turnIdx] = this.sequence.length;
                  this.state = 'showing';
                  this.showIdx = 0;
                  this.showTimer = 60;
                  this.addNote();
                }
              } else {
                Audio.sfx.lose();
                this.endTimer = 120;
              }
              break;
            }
          }
        }
      },
      render(ctx, game) {
        ctx.fillStyle = '#1a0f2a';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawStars(ctx, this.turnIdx * 10);

        if (!this.done) {
          GFX.drawText(ctx, `${game.players[this.turnIdx].name}'s Turn`, ctx.canvas.width / 2, 40, 24, '#fff');
          GFX.drawText(ctx, `Round: ${this.sequence.length - (this.state === 'input' ? 1 : 0)}`, ctx.canvas.width / 2, 70, 18, '#ffcc66');
          const cx = ctx.canvas.width / 2, cy = ctx.canvas.height / 2;
          // 4 direction buttons like SNES Dpad
          const positions = [
            [cx, cy - 120, 'UP'], [cx + 120, cy, 'RIGHT'],
            [cx, cy + 120, 'DOWN'], [cx - 120, cy, 'LEFT']
          ];
          const colors = ['#e04040', '#e4b040', '#40c040', '#4a7ac0'];
          for (let i = 0; i < 4; i++) {
            const [x, y, label] = positions[i];
            const isHigh = this.highlight === i;
            GFX.drawPanel(ctx, x - 60, y - 40, 120, 80, isHigh ? colors[i] : '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, label, x, y, 18, '#fff');
          }
          // Character in center
          GFX.drawChar(ctx, cx, cy, GFX.PLAYER_COLORS[this.turnIdx]);

          if (this.state === 'input') {
            GFX.drawText(ctx, 'YOUR TURN', cx, cy + 220, 20, '#ffcc66');
          } else {
            GFX.drawText(ctx, 'WATCH', cx, cy + 220, 20, '#6ac0e4');
          }

          if (this.endTimer > 0) {
            GFX.drawPanel(ctx, 260, 280, 440, 120, '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, `Score: ${this.scores[this.turnIdx]}`, 480, 340, 28, '#fff');
          }
        }
      }
    };
  }

  // ============================================================
  // 6. DARTS - solo, moving crosshair, click to throw
  // ============================================================
  function makeDarts() {
    return {
      name: 'DARTS',
      subtitle: 'Time your throw!',
      desc: `Click when the crosshair is on bullseye!\n5 darts per player.`,
      solo: true,
      song: 5,
      init(game) {
        this.turnIdx = 0;
        this.scores = game.players.map(() => 0);
        this.nextTurn();
      },
      nextTurn() {
        this.dartsLeft = 5;
        this.crossAngle = 0;
        this.crossR = 200;
        this.throwing = null;
        this.lastScore = 0;
        this.endTimer = 0;
        this.dartPositions = [];
      },
      update(game, input) {
        this.input = input;
        if (this.endTimer > 0) {
          this.endTimer--;
          if (this.endTimer === 0) {
            this.turnIdx++;
            if (this.turnIdx >= game.players.length) {
              this.done = true;
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
            } else this.nextTurn();
          }
          return;
        }
        if (this.throwing) {
          this.throwing.t += 0.1;
          if (this.throwing.t >= 1) {
            // Score based on distance from center
            const cx = 480, cy = 360;
            const dist = Math.hypot(this.throwing.tx - cx, this.throwing.ty - cy);
            let pts = 0;
            if (dist < 16) pts = 50;
            else if (dist < 40) pts = 25;
            else if (dist < 80) pts = 15;
            else if (dist < 120) pts = 10;
            else if (dist < 160) pts = 5;
            else if (dist < 200) pts = 1;
            this.scores[this.turnIdx] += pts;
            this.lastScore = pts;
            this.dartPositions.push({ x: this.throwing.tx, y: this.throwing.ty, pts });
            this.throwing = null;
            Audio.sfx.pop();
            if (this.dartsLeft <= 0) this.endTimer = 120;
          }
          return;
        }

        // Crosshair moves in a circle, slows/speeds
        this.crossAngle += 0.05;
        this.crossR = 120 + Math.sin(this.crossAngle * 0.3) * 80;

        if (input.mouseClicked && this.dartsLeft > 0) {
          const cx = 480, cy = 360;
          const tx = cx + Math.cos(this.crossAngle) * this.crossR + (Math.random() - 0.5) * 20;
          const ty = cy + Math.sin(this.crossAngle) * this.crossR + (Math.random() - 0.5) * 20;
          this.throwing = { t: 0, tx, ty };
          this.dartsLeft--;
          Audio.sfx.shoot();
        }
      },
      render(ctx, game) {
        ctx.fillStyle = '#2a1810';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawWood(ctx, 0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        const cx = 480, cy = 360;
        GFX.drawDartboard(ctx, cx, cy, 220);

        if (!this.done) {
          GFX.drawText(ctx, `${game.players[this.turnIdx].name}'s Turn`, ctx.canvas.width / 2, 40, 24, '#fff');
          GFX.drawText(ctx, `Score: ${this.scores[this.turnIdx]}  Darts: ${this.dartsLeft}`, ctx.canvas.width / 2, 70, 18, '#ffcc66');
          if (this.lastScore > 0) GFX.drawText(ctx, `+${this.lastScore}`, cx, 100, 30, '#4ae040');

          // Existing darts
          for (const d of this.dartPositions) {
            ctx.fillStyle = '#303030';
            ctx.fillRect(d.x - 1, d.y - 16, 2, 16);
            ctx.fillStyle = '#e04040';
            ctx.fillRect(d.x - 4, d.y - 20, 8, 4);
          }

          if (this.throwing) {
            // Dart flying in
            const t = this.throwing.t;
            const sx = 480 + (1 - t) * (Math.random() - 0.5) * 40;
            const sy = 720 * (1 - t) * (1 - t) + this.throwing.ty * t;
            ctx.fillStyle = '#303030';
            ctx.fillRect(sx - 1, sy - 20, 2, 20);
            ctx.fillStyle = '#e04040';
            ctx.fillRect(sx - 4, sy - 24, 8, 4);
          } else if (this.dartsLeft > 0) {
            // Moving crosshair
            const chx = cx + Math.cos(this.crossAngle) * this.crossR;
            const chy = cy + Math.sin(this.crossAngle) * this.crossR;
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(chx, chy, 12, 0, Math.PI * 2);
            ctx.moveTo(chx - 16, chy); ctx.lineTo(chx + 16, chy);
            ctx.moveTo(chx, chy - 16); ctx.lineTo(chx, chy + 16);
            ctx.stroke();
          }

          if (this.endTimer > 0) {
            GFX.drawPanel(ctx, 260, 560, 440, 120, '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, `Total: ${this.scores[this.turnIdx]}`, 480, 620, 28, '#fff');
          }
        }
      }
    };
  }

  // ============================================================
  // 7. BIER PONG - solo, aim arc, hit cups
  // ============================================================
  function makeBeerPong() {
    return {
      name: 'BIER PONG',
      subtitle: 'Toss in the cups!',
      desc: `Click and drag to aim, release to throw!\n3 balls per player.`,
      solo: true,
      song: 6,
      init(game) {
        this.turnIdx = 0;
        this.scores = game.players.map(() => 0);
        this.nextTurn();
      },
      nextTurn() {
        this.ballsLeft = 3;
        this.ball = null;
        this.aiming = false;
        this.aimStart = null;
        this.cups = [
          { x: 680, y: 180, hit: false },
          { x: 760, y: 180, hit: false },
          { x: 840, y: 180, hit: false },
          { x: 720, y: 260, hit: false },
          { x: 800, y: 260, hit: false },
          { x: 760, y: 340, hit: false }
        ];
        this.endTimer = 0;
      },
      update(game, input) {
        this.input = input;
        if (this.endTimer > 0) {
          this.endTimer--;
          if (this.endTimer === 0) {
            this.turnIdx++;
            if (this.turnIdx >= game.players.length) {
              this.done = true;
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
            } else this.nextTurn();
          }
          return;
        }

        if (this.ball) {
          this.ball.vy += 0.35;
          this.ball.x += this.ball.vx;
          this.ball.y += this.ball.vy;
          // Check cups
          for (const cup of this.cups) {
            if (!cup.hit && Math.hypot(this.ball.x - cup.x, this.ball.y - cup.y) < 28 && this.ball.vy > 0) {
              cup.hit = true;
              this.scores[this.turnIdx]++;
              Audio.sfx.beer();
              this.ball = null;
              break;
            }
          }
          if (this.ball && this.ball.y > 700) {
            this.ball = null;
          }
          if (!this.ball && this.ballsLeft <= 0) this.endTimer = 120;
          return;
        }

        if (input.mouseDown && !this.aiming && this.ballsLeft > 0) {
          this.aiming = true;
          this.aimStart = { x: input.mouseX, y: input.mouseY };
        }
        if (!input.mouseDown && this.aiming) {
          const dx = this.aimStart.x - input.mouseX;
          const dy = this.aimStart.y - input.mouseY;
          this.ball = {
            x: 160, y: 560,
            vx: dx * 0.05,
            vy: dy * 0.08 - 4
          };
          this.ballsLeft--;
          this.aiming = false;
          Audio.sfx.shoot();
        }
      },
      render(ctx, game) {
        ctx.fillStyle = '#2a1810';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawWood(ctx, 0, 500, ctx.canvas.width, 220);

        if (!this.done) {
          GFX.drawText(ctx, `${game.players[this.turnIdx].name}'s Turn`, ctx.canvas.width / 2, 40, 24, '#fff');
          GFX.drawText(ctx, `Hit: ${this.scores[this.turnIdx]}  Balls: ${this.ballsLeft}`, ctx.canvas.width / 2, 70, 18, '#ffcc66');

          // Cups (far side)
          for (const cup of this.cups) {
            if (cup.hit) continue;
            ctx.fillStyle = '#e04040';
            ctx.beginPath();
            ctx.ellipse(cup.x, cup.y + 20, 22, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(cup.x - 22, cup.y - 20, 44, 40);
            ctx.fillStyle = '#b02020';
            ctx.fillRect(cup.x - 20, cup.y + 18, 40, 4);
            // Beer
            ctx.fillStyle = '#e4b040';
            ctx.beginPath();
            ctx.ellipse(cup.x, cup.y - 18, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Player side
          GFX.drawChar(ctx, 160, 620, GFX.PLAYER_COLORS[this.turnIdx]);

          // Ball
          if (this.ball) {
            ctx.fillStyle = '#f4f0e0';
            ctx.beginPath();
            ctx.arc(this.ball.x, this.ball.y, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(this.ball.x, 680, 10, 3, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          if (this.aiming) {
            // Arrow showing aim
            const input = this.input || { mouseX: 0, mouseY: 0 };
            ctx.strokeStyle = '#ffcc66';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(160, 560);
            const dx = this.aimStart.x - input.mouseX;
            const dy = this.aimStart.y - input.mouseY;
            ctx.lineTo(160 + dx, 560 + dy);
            ctx.stroke();
            // Power indicator
            const power = Math.min(100, Math.hypot(dx, dy));
            GFX.drawText(ctx, `Power: ${Math.floor(power)}`, 160, 640, 16, '#ffcc66');
          }

          if (this.endTimer > 0) {
            GFX.drawPanel(ctx, 260, 280, 440, 120, '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, `Cups: ${this.scores[this.turnIdx]}`, 480, 340, 28, '#fff');
          }
        }
      }
    };
  }

  // ============================================================
  // 8. FASS DODGE - all simultaneous, dodge barrels
  // ============================================================
  function makeDodge() {
    return {
      name: 'FASS DODGE',
      subtitle: 'Dodge the barrels!',
      desc: `Use your LEFT/RIGHT keys to dodge barrels!\nP1:[A/D] P2:[G/H] P3:[J/K] P4:[L/;]`,
      multi: true,
      song: 7,
      init(game) {
        this.positions = game.players.map((_, i) => 150 + i * 200);
        this.alive = game.players.map(() => true);
        this.barrels = [];
        this.timer = 0;
        this.done = false;
        this.winner = -1;
        this.endTimer = 0;
      },
      update(game, input) {
        this.input = input;
        if (this.endTimer > 0) {
          this.endTimer--;
          if (this.endTimer === 0) this.done = true;
          return;
        }
        this.timer++;
        // Player movement
        for (let i = 0; i < game.players.length; i++) {
          if (!this.alive[i]) continue;
          if (input.down.has(PLAYER_KEYS_LEFT[i])) this.positions[i] -= 5;
          if (input.down.has(PLAYER_KEYS_RIGHT[i])) this.positions[i] += 5;
          this.positions[i] = Math.max(30, Math.min(930, this.positions[i]));
        }
        // Spawn barrels
        const spawnRate = Math.max(10, 35 - Math.floor(this.timer / 60));
        if (this.timer % spawnRate === 0) {
          this.barrels.push({
            x: 50 + Math.random() * 860,
            y: -30,
            vy: 3 + Math.random() * 3 + this.timer / 300,
            rot: 0
          });
        }
        for (const b of this.barrels) {
          b.y += b.vy;
          b.rot += 0.1;
        }
        this.barrels = this.barrels.filter(b => b.y < 720);
        // Collision
        for (let i = 0; i < game.players.length; i++) {
          if (!this.alive[i]) continue;
          for (const b of this.barrels) {
            if (Math.abs(b.x - this.positions[i]) < 22 && Math.abs(b.y - 600) < 22) {
              this.alive[i] = false;
              Audio.sfx.oof();
              break;
            }
          }
        }

        const aliveCount = this.alive.filter(Boolean).length;
        if (aliveCount <= 1) {
          this.winner = this.alive.findIndex(Boolean);
          if (this.winner === -1) this.winner = 0;
          this.endTimer = 90;
        }
        if (this.timer > 1800) {
          // Survived — find max alive? all alive tie-break to P1
          this.winner = this.alive.findIndex(Boolean);
          if (this.winner === -1) this.winner = 0;
          this.endTimer = 90;
        }
      },
      render(ctx, game) {
        // Sky to ground gradient
        ctx.fillStyle = '#6a7ab0';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawGrass(ctx, 0, 620, ctx.canvas.width, 100);

        GFX.drawText(ctx, 'FASS DODGE!', ctx.canvas.width / 2, 40, 28, '#e4b040');
        GFX.drawText(ctx, `Time: ${Math.ceil((1800 - this.timer) / 60)}s`, ctx.canvas.width / 2, 70, 16, '#fff');

        // Barrels
        for (const b of this.barrels) {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          GFX.drawBarrel(ctx, 0, 0, 1);
          ctx.restore();
        }
        // Players
        for (let i = 0; i < game.players.length; i++) {
          if (this.alive[i]) {
            GFX.drawChar(ctx, this.positions[i], 600, GFX.PLAYER_COLORS[i]);
            GFX.drawText(ctx, game.players[i].name, this.positions[i], 660, 14, '#fff');
          } else {
            ctx.save();
            ctx.translate(this.positions[i], 620);
            ctx.rotate(Math.PI / 2);
            GFX.drawChar(ctx, 0, 0, GFX.PLAYER_COLORS[i]);
            ctx.restore();
            GFX.drawText(ctx, 'OUT', this.positions[i], 680, 14, '#e04040');
          }
        }
      }
    };
  }

  // ============================================================
  // 9. TAUZIEHEN - tug of war, everyone mashes
  // ============================================================
  function makeTug() {
    return {
      name: 'TAUZIEHEN',
      subtitle: 'Pull the knot!',
      desc: `Mash AND hold your key to pull the knot!\nP1:[A] P2:[G] P3:[J] P4:[L]\nFirst to pull the knot to their side wins!`,
      multi: true,
      song: 8,
      init(game) {
        // Position knot in center. For each player, they pull it toward their side.
        // Arrange players: top/right/bottom/left for 4 players
        this.n = game.players.length;
        this.knot = { x: 480, y: 360 };
        // Player anchor points
        if (this.n === 2) {
          this.anchors = [{ x: 80, y: 360 }, { x: 880, y: 360 }];
        } else if (this.n === 3) {
          this.anchors = [{ x: 80, y: 580 }, { x: 480, y: 80 }, { x: 880, y: 580 }];
        } else {
          this.anchors = [{ x: 80, y: 580 }, { x: 80, y: 140 }, { x: 880, y: 140 }, { x: 880, y: 580 }];
        }
        this.timer = 0;
        this.done = false;
        this.winner = -1;
        this.pullTimers = game.players.map(() => 0);
        this.endTimer = 0;
        this.winThreshold = 110; // loosened from 80
      },
      update(game, input) {
        this.input = input;
        if (this.endTimer > 0) {
          this.endTimer--;
          if (this.endTimer === 0) this.done = true;
          return;
        }
        this.timer++;
        // Each press = big burst; holding = steady pull
        for (let i = 0; i < this.n; i++) {
          const key = PLAYER_KEYS[i];
          let pullAmt = 0;
          if (input.pressed.has(key)) {
            pullAmt += 10;              // burst on initial press
            this.pullTimers[i] = 12;
            Audio.sfx.click();
          }
          if (input.down.has(key)) {
            pullAmt += 2.2;             // steady pull while held
            if (this.pullTimers[i] < 3) this.pullTimers[i] = 3;
          }
          if (pullAmt > 0) {
            const dx = this.anchors[i].x - this.knot.x;
            const dy = this.anchors[i].y - this.knot.y;
            const len = Math.hypot(dx, dy) || 1;
            this.knot.x += (dx / len) * pullAmt;
            this.knot.y += (dy / len) * pullAmt;
          }
          if (this.pullTimers[i] > 0) this.pullTimers[i]--;
        }
        // Center tension — very gentle return toward center
        const cdx = 480 - this.knot.x;
        const cdy = 360 - this.knot.y;
        this.knot.x += cdx * 0.0008;
        this.knot.y += cdy * 0.0008;

        // Check if knot near an anchor
        for (let i = 0; i < this.n; i++) {
          if (Math.hypot(this.knot.x - this.anchors[i].x, this.knot.y - this.anchors[i].y) < this.winThreshold) {
            this.winner = i;
            this.endTimer = 90;
            Audio.sfx.horn();
            return;
          }
        }
      },
      render(ctx, game) {
        GFX.drawGrass(ctx, 0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawText(ctx, 'TAUZIEHEN!', ctx.canvas.width / 2, 40, 28, '#e4b040');

        // Rope from each player to knot
        ctx.strokeStyle = '#8a5020';
        ctx.lineWidth = 6;
        for (let i = 0; i < this.n; i++) {
          ctx.beginPath();
          ctx.moveTo(this.anchors[i].x, this.anchors[i].y);
          ctx.lineTo(this.knot.x, this.knot.y);
          ctx.stroke();
        }
        // Rope texture
        ctx.strokeStyle = '#6a3810';
        ctx.lineWidth = 2;
        for (let i = 0; i < this.n; i++) {
          ctx.beginPath();
          ctx.moveTo(this.anchors[i].x, this.anchors[i].y);
          ctx.lineTo(this.knot.x, this.knot.y);
          ctx.stroke();
        }

        // Knot
        ctx.fillStyle = '#a06030';
        ctx.beginPath();
        ctx.arc(this.knot.x, this.knot.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e4b040';
        ctx.beginPath();
        ctx.arc(this.knot.x, this.knot.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Players at anchors
        for (let i = 0; i < this.n; i++) {
          const a = this.anchors[i];
          // Pull animation: slight tug
          let dx = 0, dy = 0;
          if (this.pullTimers[i] > 0) {
            const toKnot = Math.atan2(this.knot.y - a.y, this.knot.x - a.x);
            dx = Math.cos(toKnot) * 6;
            dy = Math.sin(toKnot) * 6;
          }
          // Highlight target zone
          ctx.fillStyle = `rgba(255,204,100,${0.1 + this.pullTimers[i] * 0.03})`;
          ctx.beginPath();
          ctx.arc(a.x, a.y, this.winThreshold, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffcc66';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(a.x, a.y, this.winThreshold, 0, Math.PI * 2);
          ctx.stroke();

          GFX.drawChar(ctx, a.x + dx, a.y + dy, GFX.PLAYER_COLORS[i]);
          GFX.drawText(ctx, `${game.players[i].name} [${PLAYER_KEYS[i].toUpperCase()}]`, a.x, a.y + 40, 14, '#fff');
        }
      }
    };
  }

  // ============================================================
  // 10. KUCKUCK SCHIESSEN - whack-a-mole style, solo turns
  // ============================================================
  function makeCuckoo() {
    return {
      name: 'KUCKUCK SCHIESSEN',
      subtitle: 'Shoot cuckoos!',
      desc: `Click the cuckoos when they pop up!\nMiss = penalty.`,
      solo: true,
      song: 9,
      init(game) {
        this.turnIdx = 0;
        this.scores = game.players.map(() => 0);
        this.nextTurn();
      },
      nextTurn() {
        this.holes = [];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            this.holes.push({ x: 160 + c * 180, y: 220 + r * 140, up: false, upT: 0, cuckoo: true });
          }
        }
        this.timer = 0;
        this.turnDuration = 600;
        this.endTimer = 0;
      },
      update(game, input) {
        this.input = input;
        if (this.endTimer > 0) {
          this.endTimer--;
          if (this.endTimer === 0) {
            this.turnIdx++;
            if (this.turnIdx >= game.players.length) {
              this.done = true;
              let best = -1, maxS = -1;
              for (let i = 0; i < this.scores.length; i++) {
                if (this.scores[i] > maxS) { maxS = this.scores[i]; best = i; }
              }
              this.winner = best;
            } else this.nextTurn();
          }
          return;
        }
        this.timer++;
        if (this.timer % 20 === 0) {
          // Pop random hole
          const candidates = this.holes.filter(h => !h.up);
          if (candidates.length > 0) {
            const h = candidates[Math.floor(Math.random() * candidates.length)];
            h.up = true;
            h.upT = 60 + Math.random() * 40;
            h.cuckoo = Math.random() > 0.2;
          }
        }
        for (const h of this.holes) {
          if (h.up) {
            h.upT--;
            if (h.upT <= 0) h.up = false;
          }
        }
        if (input.mouseClicked) {
          let hit = false;
          for (const h of this.holes) {
            if (h.up && Math.hypot(input.mouseX - h.x, input.mouseY - (h.y - 20)) < 35) {
              if (h.cuckoo) {
                this.scores[this.turnIdx]++;
                Audio.sfx.shoot();
              } else {
                this.scores[this.turnIdx] = Math.max(0, this.scores[this.turnIdx] - 2);
                Audio.sfx.oof();
              }
              h.up = false;
              hit = true;
              break;
            }
          }
          if (!hit) Audio.sfx.beep(200, 0.05, 'square', 0.1);
        }
        if (this.timer >= this.turnDuration) this.endTimer = 90;
      },
      render(ctx, game) {
        ctx.fillStyle = '#2a4a20';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        GFX.drawGrass(ctx, 0, 0, ctx.canvas.width, ctx.canvas.height);

        if (!this.done) {
          GFX.drawText(ctx, `${game.players[this.turnIdx].name}'s Turn`, ctx.canvas.width / 2, 40, 24, '#fff');
          GFX.drawText(ctx, `Score: ${this.scores[this.turnIdx]}  Time: ${Math.ceil((this.turnDuration - this.timer) / 60)}s`, ctx.canvas.width / 2, 70, 18, '#ffcc66');

          // Holes
          for (const h of this.holes) {
            ctx.fillStyle = '#1a0808';
            ctx.beginPath();
            ctx.ellipse(h.x, h.y, 40, 15, 0, 0, Math.PI * 2);
            ctx.fill();
            if (h.up) {
              // Cuckoo or hat (bad)
              if (h.cuckoo) {
                // Bird
                ctx.fillStyle = '#8a5020';
                ctx.fillRect(h.x - 20, h.y - 40, 40, 40);
                ctx.fillStyle = '#e4b040';
                ctx.fillRect(h.x + 8, h.y - 30, 10, 4);
                ctx.fillStyle = '#000';
                ctx.fillRect(h.x - 10, h.y - 30, 4, 4);
                ctx.fillRect(h.x + 2, h.y - 30, 4, 4);
                ctx.fillStyle = '#e04040';
                ctx.fillRect(h.x - 8, h.y - 12, 16, 6);
              } else {
                // Policeman (penalty) - blue
                ctx.fillStyle = '#2030a0';
                ctx.fillRect(h.x - 16, h.y - 40, 32, 40);
                ctx.fillStyle = '#303080';
                ctx.fillRect(h.x - 14, h.y - 46, 28, 8);
                ctx.fillStyle = '#fff';
                ctx.fillRect(h.x - 2, h.y - 44, 4, 4);
                ctx.fillStyle = '#f4c48d';
                ctx.fillRect(h.x - 8, h.y - 38, 16, 8);
              }
            }
          }

          // Crosshair
          const input = this.input || { mouseX: 0, mouseY: 0 };
          const mx = input.mouseX, my = input.mouseY;
          ctx.strokeStyle = '#e04040';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(mx, my, 14, 0, Math.PI * 2);
          ctx.moveTo(mx - 20, my); ctx.lineTo(mx - 6, my);
          ctx.moveTo(mx + 6, my); ctx.lineTo(mx + 20, my);
          ctx.moveTo(mx, my - 20); ctx.lineTo(mx, my - 6);
          ctx.moveTo(mx, my + 6); ctx.lineTo(mx, my + 20);
          ctx.stroke();

          if (this.endTimer > 0) {
            GFX.drawPanel(ctx, 260, 280, 440, 120, '#2a1810', '#f4e4a4');
            GFX.drawText(ctx, `Hit: ${this.scores[this.turnIdx]}`, 480, 340, 28, '#fff');
          }
        }
      }
    };
  }

  const all = [
    makeStein, makeChug, makePretzel, makeSausage, makeMemory,
    makeDarts, makeBeerPong, makeDodge, makeTug, makeCuckoo
  ];

  return {
    all,
    create(idx) { return all[idx](); },
    count: all.length
  };
})();
