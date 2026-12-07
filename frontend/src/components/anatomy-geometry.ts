/**
 * 用 Three.js 基础几何体程序化拼装计算机部件。
 * 所有模型都在本地生成，不请求外部 glTF / 贴图资源。
 *
 * 细节层次：
 * - 主体使用圆角盒体，避免「积木感」；
 * - 机箱/底壳使用骨架 + 面板结构，能看出真实轮廓；
 * - 屏幕使用 Canvas 绘制的桌面 UI 贴图；
 * - 风扇叶轮单独成组，场景循环中持续旋转。
 */

import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Part3D } from '../lib/computer-anatomy-3d'

function std(color: number, extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.55,
    roughness: 0.42,
    ...extra
  })
}

function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/** 圆角盒体：用于体积较大的主体部件 */
function rbox(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  radius = 0.06
): THREE.Mesh {
  const r = Math.min(radius, Math.min(w, h, d) * 0.45)
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function cyl(
  radius: number,
  depth: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  radial = 24
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, radial), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  return mesh
}

function plane(w: number, h: number, material: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)
  mesh.position.set(x, y, z)
  return mesh
}

/** 给盒体加一圈细边线，增强浅色背景下的轮廓可读性 */
function edges(w: number, h: number, d: number, color: number, opacity = 0.4): THREE.LineSegments {
  return new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity })
  )
}

let screenTex: THREE.CanvasTexture | null = null

/** 用 Canvas 画一张桌面 UI 作为屏幕内容，避免纯色块 */
function screenTexture(): THREE.CanvasTexture {
  if (screenTex) return screenTex
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 400
  const g = canvas.getContext('2d')
  if (g) {
    const wall = g.createLinearGradient(0, 0, 640, 400)
    wall.addColorStop(0, '#0c3f73')
    wall.addColorStop(0.5, '#1b78b4')
    wall.addColorStop(1, '#3fb8c8')
    g.fillStyle = wall
    g.fillRect(0, 0, 640, 400)

    // 壁纸上的柔光圆
    for (const [cx, cy, r, a] of [
      [470, 110, 150, 0.22],
      [130, 300, 190, 0.16],
      [330, 210, 90, 0.12]
    ]) {
      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, r)
      glow.addColorStop(0, `rgba(255,255,255,${a})`)
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = glow
      g.beginPath()
      g.arc(cx, cy, r, 0, Math.PI * 2)
      g.fill()
    }

    // 主窗口
    g.fillStyle = 'rgba(255,255,255,0.94)'
    g.fillRect(84, 62, 300, 196)
    g.fillStyle = '#e3e8ee'
    g.fillRect(84, 62, 300, 22)
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#f0826b', '#f2c45c', '#7fc98f'][i]
      g.beginPath()
      g.arc(98 + i * 14, 73, 4, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = '#8c98a6'
    for (let i = 0; i < 6; i++) {
      g.fillRect(102, 100 + i * 24, 150 + ((i * 53) % 90), 8)
    }
    g.fillStyle = '#2f7fb8'
    g.fillRect(274, 100, 88, 66)
    g.fillStyle = '#b9d8ea'
    g.fillRect(274, 176, 88, 58)

    // 次窗口
    g.fillStyle = 'rgba(18,32,48,0.72)'
    g.fillRect(352, 132, 216, 152)
    g.fillStyle = 'rgba(255,255,255,0.78)'
    for (let i = 0; i < 5; i++) {
      g.fillRect(370, 156 + i * 24, 120 + ((i * 37) % 60), 7)
    }

    // 程序坞
    g.fillStyle = 'rgba(255,255,255,0.3)'
    g.fillRect(196, 350, 248, 30)
    const dock = ['#f0826b', '#f2c45c', '#7fc98f', '#5aa9e6', '#c3aee0', '#e6a0c8', '#9ad0ec']
    dock.forEach((c, i) => {
      g.fillStyle = c
      g.fillRect(208 + i * 32, 356, 22, 18)
    })
  }
  screenTex = new THREE.CanvasTexture(canvas)
  screenTex.colorSpace = THREE.SRGBColorSpace
  screenTex.anisotropy = 4
  return screenTex
}

