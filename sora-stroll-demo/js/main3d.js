// main3d.js — 3D First-Person Sora Stroll Entry Point ("空之散步道 · 晚风路")

import * as THREE from '../vendor/three.module.min.js';
import { Sky3D } from './sky3d.js';
import { World3D } from './world3d.js';
import { Player3D, VisitorManager3D } from './player3d.js';
import { AmbientAudio } from './audio.js';

const canvas = document.getElementById('game-canvas');

// WebGL2 Renderer with ACES Filmic tone mapping for lush anime sunset colors
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true // Enables crisp one-click PNG postcard saving
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x704860, 0.0046);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 600);

const sky = new Sky3D(scene);
const world = new World3D(scene);
const player = new Player3D(camera, canvas);
const visitors = new VisitorManager3D(scene);
const audio = new AmbientAudio();

// Start right at 18:15 — the iconic pink-coral-violet sunset from the user's reference!
let gameHour = 18.25;
let timeMode = 'gentle'; // 'gentle' | 'realtime' | 'paused'
const GENTLE_RATE = 0.095;
let photoMode = false;
let timeSec = 0;
let nearestBench = null;

// HUD bindings
const elClock = document.getElementById('hud-clock');
const elPhase = document.getElementById('hud-phase');
const elSub = document.getElementById('hud-sub');
const elSlider = document.getElementById('time-slider');
const elOnline = document.getElementById('online-count');
const elPrompt = document.getElementById('interact-prompt');
const elPromptText = document.getElementById('interact-text');
const elModeBtn = document.getElementById('btn-time-mode');
const elAudioBtn = document.getElementById('btn-audio');
const elDemoBtn = document.getElementById('btn-demo-visitors');
const elLockBtn = document.getElementById('btn-lock-mouse');
const elPhotoBtn = document.getElementById('btn-photo');
const elSaveBtn = document.getElementById('btn-save-postcard');
const elHudRoot = document.getElementById('hud-root');
const elPhotoExit = document.getElementById('photo-exit-hint');

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function formatClock(h) {
  const norm = ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function togglePhotoMode(force) {
  photoMode = typeof force === 'boolean' ? force : !photoMode;
  elHudRoot.classList.toggle('hidden', photoMode);
  elPhotoExit.classList.toggle('visible', photoMode);
}

function updateModeButton() {
  const labels = {
    gentle: '时间：悠闲流逝',
    realtime: '时间：现实同步',
    paused: '时间：静止定格'
  };
  elModeBtn.textContent = labels[timeMode];
}

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'e' || e.key === 'E') {
    if (player.sitting || nearestBench) {
      player.toggleSit(nearestBench);
      audio.playChime(2);
    }
  }
  if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
    e.preventDefault();
    togglePhotoMode();
  }
  if (e.key === 'Escape' && photoMode) {
    togglePhotoMode(false);
  }
});

// UI Buttons
elSlider.addEventListener('input', (e) => {
  gameHour = parseFloat(e.target.value);
  if (timeMode === 'realtime') {
    timeMode = 'gentle';
    updateModeButton();
  }
});

document.querySelectorAll('[data-preset-hour]').forEach((btn) => {
  btn.addEventListener('click', () => {
    gameHour = parseFloat(btn.dataset.presetHour);
    elSlider.value = gameHour;
    if (timeMode === 'realtime') {
      timeMode = 'gentle';
      updateModeButton();
    }
    audio.playChime(3);
  });
});

elModeBtn.addEventListener('click', () => {
  const order = ['gentle', 'realtime', 'paused'];
  timeMode = order[(order.indexOf(timeMode) + 1) % order.length];
  if (timeMode === 'realtime') {
    const now = new Date();
    gameHour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }
  updateModeButton();
});

elAudioBtn.addEventListener('click', () => {
  const on = audio.toggle();
  elAudioBtn.textContent = on ? '环境音：开' : '环境音：关';
  elAudioBtn.classList.toggle('active', on);
  if (on) audio.playChime(4);
});

elDemoBtn.addEventListener('click', () => {
  const next = !visitors.demoMode;
  visitors.setDemoMode(next);
  elDemoBtn.textContent = next ? '模拟访客：开' : '模拟访客：关';
  elDemoBtn.classList.toggle('active', next);
  elOnline.textContent = `${visitors.getOnlineCount()} / ${visitors.maxVisitors}`;
});

elLockBtn.addEventListener('click', () => {
  player.requestPointerLock();
});

elPhotoBtn.addEventListener('click', () => togglePhotoMode(true));

elSaveBtn.addEventListener('click', () => {
  renderer.render(scene, camera);
  const link = document.createElement('a');
  link.download = `sora-stroll-3d-${formatClock(gameHour).replace(':', '')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  audio.playChime(5);
});

elPrompt.addEventListener('click', () => {
  if (player.sitting || nearestBench) {
    player.toggleSit(nearestBench);
    audio.playChime(2);
  }
});

// Main 3D animation loop
let lastTs = performance.now();
function animate(ts) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  timeSec += dt;

  if (timeMode === 'gentle') {
    gameHour = (gameHour + dt * GENTLE_RATE) % 24;
  } else if (timeMode === 'realtime') {
    const now = new Date();
    gameHour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }

  player.update(dt, () => audio.playFootstep());
  const skyState = sky.update(timeSec, gameHour, player.pos, scene);
  world.update(dt, timeSec, skyState);
  visitors.update(dt);
  audio.update(dt);

  // Check nearest riverside bench for sit interaction
  let found = null;
  let bestD = 3.2;
  for (const b of world.benches) {
    const d = Math.hypot(player.pos.x - b.x, player.pos.z - b.z);
    if (d < bestD) {
      bestD = d;
      found = b;
    }
  }
  nearestBench = found;

  if ((nearestBench || player.sitting) && !photoMode) {
    elPrompt.classList.add('visible');
    elPromptText.textContent = player.sitting ? '按 E 起身继续散步' : '按 E · 坐在江边长椅上看天空';
  } else {
    elPrompt.classList.remove('visible');
  }

  // Update HUD
  elClock.textContent = formatClock(gameHour);
  elPhase.textContent = skyState.label;
  elSub.textContent = skyState.sub;
  if (document.activeElement !== elSlider) {
    elSlider.value = gameHour.toFixed(2);
  }
  elOnline.textContent = `${visitors.getOnlineCount()} / ${visitors.maxVisitors}`;

  renderer.render(scene, camera);
}

updateModeButton();
requestAnimationFrame(animate);
