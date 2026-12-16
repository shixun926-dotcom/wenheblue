// entities.js — Strolling Traveler Character + 10-Visitor Multiplayer Presence Architecture

import { WORLD_WIDTH } from './world.js';
import { rgb } from './sky.js';

export const MAX_VISITORS = 10;

// Clean anime-inspired character renderer (shared by local player & remote/demo visitors)
export function drawTraveler(ctx, traveler, screenX, groundY, timeSec, skyState, isLocal = false) {
  const { facing, walkCycle, speed, sitting, gazing, coatColor, scarfColor, hairColor, name, bubble } = traveler;
  const moveFactor = Math.min(1, Math.abs(speed) / 90);
  const bob = sitting ? 0 : Math.abs(Math.sin(walkCycle)) * 2.6 * moveFactor;
  const footY = sitting ? groundY - 6 : groundY + 4;
  const baseY = footY - bob;

  ctx.save();
  ctx.translate(screenX, baseY);

  // Soft ground contact shadow
  ctx.fillStyle = `rgba(16, 22, 36, ${0.22 + 0.14 * skyState.ambientLight})`;
  ctx.beginPath();
  ctx.ellipse(0, sitting ? 6 : 1, 12, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(facing, 1);

  const dim = 0.44 + 0.56 * skyState.ambientLight;
  const tint = (c) => rgb([Math.round(c[0] * dim), Math.round(c[1] * dim), Math.round(c[2] * dim)]);

  // Legs
  ctx.strokeStyle = tint([48, 54, 68]);
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  if (sitting) {
    // Sitting legs gently resting forward
    ctx.beginPath();
    ctx.moveTo(-2, -16);
    ctx.lineTo(6, -12);
    ctx.lineTo(8, -1);
    ctx.moveTo(2, -16);
    ctx.lineTo(10, -12);
    ctx.lineTo(12, -1);
    ctx.stroke();
  } else {
    const stride = Math.sin(walkCycle) * 7.5 * moveFactor;
    ctx.beginPath();
    ctx.moveTo(-1, -18);
    ctx.lineTo(-stride, -1);
    ctx.moveTo(1, -18);
    ctx.lineTo(stride, -1);
    ctx.stroke();
  }

  // Flowing coat / silhouette torso
  ctx.fillStyle = tint(coatColor);
  ctx.beginPath();
  ctx.moveTo(-6, -38);
  ctx.lineTo(6, -38);
  ctx.lineTo(9 + moveFactor * 2, -14);
  ctx.lineTo(-9 - moveFactor * 1.5, -14);
  ctx.closePath();
  ctx.fill();

  // Subtle rim highlight from sky on the coat shoulder
  ctx.strokeStyle = rgb(skyState.horizon, 0.35);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, -38);
  ctx.lineTo(5, -38);
  ctx.stroke();

  // Flowing scarf tail fluttering gently in the sea breeze
  const breeze = Math.sin(timeSec * 3.4 + screenX * 0.02) * 3.5 + moveFactor * 5;
  ctx.strokeStyle = tint(scarfColor);
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-1, -36);
  ctx.quadraticCurveTo(-9 - breeze * 0.6, -32 + Math.cos(timeSec * 2.8) * 1.8, -14 - breeze, -24);
  ctx.stroke();

  // Scarf collar
  ctx.fillStyle = tint(scarfColor);
  ctx.fillRect(-5.5, -38.5, 11, 3.8);

  // Head (gently tilted up when gazing at the sky or sitting!)
  const headTilt = sitting || gazing ? -0.22 : 0;
  ctx.save();
  ctx.translate(0, -45);
  ctx.rotate(headTilt);

  // Face
  ctx.fillStyle = tint([248, 228, 212]);
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.fill();

  // Minimalist Japanese hair silhouette
  ctx.fillStyle = tint(hairColor);
  ctx.beginPath();
  ctx.arc(-0.8, -1.2, 6.6, Math.PI * 0.88, Math.PI * 2.15);
  ctx.lineTo(5.8, 1.2);
  ctx.quadraticCurveTo(0, -2.5, -6.5, 2.8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  ctx.restore();

  // Subtle name tag for co-strollers (not shown on local player to keep immersion clean)
  if (!isLocal && name) {
    ctx.font = '11px "Noto Sans SC", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillText(name, 0, -60);
  }

  // Soft poetic floating bubble (emoji or short thought)
  if (bubble && bubble.alpha > 0.02) {
    const by = -68 - (1 - bubble.alpha) * 10;
    ctx.save();
    ctx.globalAlpha = bubble.alpha;
    ctx.font = '12px "Noto Sans SC", "Noto Sans JP", sans-serif';
    const textW = Math.max(26, ctx.measureText(bubble.text).width + 18);
    const pillH = 24;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.roundRect(-textW * 0.5, by - pillH, textW, pillH, 12);
    ctx.fill();

    ctx.fillStyle = '#2d3748';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubble.text, 0, by - pillH * 0.5 + 0.5);
    ctx.restore();
  }

  ctx.restore();
}

