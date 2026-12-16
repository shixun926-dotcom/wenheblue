// main.js — Sora Stroll Main Game Loop, Camera, Time Controller & Postcard Export

import { SkyRenderer, sampleSkyState } from './sky.js';
import { WorldRenderer, WORLD_WIDTH } from './world.js';
import { Player, VisitorManager, drawTraveler } from './entities.js';
import { AmbientAudio } from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const sky = new SkyRenderer();
const world = new WorldRenderer();
const player = new Player(580);
const visitors = new VisitorManager();
const audio = new AmbientAudio();

// Time state: start at iconic Kataware-doki / Golden-Twilight (17:42) so first impression is breathtaking!
let gameHour = 17.7;
let timeMode = 'gentle'; // 'gentle' | 'realtime' | 'paused'
// Gentle cycle: 24 hours over ~3.5 minutes (0.115 game-hours per real second)
const GENTLE_RATE = 0.115;

let cameraX = 0;
let skyGazeLift = 0; // Smoothly shifts horizon slightly lower when sitting/gazing for an even bigger sky!
let photoMode = false;
let timeSec = 0;
let activeInteractable = null;

const input = { left: false, right: false, sprint: false };

// UI elements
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
const elPhotoBtn = document.getElementById('btn-photo');
const elSaveBtn = document.getElementById('btn-save-postcard');
const elHudRoot = document.getElementById('hud-root');
const elPhotoExit = document.getElementById('photo-exit-hint');

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// Format hour float (0..24) as HH:MM
function formatClock(h) {
  const norm = ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function triggerInteract() {
  if (!activeInteractable) return;
  audio.playChime(2);
  const it = activeInteractable;
  if (it.type === 'bench') {
    player.sitting = !player.sitting;
    if (player.sitting) {
      player.x = it.x;
      player.vx = 0;
      player.say('静静看会儿天空吧 ☁️', 3.0);
    }
  } else if (it.type === 'vending') {
    player.say('咔哒——买了一罐冰镇弹珠汽水 🫧', 3.4);
  } else if (it.type === 'cafe') {
    player.say('手冲咖啡的香气飘出来了 ☕', 3.4);
  } else if (it.type === 'torii') {
    player.say('愿此刻的微风长留 ✨', 3.4);
  } else if (it.type === 'busstop') {
    player.say('下一班海边巴士，不知何时到呢 🚌', 3.4);
  }
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.right = true;
  if (e.key === 'Shift') input.sprint = true;
  if (e.key === 'e' || e.key === 'E') triggerInteract();
  if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
    e.preventDefault();
    togglePhotoMode();
  }
  if (e.key === 'Escape' && photoMode) togglePhotoMode(false);
  if (e.key === '1') { player.say('☁️', 2.6); audio.playChime(0); }
  if (e.key === '2') { player.say('✨', 2.6); audio.playChime(2); }
  if (e.key === '3') { player.say('🌸', 2.6); audio.playChime(4); }
  if (e.key === '4') { player.say('🌙', 2.6); audio.playChime(5); }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.right = false;
  if (e.key === 'Shift') input.sprint = false;
});

// Click on canvas to stroll there (or exit photo mode)
canvas.addEventListener('pointerdown', (e) => {
  if (photoMode) {
    togglePhotoMode(false);
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const worldClickX = cameraX + clickX;
  player.targetX = Math.max(90, Math.min(WORLD_WIDTH - 90, worldClickX));
});

// Prompt click
elPrompt.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerInteract();
});

// Time slider scrubbing
elSlider.addEventListener('input', (e) => {
  gameHour = parseFloat(e.target.value);
  if (timeMode === 'realtime') {
    timeMode = 'gentle';
    updateModeButton();
  }
});

// Sky preset buttons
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

function updateModeButton() {
  const labels = {
    gentle: '时间：悠闲流逝',
    realtime: '时间：现实同步',
    paused: '时间：静止定格'
  };
  elModeBtn.textContent = labels[timeMode];
}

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

function togglePhotoMode(force) {
  photoMode = typeof force === 'boolean' ? force : !photoMode;
  elHudRoot.classList.toggle('hidden', photoMode);
  elPhotoExit.classList.toggle('visible', photoMode);
}

elPhotoBtn.addEventListener('click', () => togglePhotoMode(true));

elSaveBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = `sora-stroll-${formatClock(gameHour).replace(':', '')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  player.say('已保存此刻的天空明信片 📷', 3.0);
  audio.playChime(5);
});

// Emote quick buttons
document.querySelectorAll('[data-emote]').forEach((btn) => {
  btn.addEventListener('click', () => {
    player.say(btn.dataset.emote, 2.8);
    audio.playChime();
  });
});

// Main animation loop
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  timeSec += dt;

  // Advance time
  if (timeMode === 'gentle') {
    gameHour = (gameHour + dt * GENTLE_RATE) % 24;
  } else if (timeMode === 'realtime') {
    const now = new Date();
    gameHour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }

  const skyState = sampleSkyState(gameHour);

  // Update simulation
  sky.update(dt, skyState);
  world.update(dt, timeSec);
  player.update(dt, input, () => audio.playFootstep());
  visitors.update(dt);
  audio.update(dt);

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Smooth camera tracking
  const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - vw, player.x - vw * 0.48));
  cameraX += (targetCamX - cameraX) * Math.min(1, 5.2 * dt);

  // Gentle vertical sky-gaze shift when sitting or standing still admiring the sky
  const targetLift = player.sitting ? 46 : player.gazing ? 18 : 0;
  skyGazeLift += (targetLift - skyGazeLift) * Math.min(1, 2.6 * dt);

  // Generous sky-first framing: ~65% sky & horizon!
  const horizonY = Math.round(vh * 0.63 + skyGazeLift);
  const groundY = Math.round(vh * 0.80 + skyGazeLift * 0.7);

  // Render layers
  const cel = sky.render(ctx, vw, vh, horizonY, cameraX, timeSec, skyState);
  world.renderBackground(ctx, vw, vh, horizonY, groundY, cameraX, timeSec, skyState, cel);

  // Render co-strollers & local player
  visitors.render(ctx, cameraX, groundY, timeSec, skyState);
  drawTraveler(ctx, player, player.x - cameraX, groundY, timeSec, skyState, true);

  // Foreground lighting, petals & fireflies
  world.renderForeground(ctx, vw, vh, groundY, cameraX, timeSec, skyState);

  // Check nearest interactable landmark
  let nearest = null;
  let bestDist = 72;
  for (const it of world.interactables) {
    const d = Math.abs(player.x - it.x);
    if (d < bestDist) {
      bestDist = d;
      nearest = it;
    }
  }
  activeInteractable = nearest;
  if (nearest && !photoMode) {
    elPrompt.classList.add('visible');
    elPromptText.textContent = player.sitting && nearest.type === 'bench'
      ? `按 E 起身继续散步`
      : `按 E · ${nearest.action}`;
  } else {
    elPrompt.classList.remove('visible');
  }

  // Update HUD text
  elClock.textContent = formatClock(gameHour);
  elPhase.textContent = skyState.label;
  elSub.textContent = skyState.sub;
  if (document.activeElement !== elSlider) {
    elSlider.value = gameHour.toFixed(2);
  }
  elOnline.textContent = `${visitors.getOnlineCount()} / ${visitors.maxVisitors}`;

  requestAnimationFrame(frame);
}

// Initial greeting
setTimeout(() => {
  player.say('沿着海边散散步吧 ☁️', 3.8);
}, 700);

updateModeButton();
requestAnimationFrame(frame);