/** 在一个组内添加一台轴流/涡轮风扇的细节；叶轮单独成组以便旋转 */
function addFan(group: THREE.Group, w: number, h: number, d: number, color: number, accent: number): void {
  const frame = std(color, { metalness: 0.35, roughness: 0.6 })
  const bladeMat = std(0x39414f, { metalness: 0.25, roughness: 0.7 })
  const hubMat = std(accent, { metalness: 0.75, roughness: 0.3 })

  const frameW = Math.max(0.06, d * 0.28)
  group.add(box(w, frameW, d, frame, 0, h / 2 - frameW / 2, 0))
  group.add(box(w, frameW, d, frame, 0, -h / 2 + frameW / 2, 0))
  group.add(box(frameW, h - frameW * 2, d, frame, -w / 2 + frameW / 2, 0, 0))
  group.add(box(frameW, h - frameW * 2, d, frame, w / 2 - frameW / 2, 0, 0))

  const r = Math.min(w, h) * 0.36
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, d * 0.09, 8, 32), frame)
  group.add(ring)

  const rotor = new THREE.Group()
  rotor.userData.isRotor = true
  const blades = 7
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2
    const blade = box(r * 0.78, r * 0.17, d * 0.35, bladeMat, 0, 0, 0)
    blade.position.set(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0)
    blade.rotation.z = a + 0.42
    blade.rotation.y = 0.28
    rotor.add(blade)
  }
  rotor.add(cyl(r * 0.2, d * 0.7, hubMat, 0, 0, 0).rotateX(Math.PI / 2))
  group.add(rotor)
}

/** 在板上散布芯片颗粒 */
function addChips(
  group: THREE.Group,
  material: THREE.Material,
  size: [number, number, number],
  rows: number,
  cols: number,
  y: number
): void {
  const chipW = (size[0] * 0.82) / cols
  const chipD = (size[2] * 0.78) / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      group.add(
        box(
          chipW * 0.72,
          size[1] * 0.18,
          chipD * 0.7,
          material,
          -size[0] * 0.4 + chipW * (c + 0.5),
          y,
          -size[2] * 0.38 + chipD * (r + 0.5)
        )
      )
    }
  }
}

