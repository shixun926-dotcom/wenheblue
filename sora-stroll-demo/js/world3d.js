// world3d.js — 3D First-Person Japanese/East-Asian Riverside Street ("晚风路 / 沿江路")
// Features: low-rise neighborhood houses with glowing windows, white-trunked roadside trees,
// concrete utility poles with catenary power lines, towering distant steel transmission pylon,
// riverside promenade with benches & railings, animated reflective river, far-bank apartments,
// distant mountains, and drifting 3D leaves.

import * as THREE from '../vendor/three.module.min.js';

function makeCanvasTexture(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoadTexture() {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#524b5c';
      ctx.fillRect(0, 0, w, h);
      // Fine asphalt grain
      for (let i = 0; i < 6500; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const v = 64 + Math.floor(Math.random() * 30);
        ctx.fillStyle = `rgba(${v},${v - 2},${v + 8},0.34)`;
        ctx.fillRect(x, y, 2, 2);
      }
      // Subtle weathered patches / damp sky-catching pink sheen
      for (let i = 0; i < 48; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 18 + Math.random() * 58;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, 'rgba(232, 152, 174, 0.26)');
        g.addColorStop(1, 'rgba(232, 152, 174, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle curb line edges
      ctx.fillStyle = 'rgba(210, 200, 212, 0.14)';
      ctx.fillRect(18, 0, 4, h);
      ctx.fillRect(w - 22, 0, 4, h);
    },
    1,
    18
  );
}

function createSidewalkTexture() {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#7c7682';
      ctx.fillRect(0, 0, w, h);
      const step = 32;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const v = 114 + Math.floor(Math.random() * 18);
          ctx.fillStyle = `rgb(${v},${v - 4},${v + 4})`;
          ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
    },
    2,
    46
  );
}

function createPlasterTexture() {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#8b8e9a';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const v = 122 + Math.floor(Math.random() * 28);
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 8},0.22)`;
        ctx.fillRect(x, y, 3, 3);
      }
      // Subtle lower wall weathering
      const grad = ctx.createLinearGradient(0, h * 0.68, 0, h);
      grad.addColorStop(0, 'rgba(40,42,54,0)');
      grad.addColorStop(1, 'rgba(40,42,54,0.34)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    },
    2,
    1
  );
}

function createHazardStripeTexture() {
  return makeCanvasTexture(64, 128, (ctx, w, h) => {
    ctx.fillStyle = '#e5bd3b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f2026';
    for (let i = -h; i < h * 2; i += 24) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i + 16);
      ctx.lineTo(w, i + 28);
      ctx.lineTo(0, i + 12);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function createSignTexture(text, bgHex, sub = '') {
  return makeCanvasTexture(256, 84, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, sub ? h * 0.42 : h * 0.52);
    if (sub) {
      ctx.font = '13px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillText(sub, w * 0.5, h * 0.78);
    }
  });
}

function createGlowSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 240, 198, 1)');
  g.addColorStop(0.28, 'rgba(255, 212, 138, 0.55)');
  g.addColorStop(0.65, 'rgba(255, 190, 110, 0.14)');
  g.addColorStop(1, 'rgba(255, 180, 100, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform vec3 uHorizon;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  uniform float uLampStrength;

  void main() {
    // Gentle animated river ripples
    float w1 = sin(vWorldPos.z * 0.85 + uTime * 1.45 + vWorldPos.x * 0.35);
    float w2 = cos(vWorldPos.z * 1.65 - uTime * 1.15 - vWorldPos.x * 0.52);
    float ripple = (w1 * 0.5 + w2 * 0.5) * 0.5 + 0.5;

    // Sky reflection across the river surface
    vec3 col = mix(uMid * 0.72, uHorizon * 0.92, 0.35 + ripple * 0.45);

    // Subtle warm shimmer streaks from far-bank apartment lights at dusk/night
    float band = sin(vWorldPos.z * 0.55) * 0.5 + 0.5;
    float sparkle = smoothstep(0.68, 0.96, ripple) * band * uLampStrength;
    col += vec3(1.0, 0.82, 0.52) * sparkle * 0.38;

    // Distance atmospheric blend
    float dist = length(vWorldPos.xz - vec2(0.0, 0.0));
    col = mix(col, uHorizon * 0.85, smoothstep(55.0, 165.0, dist) * 0.45);

    gl_FragColor = vec4(col, 0.94);
  }
`;

