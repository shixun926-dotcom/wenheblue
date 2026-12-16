// sky3d.js — Custom GLSL Procedural Anime Sky Dome (Volumetric-style Sunset Clouds, 24h Cycle, Stars & Milky Way)
// Inspired by Makoto Shinkai & the user's pink-coral-violet riverside twilight reference.

import * as THREE from '../vendor/three.module.min.js';

const KEYFRAMES = [
  // 00:00 Midnight Starry Sky
  {
    h: 0.0,
    zenith: [0.025, 0.04, 0.11],
    upper: [0.045, 0.08, 0.20],
    mid: [0.08, 0.13, 0.28],
    horizon: [0.14, 0.20, 0.36],
    glow: [0.22, 0.30, 0.52],
    cloudLight: [0.20, 0.26, 0.44],
    cloudShadow: [0.05, 0.07, 0.16],
    fog: [0.08, 0.11, 0.22],
    sunColor: [0.45, 0.56, 0.82],
    sunIntensity: 0.28,
    hemiSky: [0.18, 0.25, 0.48],
    hemiGround: [0.07, 0.08, 0.14],
    hemiIntensity: 0.55,
    starAlpha: 1.0,
    lampStrength: 1.0,
    cloudDensity: 0.42,
    label: '星夜',
    sub: '星空と静寂'
  },
  // 04:30 Pre-Dawn
  {
    h: 4.5,
    zenith: [0.06, 0.09, 0.24],
    upper: [0.15, 0.17, 0.38],
    mid: [0.34, 0.26, 0.48],
    horizon: [0.68, 0.44, 0.54],
    glow: [0.92, 0.58, 0.56],
    cloudLight: [0.78, 0.52, 0.60],
    cloudShadow: [0.16, 0.15, 0.32],
    fog: [0.26, 0.22, 0.36],
    sunColor: [0.85, 0.60, 0.62],
    sunIntensity: 0.45,
    hemiSky: [0.42, 0.34, 0.54],
    hemiGround: [0.14, 0.12, 0.18],
    hemiIntensity: 0.65,
    starAlpha: 0.45,
    lampStrength: 0.78,
    cloudDensity: 0.55,
    label: '黎明',
    sub: '夜明け前'
  },
  // 05:50 Dawn (Rose-Gold)
  {
    h: 5.85,
    zenith: [0.18, 0.32, 0.64],
    upper: [0.40, 0.48, 0.74],
    mid: [0.84, 0.58, 0.66],
    horizon: [1.0, 0.80, 0.66],
    glow: [1.0, 0.88, 0.70],
    cloudLight: [1.0, 0.82, 0.76],
    cloudShadow: [0.46, 0.42, 0.60],
    fog: [0.68, 0.56, 0.58],
    sunColor: [1.0, 0.82, 0.68],
    sunIntensity: 1.05,
    hemiSky: [0.78, 0.72, 0.86],
    hemiGround: [0.32, 0.26, 0.28],
    hemiIntensity: 0.82,
    starAlpha: 0.05,
    lampStrength: 0.18,
    cloudDensity: 0.58,
    label: '拂晓',
    sub: '朝焼けの空'
  },
  // 12:30 Crisp Japanese Summer Midday
  {
    h: 12.5,
    zenith: [0.08, 0.36, 0.82],
    upper: [0.20, 0.55, 0.94],
    mid: [0.48, 0.76, 0.98],
    horizon: [0.80, 0.93, 1.0],
    glow: [1.0, 0.98, 0.92],
    cloudLight: [1.0, 1.0, 1.0],
    cloudShadow: [0.56, 0.70, 0.88],
    fog: [0.68, 0.83, 0.96],
    sunColor: [1.0, 0.97, 0.90],
    sunIntensity: 1.65,
    hemiSky: [0.72, 0.88, 1.0],
    hemiGround: [0.38, 0.42, 0.44],
    hemiIntensity: 1.0,
    starAlpha: 0.0,
    lampStrength: 0.0,
    cloudDensity: 0.52,
    label: '晴昼',
    sub: '入道雲の午後'
  },
  // 16:30 Golden Afternoon
  {
    h: 16.5,
    zenith: [0.16, 0.38, 0.74],
    upper: [0.38, 0.56, 0.84],
    mid: [0.78, 0.70, 0.72],
    horizon: [1.0, 0.82, 0.58],
    glow: [1.0, 0.86, 0.56],
    cloudLight: [1.0, 0.92, 0.78],
    cloudShadow: [0.50, 0.52, 0.68],
    fog: [0.76, 0.66, 0.60],
    sunColor: [1.0, 0.84, 0.60],
    sunIntensity: 1.35,
    hemiSky: [0.85, 0.76, 0.72],
    hemiGround: [0.34, 0.28, 0.26],
    hemiIntensity: 0.88,
    starAlpha: 0.0,
    lampStrength: 0.05,
    cloudDensity: 0.58,
    label: '金色午后',
    sub: '金色の風'
  },
  // 18:15 ICONIC PINK-VIOLET-CORAL TWILIGHT (matches the reference image!)
  {
    h: 18.25,
    zenith: [0.16, 0.14, 0.38],
    upper: [0.42, 0.22, 0.48],
    mid: [0.86, 0.38, 0.52],
    horizon: [1.0, 0.62, 0.54],
    glow: [1.0, 0.76, 0.58],
    cloudLight: [1.0, 0.64, 0.62],
    cloudShadow: [0.28, 0.18, 0.38],
    fog: [0.44, 0.28, 0.38],
    sunColor: [1.0, 0.62, 0.52],
    sunIntensity: 0.92,
    hemiSky: [0.86, 0.56, 0.68],
    hemiGround: [0.34, 0.24, 0.30],
    hemiIntensity: 1.18,
    starAlpha: 0.18,
    lampStrength: 0.88,
    cloudDensity: 0.66,
    label: '逢魔黄昏',
    sub: '晚风与粉霞'
  },
  // 19:25 Blue Hour
  {
    h: 19.4,
    zenith: [0.06, 0.09, 0.26],
    upper: [0.12, 0.18, 0.42],
    mid: [0.24, 0.28, 0.54],
    horizon: [0.54, 0.38, 0.54],
    glow: [0.76, 0.46, 0.52],
    cloudLight: [0.46, 0.40, 0.60],
    cloudShadow: [0.10, 0.13, 0.28],
    fog: [0.16, 0.18, 0.34],
    sunColor: [0.64, 0.52, 0.72],
    sunIntensity: 0.42,
    hemiSky: [0.28, 0.32, 0.58],
    hemiGround: [0.10, 0.10, 0.18],
    hemiIntensity: 0.62,
    starAlpha: 0.65,
    lampStrength: 0.98,
    cloudDensity: 0.50,
    label: '蓝调时刻',
    sub: '黄昏の余韻'
  },
  // 21:00 Deep Starry Night
  {
    h: 21.0,
    zenith: [0.025, 0.04, 0.11],
    upper: [0.045, 0.08, 0.20],
    mid: [0.08, 0.13, 0.28],
    horizon: [0.14, 0.20, 0.36],
    glow: [0.22, 0.30, 0.52],
    cloudLight: [0.20, 0.26, 0.44],
    cloudShadow: [0.05, 0.07, 0.16],
    fog: [0.08, 0.11, 0.22],
    sunColor: [0.45, 0.56, 0.82],
    sunIntensity: 0.28,
    hemiSky: [0.18, 0.25, 0.48],
    hemiGround: [0.07, 0.08, 0.14],
    hemiIntensity: 0.55,
    starAlpha: 1.0,
    lampStrength: 1.0,
    cloudDensity: 0.42,
    label: '星夜',
    sub: '天の川の下で'
  },
  // 24:00 Wrap
  {
    h: 24.0,
    zenith: [0.025, 0.04, 0.11],
    upper: [0.045, 0.08, 0.20],
    mid: [0.08, 0.13, 0.28],
    horizon: [0.14, 0.20, 0.36],
    glow: [0.22, 0.30, 0.52],
    cloudLight: [0.20, 0.26, 0.44],
    cloudShadow: [0.05, 0.07, 0.16],
    fog: [0.08, 0.11, 0.22],
    sunColor: [0.45, 0.56, 0.82],
    sunIntensity: 0.28,
    hemiSky: [0.18, 0.25, 0.48],
    hemiGround: [0.07, 0.08, 0.14],
    hemiIntensity: 0.55,
    starAlpha: 1.0,
    lampStrength: 1.0,
    cloudDensity: 0.42,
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
function lerpArr(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function sampleSky3D(hour) {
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
  const t = smoothstep((h - k0.h) / Math.max(0.0001, k1.h - k0.h));
  const nearest = t < 0.5 ? k0 : k1;
  return {
    hour: h,
    zenith: lerpArr(k0.zenith, k1.zenith, t),
    upper: lerpArr(k0.upper, k1.upper, t),
    mid: lerpArr(k0.mid, k1.mid, t),
    horizon: lerpArr(k0.horizon, k1.horizon, t),
    glow: lerpArr(k0.glow, k1.glow, t),
    cloudLight: lerpArr(k0.cloudLight, k1.cloudLight, t),
    cloudShadow: lerpArr(k0.cloudShadow, k1.cloudShadow, t),
    fog: lerpArr(k0.fog, k1.fog, t),
    sunColor: lerpArr(k0.sunColor, k1.sunColor, t),
    sunIntensity: lerp(k0.sunIntensity, k1.sunIntensity, t),
    hemiSky: lerpArr(k0.hemiSky, k1.hemiSky, t),
    hemiGround: lerpArr(k0.hemiGround, k1.hemiGround, t),
    hemiIntensity: lerp(k0.hemiIntensity, k1.hemiIntensity, t),
    starAlpha: lerp(k0.starAlpha, k1.starAlpha, t),
    lampStrength: lerp(k0.lampStrength, k1.lampStrength, t),
    cloudDensity: lerp(k0.cloudDensity, k1.cloudDensity, t),
    label: nearest.label,
    sub: nearest.sub
  };
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vWorldDir;

  uniform float uTime;
  uniform vec3 uZenith;
  uniform vec3 uUpper;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGlow;
  uniform vec3 uCloudLight;
  uniform vec3 uCloudShadow;
  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  uniform float uStarAlpha;
  uniform float uCloudDensity;

  // Hash & 2D value noise for crisp painterly FBM clouds
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 6; i++) {
      v += amp * noise(p);
      p = rot * p * 2.04 + vec2(11.3, 7.1);
      amp *= 0.50;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float y = clamp(dir.y, 0.0, 1.0);

    // 1. Multi-stop Japanese anime sky gradient
    vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.20, y));
    sky = mix(sky, uUpper, smoothstep(0.18, 0.52, y));
    sky = mix(sky, uZenith, smoothstep(0.48, 0.94, y));

    // 2. Solar atmospheric bloom & sun disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunElev = smoothstep(-0.18, 0.12, uSunDir.y);
    sky += uGlow * pow(sunDot, 4.0) * 0.42 * sunElev;
    sky += uGlow * pow(sunDot, 28.0) * 0.55 * sunElev;
    float sunDisc = smoothstep(0.9982, 0.9994, sunDot) * smoothstep(-0.04, 0.05, uSunDir.y);
    sky += vec3(1.0, 0.97, 0.90) * sunDisc * 1.4;

    // 3. Stars & subtle Milky Way at night / twilight
    if (uStarAlpha > 0.01 && dir.y > 0.02) {
      // Diagonal Milky Way glow
      float mwCoord = dot(dir, normalize(vec3(0.55, 0.42, -0.72)));
      float mwBand = exp(-mwCoord * mwCoord * 14.0);
      float mwNoise = fbm(dir.xz / (dir.y + 0.35) * 2.2);
      sky += vec3(0.55, 0.66, 0.95) * mwBand * (0.14 + 0.20 * mwNoise) * uStarAlpha * smoothstep(0.04, 0.28, y);

      // Crisp twinkling starfield
      vec2 starUV = dir.xz / (dir.y + 0.25) * 95.0;
      vec2 id = floor(starUV);
      vec2 gv = fract(starUV) - 0.5;
      float rnd = hash21(id);
      if (rnd > 0.968) {
        vec2 offset = vec2(hash21(id + 13.7), hash21(id + 29.1)) - 0.5;
        float d = length(gv - offset * 0.65);
        float twinkle = 0.62 + 0.38 * sin(uTime * (2.0 + rnd * 4.0) + rnd * 60.0);
        float star = smoothstep(0.14, 0.0, d) * twinkle;
        vec3 starTint = mix(vec3(0.82, 0.90, 1.0), vec3(1.0, 0.92, 0.80), fract(rnd * 31.7));
        sky += starTint * star * uStarAlpha * smoothstep(0.03, 0.22, y) * 1.15;
      }
    }

    // 4. Crescent Moon & Halo
    if (uStarAlpha > 0.08 && uMoonDir.y > -0.05) {
      vec3 mDir = normalize(uMoonDir);
      float mDot = max(dot(dir, mDir), 0.0);
      sky += vec3(0.65, 0.78, 1.0) * pow(mDot, 22.0) * 0.32 * uStarAlpha;
      float moonDisc = smoothstep(0.9985, 0.9992, mDot);
      // Offset shadow disc for poetic crescent
      vec3 cutDir = normalize(mDir + vec3(0.014, 0.008, 0.0));
      float cut = smoothstep(0.9987, 0.9993, max(dot(dir, cutDir), 0.0));
      float crescent = max(0.0, moonDisc - cut);
      sky += vec3(1.0, 0.98, 0.92) * crescent * uStarAlpha * 1.25;
    }

    // 5. Painterly Volumetric-Style Layered Clouds (projected onto curved sky plane)
    if (dir.y > 0.005) {
      // Dome projection so clouds curve gracefully toward the horizon like a real sky
      vec2 cloudUV = dir.xz / (dir.y + 0.165);
      vec2 drift1 = vec2(uTime * 0.012, uTime * 0.008);
      vec2 drift2 = vec2(uTime * 0.006, -uTime * 0.005);

      // Base sculptural cloud layer
      float n1 = fbm(cloudUV * 0.62 + drift1);
      float n2 = fbm(cloudUV * 1.35 - drift2 + vec2(n1 * 0.85));
      float cShape = n1 * 0.68 + n2 * 0.32;
      float density = smoothstep(1.0 - uCloudDensity, 1.0 - uCloudDensity + 0.34, cShape);

      // Directional lighting sample shifted slightly toward the sun for dramatic backlit pink/gold rims!
      vec2 sunStep = normalize(uSunDir.xz + vec2(0.0001)) * 0.10;
      float nSun = fbm((cloudUV + sunStep) * 0.62 + drift1);
      float rimLight = clamp((n1 - nSun) * 2.6 + 0.52 + pow(sunDot, 2.0) * 0.45, 0.0, 1.0);

      // Cloud coloration: luminous coral-pink/white lit tops + deep violet-indigo shadows
      vec3 cCol = mix(uCloudShadow, uCloudLight, smoothstep(0.18, 0.86, rimLight));
      // Extra sunset/sunrise under-glow near the sun azimuth
      cCol += uGlow * pow(sunDot, 3.0) * (1.0 - density * 0.45) * 0.48 * sunElev;

      // High wispy streaks
      float wisp = fbm(cloudUV * vec2(0.42, 1.15) + drift2 * 1.6);
      float wispMask = smoothstep(0.56, 0.82, wisp) * 0.35;

      // Fade clouds softly into atmospheric horizon haze
      float horizonFade = smoothstep(0.005, 0.14, dir.y);
      float finalAlpha = clamp(density * 0.90 + wispMask, 0.0, 0.94) * horizonFade;

      sky = mix(sky, cCol, finalAlpha);
    }

    // 6. Below-horizon mirror tint (prevents dark seam if camera looks down near water)
    if (dir.y <= 0.005) {
      sky = mix(uHorizon, uMid, smoothstep(0.005, -0.25, dir.y));
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export class Sky3D {
  constructor(scene) {
    this.uniforms = {
      uTime: { value: 0 },
      uZenith: { value: new THREE.Color() },
      uUpper: { value: new THREE.Color() },
      uMid: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() },
      uCloudLight: { value: new THREE.Color() },
      uCloudShadow: { value: new THREE.Color() },
      uSunDir: { value: new THREE.Vector3(0, 0.2, -1) },
      uMoonDir: { value: new THREE.Vector3(0.3, 0.4, -0.8) },
      uStarAlpha: { value: 0 },
      uCloudDensity: { value: 0.62 }
    };

    const geo = new THREE.SphereGeometry(460, 48, 32);
    const mat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);

    // Scene lights driven by sky state
    this.sunLight = new THREE.DirectionalLight(0xffb49a, 1.0);
    this.sunLight.castShadow = false;
    scene.add(this.sunLight);

    this.hemiLight = new THREE.HemisphereLight(0xc28098, 0x3b2a36, 0.8);
    scene.add(this.hemiLight);
  }

  update(timeSec, hour, cameraPos, scene) {
    const st = sampleSky3D(hour);
    this.uniforms.uTime.value = timeSec;

    // Keep sky dome centered on player so horizon is infinitely far
    this.mesh.position.copy(cameraPos);

    // Sun arcs along the street horizon (z = -1 is straight ahead toward the pylon & sunset!)
    const sunAngle = ((st.hour - 5.5) / 13.0) * Math.PI; // 0 sunrise, PI/2 noon, PI sunset
    const sunElev = Math.sin(sunAngle) * 0.78;
    const sunAz = Math.cos(sunAngle); // +1 east, -1 west
    // Place sunset right behind the distant transmission tower & mountains (slightly left-ahead!)
    const sunDir = new THREE.Vector3(sunAz * 0.55 - 0.14, Math.max(-0.25, sunElev), -0.86).normalize();
    this.uniforms.uSunDir.value.copy(sunDir);

    // Moon rises opposite the sun
    const moonShift = (st.hour + 6.0) % 24.0;
    const moonAngle = ((moonShift - 0.5) / 12.0) * Math.PI;
    const moonDir = new THREE.Vector3(0.32 - Math.cos(moonAngle) * 0.45, Math.sin(moonAngle) * 0.65, -0.82).normalize();
    this.uniforms.uMoonDir.value.copy(moonDir);

    this.uniforms.uZenith.value.setRGB(...st.zenith);
    this.uniforms.uUpper.value.setRGB(...st.upper);
    this.uniforms.uMid.value.setRGB(...st.mid);
    this.uniforms.uHorizon.value.setRGB(...st.horizon);
    this.uniforms.uGlow.value.setRGB(...st.glow);
    this.uniforms.uCloudLight.value.setRGB(...st.cloudLight);
    this.uniforms.uCloudShadow.value.setRGB(...st.cloudShadow);
    this.uniforms.uStarAlpha.value = st.starAlpha;
    this.uniforms.uCloudDensity.value = st.cloudDensity;

    // Sync scene lights & atmospheric fog
    this.sunLight.position.copy(sunDir).multiplyScalar(120);
    this.sunLight.color.setRGB(...st.sunColor);
    this.sunLight.intensity = st.sunIntensity;

    this.hemiLight.color.setRGB(...st.hemiSky);
    this.hemiLight.groundColor.setRGB(...st.hemiGround);
    this.hemiLight.intensity = st.hemiIntensity;

    if (scene.fog) {
      scene.fog.color.setRGB(...st.fog);
    }

    return { ...st, sunDir };
  }
}