export function buildPartMesh(part: Part3D): THREE.Group {
  const group = new THREE.Group()
  group.userData.partId = part.id
  const [w, h, d] = part.size
  const body = std(part.color, { metalness: 0.58, roughness: 0.4 })
  const dark = std(0x1b2230, { metalness: 0.3, roughness: 0.65 })
  const accent = std(part.accent ?? 0x7fd3e6, { metalness: 0.72, roughness: 0.3 })
  const gold = std(0xd8b45a, { metalness: 0.85, roughness: 0.26 })
  const ghost = std(part.color, {
    metalness: 0.25,
    roughness: 0.5,
    transparent: true,
    opacity: part.opacity ?? 1,
    side: THREE.DoubleSide,
    depthWrite: (part.opacity ?? 1) > 0.85
  })

  switch (part.primitive) {
    case 'case': {
      // 机箱：实心底/顶/背/左侧板 + 玻璃侧板与正面观察窗 + 前面板网面
      const panel = std(part.color, { metalness: 0.62, roughness: 0.42 })
      const trim = std(0x2a3340, { metalness: 0.4, roughness: 0.6 })
      const t = 0.08
      group.add(rbox(w, t, d, panel, 0, -h / 2 + t / 2, 0, 0.03))
      group.add(rbox(w, t, d, panel, 0, h / 2 - t / 2, 0, 0.03))
      group.add(rbox(w, h, t, panel, 0, 0, -d / 2 + t / 2, 0.03))
      group.add(rbox(t, h, d, panel, -w / 2 + t / 2, 0, 0, 0.03))

      // 顶部散热格栅
      for (let i = 0; i < 6; i++) {
        group.add(box(w * 0.52, 0.02, d * 0.045, trim, 0, h / 2 + 0.006, -d * 0.26 + i * d * 0.1))
      }

      // 前面板（-z）：网面 + 电源键 + 接口
      const meshMat = std(0x263140, { wireframe: true, transparent: true, opacity: 0.45 })
      group.add(box(w * 0.86, h * 0.5, 0.03, meshMat, 0, h * 0.1, -d / 2 - 0.015))
      group.add(cyl(0.12, 0.06, accent, w * 0.32, h * 0.4, -d / 2 - 0.05).rotateX(Math.PI / 2))
      for (let i = 0; i < 3; i++) {
        group.add(box(0.2, 0.07, 0.04, trim, -w * 0.28 + i * 0.26, -h * 0.34, -d / 2 - 0.03))
      }

      // 玻璃侧板（+x）与正面观察窗（+z）
      group.add(box(0.02, h * 0.96, d * 0.96, ghost, w / 2 - 0.01, 0, 0))
      group.add(box(w * 0.96, h * 0.96, 0.02, ghost, 0, 0, d / 2 - 0.01))

      group.add(edges(w, h, d, part.accent ?? 0x7fd3e6, 0.5))

      // 脚垫
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          group.add(cyl(0.16, 0.12, trim, sx * w * 0.38, -h / 2 - 0.06, sz * d * 0.38))
        }
      }
      break
    }
    case 'board': {
      group.add(box(w, h, d, body))
      if (h > d) {
        // 立式主板：CPU 插座 + 内存槽 + PCIe 槽 + 供电散热
        group.add(box(w * 0.3, h * 0.25, d * 0.35, dark, -w * 0.16, h * 0.18, d / 2))
        group.add(box(w * 0.3, h * 0.25, d * 0.12, gold, -w * 0.16, h * 0.18, d * 0.8))
        for (let i = 0; i < 4; i++) {
          group.add(box(w * 0.42, h * 0.025, d * 0.2, dark, w * 0.18, h * 0.3 - i * h * 0.07, d / 2))
        }
        group.add(box(w * 0.62, h * 0.035, d * 0.22, dark, 0, -h * 0.18, d / 2))
        group.add(box(w * 0.12, h * 0.12, d * 0.5, body, -w * 0.38, -h * 0.34, 0))
        // 供电散热片与接口排
        for (let i = 0; i < 5; i++) {
          group.add(box(w * 0.05, h * 0.14, d * 0.6, std(0x8b95a6, { metalness: 0.8 }), w * 0.36 - i * w * 0.06, h * 0.4, d * 0.4))
        }
        group.add(box(w * 0.1, h * 0.5, d * 0.9, dark, -w * 0.46, -h * 0.05, 0))
      } else {
        // 卧式笔记本主板
        group.add(box(w * 0.28, h * 0.3, d * 0.28, dark, -w * 0.18, h, -d * 0.18))
        addChips(group, dark, [w, h, d], 3, 5, h / 2)
        for (let i = 0; i < 2; i++) {
          group.add(box(w * 0.36, h * 0.16, d * 0.08, dark, w * 0.2, h, d * 0.15 + i * d * 0.16))
        }
      }
      break
    }
    case 'chip': {
      group.add(box(w, h * 0.2, d, gold, 0, -h * 0.4, 0))
      group.add(rbox(w * 0.88, h * 0.62, d * 0.88, body, 0, 0, 0, 0.03))
      group.add(box(w * 0.42, h * 0.1, d * 0.42, accent, 0, h * 0.36, 0))
      break
    }
    case 'cooler': {
      if (h > d * 1.25) {
        // 塔式风冷：底座 + 鳍片 + 侧风扇
        group.add(box(w * 0.9, h * 0.12, d * 0.9, std(0xb98a4e, { metalness: 0.85 }), 0, -h * 0.44, 0))
        const fin = std(part.color, { metalness: 0.82, roughness: 0.28 })
        for (let i = 0; i < 11; i++) {
          group.add(box(w * 0.94, h * 0.055, d * 0.82, fin, 0, -h * 0.32 + i * h * 0.072, 0))
        }
        // 热管
        for (const ox of [-0.22, 0, 0.22]) {
          group.add(cyl(0.035, h * 0.9, std(0xb98a4e, { metalness: 0.9, roughness: 0.2 }), ox * w, 0, -d * 0.44))
        }
        const fan = new THREE.Group()
        addFan(fan, w * 0.82, w * 0.82, d * 0.24, 0x2b3443, part.accent ?? 0x7fd3e6)
        fan.position.set(0, h * 0.08, d * 0.48)
        group.add(fan)
      } else {
        // 笔记本均热板 + 热管 + 涡轮
        const fin = std(part.color, { metalness: 0.85, roughness: 0.25 })
        group.add(box(w * 0.88, h * 0.35, d * 0.42, fin, w * 0.05, 0, -d * 0.2))
        for (let i = 0; i < 5; i++) {
          group.add(box(w * 0.08, h * 0.28, d * 0.9, fin, -w * 0.4 + i * w * 0.12, h * 0.05, d * 0.1))
        }
        const blower = new THREE.Group()
        addFan(blower, w * 0.42, w * 0.42, h * 0.5, 0x2b3443, part.accent ?? 0x7fd3e6)
        blower.position.set(-w * 0.26, h * 0.05, d * 0.22)
        blower.rotation.x = Math.PI / 2
        group.add(blower)
      }
      break
    }
    case 'ram': {
      group.add(box(w, h * 0.72, d, body, 0, h * 0.12, 0))
      group.add(box(w, h * 0.1, d * 0.7, gold, 0, -h * 0.36, 0))
      addChips(group, dark, [w, h, d], 1, 9, h * 0.52)
      group.add(box(w * 0.14, h * 0.22, d * 0.9, accent, -w * 0.4, h * 0.18, 0))
      break
    }
    case 'wifi': {
      group.add(box(w, h, d, body))
      group.add(box(w * 0.26, h * 0.35, d * 0.6, dark, 0, h * 0.6, 0))
      group.add(cyl(0.055, d * 0.32, gold, -w * 0.38, h * 0.5, 0).rotateX(Math.PI / 2))
      group.add(cyl(0.055, d * 0.32, gold, w * 0.38, h * 0.5, 0).rotateX(Math.PI / 2))
      break
    }
    case 'gpu': {
      group.add(rbox(w, h * 0.8, d, body, 0, 0, 0, 0.05))
      group.add(box(w * 0.94, h * 0.08, d * 0.08, gold, 0, -h * 0.45, d * 0.42))
      group.add(box(w * 0.06, h * 1.05, d * 0.82, std(0x8b95a6, { metalness: 0.8 }), -w / 2, 0, 0))
      const fin = std(0x8b95a6, { metalness: 0.84, roughness: 0.3 })
      for (let i = 0; i < 9; i++) {
        group.add(box(w * 0.9, h * 0.045, d * 0.08, fin, 0, h * 0.42, -d * 0.32 + i * d * 0.08))
      }
      for (const fx of [-0.27, 0.27]) {
        const fan = new THREE.Group()
        addFan(fan, w * 0.3, w * 0.3, h * 0.34, 0x222a36, part.accent ?? 0x7fd3e6)
        fan.position.set(w * fx, -h * 0.05, -d * 0.42)
        group.add(fan)
      }
      break
    }
    case 'ssd': {
      group.add(box(w, h, d, body))
      group.add(box(w * 0.13, h * 0.1, d * 0.86, gold, -w * 0.43, 0, 0))
      group.add(box(w * 0.3, h * 0.22, d * 0.62, dark, -w * 0.1, h * 0.6, 0))
      group.add(box(w * 0.3, h * 0.22, d * 0.62, dark, w * 0.28, h * 0.6, 0))
      break
    }
    case 'hdd': {
      group.add(rbox(w, h * 0.75, d, body, 0, -h * 0.12, 0, 0.04))
      const platter = cyl(Math.min(w, d) * 0.35, h * 0.06, std(0xbcc6d4, { metalness: 0.95, roughness: 0.12 }), 0, h * 0.28, 0)
      group.add(platter)
      group.add(box(w * 0.7, h * 0.1, d * 0.12, dark, w * 0.05, h * 0.3, d * 0.3))
      break
    }
    case 'fan': {
      addFan(group, w, h, d, part.color, part.accent ?? 0xf2a97e)
      break
    }
    case 'psu': {
      group.add(rbox(w, h, d, body, 0, 0, 0, 0.05))
      const grill = new THREE.Group()
      addFan(grill, Math.min(w, d) * 0.7, Math.min(w, d) * 0.7, h * 0.3, 0x2b3443, part.accent ?? 0xf2c45c)
      grill.position.set(0, 0, -d / 2)
      group.add(grill)
      group.add(box(w * 0.42, h * 0.28, d * 0.06, dark, w * 0.22, -h * 0.1, d / 2))
      // 模组接口排
      for (let i = 0; i < 4; i++) {
        group.add(box(w * 0.09, h * 0.2, d * 0.05, accent, -w * 0.36 + i * w * 0.11, h * 0.14, d / 2))
      }
      break
    }
    case 'cable': {
      const cableMat = std(part.color, { metalness: 0.15, roughness: 0.75 })
      const offsets = [-0.16, 0, 0.16]
      offsets.forEach((ox, i) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(ox, -h / 2, -d * 0.2),
          new THREE.Vector3(ox * 2.2, -h * 0.15, d * 0.25),
          new THREE.Vector3(ox * 1.6, h * 0.2, -d * 0.1),
          new THREE.Vector3(ox, h / 2, d * 0.15 + i * 0.04)
        ])
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.045, 8, false), cableMat))
      })
      break
    }
    case 'screen': {
      group.add(rbox(w, h, d, body, 0, 0, 0, 0.04))
      // 屏幕内容：不受光照影响的贴图面，朝向默认相机（+z）
      const glassMat = new THREE.MeshBasicMaterial({ map: screenTexture(), toneMapped: false })
      group.add(plane(w * 0.94, h * 0.9, glassMat, 0, 0, d / 2 + 0.012))
      if (part.monitor) {
        const neck = part.standHeight ?? 0.55
        const standMat = std(0x596375, { metalness: 0.7, roughness: 0.35 })
        group.add(box(w * 0.09, neck, d * 0.9, standMat, 0, -h / 2 - neck / 2 + 0.02, -d * 0.2))
        group.add(rbox(w * 0.42, 0.07, d * 5.2, standMat, 0, -h / 2 - neck + 0.035, -d * 0.2, 0.03))
      } else {
        // 笔记本屏幕下沿的转轴装饰条
        group.add(box(w * 0.5, h * 0.03, d * 0.6, std(0x596375), 0, -h / 2 + h * 0.015, -d * 0.2))
      }
      break
    }
    case 'keyboard': {
      group.add(rbox(w, h, d, body, 0, 0, 0, 0.03))
      const keyMat = std(0x525c6d, { metalness: 0.25, roughness: 0.62 })
      const area = part.keyArea ?? { w: w * 0.92, d: d * 0.8, z: 0 }
      const cols = Math.max(9, Math.min(16, Math.round(area.w * 4)))
      const rows = Math.max(3, Math.min(6, Math.round(area.d * 4)))
      const kw = area.w / cols
      const kd = area.d / rows
      const z0 = (area.z ?? 0) - area.d / 2
      // 键阵底衬，让键区与掌托形成层次
      group.add(box(area.w + 0.06, h * 0.12, area.d + 0.06, std(0x2a3340, { metalness: 0.3, roughness: 0.7 }), 0, h * 0.52, area.z ?? 0))
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          group.add(
            box(
              kw * 0.8,
              h * 0.32,
              kd * 0.74,
              keyMat,
              -area.w / 2 + kw * (c + 0.5),
              h * 0.66,
              z0 + kd * (r + 0.5)
            )
          )
        }
      }
      break
    }
    case 'mouse': {
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), body)
      shell.scale.set(w / 2, h / 2, d / 2)
      shell.castShadow = true
      group.add(shell)
      group.add(box(w * 0.9, h * 0.08, d * 0.04, accent, 0, h * 0.1, -d * 0.05))
      break
    }
    case 'speaker': {
      group.add(rbox(w, h, d, body, 0, 0, 0, 0.05))
      const cone = cyl(Math.min(w, d) * 0.34, h * 0.04, dark, 0, 0, -d / 2 - 0.02)
      group.add(cone.rotateX(Math.PI / 2))
      group.add(cyl(Math.min(w, d) * 0.12, h * 0.05, accent, 0, 0, -d / 2 - 0.05).rotateX(Math.PI / 2))
      break
    }
    case 'lid': {
      const shell = std(part.color, { metalness: 0.72, roughness: 0.3 })
      if (d < 0.5) {
        // 笔记本 A 面顶盖：实心铝合金 + 品牌圆点 + 转轴
        group.add(rbox(w, h, d, shell, 0, 0, 0, 0.05))
        group.add(cyl(Math.min(w, h) * 0.045, 0.02, accent, 0, 0, -d / 2 - 0.008).rotateX(Math.PI / 2))
        group.add(cyl(0.085, w * 0.62, std(0x5d6778, { metalness: 0.75, roughness: 0.3 }), 0, -h / 2 + 0.02, 0).rotateZ(Math.PI / 2))
      } else {
        // 笔记本底壳：开口托盘结构，从侧面遮住内部堆叠
        const t = 0.07
        group.add(rbox(w, t, d, shell, 0, -h / 2 + t / 2, 0, 0.03))
        group.add(box(w, h, t, shell, 0, 0, -d / 2 + t / 2))
        group.add(box(w, h, t, shell, 0, 0, d / 2 - t / 2))
        group.add(box(t, h, d, shell, -w / 2 + t / 2, 0, 0))
        group.add(box(t, h, d, shell, w / 2 - t / 2, 0, 0))
        group.add(edges(w, h, d, part.accent ?? 0xa9b2c1, 0.32))
      }
      break
    }
    case 'trackpad': {
      group.add(rbox(w, h, d, body, 0, 0, 0, 0.02))
      group.add(edges(w, h, d, part.accent ?? 0xc3aee0, 0.5))
      break
    }
    case 'battery': {
      group.add(rbox(w, h, d, body, 0, 0, 0, 0.04))
      for (let i = 1; i < 4; i++) {
        group.add(box(w * 0.97, h * 0.04, d * 0.015, dark, 0, h * 0.52, -d / 2 + (d * i) / 4))
      }
      group.add(box(w * 0.16, h * 0.06, d * 0.14, gold, -w * 0.4, h * 0.55, d * 0.3))
      break
    }
    case 'webcam': {
      group.add(box(w, h, d, body))
      group.add(cyl(Math.min(w, h) * 0.32, d * 0.4, dark, 0, 0, -d * 0.5).rotateX(Math.PI / 2))
      break
    }
    case 'powerboard': {
      group.add(box(w, h, d, body))
      addChips(group, dark, [w, h, d], 2, 4, h / 2)
      for (let i = 0; i < 3; i++) {
        group.add(cyl(Math.min(w, d) * 0.09, h * 1.6, std(0x394152), -w * 0.3 + i * w * 0.3, h, 0))
      }
      break
    }
  }

  return group
}

/** 给每个可选部件加一圈高亮轮廓（默认隐藏） */
export function addHighlight(group: THREE.Group, part: Part3D, color: number): THREE.LineSegments {
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(part.size[0] * 1.08, part.size[1] * 1.12, part.size[2] * 1.12)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 })
  )
  outline.visible = false
  outline.userData.isHighlight = true
  group.add(outline)
  return outline
}
