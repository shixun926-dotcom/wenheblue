// player3d.js — First-Person Stroll Controller + 10-Visitor 3D Multiplayer Presence Manager

import * as THREE from '../vendor/three.module.min.js';

export const MAX_VISITORS = 10;

export class Player3D {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    // Start positioned to frame the iconic riverside street + pylon + trees + bench + sky!
    this.pos = new THREE.Vector3(1.4, 1.65, 5.2);
    this.yaw = -0.05;   // Facing down -Z toward the distant transmission tower & sunset
    this.pitch = 0.08;  // Gently gazing slightly upward toward the beautiful sky!

    this.sitting = false;
    this.sitTarget = null;
    this.walkPhase = 0;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    this.keys = { w: false, s: false, a: false, d: false, shift: false };
    this._bindEvents();
    this._applyCamera(0);
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.keys.w = true;
      if (k === 's' || e.key === 'ArrowDown') this.keys.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') this.keys.a = true;
      if (k === 'd' || e.key === 'ArrowRight') this.keys.d = true;
      if (e.key === 'Shift') this.keys.shift = true;
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.keys.w = false;
      if (k === 's' || e.key === 'ArrowDown') this.keys.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') this.keys.a = false;
      if (k === 'd' || e.key === 'ArrowRight') this.keys.d = false;
      if (e.key === 'Shift') this.keys.shift = false;
    });

    // Click & drag to look around freely (effortless without trapping cursor)
    this.domElement.addEventListener('pointerdown', (e) => {
      if (document.pointerLockElement === this.domElement) return;
      this.isDragging = true;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (document.pointerLockElement === this.domElement) {
        this.yaw -= e.movementX * 0.0022;
        this.pitch = Math.max(-0.55, Math.min(1.15, this.pitch - e.movementY * 0.0022));
      } else if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;
        this.yaw -= dx * 0.0038;
        this.pitch = Math.max(-0.55, Math.min(1.15, this.pitch - dy * 0.0038));
      }
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });
  }

  requestPointerLock() {
    if (this.domElement.requestPointerLock) {
      this.domElement.requestPointerLock();
    }
  }

  toggleSit(bench) {
    if (this.sitting) {
      this.sitting = false;
      this.sitTarget = null;
      this.pos.x = 6.8;
    } else if (bench) {
      this.sitting = true;
      this.sitTarget = bench;
      this.yaw = bench.lookYaw;
      this.pitch = 0.16; // Tilt gently up toward the sky & river
    }
  }

  update(dt, onStep) {
    const moveForward = (this.keys.w ? 1 : 0) - (this.keys.s ? 1 : 0);
    const moveRight = (this.keys.d ? 1 : 0) - (this.keys.a ? 1 : 0);

    if ((moveForward !== 0 || moveRight !== 0) && this.sitting) {
      this.sitting = false;
      this.sitTarget = null;
    }

    let bob = 0;
    if (this.sitting && this.sitTarget) {
      this.pos.x += (this.sitTarget.x - this.pos.x) * Math.min(1, 6 * dt);
      this.pos.z += (this.sitTarget.z - this.pos.z) * Math.min(1, 6 * dt);
      this.pos.y += (1.18 - this.pos.y) * Math.min(1, 6 * dt);
    } else {
      const targetY = this.pos.x > 4.2 ? 1.78 : 1.65;
      this.pos.y += (targetY - this.pos.y) * Math.min(1, 8 * dt);

      if (moveForward !== 0 || moveRight !== 0) {
        const speed = this.keys.shift ? 6.2 : 3.4;
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        const dir = new THREE.Vector3()
          .addScaledVector(forward, moveForward)
          .addScaledVector(right, moveRight)
          .normalize();

        this.pos.x += dir.x * speed * dt;
        this.pos.z += dir.z * speed * dt;

        // Keep strolling smoothly within street & riverside promenade bounds
        this.pos.x = Math.max(-4.6, Math.min(8.4, this.pos.x));
        this.pos.z = Math.max(-124, Math.min(14, this.pos.z));

        const prevSin = Math.sin(this.walkPhase);
        this.walkPhase += dt * (this.keys.shift ? 11.0 : 7.2);
        if (prevSin < 0 && Math.sin(this.walkPhase) >= 0 && onStep) onStep();
        bob = Math.sin(this.walkPhase * 2) * 0.032;
      }
    }

    this._applyCamera(bob);
  }

  _applyCamera(bob) {
    this.camera.position.set(this.pos.x, this.pos.y + bob, this.pos.z);
    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }
}

