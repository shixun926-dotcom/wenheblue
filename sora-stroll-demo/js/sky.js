// sky.js — Procedural Japanese Anime Sky Engine (Makoto Shinkai inspired)
// Continuous 24-hour celestial cycle with sculptural clouds, god-rays, Milky Way, stars, shooting stars, contrails & birds.

const KEYFRAMES = [
  // 00:00 Midnight Starry Sky
  {
    h: 0.0,
    zenith: [7, 11, 28],
    upper: [12, 20, 48],
    mid: [20, 32, 68],
    horizon: [34, 48, 86],
    glow: [48, 66, 110],
    cloudLight: [56, 70, 108],
    cloudShadow: [16, 22, 46],
    starAlpha: 1.0,
    milkyWayAlpha: 0.85,
    ambientLight: 0.16,
    lampStrength: 1.0,
    fogColor: [18, 28, 56],
    fogAlpha: 0.25,
    label: '星夜',
    sub: '星空と静寂'
  },
  // 04:20 Pre-Dawn Indigo
  {
    h: 4.33,
    zenith: [14, 20, 52],
    upper: [28, 36, 82],
    mid: [62, 58, 108],
    horizon: [132, 92, 128],
    glow: [205, 132, 134],
    cloudLight: [164, 118, 144],
    cloudShadow: [38, 38, 76],
    starAlpha: 0.55,
    milkyWayAlpha: 0.2,
    ambientLight: 0.30,
    lampStrength: 0.85,
    fogColor: [64, 56, 94],
    fogAlpha: 0.22,
    label: '黎明',
    sub: '夜明け前'
  },
  // 05:45 Dawn / Sunrise (Rose-Gold & Lavender)
  {
    h: 5.75,
    zenith: [46, 76, 146],
    upper: [96, 118, 178],
    mid: [212, 150, 166],
    horizon: [255, 206, 168],
    glow: [255, 224, 172],
    cloudLight: [255, 224, 204],
    cloudShadow: [134, 112, 152],
    starAlpha: 0.08,
    milkyWayAlpha: 0.0,
    ambientLight: 0.65,
    lampStrength: 0.25,
    fogColor: [244, 194, 176],
    fogAlpha: 0.20,
    label: '拂晓',
    sub: '朝焼けの空'
  },
  // 08:00 Crisp Japanese Morning
  {
    h: 8.0,
    zenith: [32, 114, 214],
    upper: [74, 158, 238],
    mid: [144, 204, 250],
    horizon: [222, 244, 255],
    glow: [255, 250, 228],
    cloudLight: [255, 255, 255],
    cloudShadow: [158, 192, 228],
    starAlpha: 0.0,
    milkyWayAlpha: 0.0,
    ambientLight: 0.92,
    lampStrength: 0.0,
    fogColor: [204, 232, 252],
    fogAlpha: 0.14,
    label: '清晨',
    sub: '澄んだ朝'
  },
  // 12:30 Iconic Summer/Spring Midday Azure
  {
    h: 12.5,
    zenith: [18, 92, 204],
    upper: [48, 138, 234],
    mid: [112, 188, 248],
    horizon: [206, 238, 255],
    glow: [255, 254, 240],
    cloudLight: [255, 255, 255],
    cloudShadow: [142, 176, 218],
    starAlpha: 0.0,
    milkyWayAlpha: 0.0,
    ambientLight: 1.0,
    lampStrength: 0.0,
    fogColor: [188, 226, 252],
    fogAlpha: 0.10,
    label: '晴昼',
    sub: '入道雲の午後'
  },
  // 16:30 Golden Afternoon
  {
    h: 16.5,
    zenith: [34, 98, 188],
    upper: [86, 144, 212],
    mid: [188, 184, 192],
    horizon: [255, 218, 162],
    glow: [255, 224, 146],
    cloudLight: [255, 244, 218],
    cloudShadow: [142, 152, 186],
    starAlpha: 0.0,
    milkyWayAlpha: 0.0,
    ambientLight: 0.88,
    lampStrength: 0.0,
    fogColor: [250, 214, 174],
    fogAlpha: 0.18,
    label: '午后',
    sub: '金色の風'
  },
  // 18:10 Magic Hour / Kataware-doki (Makoto Shinkai Sunset!)
  {
    h: 18.17,
    zenith: [30, 38, 102],
    upper: [98, 56, 128],
    mid: [216, 94, 118],
    horizon: [255, 168, 98],
    glow: [255, 204, 112],
    cloudLight: [255, 194, 138],
    cloudShadow: [94, 52, 104],
    starAlpha: 0.22,
    milkyWayAlpha: 0.0,
    ambientLight: 0.54,
    lampStrength: 0.65,
    fogColor: [236, 134, 116],
    fogAlpha: 0.24,
    label: '逢魔时',
    sub: 'かたわれ時'
  },
  // 19:20 Blue Hour / Twilight
  {
    h: 19.33,
    zenith: [14, 24, 66],
    upper: [26, 44, 104],
    mid: [54, 72, 134],
    horizon: [132, 102, 138],
    glow: [194, 120, 126],
    cloudLight: [112, 108, 152],
    cloudShadow: [24, 34, 76],
    starAlpha: 0.68,
    milkyWayAlpha: 0.35,
    ambientLight: 0.28,
    lampStrength: 0.95,
    fogColor: [38, 52, 98],
    fogAlpha: 0.22,
    label: '蓝调时刻',
    sub: '黄昏の余韻'
  },
  // 21:00 Deep Starry Night
  {
    h: 21.0,
    zenith: [8, 13, 34],
    upper: [14, 24, 56],
    mid: [24, 38, 78],
    horizon: [38, 54, 96],
    glow: [54, 72, 118],
    cloudLight: [60, 74, 112],
    cloudShadow: [16, 24, 48],
    starAlpha: 1.0,
    milkyWayAlpha: 0.85,
    ambientLight: 0.16,
    lampStrength: 1.0,
    fogColor: [18, 28, 58],
    fogAlpha: 0.24,
    label: '星夜',
    sub: '天の川の下で'
  },
  // 24:00 Wrap
  {
    h: 24.0,
    zenith: [7, 11, 28],
    upper: [12, 20, 48],
    mid: [20, 32, 68],
    horizon: [34, 48, 86],
    glow: [48, 66, 110],
    cloudLight: [56, 70, 108],
    cloudShadow: [16, 22, 46],
    starAlpha: 1.0,
    milkyWayAlpha: 0.85,
    ambientLight: 0.16,
    lampStrength: 1.0,
    fogColor: [18, 28, 56],
    fogAlpha: 0.25,
    label: '星夜',
    sub: '星空と静寂'
  }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerpRGB(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t))
  ];
}