export class Player {
  constructor(startX = 640) {
    this.x = startX;
    this.vx = 0;
    this.facing = 1;
    this.walkCycle = 0;
    this.speed = 0;
    this.sitting = false;
    this.gazing = false;
    this.idleTimer = 0;
    this.targetX = null; // For click-to-walk

    this.coatColor = [234, 228, 218]; // Warm ivory Japanese trench coat
    this.scarfColor = [194, 92, 96];  // Soft muted vermilion scarf
    this.hairColor = [44, 48, 62];
    this.name = '我';
    this.bubble = null;
  }

  say(text, duration = 3.2) {
    this.bubble = { text, timer: duration, maxDuration: duration, alpha: 1 };
  }

  update(dt, input, onStep) {
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    if (moveDir !== 0) {
      this.targetX = null;
      this.sitting = false;
    } else if (this.targetX !== null) {
      const diff = this.targetX - this.x;
      if (Math.abs(diff) < 10) {
        this.targetX = null;
      } else {
        moveDir = Math.sign(diff);
        this.sitting = false;
      }
    }

    const maxSpeed = input.sprint ? 168 : 96;
    const targetVx = moveDir * maxSpeed;
    const accel = moveDir !== 0 ? 7.5 : 9.0;
    this.vx += (targetVx - this.vx) * Math.min(1, accel * dt);
    if (Math.abs(this.vx) < 1.5 && moveDir === 0) this.vx = 0;

    this.x = Math.max(90, Math.min(WORLD_WIDTH - 90, this.x + this.vx * dt));
    this.speed = this.vx;

    if (Math.abs(this.vx) > 4) {
      this.facing = Math.sign(this.vx);
      const prevSin = Math.sin(this.walkCycle);
      this.walkCycle += dt * (Math.abs(this.vx) * 0.085);
      const curSin = Math.sin(this.walkCycle);
      if (prevSin < 0 && curSin >= 0 && onStep) onStep();
      this.idleTimer = 0;
      this.gazing = false;
    } else {
      this.idleTimer += dt;
      // Gently look up at the sky after standing still for 1.8s
      if (this.idleTimer > 1.8) this.gazing = true;
    }

    if (this.bubble) {
      this.bubble.timer -= dt;
      this.bubble.alpha = Math.min(1, this.bubble.timer / 0.6);
      if (this.bubble.timer <= 0) this.bubble = null;
    }
  }
}

// =============================================================================
// 10-Visitor Multiplayer Presence Manager (Demo AI Co-Strollers + Future WS Hook)
// =============================================================================
// When integrating into the real Spring Boot website:
//   visitorManager.connectWebSocket('wss://your-site/ws/sora-stroll', { nickname })
// The room enforces MAX_VISITORS = 10 concurrent visitors.

export class VisitorManager {
  constructor() {
    this.maxVisitors = MAX_VISITORS;
    this.demoMode = true;
    this.ws = null;
    this.visitors = new Map();
    this._seedDemoVisitors();
  }