// =============================================================================
// 10-Visitor 3D Multiplayer Presence Manager (Demo Co-Strollers + Future WS Hook)
// =============================================================================
function makeNameSprite(text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(18, 22, 36, 0.52)';
  ctx.beginPath();
  ctx.roundRect(24, 10, 208, 44, 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '24px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.4, 0.35, 1);
  return sprite;
}

function createAvatarMesh(coatHex, scarfHex, name) {
  const grp = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.78 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfHex, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4dcc8, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x262834, roughness: 0.85 });

  // Flowing minimalist coat body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, 1.05, 10), coatMat);
  body.position.y = 0.85;
  grp.add(body);

  // Scarf collar
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 14), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.38;
  grp.add(scarf);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 12), skinMat);
  head.position.y = 1.58;
  grp.add(head);

  // Hair cap
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hair.position.y = 1.60;
  grp.add(hair);

  // Name badge floating softly above head
  const badge = makeNameSprite(name);
  badge.position.y = 2.05;
  grp.add(badge);

  return grp;
}

export class VisitorManager3D {
  constructor(scene) {
    this.scene = scene;
    this.maxVisitors = MAX_VISITORS;
    this.demoMode = true;
    this.ws = null;
    this.visitors = new Map();
    this._seedDemoVisitors();
  }

  _seedDemoVisitors() {
    const profiles = [
      {
        id: 'demo-1',
        name: '星野',
        x: 6.8,
        z: -18,
        targetZ: -44,
        speed: 1.15,
        pauseTimer: 0,
        coat: 0x7b8ea8,
        scarf: 0xf2dfc0
      },
      {
        id: 'demo-2',
        name: '青葉',
        x: -2.4,
        z: -32,
        targetZ: -8,
        speed: 0.95,
        pauseTimer: 4,
        coat: 0xdad2c6,
        scarf: 0xc9686e
      }
    ];
    for (const p of profiles) {
      const mesh = createAvatarMesh(p.coat, p.scarf, p.name);
      mesh.position.set(p.x, p.x > 4.2 ? 0.18 : 0.0, p.z);
      this.scene.add(mesh);
      this.visitors.set(p.id, { ...p, mesh, walkCycle: Math.random() * 6 });
    }
  }

  setDemoMode(enabled) {
    this.demoMode = enabled;
    for (const v of this.visitors.values()) {
      v.mesh.visible = enabled;
    }
  }

  getOnlineCount() {
    if (!this.demoMode && !this.ws) return 1;
    return Math.min(this.maxVisitors, 1 + this.visitors.size);
  }

  // Ready-to-wire WebSocket hook for Spring Boot backend (enforcing MAX_VISITORS = 10)
  connectWebSocket(url, profile = {}) {
    this.setDemoMode(false);
    this.ws = new WebSocket(url);
    this.ws.addEventListener('open', () => {
      this.ws.send(JSON.stringify({ type: 'join', maxVisitors: this.maxVisitors, ...profile }));
    });
  }

  update(dt) {
    if (!this.demoMode) return;
    for (const v of this.visitors.values()) {
      if (v.pauseTimer > 0) {
        v.pauseTimer -= dt;
        continue;
      }
      const dz = v.targetZ - v.z;
      if (Math.abs(dz) < 0.8) {
        v.pauseTimer = 4 + Math.random() * 6;
        v.targetZ = -6 - Math.random() * 88;
      } else {
        const dir = Math.sign(dz);
        v.z += dir * v.speed * dt;
        v.walkCycle += dt * 5.2;
        const baseY = v.x > 4.2 ? 0.18 : 0.0;
        v.mesh.position.set(v.x, baseY + Math.abs(Math.sin(v.walkCycle)) * 0.045, v.z);
        v.mesh.rotation.y = dir > 0 ? 0 : Math.PI;
      }
    }
  }
}