export function rgb(c, a = 1) {
  return a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

export function sampleSkyState(hour) {
  const h = ((hour % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].h && h <= KEYFRAMES[i + 1].h) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.h - k0.h);
  const t = smoothstep((h - k0.h) / span);
  const nearest = t < 0.5 ? k0 : k1;

  return {
    hour: h,
    zenith: lerpRGB(k0.zenith, k1.zenith, t),
    upper: lerpRGB(k0.upper, k1.upper, t),
    mid: lerpRGB(k0.mid, k1.mid, t),
    horizon: lerpRGB(k0.horizon, k1.horizon, t),
    glow: lerpRGB(k0.glow, k1.glow, t),
    cloudLight: lerpRGB(k0.cloudLight, k1.cloudLight, t),
    cloudShadow: lerpRGB(k0.cloudShadow, k1.cloudShadow, t),
    starAlpha: lerp(k0.starAlpha, k1.starAlpha, t),
    milkyWayAlpha: lerp(k0.milkyWayAlpha, k1.milkyWayAlpha, t),
    ambientLight: lerp(k0.ambientLight, k1.ambientLight, t),
    lampStrength: lerp(k0.lampStrength, k1.lampStrength, t),
    fogColor: lerpRGB(k0.fogColor, k1.fogColor, t),
    fogAlpha: lerp(k0.fogAlpha, k1.fogAlpha, t),
    label: nearest.label,
    sub: nearest.sub
  };
}