export class World3D {
  constructor(scene) {
    this.scene = scene;
    this.benches = [];
    this.lampLights = [];
    this.lampGlows = [];
    this.windowMatsWarm = [];
    this.windowMatsCool = [];

    this._buildGroundAndRiver();
    this._buildLeftNeighborhood();
    this._buildRightPromenade();
    this._buildUtilityPolesAndWires();
    this._buildTransmissionTower();
    this._buildFarBankApartments();
    this._buildDistantMountains();
    this._buildFloatingLeaves();
  }

  _buildGroundAndRiver() {
    // Main asphalt road (x = -4.2 to +4.2, z = +24 to -156)
    const roadTex = createRoadTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.62,
      metalness: 0.14
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 185), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -66);
    this.scene.add(road);

    // Manhole covers along the street
    const manholeMat = new THREE.MeshStandardMaterial({ color: 0x222228, roughness: 0.5, metalness: 0.4 });
    for (const mz of [-8, -32, -58, -86, -114]) {
      const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 16), manholeMat);
      mh.position.set(-1.3, 0.012, mz);
      this.scene.add(mh);
    }

    // Left narrow sidewalk strip (x = -4.3 to -6.2)
    const swTex = createSidewalkTexture();
    const swMat = new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.82 });
    const leftWalk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 185), swMat);
    leftWalk.position.set(-5.3, 0.07, -66);
    this.scene.add(leftWalk);

    // Right wide riverside promenade sidewalk (x = +4.2 to +9.2)
    const rightWalk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 185), swMat);
    rightWalk.position.set(6.7, 0.09, -66);
    this.scene.add(rightWalk);

    // Concrete riverbank wall dropping down to water
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x62606c, roughness: 0.88 });
    const riverWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 185), wallMat);
    riverWall.position.set(9.4, -0.95, -66);
    this.scene.add(riverWall);

    // Animated shimmering River surface (x = +9.5 to +40)
    this.waterUniforms = {
      uTime: { value: 0 },
      uHorizon: { value: new THREE.Color(0xff9e8a) },
      uMid: { value: new THREE.Color(0xd86084) },
      uGlow: { value: new THREE.Color(0xffc294) },
      uLampStrength: { value: 0.85 }
    };
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      uniforms: this.waterUniforms,
      transparent: true
    });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(34, 240), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(26, -1.25, -72);
    this.scene.add(river);
  }

  _createWindowMat(warm = true) {
    const mat = new THREE.MeshStandardMaterial({
      color: warm ? 0xffe4b0 : 0xcde8ff,
      emissive: warm ? 0xffbe68 : 0x8cc8ff,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    if (warm) this.windowMatsWarm.push(mat);
    else this.windowMatsCool.push(mat);
    return mat;
  }

  _buildLeftNeighborhood() {
    const plasterTex = createPlasterTexture();
    const wallMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.82 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x24262e, roughness: 0.6 });
    const warmWinMat = this._createWindowMat(true);
    const coolWinMat = this._createWindowMat(false);

    // Series of cozy low-rise houses along the left side (z = +4 to -130)
    const houses = [
      { z: -4, len: 10.5, h: 3.4, d: 6.2, cool: false },
      { z: -18, len: 11.5, h: 3.2, d: 6.0, cool: true },
      { z: -33, len: 12.0, h: 3.7, d: 6.4, cool: false },
      { z: -49, len: 10.0, h: 3.3, d: 5.8, cool: false },
      { z: -64, len: 13.0, h: 3.8, d: 6.5, cool: true },
      { z: -81, len: 11.0, h: 3.4, d: 6.0, cool: false },
      { z: -97, len: 12.5, h: 3.6, d: 6.4, cool: false },
      { z: -114, len: 11.5, h: 3.5, d: 6.0, cool: true }
    ];

    for (const h of houses) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(h.d, h.h, h.len), wallMat);
      body.position.set(-9.1, h.h * 0.5, h.z);
      grp.add(body);

      // Pitched tiled roof overhang
      const roof = new THREE.Mesh(new THREE.ConeGeometry(h.len * 0.62, 1.55, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(h.d / (h.len * 0.72), 1, 1.16);
      roof.position.set(-9.1, h.h + 0.74, h.z);
      grp.add(roof);

      // Street-facing windows with security bars (matching reference!)
      for (let i = 0; i < 2; i++) {
        const wz = h.z - h.len * 0.24 + i * (h.len * 0.48);
        const lit = i === 1 || Math.abs(h.z) % 3 === 0;
        const winMat = lit ? (h.cool && i === 0 ? coolWinMat : warmWinMat) : frameMat;
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.25), winMat);
        win.rotation.y = Math.PI / 2;
        win.position.set(-9.1 + h.d * 0.5 + 0.03, 1.75, wz);
        grp.add(win);

        // Dark vertical iron window bars
        for (let b = -3; b <= 3; b++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.28, 0.03), frameMat);
          bar.position.set(-9.1 + h.d * 0.5 + 0.06, 1.75, wz + b * 0.24);
          grp.add(bar);
        }
      }

      this.scene.add(grp);
    }

    // Classic blue street sign "晚风路" on left sidewalk (matches reference!)
    this._addStreetSign(-4.45, -15.5, '晚风路', '#1f5a96', 'WANFENG RD', 0);

    // Glowing Japanese vending machine tucked beside a house at z = -40
    this._addVendingMachine(-5.8, -40.5);

    // Roadside trees with white-painted lower trunks along left sidewalk
    for (const tz of [-6.5, -24, -44, -68, -92, -118]) {
      this._addStylizedTree(-4.6, tz, 1.05 + ((Math.abs(tz) * 17) % 10) * 0.025);
    }
  }

  _addVendingMachine(x, z) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 1.85, 1.15),
      new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.4 })
    );
    body.position.set(0, 0.925, 0);
    grp.add(body);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.72),
      new THREE.MeshStandardMaterial({
        color: 0xe2f6ff,
        emissive: 0x9ce0ff,
        emissiveIntensity: 1.1
      })
    );
    screen.rotation.y = Math.PI / 2;
    screen.position.set(0.42, 1.22, 0);
    grp.add(screen);

    const light = new THREE.PointLight(0xa8e4ff, 1.2, 8);
    light.position.set(0.8, 1.2, 0);
    grp.add(light);
    this.lampLights.push({ light, baseIntensity: 1.2 });

    grp.position.set(x, 0.14, z);
    this.scene.add(grp);
  }

  _addStreetSign(x, z, text, bgHex, sub, rotY = 0) {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x969aa6, metalness: 0.4, roughness: 0.5 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.7, 8), poleMat);
    pole.position.set(x, 1.35, z);
    this.scene.add(pole);

    const signTex = createSignTexture(text, bgHex, sub);
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.38, 0.04), signMat);
    board.position.set(x, 2.45, z);
    board.rotation.y = rotY;
    this.scene.add(board);
  }

  _addStylizedTree(x, z, scale = 1.0, inPlanter = false) {
    const grp = new THREE.Group();
    const baseY = inPlanter ? 0.52 : 0.12;

    // White-painted lower trunk (经典刷白树干!)
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xdcdce0, roughness: 0.9 });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x46362c, roughness: 0.92 });
    const lowerTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.24 * scale, 1.45 * scale, 9), whiteMat);
    lowerTrunk.position.y = baseY + 0.72 * scale;
    grp.add(lowerTrunk);

    const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * scale, 0.19 * scale, 1.6 * scale, 8), barkMat);
    upperTrunk.position.y = baseY + 2.15 * scale;
    grp.add(upperTrunk);

    // Rich organic stylized foliage crown (multiple overlapping dodecahedrons for painterly volume)
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x354b2c, roughness: 0.88, flatShading: true });
    const leafMid = new THREE.MeshStandardMaterial({ color: 0x4f6c38, roughness: 0.85, flatShading: true });
    const leafLit = new THREE.MeshStandardMaterial({ color: 0x728a46, roughness: 0.82, flatShading: true });

    const blobs = [
      { ox: 0, oy: 3.4, oz: 0, r: 1.45, mat: leafMid },
      { ox: -0.95, oy: 3.1, oz: 0.55, r: 1.05, mat: leafDark },
      { ox: 0.95, oy: 3.25, oz: -0.45, r: 1.12, mat: leafLit },
      { ox: 0.35, oy: 4.15, oz: 0.35, r: 1.08, mat: leafLit },
      { ox: -0.55, oy: 3.85, oz: -0.65, r: 1.0, mat: leafDark },
      { ox: 0.75, oy: 2.95, oz: 0.75, r: 0.92, mat: leafMid }
    ];
    for (const b of blobs) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(b.r * scale, 1), b.mat);
      m.position.set(b.ox * scale, baseY + b.oy * scale, b.oz * scale);
      m.rotation.set(b.ox * 2, b.oz * 3, b.oy);
      grp.add(m);
    }

    grp.position.set(x, 0, z);
    this.scene.add(grp);
  }

  _buildRightPromenade() {
    // White concrete riverside railing along x = +9.1
    const railMat = new THREE.MeshStandardMaterial({ color: 0xbec0ca, roughness: 0.78 });
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 185), railMat);
    topRail.position.set(9.1, 1.18, -66);
    this.scene.add(topRail);

    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 185), railMat);
    midRail.position.set(9.1, 0.68, -66);
    this.scene.add(midRail);

    for (let z = 18; z >= -148; z -= 2.6) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), railMat);
      post.position.set(9.1, 0.62, z);
      this.scene.add(post);
    }

    // Classic green "沿江路" sign near the right railing (matches reference!)
    this._addStreetSign(8.75, -13.5, '沿江路', '#1f684e', 'YANJIANG RD', -0.2);

    // Planter boxes with shrubs & large riverside trees
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x86848e, roughness: 0.86 });
    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x2d4226, roughness: 0.9, flatShading: true });

    for (const pz of [-4.5, -22, -42, -64, -88, -112]) {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 3.6), concreteMat);
      planter.position.set(5.6, 0.38, pz);
      this.scene.add(planter);

      // Bushes inside planter
      for (let s = -1; s <= 1; s++) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), shrubMat);
        bush.scale.set(1.2, 0.75, 1.15);
        bush.position.set(5.6 + (s % 2) * 0.18, 0.72, pz + s * 1.05);
        this.scene.add(bush);
      }
      this._addStylizedTree(5.6, pz, 1.16, true);
    }

    // Wooden park benches facing the river & evening sky (interactive: press E to sit!)
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c5a32, roughness: 0.72 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x22242a, roughness: 0.5, metalness: 0.4 });
    for (const bz of [-2.0, -14.5, -34.0, -56.0, -80.0, -104.0]) {
      const bench = new THREE.Group();
      // Seat slats
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 1.85), woodMat);
      seat.position.set(0, 0.46, 0);
      bench.add(seat);
      // Backrest slats
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.85), woodMat);
      back.position.set(-0.26, 0.76, 0);
      back.rotation.z = 0.16;
      bench.add(back);
      // Iron legs & armrests
      for (const lz of [-0.76, 0.76]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.46, 0.07), ironMat);
        leg.position.set(0, 0.23, lz);
        bench.add(leg);
      }
      bench.position.set(7.85, 0.18, bz);
      this.scene.add(bench);

      // Register sit spot (facing toward river + sunset sky)
      this.benches.push({ x: 7.9, z: bz, lookYaw: -0.45 });
    }

    // Warm streetlamps lining the promenade
    const glowTex = createGlowSpriteTexture();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b3d46, metalness: 0.35, roughness: 0.6 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });

    for (let z = 4; z >= -124; z -= 16) {
      const lampGrp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 5.2, 8), poleMat);
      pole.position.set(4.55, 2.65, z);
      lampGrp.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.07), poleMat);
      arm.position.set(4.05, 5.15, z);
      lampGrp.add(arm);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bulbMat);
      bulb.position.set(3.55, 5.05, z);
      lampGrp.add(bulb);

      // Soft warm glow sprite (always crisp & atmospheric, zero heavy GPU cost)
      const spriteMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffd796,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(3.55, 5.05, z);
      sprite.scale.set(2.4, 2.4, 1);
      lampGrp.add(sprite);
      this.lampGlows.push(spriteMat);

      // Place real PointLights on closer/alternating lamps for warm road pools
      if (z >= -76 && Math.abs(z) % 32 === 4) {
        const pl = new THREE.PointLight(0xffcb80, 4.2, 18, 1.6);
        pl.position.set(3.5, 4.7, z);
        lampGrp.add(pl);
        this.lampLights.push({ light: pl, baseIntensity: 4.2 });
      }

      this.scene.add(lampGrp);
    }
  }

  _buildUtilityPolesAndWires() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x8a8c96, roughness: 0.85 });
    const hazardTex = createHazardStripeTexture();
    const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.7 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x1e1d26, transparent: true, opacity: 0.72 });

    const poleZs = [12, -10, -32, -54, -76, -98, -120];
    const poleX = -4.35;

    for (const pz of poleZs) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 8.6, 8), poleMat);
      pole.position.set(poleX, 4.3, pz);
      this.scene.add(pole);

      // Yellow-black hazard wrap at pole base (just like reference!)
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.174, 1.25, 8), hazardMat);
      wrap.position.set(poleX, 0.72, pz);
      this.scene.add(wrap);

      // Double crossarms
      for (const cy of [7.9, 7.25]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.1), poleMat);
        arm.position.set(poleX, cy, pz);
        this.scene.add(arm);
      }
    }

    // Sagging 3D catenary power lines between utility poles
    const wireOffsets = [
      { dx: -0.82, y: 7.95 },
      { dx: -0.35, y: 7.95 },
      { dx: 0.35, y: 7.95 },
      { dx: 0.82, y: 7.95 },
      { dx: -0.65, y: 7.3 },
      { dx: 0.65, y: 7.3 }
    ];

    for (let i = 0; i < poleZs.length - 1; i++) {
      const z0 = poleZs[i];
      const z1 = poleZs[i + 1];
      for (const wo of wireOffsets) {
        const pts = [];
        const steps = 14;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const sag = Math.sin(t * Math.PI) * 0.58;
          pts.push(new THREE.Vector3(poleX + wo.dx, wo.y - sag, z0 + (z1 - z0) * t));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        this.scene.add(new THREE.Line(geo, wireMat));
      }
    }
  }

  _buildTransmissionTower() {
    // Iconic towering steel lattice High-Voltage Pylon silhouetted against the sunset sky!
    const tower = new THREE.Group();
    const steelMat = new THREE.LineBasicMaterial({ color: 0x3b3544, transparent: true, opacity: 0.85 });
    const pts = [];

    const levels = [
      { y: 0, w: 6.8 },
      { y: 12, w: 4.8 },
      { y: 24, w: 3.1 },
      { y: 36, w: 1.9 },
      { y: 46, w: 1.2 },
      { y: 54, w: 0.3 }
    ];

    // 4 main corner legs + horizontal rings + X-bracing
    for (let i = 0; i < levels.length - 1; i++) {
      const a = levels[i];
      const b = levels[i + 1];
      const cornersA = [
        [-a.w, a.y, -a.w],
        [a.w, a.y, -a.w],
        [a.w, a.y, a.w],
        [-a.w, a.y, a.w]
      ];
      const cornersB = [
        [-b.w, b.y, -b.w],
        [b.w, b.y, -b.w],
        [b.w, b.y, b.w],
        [-b.w, b.y, b.w]
      ];

      for (let c = 0; c < 4; c++) {
        const n = (c + 1) % 4;
        // Leg
        pts.push(new THREE.Vector3(...cornersA[c]), new THREE.Vector3(...cornersB[c]));
        // Horizontal brace
        pts.push(new THREE.Vector3(...cornersB[c]), new THREE.Vector3(...cornersB[n]));
        // X-bracing diagonals
        pts.push(new THREE.Vector3(...cornersA[c]), new THREE.Vector3(...cornersB[n]));
        pts.push(new THREE.Vector3(...cornersA[n]), new THREE.Vector3(...cornersB[c]));
      }
    }

    // 3 pairs of sweeping transmission cross-arms
    const armSpecs = [
      { y: 31, span: 9.5, baseW: 2.3 },
      { y: 40, span: 11.2, baseW: 1.6 },
      { y: 48, span: 7.4, baseW: 1.0 }
    ];
    for (const arm of armSpecs) {
      for (const side of [-1, 1]) {
        const tip = new THREE.Vector3(side * arm.span, arm.y, 0);
        pts.push(new THREE.Vector3(side * arm.baseW, arm.y + 1.8, -arm.baseW), tip);
        pts.push(new THREE.Vector3(side * arm.baseW, arm.y + 1.8, arm.baseW), tip);
        pts.push(new THREE.Vector3(side * arm.baseW, arm.y - 1.4, -arm.baseW), tip);
        pts.push(new THREE.Vector3(side * arm.baseW, arm.y - 1.4, arm.baseW), tip);
      }
    }

    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const lines = new THREE.LineSegments(geo, steelMat);
    tower.add(lines);

    tower.position.set(-2.5, 0, -138);
    this.scene.add(tower);
  }

  _buildFarBankApartments() {
    // Row of atmospheric mid-rise apartment buildings across the river (x = +43)
    const facadeMat = new THREE.MeshStandardMaterial({ color: 0x524c5c, roughness: 0.9 });
    const warmWinMat = this._createWindowMat(true);
    const coolWinMat = this._createWindowMat(false);

    const blocks = [
      { z: -4, w: 18, h: 17 },
      { z: -26, w: 20, h: 21 },
      { z: -50, w: 17, h: 16 },
      { z: -72, w: 22, h: 20 },
      { z: -98, w: 19, h: 18 },
      { z: -122, w: 21, h: 15 }
    ];

    for (const b of blocks) {
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(10, b.h, b.w), facadeMat);
      bldg.position.set(44, b.h * 0.5 - 1.0, b.z);
      this.scene.add(bldg);

      // Grid of warmly glowing evening apartment windows facing the river!
      const floors = Math.floor(b.h / 2.8);
      const cols = Math.floor(b.w / 3.0);
      for (let f = 0; f < floors; f++) {
        for (let c = 0; c < cols; c++) {
          // Deterministic lit pattern (~55% lit like real twilight!)
          const hash = Math.sin((b.z + f * 17 + c * 31) * 12.9898) * 43758.5453;
          if (hash - Math.floor(hash) < 0.44) continue;
          const isCool = hash - Math.floor(hash) > 0.88;
          const win = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 1.05),
            isCool ? coolWinMat : warmWinMat
          );
          win.rotation.y = -Math.PI / 2;
          win.position.set(
            38.92,
            1.6 + f * 2.75,
            b.z - b.w * 0.5 + 1.8 + c * 2.95
          );
          this.scene.add(win);
        }
      }
    }
  }

  _buildDistantMountains() {
    const mMat = new THREE.MeshStandardMaterial({
      color: 0x453a54,
      roughness: 1.0,
      flatShading: true
    });
    const peaks = [
      { x: -38, z: -210, r: 58, h: 36 },
      { x: 4, z: -225, r: 64, h: 42 },
      { x: 56, z: -195, r: 54, h: 34 },
      { x: 82, z: -125, r: 46, h: 28 },
      { x: 84, z: -45, r: 52, h: 30 },
      { x: -72, z: -165, r: 56, h: 32 }
    ];
    for (const p of peaks) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 7), mMat);
      cone.position.set(p.x, p.h * 0.5 - 3, p.z);
      this.scene.add(cone);
    }
  }

  _buildFloatingLeaves() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    this.leafVels = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = 0.6 + Math.random() * 8.0;
      positions[i * 3 + 2] = 10 - Math.random() * 130;
      this.leafVels.push({
        vx: 0.25 + Math.random() * 0.35,
        vy: -0.22 - Math.random() * 0.28,
        vz: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf4df8c,
      size: 0.14,
      transparent: true,
      opacity: 0.78
    });
    this.leaves = new THREE.Points(geo, mat);
    this.scene.add(this.leaves);
  }

  update(dt, timeSec, skyState) {
    // Sync river water shader with live sky colors
    this.waterUniforms.uTime.value = timeSec;
    this.waterUniforms.uHorizon.value.setRGB(...skyState.horizon);
    this.waterUniforms.uMid.value.setRGB(...skyState.mid);
    this.waterUniforms.uGlow.value.setRGB(...skyState.glow);
    this.waterUniforms.uLampStrength.value = skyState.lampStrength;

    // Sync streetlamps & glowing windows with twilight/night
    for (const l of this.lampLights) {
      l.light.intensity = l.baseIntensity * skyState.lampStrength;
    }
    for (const g of this.lampGlows) {
      g.opacity = 0.08 + 0.82 * skyState.lampStrength;
    }
    for (const m of this.windowMatsWarm) {
      m.emissiveIntensity = 0.12 + 1.15 * skyState.lampStrength;
    }
    for (const m of this.windowMatsCool) {
      m.emissiveIntensity = 0.12 + 0.95 * skyState.lampStrength;
    }

    // Drift falling leaves gently in the evening breeze
    const pos = this.leaves.geometry.attributes.position.array;
    for (let i = 0; i < this.leafVels.length; i++) {
      const v = this.leafVels[i];
      pos[i * 3] += (v.vx + Math.sin(timeSec * 1.4 + v.phase) * 0.25) * dt;
      pos[i * 3 + 1] += v.vy * dt;
      pos[i * 3 + 2] += v.vz * dt;
      if (pos[i * 3 + 1] < 0.15) {
        pos[i * 3 + 1] = 6.5 + Math.random() * 2.5;
        pos[i * 3] = -8 + Math.random() * 18;
      }
      if (pos[i * 3] > 12) pos[i * 3] = -8;
    }
    this.leaves.geometry.attributes.position.needsUpdate = true;
  }
}