  _seedDemoVisitors() {
    const demoProfiles = [
      {
        id: 'demo-1',
        name: '星野',
        x: 1380,
        targetX: 1620,
        facing: 1,
        walkCycle: 0,
        speed: 0,
        sitting: false,
        gazing: false,
        pauseTimer: 2.5,
        coatColor: [116, 138, 168],
        scarfColor: [236, 220, 186],
        hairColor: [38, 42, 54],
        bubble: null,
        thoughts: ['☁️', '今天的云真温柔', '✨', '微风好舒服']
      },
      {
        id: 'demo-2',
        name: '青葉',
        x: 2490,
        targetX: 2490,
        facing: -1,
        walkCycle: 0,
        speed: 0,
        sitting: true,
        gazing: true,
        pauseTimer: 12,
        coatColor: [158, 174, 156],
        scarfColor: [224, 152, 146],
        hairColor: [58, 46, 44],
        bubble: null,
        thoughts: ['🌸', '天空的颜色变了呢', '🌙', '静静发会儿呆']
      }
    ];
    for (const p of demoProfiles) {
      this.visitors.set(p.id, p);
    }
  }

  setDemoMode(enabled) {
    this.demoMode = enabled;
    if (enabled && this.visitors.size === 0) {
      this._seedDemoVisitors();
    } else if (!enabled && !this.ws) {
      this.visitors.clear();
    }
  }

  getOnlineCount() {
    // 1 (local player) + active remote/demo visitors, capped at MAX_VISITORS
    return Math.min(this.maxVisitors, 1 + this.visitors.size);
  }

  // Ready-to-wire WebSocket hook for Spring Boot backend (max 10 players)
  connectWebSocket(url, profile = {}) {
    this.demoMode = false;
    this.visitors.clear();
    this.ws = new WebSocket(url);
    this.ws.addEventListener('open', () => {
      this.ws.send(JSON.stringify({ type: 'join', maxVisitors: this.maxVisitors, ...profile }));
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'room_state' && Array.isArray(msg.visitors)) {
        for (const v of msg.visitors.slice(0, this.maxVisitors - 1)) {
          this.visitors.set(v.id, v);
        }
      } else if (msg.type === 'visitor_update') {
        if (this.visitors.size < this.maxVisitors - 1 || this.visitors.has(msg.id)) {
          this.visitors.set(msg.id, { ...(this.visitors.get(msg.id) || {}), ...msg });
        }
      } else if (msg.type === 'visitor_leave') {
        this.visitors.delete(msg.id);
      }
    });
  }

  broadcastLocalState(player) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        type: 'state',
        x: Math.round(player.x),
        facing: player.facing,
        sitting: player.sitting,
        gazing: player.gazing,
        bubble: player.bubble ? player.bubble.text : null
      })
    );
  }

  update(dt) {
    if (!this.demoMode) return;
    for (const v of this.visitors.values()) {
      if (v.bubble) {
        v.bubble.timer -= dt;
        v.bubble.alpha = Math.min(1, v.bubble.timer / 0.6);
        if (v.bubble.timer <= 0) v.bubble = null;
      }

      if (v.pauseTimer > 0) {
        v.pauseTimer -= dt;
        v.speed *= 0.85;
        v.gazing = true;
        if (Math.random() < dt * 0.09 && !v.bubble) {
          const text = v.thoughts[Math.floor(Math.random() * v.thoughts.length)];
          v.bubble = { text, timer: 3.4, alpha: 1 };
        }
        if (v.pauseTimer <= 0) {
          v.sitting = false;
          v.gazing = false;
          // Pick a pleasant new stroll destination
          const spots = [560, 1080, 1480, 2040, 2490, 2980];
          v.targetX = spots[Math.floor(Math.random() * spots.length)] + (Math.random() - 0.5) * 140;
        }
      } else {
        const diff = v.targetX - v.x;
        if (Math.abs(diff) < 12) {
          v.speed = 0;
          v.pauseTimer = 5 + Math.random() * 8;
          // Sit if near a bench
          if (Math.abs(v.x - 560) < 35 || Math.abs(v.x - 2490) < 35) {
            v.sitting = true;
          }
        } else {
          const dir = Math.sign(diff);
          v.facing = dir;
          v.speed = dir * 56;
          v.x += v.speed * dt;
          v.walkCycle += dt * 4.8;
        }
      }
    }
  }

  render(ctx, cameraX, groundY, timeSec, skyState) {
    for (const v of this.visitors.values()) {
      const sx = v.x - cameraX;
      if (sx < -80 || sx > ctx.canvas.width + 80) continue;
      drawTraveler(ctx, v, sx, groundY, timeSec, skyState, false);
    }
  }
}