// Seeded deterministic PRNG so sky compositions look artfully curated
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SkyRenderer {
  constructor() {
    const rand = mulberry32(20260412);

    // Stars (normalized 0..1 coordinates across sky dome)
    this.stars = [];
    for (let i = 0; i < 240; i++) {
      const tintPick = rand();
      let color = [255, 255, 255];
      if (tintPick < 0.25) color = [206, 228, 255];
      else if (tintPick < 0.42) color = [255, 238, 206];
      else if (tintPick < 0.5) color = [255, 214, 224];
      this.stars.push({
        x: rand(),
        y: Math.pow(rand(), 1.35) * 0.88,
        size: 0.6 + Math.pow(rand(), 3) * 2.1,
        phase: rand() * Math.PI * 2,
        speed: 0.8 + rand() * 2.4,
        color,
        bright: rand() > 0.92
      });
    }

    // Milky Way dust clusters
    this.milkyDust = [];
    for (let i = 0; i < 160; i++) {
      const u = rand();
      const spread = (rand() - 0.5) * 0.16;
      this.milkyDust.push({
        u,
        spread,
        size: 0.5 + rand() * 1.4,
        alpha: 0.18 + rand() * 0.55
      });
    }

    // Shooting stars
    this.shootingStars = [];
    this.shootingTimer = 2.5;

    // Towering anime cumulonimbus (入道雲) with flat horizontal base & sculpted towering billows
    this.cumulus = [];
    for (let i = 0; i < 6; i++) {
      const puffs = [];
      const baseW = 190 + rand() * 170;
      const towerH = 68 + rand() * 98;
      // 1) Solid flat-bottom base row so there is NEVER a hollow arch gap underneath
      const baseCount = 7;
      for (let b = 0; b < baseCount; b++) {
        const f = b / (baseCount - 1);
        const edgeFade = Math.sin(f * Math.PI);
        puffs.push({
          ox: (f - 0.5) * baseW,
          oy: -4 - edgeFade * 8,
          r: 22 + edgeFade * 24 + rand() * 8
        });
      }
      // 2) Mid-body lush billows
      const midCount = 6;
      for (let m = 0; m < midCount; m++) {
        const f = (m + 0.5) / midCount;
        const arch = Math.sin(f * Math.PI);
        puffs.push({
          ox: (f - 0.5) * baseW * 0.78 + (rand() - 0.5) * 18,
          oy: -18 - arch * towerH * 0.58 + (rand() - 0.5) * 10,
          r: 26 + arch * 28 + rand() * 12
        });
      }
      // 3) Sculpted upper crown / anvil peaks
      const peakX = (rand() - 0.5) * baseW * 0.25;
      puffs.push({ ox: peakX, oy: -towerH * 0.88, r: 34 + rand() * 16 });
      puffs.push({ ox: peakX - 28, oy: -towerH * 0.72, r: 28 + rand() * 12 });
      puffs.push({ ox: peakX + 30, oy: -towerH * 0.68, r: 26 + rand() * 12 });

      this.cumulus.push({
        x: i * 480 + rand() * 160,
        yNorm: 0.56 + (rand() - 0.5) * 0.14,
        speed: 3.5 + rand() * 4.5,
        scale: 0.82 + rand() * 0.52,
        baseW,
        towerH,
        puffs
      });
    }

    // Mid-layer soft drifting clouds
    this.midClouds = [];
    for (let i = 0; i < 11; i++) {
      const puffs = [];
      const count = 4 + Math.floor(rand() * 4);
      const w = 90 + rand() * 120;
      for (let p = 0; p < count; p++) {
        const f = p / Math.max(1, count - 1);
        puffs.push({
          ox: (f - 0.5) * w,
          oy: -Math.sin(f * Math.PI) * (14 + rand() * 18),
          rx: 26 + Math.sin(f * Math.PI) * 26 + rand() * 12,
          ry: 12 + Math.sin(f * Math.PI) * 12 + rand() * 6
        });
      }
      this.midClouds.push({
        x: i * 280 + rand() * 140,
        yNorm: 0.24 + rand() * 0.34,
        speed: 9 + rand() * 8,
        alpha: 0.55 + rand() * 0.35,
        puffs
      });
    }

    // High-altitude cirrus streaks
    this.cirrus = [];
    for (let i = 0; i < 8; i++) {
      this.cirrus.push({
        x: rand() * 2400,
        yNorm: 0.10 + rand() * 0.24,
        len: 160 + rand() * 240,
        thick: 3 + rand() * 5,
        tilt: -0.05 + rand() * 0.1,
        speed: 3 + rand() * 3.5
      });
    }

    // Distant contrail (飛行機雲)
    this.contrail = null;
    this.contrailTimer = 7;

    // Distant flying birds
    this.birds = [];
    for (let i = 0; i < 6; i++) {
      this.birds.push({
        x: 200 + i * 28 + rand() * 18,
        yNorm: 0.34 + (rand() - 0.5) * 0.08,
        speed: 34 + rand() * 10,
        wingPhase: rand() * Math.PI * 2,
        size: 3.2 + rand() * 2.2
      });
    }
  }

  update(dt, skyState) {
    const wrapW = 2900;
    for (const c of this.cumulus) {
      c.x = (c.x + c.speed * dt) % wrapW;
    }
    for (const c of this.midClouds) {
      c.x = (c.x + c.speed * dt) % wrapW;
    }
    for (const c of this.cirrus) {
      c.x = (c.x + c.speed * dt) % wrapW;
    }

    // Birds fly during daytime & twilight
    for (const b of this.birds) {
      b.x += b.speed * dt;
      b.wingPhase += dt * 7.5;
      if (b.x > 2600) b.x = -120;
    }

    // Shooting stars at night / blue hour
    if (skyState.starAlpha > 0.45) {
      this.shootingTimer -= dt;
      if (this.shootingTimer <= 0) {
        this.shootingTimer = 3.2 + Math.random() * 5.5;
        this.shootingStars.push({
          x: 0.15 + Math.random() * 0.75,
          y: 0.06 + Math.random() * 0.34,
          vx: 0.38 + Math.random() * 0.25,
          vy: 0.16 + Math.random() * 0.14,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45
        });
      }
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life >= s.maxLife) this.shootingStars.splice(i, 1);
    }

    // Contrail (飛行機雲) during day / golden hour / twilight
    if (!this.contrail && skyState.ambientLight > 0.35) {
      this.contrailTimer -= dt;
      if (this.contrailTimer <= 0) {
        this.contrailTimer = 28 + Math.random() * 24;
        const fromLeft = Math.random() > 0.5;
        this.contrail = {
          x: fromLeft ? -0.05 : 1.05,
          y: 0.14 + Math.random() * 0.20,
          vx: (fromLeft ? 1 : -1) * 0.022,
          vy: -0.003 + (Math.random() - 0.5) * 0.004,
          points: [],
          age: 0,
          maxAge: 52
        };
      }
    }
    if (this.contrail) {
      this.contrail.age += dt;
      this.contrail.x += this.contrail.vx * dt;
      this.contrail.y += this.contrail.vy * dt;
      if (this.contrail.x >= -0.1 && this.contrail.x <= 1.1) {
        this.contrail.points.push({ x: this.contrail.x, y: this.contrail.y, age: 0 });
      }
      for (const p of this.contrail.points) p.age += dt;
      this.contrail.points = this.contrail.points.filter((p) => p.age < 24);
      if (this.contrail.age > this.contrail.maxAge && this.contrail.points.length === 0) {
        this.contrail = null;
      }
    }
  }

  // Compute Sun and Moon screen positions based on hour (0..24)
  getCelestialPositions(hour, w, horizonY) {
    // Sun rises at ~05:30 (left-east), peaks at ~12:00, sets at ~18:30 (right-west)
    const sunAngle = ((hour - 5.5) / 13.0) * Math.PI; // 0 at sunrise, PI at sunset
    const sunVisible = hour >= 4.8 && hour <= 19.2;
    const sunX = w * (0.14 + 0.72 * ((hour - 5.5) / 13.0));
    const sunY = horizonY - Math.sin(Math.max(-0.15, Math.min(Math.PI + 0.15, sunAngle))) * (horizonY * 0.74);

    // Moon rises at ~18:40, peaks around 00:30, sets at ~06:20
    const moonShift = (hour + 6) % 24; // 0 at 18:00, 6 at 00:00, 12 at 06:00
    const moonVisible = moonShift >= 0.2 && moonShift <= 12.6;
    const moonAngle = ((moonShift - 0.5) / 12.0) * Math.PI;
    const moonX = w * (0.18 + 0.64 * ((moonShift - 0.5) / 12.0));
    const moonY = horizonY - Math.sin(Math.max(-0.1, Math.min(Math.PI + 0.1, moonAngle))) * (horizonY * 0.72);

    return { sunVisible, sunX, sunY, moonVisible, moonX, moonY };
  }

  render(ctx, w, h, horizonY, cameraX, timeSec, skyState) {
    // 1. Multi-stop vertical sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    skyGrad.addColorStop(0.0, rgb(skyState.zenith));
    skyGrad.addColorStop(0.32, rgb(skyState.upper));
    skyGrad.addColorStop(0.68, rgb(skyState.mid));
    skyGrad.addColorStop(1.0, rgb(skyState.horizon));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 14);

    const cel = this.getCelestialPositions(skyState.hour, w, horizonY);

    // 2. Horizon atmospheric radial bloom around Sun or Sunset/Sunrise
    if (cel.sunVisible) {
      const sunHorizonProx = 1 - Math.min(1, Math.max(0, (horizonY - cel.sunY) / (horizonY * 0.75)));
      const glowR = Math.max(w, h) * (0.48 + sunHorizonProx * 0.35);
      const glowGrad = ctx.createRadialGradient(cel.sunX, cel.sunY, 4, cel.sunX, cel.sunY, glowR);
      glowGrad.addColorStop(0, rgb(skyState.glow, 0.55 + sunHorizonProx * 0.25));
      glowGrad.addColorStop(0.28, rgb(skyState.horizon, 0.26 + sunHorizonProx * 0.18));
      glowGrad.addColorStop(1, rgb(skyState.mid, 0));
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, w, horizonY + 14);
    }

    // 3. Milky Way (天の川) & Stars
    if (skyState.milkyWayAlpha > 0.02) {
      this._drawMilkyWay(ctx, w, horizonY, cameraX, skyState.milkyWayAlpha);
    }
    if (skyState.starAlpha > 0.02) {
      this._drawStars(ctx, w, horizonY, cameraX, timeSec, skyState.starAlpha);
      this._drawShootingStars(ctx, w, horizonY, skyState.starAlpha);
    }

    // 4. Sun & Crepuscular God-Rays / Moon & Halo
    if (cel.sunVisible) {
      this._drawSun(ctx, cel.sunX, cel.sunY, horizonY, skyState, timeSec);
    }
    if (cel.moonVisible && skyState.starAlpha > 0.05) {
      this._drawMoon(ctx, cel.moonX, cel.moonY, skyState);
    }

    // 5. High-altitude wispy Cirrus clouds
    this._drawCirrus(ctx, w, horizonY, cameraX, skyState);

    // 6. Contrail (飛行機雲)
    if (this.contrail) {
      this._drawContrail(ctx, w, horizonY, skyState);
    }

    // 7. Towering anime Cumulonimbus (入道雲)
    this._drawCumulus(ctx, w, horizonY, cameraX, skyState, cel);

    // 8. Mid-layer soft drifting clouds
    this._drawMidClouds(ctx, w, horizonY, cameraX, skyState);

    // 9. Distant flying birds (golden hour / morning / afternoon)
    if (skyState.ambientLight > 0.32) {
      this._drawBirds(ctx, w, horizonY, cameraX, skyState);
    }

    // 10. Soft horizon atmospheric veil (blends sky seamlessly into distant sea/mountains)
    const veilGrad = ctx.createLinearGradient(0, horizonY - 90, 0, horizonY + 12);
    veilGrad.addColorStop(0, rgb(skyState.horizon, 0));
    veilGrad.addColorStop(1, rgb(skyState.horizon, 0.42));
    ctx.fillStyle = veilGrad;
    ctx.fillRect(0, horizonY - 90, w, 104);

    return cel;
  }

  _drawMilkyWay(ctx, w, horizonY, cameraX, alpha) {
    ctx.save();
    const parallax = (cameraX * 0.012) % w;
    ctx.translate(w * 0.56 - parallax * 0.3, horizonY * 0.36);
    ctx.rotate(-0.48);

    const bandGrad = ctx.createLinearGradient(0, -horizonY * 0.22, 0, horizonY * 0.22);
    bandGrad.addColorStop(0, 'rgba(130, 165, 235, 0)');
    bandGrad.addColorStop(0.35, `rgba(155, 185, 248, ${0.09 * alpha})`);
    bandGrad.addColorStop(0.5, `rgba(218, 224, 255, ${0.15 * alpha})`);
    bandGrad.addColorStop(0.65, `rgba(150, 175, 240, ${0.08 * alpha})`);
    bandGrad.addColorStop(1, 'rgba(130, 165, 235, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(-w * 0.9, -horizonY * 0.24, w * 1.8, horizonY * 0.48);

    for (const d of this.milkyDust) {
      const dx = (d.u - 0.5) * w * 1.45;
      const dy = d.spread * horizonY * 1.1;
      ctx.fillStyle = `rgba(235, 242, 255, ${d.alpha * alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawStars(ctx, w, horizonY, cameraX, timeSec, alpha) {
    const px = cameraX * 0.015;
    for (const s of this.stars) {
      const sx = ((s.x * w - px) % w + w) % w;
      const sy = s.y * horizonY;
      const twinkle = 0.55 + 0.45 * Math.sin(timeSec * s.speed + s.phase);
      const fadeNearHorizon = Math.min(1, (horizonY - sy) / (horizonY * 0.28));
      const a = alpha * twinkle * fadeNearHorizon;
      if (a <= 0.02) continue;

      ctx.fillStyle = rgb(s.color, a);
      ctx.beginPath();
      ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
      ctx.fill();

      // Delicate 4-point sparkle on bright stars
      if (s.bright && a > 0.4) {
        ctx.strokeStyle = rgb(s.color, a * 0.55);
        ctx.lineWidth = 0.8;
        const len = s.size * 3.4;
        ctx.beginPath();
        ctx.moveTo(sx - len, sy);
        ctx.lineTo(sx + len, sy);
        ctx.moveTo(sx, sy - len);
        ctx.lineTo(sx, sy + len);
        ctx.stroke();
      }
    }
  }

  _drawShootingStars(ctx, w, horizonY, starAlpha) {
    for (const s of this.shootingStars) {
      const p = s.life / s.maxLife;
      const fade = Math.sin(p * Math.PI) * starAlpha;
      const x = s.x * w;
      const y = s.y * horizonY;
      const tailX = x - s.vx * 115;
      const tailY = y - s.vy * 115;

      const grad = ctx.createLinearGradient(x, y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 252, 240, ${fade})`);
      grad.addColorStop(0.3, `rgba(195, 224, 255, ${fade * 0.55})`);
      grad.addColorStop(1, 'rgba(195, 224, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${fade})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawSun(ctx, sx, sy, horizonY, skyState, timeSec) {
    if (sy > horizonY + 55) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, ctx.canvas.width, horizonY + 8);
    ctx.clip();

    // Subtle diagonal crepuscular god-rays
    const rayAlpha = skyState.ambientLight > 0.4 ? 0.08 : 0.04;
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2 + timeSec * 0.015;
      const rayLen = 220 + (i % 3) * 90;
      const grad = ctx.createLinearGradient(
        sx,
        sy,
        sx + Math.cos(angle) * rayLen,
        sy + Math.sin(angle) * rayLen
      );
      grad.addColorStop(0, rgb(skyState.glow, rayAlpha));
      grad.addColorStop(1, rgb(skyState.glow, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(angle - 0.06) * rayLen, sy + Math.sin(angle - 0.06) * rayLen);
      ctx.lineTo(sx + Math.cos(angle + 0.06) * rayLen, sy + Math.sin(angle + 0.06) * rayLen);
      ctx.closePath();
      ctx.fill();
    }

    // Outer corona
    const outer = ctx.createRadialGradient(sx, sy, 8, sx, sy, 125);
    outer.addColorStop(0, 'rgba(255, 252, 238, 0.92)');
    outer.addColorStop(0.22, rgb(skyState.glow, 0.45));
    outer.addColorStop(0.55, rgb(skyState.glow, 0.14));
    outer.addColorStop(1, rgb(skyState.glow, 0));
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(sx, sy, 125, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous solar disc
    ctx.fillStyle = 'rgba(255, 253, 245, 0.98)';
    ctx.beginPath();
    ctx.arc(sx, sy, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawMoon(ctx, mx, my, skyState) {
    const a = Math.min(1, skyState.starAlpha * 1.15);
    ctx.save();
    // Atmospheric moon halo
    const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 115);
    halo.addColorStop(0, `rgba(235, 244, 255, ${0.38 * a})`);
    halo.addColorStop(0.35, `rgba(180, 208, 250, ${0.13 * a})`);
    halo.addColorStop(1, 'rgba(140, 175, 240, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 115, 0, Math.PI * 2);
    ctx.fill();

    // Clean luminous crescent moon (true geometric crescent, no dark opaque occluder!)
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-0.35);
    ctx.fillStyle = `rgba(252, 249, 236, ${0.96 * a})`;
    ctx.beginPath();
    ctx.arc(0, 0, 16, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.quadraticCurveTo(-2, 0, Math.cos(Math.PI * 0.32) * 16, Math.sin(Math.PI * 0.32) * 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  _drawCirrus(ctx, w, horizonY, cameraX, skyState) {
    const wrapW = 2900;
    ctx.save();
    for (const c of this.cirrus) {
      const sx = ((c.x - cameraX * 0.03) % wrapW + wrapW) % wrapW - 260;
      if (sx > w + 260) continue;
      const sy = c.yNorm * horizonY;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(c.tilt);
      const grad = ctx.createLinearGradient(-c.len * 0.5, 0, c.len * 0.5, 0);
      grad.addColorStop(0, rgb(skyState.cloudLight, 0));
      grad.addColorStop(0.35, rgb(skyState.cloudLight, 0.24));
      grad.addColorStop(0.65, rgb(skyState.cloudLight, 0.28));
      grad.addColorStop(1, rgb(skyState.cloudLight, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.len * 0.5, c.thick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawContrail(ctx, w, horizonY, skyState) {
    const pts = this.contrail.points;
    if (pts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const fade = Math.max(0, 1 - p1.age / 24) * 0.55;
      ctx.strokeStyle = rgb(skyState.cloudLight, fade);
      ctx.lineWidth = 1.2 + (p1.age / 24) * 3.8;
      ctx.beginPath();
      ctx.moveTo(p0.x * w, p0.y * horizonY);
      ctx.lineTo(p1.x * w, p1.y * horizonY);
      ctx.stroke();
    }
    // Tiny gleaming plane speck at the tip
    if (this.contrail.x >= 0 && this.contrail.x <= 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(this.contrail.x * w, this.contrail.y * horizonY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawCumulus(ctx, w, horizonY, cameraX, skyState, cel) {
    const wrapW = 2900;
    const nightDim = 0.42 + 0.58 * skyState.ambientLight;

    for (const cloud of this.cumulus) {
      const cx = ((cloud.x - cameraX * 0.07) % wrapW + wrapW) % wrapW - 300;
      if (cx > w + 340) continue;
      const cy = cloud.yNorm * horizonY;
      const sc = cloud.scale;
      const lightShiftX = cel.sunVisible ? Math.sign(cel.sunX - cx) * 3.5 : 0;

      ctx.save();
      // Clip cleanly at the flat condensation base for authentic Makoto Shinkai cumulus!
      ctx.beginPath();
      ctx.rect(cx - 260 * sc, cy - 260 * sc, 520 * sc, 272 * sc);
      ctx.clip();

      // 1) Sunlit rim / outer glow halo on the upper puffs
      ctx.fillStyle = rgb(skyState.glow, 0.42 * nightDim);
      ctx.beginPath();
      for (const p of cloud.puffs) {
        const px = cx + (p.ox + lightShiftX) * sc;
        const py = cy + (p.oy - 3.5) * sc;
        ctx.moveTo(px + p.r * sc, py);
        ctx.arc(px, py, p.r * sc, 0, Math.PI * 2);
      }
      ctx.fill();

      // 2) Unified painted cloud body with rich top-to-bottom sunlit-to-shadow gradient
      const grad = ctx.createLinearGradient(cx, cy - cloud.towerH * 1.2 * sc, cx, cy + 16 * sc);
      grad.addColorStop(0.0, rgb(skyState.cloudLight, 0.98 * nightDim));
      grad.addColorStop(0.58, rgb(skyState.cloudLight, 0.90 * nightDim));
      grad.addColorStop(0.84, rgb(skyState.cloudShadow, 0.80 * nightDim));
      grad.addColorStop(1.0, rgb(skyState.cloudShadow, 0.66 * nightDim));
      ctx.fillStyle = grad;
      ctx.beginPath();
      for (const p of cloud.puffs) {
        const px = cx + p.ox * sc;
        const py = cy + p.oy * sc;
        ctx.moveTo(px + p.r * sc, py);
        ctx.arc(px, py, p.r * sc, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.restore();
    }
  }

  _drawMidClouds(ctx, w, horizonY, cameraX, skyState) {
    const wrapW = 2900;
    const nightDim = 0.38 + 0.62 * skyState.ambientLight;

    for (const c of this.midClouds) {
      const cx = ((c.x - cameraX * 0.14) % wrapW + wrapW) % wrapW - 220;
      if (cx > w + 240) continue;
      const cy = c.yNorm * horizonY;

      // Single unified path per cloud so there are ZERO overlapping oval seams!
      const grad = ctx.createLinearGradient(cx, cy - 36, cx, cy + 16);
      grad.addColorStop(0, rgb(skyState.cloudLight, c.alpha * 0.86 * nightDim));
      grad.addColorStop(0.65, rgb(skyState.cloudLight, c.alpha * 0.62 * nightDim));
      grad.addColorStop(1, rgb(skyState.cloudShadow, c.alpha * 0.42 * nightDim));

      ctx.fillStyle = grad;
      ctx.beginPath();
      for (const p of c.puffs) {
        ctx.moveTo(cx + p.ox + p.rx, cy + p.oy);
        ctx.ellipse(cx + p.ox, cy + p.oy, p.rx, p.ry, 0, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  _drawBirds(ctx, w, horizonY, cameraX, skyState) {
    ctx.save();
    ctx.strokeStyle = rgb(skyState.cloudShadow, 0.65);
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (const b of this.birds) {
      const sx = b.x - cameraX * 0.12;
      if (sx < -40 || sx > w + 40) continue;
      const sy = b.yNorm * horizonY + Math.sin(b.wingPhase * 0.5) * 3;
      const flap = Math.sin(b.wingPhase) * b.size * 0.65;
      ctx.beginPath();
      ctx.moveTo(sx - b.size * 1.4, sy - flap);
      ctx.quadraticCurveTo(sx - b.size * 0.5, sy - b.size * 0.45, sx, sy);
      ctx.quadraticCurveTo(sx + b.size * 0.5, sy - b.size * 0.45, sx + b.size * 1.4, sy - flap);
      ctx.stroke();
    }
    ctx.restore();
  }
}
