// world.js — Minimalist Exquisite Japanese Coastal-Hillside Street Renderer
// Multi-layer parallax: distant Fuji & mountains, shimmering sea, passing commuter train,
// and a clean Japanese promenade with torii gate, kissaten cafe, vending machine, bus stop,
// benches, sakura trees, utility poles with catenary wires, and warm twilight lighting.

import { rgb } from './sky.js';

export const WORLD_WIDTH = 3600;

function mixRGB(base, tint, amount) {
  return [
    Math.round(base[0] + (tint[0] - base[0]) * amount),
    Math.round(base[1] + (tint[1] - base[1]) * amount),
    Math.round(base[2] + (tint[2] - base[2]) * amount)
  ];
}

function shadeRGB(c, ambient, fogColor, fogStrength = 0.25) {
  const lit = [
    c[0] * (0.28 + 0.72 * ambient),
    c[1] * (0.28 + 0.72 * ambient),
    c[2] * (0.34 + 0.66 * ambient)
  ];
  return mixRGB(lit, fogColor, fogStrength);
}

export class WorldRenderer {
  constructor() {
    // Interactive spots along the street
    this.interactables = [
      { id: 'bench-sea', type: 'bench', x: 560, label: '海滨长椅', action: '坐下看海与天空' },
      { id: 'vending', type: 'vending', x: 1125, label: '自动贩卖机', action: '买一罐冰镇弹珠汽水' },
      { id: 'cafe', type: 'cafe', x: 1510, label: '喫茶 そら', action: '闻一闻手冲咖啡香' },
      { id: 'torii', type: 'torii', x: 2040, label: '高台神社鸟居', action: '驻足祈愿' },
      { id: 'bench-sakura', type: 'bench', x: 2490, label: '樱花树下长椅', action: '坐下赏樱看云' },
      { id: 'busstop', type: 'busstop', x: 3030, label: '海見町 バス停', action: '在车站静候微风' }
    ];

    // Commuter train (Enoden-inspired) gliding along distant viaduct
    this.train = {
      x: -500,
      speed: 78,
      dir: 1,
      waitTimer: 3
    };

    // Drifting sakura petals
    this.petals = [];
    for (let i = 0; i < 42; i++) {
      this.petals.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * 600,
        vx: -14 - Math.random() * 18,
        vy: 14 + Math.random() * 16,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.5,
        size: 2.5 + Math.random() * 2.5,
        swayPhase: Math.random() * Math.PI * 2
      });
    }

    // Gentle fireflies / warm night motes
    this.fireflies = [];
    for (let i = 0; i < 28; i++) {
      this.fireflies.push({
        x: 200 + Math.random() * (WORLD_WIDTH - 400),
        yOffset: 18 + Math.random() * 120,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.1
      });
    }

    // Utility poles along the street
    this.poles = [240, 740, 1260, 1780, 2300, 2820, 3340];

    // Streetlamps
    this.lamps = [420, 960, 1410, 1890, 2390, 2890, 3260];

    // Sakura trees
    this.sakuraTrees = [
      { x: 310, scale: 1.05, seed: 1 },
      { x: 785, scale: 0.88, seed: 2 },
      { x: 1850, scale: 1.15, seed: 3 },
      { x: 2430, scale: 1.18, seed: 4 },
      { x: 2630, scale: 0.92, seed: 5 },
      { x: 3320, scale: 1.02, seed: 6 }
    ];
  }

  update(dt, timeSec) {
    // Update distant train
    if (this.train.waitTimer > 0) {
      this.train.waitTimer -= dt;
    } else {
      this.train.x += this.train.speed * this.train.dir * dt;
      if (this.train.dir === 1 && this.train.x > 2800) {
        this.train.dir = -1;
        this.train.waitTimer = 9 + Math.random() * 8;
      } else if (this.train.dir === -1 && this.train.x < -600) {
        this.train.dir = 1;
        this.train.waitTimer = 10 + Math.random() * 9;
      }
    }

    // Update drifting sakura petals
    for (const p of this.petals) {
      p.x += (p.vx + Math.sin(timeSec * 1.2 + p.swayPhase) * 10) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.y > 760) {
        p.y = -20;
        p.x = Math.random() * WORLD_WIDTH;
      }
      if (p.x < -40) p.x = WORLD_WIDTH + 40;
    }
  }

  renderBackground(ctx, w, h, horizonY, groundY, cameraX, timeSec, skyState, cel) {
    // 1. Distant Sea / Bay shimmering beneath the horizon
    const seaTop = horizonY;
    const seaBottom = groundY - 40;
    if (seaBottom > seaTop) {
      const seaGrad = ctx.createLinearGradient(0, seaTop, 0, seaBottom);
      const seaFar = mixRGB(skyState.horizon, [38, 66, 110], 0.36);
      const seaNear = mixRGB(skyState.upper, [24, 48, 88], 0.52);
      seaGrad.addColorStop(0, rgb(seaFar));
      seaGrad.addColorStop(1, rgb(seaNear));
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, seaTop, w, seaBottom - seaTop + 8);

      // Sun/Moon water shimmer path
      const refX = cel.sunVisible ? cel.sunX : cel.moonX;
      const shimmerAlpha = cel.sunVisible
        ? 0.25 + 0.35 * (1 - skyState.starAlpha)
        : 0.22 * skyState.starAlpha;
      const shimmerColor = cel.sunVisible ? skyState.glow : [225, 238, 255];
      if (shimmerAlpha > 0.04) {
        for (let i = 0; i < 16; i++) {
          const frac = i / 16;
          const sy = seaTop + 4 + frac * (seaBottom - seaTop - 8);
          const sw = 18 + frac * 110 + Math.sin(timeSec * 2.2 + i * 1.7) * 14;
          const ox = Math.sin(timeSec * 1.5 + i * 2.3) * (6 + frac * 14);
          ctx.fillStyle = rgb(shimmerColor, shimmerAlpha * (1 - frac * 0.55));
          ctx.fillRect(refX - sw * 0.5 + ox, sy, sw, 1.8 + frac * 1.4);
        }
      }
    }

    // 2. Distant Mount Fuji & layered mountain silhouettes (Parallax 0.06)
    this._drawDistantMountains(ctx, w, horizonY, cameraX, skyState);

    // 3. Mid-distance coastal town & railway viaduct + passing train (Parallax 0.18)
    this._drawDistantTownAndTrain(ctx, w, horizonY, groundY, cameraX, skyState);

    // 4. Soft hillside backdrop behind the street (Parallax 0.42)
    this._drawMidHills(ctx, w, groundY, cameraX, skyState);

    // 5. Seaside retaining wall & white Japanese guardrail along open ocean stretches
    this._drawSeasideGuardrail(ctx, w, groundY, cameraX, skyState);

    // 6. Main Street Landmarks (Parallax 1.0)
    this._drawUtilityPolesAndWires(ctx, w, groundY, cameraX, skyState);
    this._drawBuildingsAndLandmarks(ctx, w, groundY, cameraX, timeSec, skyState);
    this._drawSakuraTrees(ctx, w, groundY, cameraX, timeSec, skyState);
    this._drawBenchesAndProps(ctx, w, groundY, cameraX, skyState);
    this._drawStreetlamps(ctx, w, groundY, cameraX, skyState);

    // 7. Sidewalk & Street Asphalt with subtle sky reflection
    this._drawRoadAndSidewalk(ctx, w, h, groundY, cameraX, skyState);
  }

  renderForeground(ctx, w, h, groundY, cameraX, timeSec, skyState) {
    // Soft volumetric glow from streetlamps & vending machine over characters
    for (const lx of this.lamps) {
      const sx = lx - cameraX;
      if (sx < -160 || sx > w + 160) continue;
      if (skyState.lampStrength > 0.08) {
        const py = groundY - 126;
        const cone = ctx.createRadialGradient(sx, py + 8, 4, sx, py + 58, 128);
        cone.addColorStop(0, `rgba(255, 224, 154, ${0.22 * skyState.lampStrength})`);
        cone.addColorStop(0.5, `rgba(255, 206, 128, ${0.09 * skyState.lampStrength})`);
        cone.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.arc(sx, py + 58, 128, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Drifting sakura petals
    const petalColor = mixRGB([255, 214, 226], skyState.cloudLight, 0.35);
    ctx.fillStyle = rgb(petalColor, 0.78);
    for (const p of this.petals) {
      const sx = p.x - cameraX;
      if (sx < -30 || sx > w + 30) continue;
      ctx.save();
      ctx.translate(sx, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fireflies / warm floating motes at twilight & night
    if (skyState.lampStrength > 0.35) {
      for (const f of this.fireflies) {
        const sx = f.x - cameraX + Math.sin(timeSec * f.speed + f.phase) * 14;
        if (sx < -20 || sx > w + 20) continue;
        const sy = groundY - f.yOffset + Math.cos(timeSec * f.speed * 0.8 + f.phase) * 9;
        const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(timeSec * 2.4 + f.phase));
        const a = pulse * skyState.lampStrength * 0.75;
        ctx.fillStyle = `rgba(255, 236, 168, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawDistantMountains(ctx, w, horizonY, cameraX, skyState) {
    const px = cameraX * 0.05;

    // Far iconic Mount Fuji silhouette on the left-center horizon
    const fujiX = w * 0.32 - px * 0.55;
    const fujiColor = mixRGB(skyState.upper, skyState.horizon, 0.55);
    ctx.fillStyle = rgb(fujiColor, 0.65);
    ctx.beginPath();
    ctx.moveTo(fujiX - 240, horizonY + 2);
    ctx.quadraticCurveTo(fujiX - 88, horizonY - 22, fujiX - 26, horizonY - 92);
    ctx.lineTo(fujiX + 26, horizonY - 92);
    ctx.quadraticCurveTo(fujiX + 88, horizonY - 22, fujiX + 240, horizonY + 2);
    ctx.closePath();
    ctx.fill();

    // Soft snow cap on Fuji
    const snowColor = mixRGB([255, 255, 255], skyState.cloudLight, 0.6);
    ctx.fillStyle = rgb(snowColor, 0.58 * (0.45 + 0.55 * skyState.ambientLight));
    ctx.beginPath();
    ctx.moveTo(fujiX - 26, horizonY - 92);
    ctx.lineTo(fujiX + 26, horizonY - 92);
    ctx.lineTo(fujiX + 54, horizonY - 62);
    ctx.lineTo(fujiX + 22, horizonY - 70);
    ctx.lineTo(fujiX, horizonY - 58);
    ctx.lineTo(fujiX - 20, horizonY - 71);
    ctx.lineTo(fujiX - 52, horizonY - 62);
    ctx.closePath();
    ctx.fill();

    // Distant coastal peninsula ridge (right side)
    const ridgeColor = mixRGB(skyState.upper, skyState.fogColor, 0.48);
    ctx.fillStyle = rgb(ridgeColor, 0.62);
    ctx.beginPath();
    ctx.moveTo(w * 0.52 - px, horizonY + 2);
    ctx.quadraticCurveTo(w * 0.68 - px, horizonY - 46, w * 0.84 - px, horizonY - 28);
    ctx.quadraticCurveTo(w * 0.98 - px, horizonY - 52, w * 1.25 - px, horizonY + 2);
    ctx.closePath();
    ctx.fill();
  }

  _drawDistantTownAndTrain(ctx, w, horizonY, groundY, cameraX, skyState) {
    const px = cameraX * 0.18;
    const viaductY = horizonY + (groundY - horizonY) * 0.44;
    const silhouette = shadeRGB([66, 82, 114], skyState.ambientLight, skyState.fogColor, 0.52);

    // Viaduct concrete beam & arches
    ctx.fillStyle = rgb(silhouette, 0.72);
    ctx.fillRect(0, viaductY, w, 6);
    for (let x = -((px % 68) + 68) % 68; x < w + 68; x += 68) {
      ctx.fillRect(x, viaductY + 6, 7, groundY - viaductY);
    }

    // Passing Japanese Commuter Train (3 cars, pastel mint/cream Enoden palette)
    const tx = this.train.x - px;
    if (tx > -320 && tx < w + 320) {
      const carW = 68;
      const carH = 17;
      const gap = 4;
      for (let i = 0; i < 3; i++) {
        const cx = tx + i * (carW + gap);
        const bodyTop = shadeRGB([236, 232, 212], skyState.ambientLight, skyState.fogColor, 0.35);
        const bodyBot = shadeRGB([76, 132, 108], skyState.ambientLight, skyState.fogColor, 0.35);
        ctx.fillStyle = rgb(bodyTop);
        ctx.fillRect(cx, viaductY - carH, carW, carH * 0.55);
        ctx.fillStyle = rgb(bodyBot);
        ctx.fillRect(cx, viaductY - carH * 0.45, carW, carH * 0.45);

        // Train windows (glowing warm yellow at dusk/night!)
        const winColor =
          skyState.lampStrength > 0.25
            ? `rgba(255, 224, 152, ${0.45 + 0.55 * skyState.lampStrength})`
            : 'rgba(180, 214, 240, 0.65)';
        ctx.fillStyle = winColor;
        for (let k = 0; k < 5; k++) {
          ctx.fillRect(cx + 6 + k * 12, viaductY - carH + 3.5, 8, 5.5);
        }
      }
      // Subtle headlight at night
      if (skyState.lampStrength > 0.3) {
        const frontX = this.train.dir === 1 ? tx + 3 * (carW + gap) - 4 : tx;
        const beam = ctx.createRadialGradient(frontX, viaductY - 7, 1, frontX, viaductY - 7, 36);
        beam.addColorStop(0, `rgba(255, 242, 195, ${0.65 * skyState.lampStrength})`);
        beam.addColorStop(1, 'rgba(255, 242, 195, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.arc(frontX, viaductY - 7, 36, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawMidHills(ctx, w, groundY, cameraX, skyState) {
    const px = cameraX * 0.42;
    const hillColor = shadeRGB([78, 102, 96], skyState.ambientLight, skyState.fogColor, 0.46);
    ctx.fillStyle = rgb(hillColor, 0.82);

    // Gentle green coastal hills behind the town section (middle-right of the stroll)
    ctx.beginPath();
    ctx.moveTo(460 - px, groundY);
    ctx.quadraticCurveTo(720 - px, groundY - 92, 1020 - px, groundY - 56);
    ctx.quadraticCurveTo(1260 - px, groundY - 122, 1580 - px, groundY - 48);
    ctx.quadraticCurveTo(1820 - px, groundY - 82, 2120 - px, groundY);
    ctx.closePath();
    ctx.fill();
  }

  _drawSeasideGuardrail(ctx, w, groundY, cameraX, skyState) {
    const railColor = shadeRGB([236, 238, 242], skyState.ambientLight, skyState.fogColor, 0.22);
    const wallColor = shadeRGB([184, 190, 198], skyState.ambientLight, skyState.fogColor, 0.26);

    // Low concrete promenade curb along the whole seafront
    ctx.fillStyle = rgb(wallColor);
    ctx.fillRect(0, groundY - 18, w, 18);

    // Classic white Japanese seaside guardrail
    ctx.fillStyle = rgb(railColor);
    ctx.fillRect(0, groundY - 36, w, 5);
    ctx.fillRect(0, groundY - 26, w, 3);
    const spacing = 64;
    const startX = -((cameraX % spacing) + spacing) % spacing;
    for (let x = startX; x < w + spacing; x += spacing) {
      ctx.fillRect(x, groundY - 38, 4, 22);
    }
  }

  _drawUtilityPolesAndWires(ctx, w, groundY, cameraX, skyState) {
    const poleColor = shadeRGB([74, 82, 96], skyState.ambientLight, skyState.fogColor, 0.26);
    const wireColor = rgb(shadeRGB([46, 52, 66], skyState.ambientLight, skyState.fogColor, 0.2), 0.55);

    // Draw curved catenary power lines between poles
    ctx.strokeStyle = wireColor;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < this.poles.length - 1; i++) {
      const x1 = this.poles[i] - cameraX;
      const x2 = this.poles[i + 1] - cameraX;
      if (x2 < -100 || x1 > w + 100) continue;

      const midX = (x1 + x2) * 0.5;
      const yTop = groundY - 216;
      const yMid = groundY - 196;

      // Upper wire
      ctx.beginPath();
      ctx.moveTo(x1, yTop);
      ctx.quadraticCurveTo(midX, yTop + 26, x2, yTop);
      ctx.stroke();

      // Lower wire
      ctx.beginPath();
      ctx.moveTo(x1, yMid);
      ctx.quadraticCurveTo(midX, yMid + 34, x2, yMid);
      ctx.stroke();
    }

    // Draw minimalist Japanese utility poles (電柱)
    for (const px of this.poles) {
      const sx = px - cameraX;
      if (sx < -60 || sx > w + 60) continue;

      ctx.fillStyle = rgb(poleColor);
      ctx.fillRect(sx - 3.5, groundY - 228, 7, 228);

      // Crossbars
      ctx.fillRect(sx - 20, groundY - 218, 40, 3.5);
      ctx.fillRect(sx - 15, groundY - 198, 30, 3);

      // Transformer cylinder
      ctx.fillRect(sx + 4, groundY - 186, 10, 18);

      // Tiny perched sparrow on alternating poles
      if (px % 520 === 220 || px === 740 || px === 2300) {
        ctx.fillStyle = rgb(shadeRGB([48, 46, 54], skyState.ambientLight, skyState.fogColor, 0.2));
        ctx.beginPath();
        ctx.ellipse(sx - 12, groundY - 221, 4, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawBuildingsAndLandmarks(ctx, w, groundY, cameraX, timeSec, skyState) {
    // 1. Minimalist Seaside Bookstore / House (x = 920)
    this._drawHouse(ctx, 920 - cameraX, groundY, 150, 118, [238, 232, 220], [72, 92, 116], skyState, '古本');

    // 2. Classic Japanese Vending Machine (x = 1125)
    this._drawVendingMachine(ctx, 1125 - cameraX, groundY, skyState);

    // 3. Kissaten Retro Cafe "喫茶 そら" (x = 1480)
    this._drawCafe(ctx, 1480 - cameraX, groundY, skyState);

    // 4. Vermilion Shrine Torii Gate & Stone Lanterns (x = 2040)
    this._drawToriiShrine(ctx, 2040 - cameraX, groundY, skyState);

    // 5. Traditional Machiya Residence (x = 2760)
    this._drawHouse(ctx, 2760 - cameraX, groundY, 165, 110, [224, 214, 198], [62, 68, 80], skyState, '和菓子');

    // 6. Seaside Bus Stop "海見町" (x = 3030)
    this._drawBusStop(ctx, 3030 - cameraX, groundY, skyState);
  }

  _drawHouse(ctx, x, groundY, bw, bh, wallRGB, roofRGB, skyState, signText) {
    if (x + bw < -80 || x - bw > ctx.canvas.width + 80) return;
    const left = x - bw * 0.5;
    const wall = shadeRGB(wallRGB, skyState.ambientLight, skyState.fogColor, 0.18);
    const roof = shadeRGB(roofRGB, skyState.ambientLight, skyState.fogColor, 0.22);
    const wood = shadeRGB([126, 94, 72], skyState.ambientLight, skyState.fogColor, 0.2);

    // Main wall
    ctx.fillStyle = rgb(wall);
    ctx.fillRect(left, groundY - bh, bw, bh);

    // Subtle Japanese plaster trim
    ctx.fillStyle = rgb(wood);
    ctx.fillRect(left, groundY - bh * 0.44, bw, 4);

    // Pitched kawara tiled roof
    ctx.fillStyle = rgb(roof);
    ctx.beginPath();
    ctx.moveTo(left - 14, groundY - bh + 4);
    ctx.lineTo(x, groundY - bh - 34);
    ctx.lineTo(left + bw + 14, groundY - bh + 4);
    ctx.closePath();
    ctx.fill();

    // Upstairs glowing windows
    const winLit = skyState.lampStrength > 0.22;
    const winColor = winLit
      ? `rgba(255, 218, 146, ${0.45 + 0.5 * skyState.lampStrength})`
      : rgb(mixRGB(skyState.upper, [180, 210, 232], 0.5), 0.72);
    for (let i = 0; i < 2; i++) {
      const wx = left + 26 + i * (bw - 82);
      const wy = groundY - bh + 22;
      ctx.fillStyle = rgb(wood);
      ctx.fillRect(wx - 2, wy - 2, 34, 34);
      ctx.fillStyle = winColor;
      ctx.fillRect(wx, wy, 30, 30);
      // Window mullions
      ctx.fillStyle = rgb(wood);
      ctx.fillRect(wx + 14, wy, 2, 30);
      ctx.fillRect(wx, wy + 14, 30, 2);
    }

    // Ground floor wooden sliding door
    ctx.fillStyle = rgb(wood);
    ctx.fillRect(x - 24, groundY - 46, 48, 46);
    ctx.fillStyle = winColor;
    ctx.fillRect(x - 20, groundY - 42, 18, 24);
    ctx.fillRect(x + 2, groundY - 42, 18, 24);

    // Hanging vertical Japanese shop sign
    ctx.fillStyle = rgb(shadeRGB([246, 240, 226], skyState.ambientLight, skyState.fogColor, 0.15));
    ctx.fillRect(left + 10, groundY - 58, 18, 34);
    ctx.fillStyle = rgb(shadeRGB([58, 52, 50], skyState.ambientLight, skyState.fogColor, 0.1));
    ctx.font = '10px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < signText.length; i++) {
      ctx.fillText(signText[i], left + 19, groundY - 46 + i * 11);
    }
  }

  _drawVendingMachine(ctx, x, groundY, skyState) {
    if (x < -80 || x > ctx.canvas.width + 80) return;
    const w = 40;
    const h = 68;
    const left = x - w * 0.5;
    const body = shadeRGB([236, 242, 248], skyState.ambientLight, skyState.fogColor, 0.15);
    const accent = shadeRGB([72, 146, 212], skyState.ambientLight, skyState.fogColor, 0.15);

    // Nighttime vending machine light spill on the sidewalk!
    if (skyState.lampStrength > 0.15) {
      const spill = ctx.createRadialGradient(x, groundY - 26, 6, x, groundY - 10, 74);
      spill.addColorStop(0, `rgba(186, 232, 255, ${0.34 * skyState.lampStrength})`);
      spill.addColorStop(1, 'rgba(186, 232, 255, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.arc(x, groundY - 10, 74, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = rgb(body);
    ctx.fillRect(left, groundY - h, w, h);
    ctx.fillStyle = rgb(accent);
    ctx.fillRect(left, groundY - h, w, 10);

    // Illuminated beverage display case
    ctx.fillStyle = `rgba(228, 246, 255, ${0.72 + 0.28 * skyState.lampStrength})`;
    ctx.fillRect(left + 4, groundY - h + 14, w - 8, 28);

    // Tiny colorful drink cans
    const canColors = ['#ff7a7a', '#68b8ff', '#8ee09c', '#ffd166', '#f4a261'];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        ctx.fillStyle = canColors[(row * 3 + col) % canColors.length];
        ctx.fillRect(left + 6 + col * 5.6, groundY - h + 18 + row * 12, 4, 7);
      }
    }

    // Pickup slot
    ctx.fillStyle = 'rgba(42, 52, 68, 0.78)';
    ctx.fillRect(left + 6, groundY - 18, w - 12, 10);
  }

  _drawCafe(ctx, x, groundY, skyState) {
    if (x < -220 || x > ctx.canvas.width + 220) return;
    const bw = 200;
    const bh = 128;
    const left = x - bw * 0.5;
    const wall = shadeRGB([244, 236, 224], skyState.ambientLight, skyState.fogColor, 0.16);
    const roof = shadeRGB([66, 86, 84], skyState.ambientLight, skyState.fogColor, 0.2);
    const wood = shadeRGB([112, 76, 54], skyState.ambientLight, skyState.fogColor, 0.18);

    // Building body
    ctx.fillStyle = rgb(wall);
    ctx.fillRect(left, groundY - bh, bw, bh);

    // Clean flat-eave roof
    ctx.fillStyle = rgb(roof);
    ctx.fillRect(left - 8, groundY - bh - 12, bw + 16, 16);

    // Warm interior window glow
    const warmGlow = skyState.lampStrength > 0.18 ? 0.55 + 0.45 * skyState.lampStrength : 0.28;
    ctx.fillStyle = `rgba(255, 212, 138, ${warmGlow})`;
    ctx.fillRect(left + 16, groundY - 58, 96, 42);

    // Cafe warm spill onto sidewalk at dusk/night
    if (skyState.lampStrength > 0.2) {
      const spill = ctx.createRadialGradient(left + 64, groundY - 18, 8, left + 64, groundY + 6, 95);
      spill.addColorStop(0, `rgba(255, 206, 128, ${0.32 * skyState.lampStrength})`);
      spill.addColorStop(1, 'rgba(255, 206, 128, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.arc(left + 64, groundY + 6, 95, 0, Math.PI * 2);
      ctx.fill();
    }

    // Window frame
    ctx.strokeStyle = rgb(wood);
    ctx.lineWidth = 3;
    ctx.strokeRect(left + 16, groundY - 58, 96, 42);

    // Striped awning (日系喫茶店雨棚)
    const stripes = 8;
    const sw = 108 / stripes;
    for (let i = 0; i < stripes; i++) {
      const c = i % 2 === 0 ? [184, 78, 72] : [245, 240, 232];
      ctx.fillStyle = rgb(shadeRGB(c, skyState.ambientLight, skyState.fogColor, 0.16));
      ctx.fillRect(left + 10 + i * sw, groundY - 72, sw, 14);
    }

    // Cafe wooden door
    ctx.fillStyle = rgb(wood);
    ctx.fillRect(left + 132, groundY - 62, 42, 62);
    ctx.fillStyle = `rgba(255, 216, 148, ${warmGlow})`;
    ctx.fillRect(left + 140, groundY - 52, 26, 24);

    // Upstairs round window + signage "喫茶 そら"
    ctx.fillStyle = rgb(wood);
    ctx.font = '500 13px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.fillText('喫茶 そら', x, groundY - 94);
  }

  _drawToriiShrine(ctx, x, groundY, skyState) {
    if (x < -160 || x > ctx.canvas.width + 160) return;
    const vermilion = shadeRGB([206, 62, 52], skyState.ambientLight, skyState.fogColor, 0.16);
    const dark = shadeRGB([46, 44, 52], skyState.ambientLight, skyState.fogColor, 0.2);
    const stone = shadeRGB([176, 178, 174], skyState.ambientLight, skyState.fogColor, 0.22);

    // Stone steps leading behind the torii
    ctx.fillStyle = rgb(stone);
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x - 42 + i * 3, groundY - 6 - i * 6, 84 - i * 6, 6);
    }

    // Pillars
    ctx.fillStyle = rgb(vermilion);
    ctx.fillRect(x - 44, groundY - 122, 11, 122);
    ctx.fillRect(x + 33, groundY - 122, 11, 122);

    // Pillar stone bases
    ctx.fillStyle = rgb(dark);
    ctx.fillRect(x - 46, groundY - 14, 15, 14);
    ctx.fillRect(x + 31, groundY - 14, 15, 14);

    // Lower tie beam (Nuki)
    ctx.fillStyle = rgb(vermilion);
    ctx.fillRect(x - 58, groundY - 102, 116, 8);

    // Upper lintel (Kasagi) with gentle upward curve
    ctx.beginPath();
    ctx.moveTo(x - 70, groundY - 128);
    ctx.quadraticCurveTo(x, groundY - 120, x + 70, groundY - 128);
    ctx.lineTo(x + 64, groundY - 116);
    ctx.quadraticCurveTo(x, groundY - 112, x - 64, groundY - 116);
    ctx.closePath();
    ctx.fill();

    // Black cap on top
    ctx.fillStyle = rgb(dark);
    ctx.beginPath();
    ctx.moveTo(x - 72, groundY - 132);
    ctx.quadraticCurveTo(x, groundY - 124, x + 72, groundY - 132);
    ctx.lineTo(x + 70, groundY - 127);
    ctx.quadraticCurveTo(x, groundY - 120, x - 70, groundY - 127);
    ctx.closePath();
    ctx.fill();

    // Center tablet
    ctx.fillRect(x - 7, groundY - 115, 14, 18);

    // Two stone lanterns (石灯籠) flanking the Torii
    for (const dx of [-76, 76]) {
      const lx = x + dx;
      ctx.fillStyle = rgb(stone);
      ctx.fillRect(lx - 7, groundY - 8, 14, 8);
      ctx.fillRect(lx - 3.5, groundY - 34, 7, 26);
      ctx.fillRect(lx - 9, groundY - 48, 18, 14);
      // Lantern roof
      ctx.beginPath();
      ctx.moveTo(lx - 13, groundY - 48);
      ctx.lineTo(lx, groundY - 58);
      ctx.lineTo(lx + 13, groundY - 48);
      ctx.closePath();
      ctx.fill();

      // Warm flickering candle inside lantern at dusk/night
      if (skyState.lampStrength > 0.15) {
        ctx.fillStyle = `rgba(255, 208, 122, ${0.85 * skyState.lampStrength})`;
        ctx.fillRect(lx - 4, groundY - 45, 8, 8);
        const lg = ctx.createRadialGradient(lx, groundY - 41, 2, lx, groundY - 41, 36);
        lg.addColorStop(0, `rgba(255, 206, 120, ${0.36 * skyState.lampStrength})`);
        lg.addColorStop(1, 'rgba(255, 206, 120, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, groundY - 41, 36, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawBusStop(ctx, x, groundY, skyState) {
    if (x < -120 || x > ctx.canvas.width + 120) return;
    const metal = shadeRGB([92, 108, 124], skyState.ambientLight, skyState.fogColor, 0.2);
    const roof = shadeRGB([224, 232, 238], skyState.ambientLight, skyState.fogColor, 0.2);
    const signBlue = shadeRGB([62, 126, 186], skyState.ambientLight, skyState.fogColor, 0.16);

    // Shelter posts & angled roof
    ctx.fillStyle = rgb(metal);
    ctx.fillRect(x - 52, groundY - 78, 4, 78);
    ctx.fillRect(x + 34, groundY - 78, 4, 78);
    ctx.fillStyle = rgb(roof);
    ctx.beginPath();
    ctx.moveTo(x - 62, groundY - 82);
    ctx.lineTo(x + 48, groundY - 76);
    ctx.lineTo(x + 48, groundY - 71);
    ctx.lineTo(x - 62, groundY - 77);
    ctx.closePath();
    ctx.fill();

    // Waiting bench inside shelter
    ctx.fillStyle = rgb(shadeRGB([148, 112, 84], skyState.ambientLight, skyState.fogColor, 0.18));
    ctx.fillRect(x - 42, groundY - 22, 68, 5);
    ctx.fillRect(x - 38, groundY - 17, 4, 17);
    ctx.fillRect(x + 18, groundY - 17, 4, 17);

    // Classic Japanese round bus stop sign pole (バス停)
    const sx = x + 64;
    ctx.fillStyle = rgb(metal);
    ctx.fillRect(sx - 2, groundY - 84, 4, 84);
    ctx.fillStyle = rgb(signBlue);
    ctx.beginPath();
    ctx.arc(sx, groundY - 90, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(sx, groundY - 90, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgb(signBlue);
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('海見', sx, groundY - 87);
  }

  _drawSakuraTrees(ctx, w, groundY, cameraX, timeSec, skyState) {
    const trunkColor = shadeRGB([84, 64, 62], skyState.ambientLight, skyState.fogColor, 0.22);
    const blossomMain = mixRGB(
      shadeRGB([248, 198, 214], skyState.ambientLight, skyState.fogColor, 0.16),
      skyState.cloudLight,
      0.22
    );
    const blossomLight = mixRGB(
      shadeRGB([255, 224, 234], skyState.ambientLight, skyState.fogColor, 0.12),
      skyState.cloudLight,
      0.32
    );
    const blossomShade = shadeRGB([206, 142, 168], skyState.ambientLight, skyState.fogColor, 0.26);

    for (const t of this.sakuraTrees) {
      const sx = t.x - cameraX;
      if (sx < -160 || sx > w + 160) continue;
      const sc = t.scale;
      const sway = Math.sin(timeSec * 1.1 + t.seed * 1.9) * 3.5;

      // Trunk & graceful Japanese branches
      ctx.strokeStyle = rgb(trunkColor);
      ctx.lineCap = 'round';
      ctx.lineWidth = 10 * sc;
      ctx.beginPath();
      ctx.moveTo(sx, groundY);
      ctx.quadraticCurveTo(sx - 4 * sc, groundY - 46 * sc, sx + 2 * sc, groundY - 86 * sc);
      ctx.stroke();

      ctx.lineWidth = 5 * sc;
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 62 * sc);
      ctx.quadraticCurveTo(sx - 28 * sc, groundY - 84 * sc, sx - 44 * sc, groundY - 98 * sc);
      ctx.moveTo(sx + 1 * sc, groundY - 70 * sc);
      ctx.quadraticCurveTo(sx + 30 * sc, groundY - 92 * sc, sx + 48 * sc, groundY - 102 * sc);
      ctx.stroke();

      // Layered soft sakura blossom clouds
      const puffs = [
        { ox: -42, oy: -102, r: 30 },
        { ox: -14, oy: -118, r: 36 },
        { ox: 22, oy: -116, r: 34 },
        { ox: 48, oy: -100, r: 28 },
        { ox: 4, oy: -98, r: 32 }
      ];

      ctx.fillStyle = rgb(blossomShade, 0.85);
      for (const p of puffs) {
        ctx.beginPath();
        ctx.arc(sx + p.ox * sc + sway, groundY + (p.oy + 6) * sc, p.r * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = rgb(blossomMain, 0.92);
      for (const p of puffs) {
        ctx.beginPath();
        ctx.arc(sx + p.ox * sc + sway, groundY + p.oy * sc, p.r * sc * 0.95, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = rgb(blossomLight, 0.72);
      for (let i = 1; i < 4; i++) {
        const p = puffs[i];
        ctx.beginPath();
        ctx.arc(sx + (p.ox - 4) * sc + sway, groundY + (p.oy - 6) * sc, p.r * sc * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawBenchesAndProps(ctx, w, groundY, cameraX, skyState) {
    const wood = shadeRGB([154, 114, 82], skyState.ambientLight, skyState.fogColor, 0.18);
    const iron = shadeRGB([58, 66, 78], skyState.ambientLight, skyState.fogColor, 0.22);

    for (const it of this.interactables) {
      if (it.type !== 'bench') continue;
      const sx = it.x - cameraX;
      if (sx < -80 || sx > w + 80) continue;

      // Iron legs
      ctx.fillStyle = rgb(iron);
      ctx.fillRect(sx - 26, groundY - 26, 3.5, 26);
      ctx.fillRect(sx + 22, groundY - 26, 3.5, 26);

      // Wooden slats (backrest & seat)
      ctx.fillStyle = rgb(wood);
      ctx.fillRect(sx - 30, groundY - 30, 60, 5);
      ctx.fillRect(sx - 30, groundY - 23, 60, 4);
      ctx.fillRect(sx - 32, groundY - 15, 64, 5);
    }
  }

  _drawStreetlamps(ctx, w, groundY, cameraX, skyState) {
    const pole = shadeRGB([66, 74, 88], skyState.ambientLight, skyState.fogColor, 0.22);
    for (const lx of this.lamps) {
      const sx = lx - cameraX;
      if (sx < -60 || sx > w + 60) continue;

      ctx.fillStyle = rgb(pole);
      ctx.fillRect(sx - 2, groundY - 134, 4, 134);
      // Graceful curved Japanese streetlamp arm
      ctx.strokeStyle = rgb(pole);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 132);
      ctx.quadraticCurveTo(sx + 6, groundY - 144, sx + 18, groundY - 138);
      ctx.stroke();

      // Lamp bulb
      const lit = skyState.lampStrength > 0.1;
      ctx.fillStyle = lit
        ? `rgba(255, 236, 178, ${0.55 + 0.45 * skyState.lampStrength})`
        : 'rgba(230, 236, 242, 0.85)';
      ctx.beginPath();
      ctx.arc(sx + 18, groundY - 134, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Soft halo around bulb
      if (lit) {
        const halo = ctx.createRadialGradient(sx + 18, groundY - 134, 2, sx + 18, groundY - 134, 34);
        halo.addColorStop(0, `rgba(255, 224, 152, ${0.65 * skyState.lampStrength})`);
        halo.addColorStop(1, 'rgba(255, 210, 128, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx + 18, groundY - 134, 34, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawRoadAndSidewalk(ctx, w, h, groundY, cameraX, skyState) {
    // Sidewalk stone tiles
    const sidewalkTop = shadeRGB([188, 190, 196], skyState.ambientLight, skyState.fogColor, 0.22);
    const sidewalkEdge = shadeRGB([148, 152, 162], skyState.ambientLight, skyState.fogColor, 0.24);
    ctx.fillStyle = rgb(sidewalkTop);
    ctx.fillRect(0, groundY, w, 24);
    ctx.fillStyle = rgb(sidewalkEdge);
    ctx.fillRect(0, groundY + 22, w, 4);

    // Subtle tile joints
    ctx.strokeStyle = rgb(sidewalkEdge, 0.45);
    ctx.lineWidth = 1;
    const tileW = 48;
    const startT = -((cameraX % tileW) + tileW) % tileW;
    for (let x = startT; x < w + tileW; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x - 10, groundY + 22);
      ctx.stroke();
    }

    // Road asphalt with subtle sky-color reflection gradient!
    const roadTop = mixRGB(
      shadeRGB([62, 68, 82], skyState.ambientLight, skyState.fogColor, 0.2),
      skyState.horizon,
      0.16
    );
    const roadBot = shadeRGB([38, 44, 58], skyState.ambientLight, skyState.fogColor, 0.22);
    const roadGrad = ctx.createLinearGradient(0, groundY + 26, 0, h);
    roadGrad.addColorStop(0, rgb(roadTop));
    roadGrad.addColorStop(1, rgb(roadBot));
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY + 26, w, h - groundY - 26);

    // Clean Japanese white roadside line
    ctx.fillStyle = rgb(shadeRGB([236, 238, 244], skyState.ambientLight, skyState.fogColor, 0.16), 0.72);
    ctx.fillRect(0, groundY + 36, w, 2.5);

    // Dashed center line
    const dashW = 54;
    const dashGap = 46;
    const period = dashW + dashGap;
    const startD = -((cameraX % period) + period) % period;
    ctx.fillStyle = rgb(shadeRGB([232, 234, 240], skyState.ambientLight, skyState.fogColor, 0.18), 0.42);
    for (let x = startD; x < w + period; x += period) {
      ctx.fillRect(x, groundY + 64, dashW, 3);
    }
  }
}
