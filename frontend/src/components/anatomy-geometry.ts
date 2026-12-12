/**
 * 用 Three.js 几何体与程序化贴图拼装高逼真度计算机部件。
 * 所有模型与贴图均在本地生成，零外部 glTF / 图片请求。
 *
 * 逼真度设计：
 * - PBR 材质分层：阳极氧化拉丝铝、铜热管、镀金金手指、阻焊 PCB、雾面塑料、钢化玻璃；
 * - 真实结构细节：CPU 顶盖激光刻字与针脚基板、U 型弯折热管、9 叶弧形风扇、
 *   PCIe 装甲插槽与供电电感电容、显卡双风扇与 I/O 挡板、机械硬盘磁碟与音圈磁头臂、
 *   全模组电源蜂窝风道与 AC 插座、ANSI 阶梯键帽布局、人体工学曲面鼠标与滚轮等。
 */

import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Part3D } from '../lib/computer-anatomy-3d'
import {
  batteryLabelTexture,
  brushedMetalTexture,
  cpuIhsTexture,
  hexMeshTexture,
  pcbTexture,
  psuLabelTexture,
  screenTexture
} from './anatomy-textures'

function std(color: number, extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.52,
    roughness: 0.42,
    ...extra
  })
}

function phys(color: number, extra: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.1,
    roughness: 0.15,
    ...extra
  })
}

function brushed(color: number, metalness = 0.82, roughness = 0.3): THREE.MeshStandardMaterial {
  const map = brushedMetalTexture()
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    bumpMap: map,
    bumpScale: 0.008,
    roughnessMap: map
  })
}

function pcbMat(variant: 'teal' | 'dark' | 'black' = 'teal'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: pcbTexture(variant),
    metalness: 0.18,
    roughness: 0.56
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

/** 圆角盒体：消除生硬积木棱角 */
function rbox(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  radius = 0.05
): THREE.Mesh {
  const r = Math.min(radius, Math.min(w, h, d) * 0.44)
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), material)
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
  mesh.receiveShadow = true
  return mesh
}

function plane(w: number, h: number, material: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)
  mesh.position.set(x, y, z)
  return mesh
}

function edges(w: number, h: number, d: number, color: number, opacity = 0.35): THREE.LineSegments {
  return new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity })
  )
}

/** 创建 9 叶弧形翼型风扇（含外框、减震胶垫、文丘里导风环、后置定子支架、可旋转叶轮） */
function addFan(
  group: THREE.Group,
  w: number,
  h: number,
  d: number,
  color: number,
  accent: number,
  withFrame = true
): void {
  const frameMat = std(color, { metalness: 0.25, roughness: 0.58 })
  const rubberMat = std(0x171c24, { metalness: 0.05, roughness: 0.9 })
  const bladeMat = std(0x2a3240, { metalness: 0.22, roughness: 0.48 })
  const hubMat = brushed(0x4b5566, 0.78, 0.28)
  const ringAccent = std(accent, { metalness: 0.7, roughness: 0.28 })

  const r = Math.min(w, h) * 0.42

  if (withFrame) {
    const fw = Math.max(0.05, Math.min(w, h) * 0.11)
    group.add(rbox(w, fw, d, frameMat, 0, h / 2 - fw / 2, 0, fw * 0.3))
    group.add(rbox(w, fw, d, frameMat, 0, -h / 2 + fw / 2, 0, fw * 0.3))
    group.add(rbox(fw, h - fw * 1.4, d, frameMat, -w / 2 + fw / 2, 0, 0, fw * 0.3))
    group.add(rbox(fw, h - fw * 1.4, d, frameMat, w / 2 - fw / 2, 0, 0, fw * 0.3))

    // 四角螺丝孔 + 橡胶减震垫
    const holeMat = std(0x0f1319, { metalness: 0.2, roughness: 0.85 })
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const px = sx * (w / 2 - fw * 0.65)
        const py = sy * (h / 2 - fw * 0.65)
        group.add(box(fw * 0.9, fw * 0.9, d * 1.04, rubberMat, px, py, 0))
        group.add(cyl(fw * 0.26, d * 1.08, holeMat, px, py, 0, 12).rotateX(Math.PI / 2))
      }
    }

    // 4 根后置电机定子支架
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      const strut = box(r * 0.88, Math.max(0.025, r * 0.07), d * 0.14, frameMat, Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44, -d * 0.34)
      strut.rotation.z = a + 0.15
      group.add(strut)
    }
  }

  // 文丘里圆形导风环
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(r, Math.max(0.022, d * 0.16), 12, 36), frameMat)
  shroud.castShadow = true
  group.add(shroud)

  // 可旋转叶轮组（9 片弯掠翼型扇叶 + 金属拉丝轮毂 + 强调色环）
  const rotor = new THREE.Group()
  rotor.userData.isRotor = true

  const bladeShape = new THREE.Shape()
  bladeShape.moveTo(0, -r * 0.06)
  bladeShape.quadraticCurveTo(r * 0.4, r * 0.14, r * 0.82, r * 0.05)
  bladeShape.quadraticCurveTo(r * 0.88, -r * 0.04, r * 0.78, -r * 0.13)
  bladeShape.quadraticCurveTo(r * 0.38, -r * 0.05, 0, -r * 0.14)
  bladeShape.closePath()
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: Math.max(0.014, d * 0.14),
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1
  })
  bladeGeo.center()

  const blades = 9
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2
    const pivot = new THREE.Group()
    pivot.rotation.z = a
    const blade = new THREE.Mesh(bladeGeo, bladeMat)
    blade.position.set(r * 0.48, 0, 0)
    blade.rotation.x = 0.48
    blade.rotation.y = 0.14
    blade.castShadow = true
    pivot.add(blade)
    rotor.add(pivot)
  }

  rotor.add(cyl(r * 0.26, d * 0.62, hubMat, 0, 0, 0, 24).rotateX(Math.PI / 2))
  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(r * 0.16, Math.max(0.008, r * 0.028), 8, 24), ringAccent)
  hubRing.position.z = d * 0.32
  rotor.add(hubRing)
  group.add(rotor)
}

/** 批量生成 IC 颗粒阵列 */
function addChips(
  group: THREE.Group,
  material: THREE.Material,
  size: [number, number, number],
  rows: number,
  cols: number,
  y: number,
  scaleX = 0.74,
  scaleZ = 0.7
): void {
  const chipW = (size[0] * 0.84) / cols
  const chipD = (size[2] * 0.78) / rows
  const chipH = Math.max(0.018, size[1] * 0.24)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      group.add(
        rbox(
          chipW * scaleX,
          chipH,
          chipD * scaleZ,
          material,
          -size[0] * 0.42 + chipW * (c + 0.5),
          y,
          -size[2] * 0.39 + chipD * (r + 0.5),
          0.008
        )
      )
    }
  }
}

/** 镀金金手指分段条（带防呆缺口） */
function addGoldFingers(
  group: THREE.Group,
  length: number,
  thickness: number,
  depth: number,
  goldMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  notchRatio = 0.55
): void {
  const gap = Math.min(0.08, length * 0.06)
  const leftLen = length * notchRatio - gap / 2
  const rightLen = length * (1 - notchRatio) - gap / 2
  if (leftLen > 0.02) {
    group.add(box(leftLen, thickness, depth, goldMat, x - length / 2 + leftLen / 2, y, z))
  }
  if (rightLen > 0.02) {
    group.add(box(rightLen, thickness, depth, goldMat, x + length / 2 - rightLen / 2, y, z))
  }
}

export function buildPartMesh(part: Part3D): THREE.Group {
  const group = new THREE.Group()
  group.userData.partId = part.id
  const [w, h, d] = part.size

  const body = std(part.color, { metalness: 0.55, roughness: 0.4 })
  const dark = std(0x1a202b, { metalness: 0.24, roughness: 0.62 })
  const matteBlack = std(0x232a36, { metalness: 0.18, roughness: 0.7 })
  const accent = std(part.accent ?? 0x7fd3e6, { metalness: 0.68, roughness: 0.28 })
  const gold = std(0xdcb85c, { metalness: 0.9, roughness: 0.22 })
  const copper = brushed(0xc47b45, 0.9, 0.24)
  const silver = brushed(0xbec7d4, 0.86, 0.24)
  const steel = brushed(0x7c8798, 0.78, 0.32)
  const ledCyan = new THREE.MeshBasicMaterial({ color: part.accent ?? 0x7fd3e6 })

  const glass = phys(0x88b8d6, {
    metalness: 0.05,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: part.opacity ?? 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  })

  switch (part.primitive) {
    case 'case': {
      // 中塔钢化玻璃机箱：喷砂钢框架 + 电源仓隔板 + 前置蜂窝网面 + 顶部防尘网 + 钢化玻璃侧板（带手拧螺丝）
      const chassis = brushed(0x3a4352, 0.62, 0.42)
      const trim = std(0x1f2632, { metalness: 0.32, roughness: 0.58 })
      const meshMat = new THREE.MeshStandardMaterial({
        map: hexMeshTexture(),
        color: 0x333d4d,
        metalness: 0.55,
        roughness: 0.45,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide
      })

      const t = 0.085
      // 底板、顶板、主板背板(-x)、前面板框(-z)
      group.add(rbox(w, t, d, chassis, 0, -h / 2 + t / 2, 0, 0.03))
      group.add(rbox(w, t, d, chassis, 0, h / 2 - t / 2, 0, 0.03))
      group.add(rbox(t, h, d, chassis, -w / 2 + t / 2, 0, 0, 0.03))

      // 前面板（-z）外框 + 蜂窝进风网面
      const bezel = 0.22
      group.add(rbox(w, bezel, t, chassis, 0, h / 2 - bezel / 2, -d / 2 + t / 2, 0.02))
      group.add(rbox(w, bezel * 1.4, t, chassis, 0, -h / 2 + bezel * 0.7, -d / 2 + t / 2, 0.02))
      group.add(rbox(bezel, h, t, chassis, -w / 2 + bezel / 2, 0, -d / 2 + t / 2, 0.02))
      group.add(rbox(bezel, h, t, chassis, w / 2 - bezel / 2, 0, -d / 2 + t / 2, 0.02))
      group.add(plane(w - bezel * 1.8, h - bezel * 2.2, meshMat, 0, 0.04, -d / 2 + 0.02))

      // 顶部磁吸防尘网与前置 I/O 面板（电源键灯环 + USB-A 蓝口 + USB-C + 音频孔）
      group.add(rbox(w * 0.62, 0.025, d * 0.66, trim, 0, h / 2 + 0.01, 0.1, 0.01))
      const topMesh = plane(w * 0.56, d * 0.6, meshMat, 0, h / 2 + 0.025, 0.1)
      topMesh.rotation.x = -Math.PI / 2
      group.add(topMesh)

      // 前置顶部 I/O 模块
      const ioY = h / 2 - 0.1
      const ioZ = -d / 2 - 0.01
      group.add(cyl(0.09, 0.04, silver, w * 0.32, ioY, ioZ, 20).rotateX(Math.PI / 2))
      const pwrRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 24), ledCyan)
      pwrRing.position.set(w * 0.32, ioY, ioZ - 0.015)
      group.add(pwrRing)
      const usbBlue = std(0x2878c8, { metalness: 0.3, roughness: 0.4 })
      for (let i = 0; i < 2; i++) {
        group.add(box(0.18, 0.065, 0.04, trim, -w * 0.24 + i * 0.24, ioY, ioZ))
        group.add(box(0.14, 0.025, 0.045, usbBlue, -w * 0.24 + i * 0.24, ioY + 0.01, ioZ - 0.005))
      }
      group.add(rbox(0.11, 0.04, 0.04, silver, 0.24, ioY, ioZ, 0.015))
      group.add(cyl(0.025, 0.04, dark, 0.44, ioY, ioZ, 12).rotateX(Math.PI / 2))

      // 底部电源仓隔板（带透气槽）
      const shroudY = -h / 2 + 1.06
      group.add(box(w * 0.94, 0.04, d * 0.72, trim, 0, shroudY, d * 0.12))
      for (let i = 0; i < 5; i++) {
        group.add(box(w * 0.45, 0.045, 0.06, dark, -0.35, shroudY + 0.005, -0.3 + i * 0.26))
      }

      // 钢化玻璃侧板（+x）与正面观察窗（+z）+ 四角滚花手拧螺丝 + 细黑边
      const frameRail = 0.06
      // +x 与 +z 立柱骨架
      group.add(box(frameRail, h, frameRail, trim, w / 2 - frameRail / 2, 0, d / 2 - frameRail / 2))
      group.add(box(frameRail, h, frameRail, trim, w / 2 - frameRail / 2, 0, -d / 2 + frameRail / 2))
      group.add(box(frameRail, h, frameRail, trim, -w / 2 + frameRail / 2, 0, d / 2 - frameRail / 2))

      group.add(box(0.022, h * 0.94, d * 0.94, glass, w / 2 - 0.012, 0, 0))
      group.add(box(w * 0.94, h * 0.94, 0.022, glass, 0, 0, d / 2 - 0.012))

      // 侧板四角手拧螺丝
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          group.add(cyl(0.055, 0.06, silver, w / 2 + 0.015, sy * (h / 2 - 0.24), sz * (d / 2 - 0.24), 16).rotateZ(Math.PI / 2))
        }
      }

      group.add(edges(w, h, d, part.accent ?? 0x7fd3e6, 0.36))

      // 机箱减震脚垫（黑胶 + 亮银装饰圈）
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const fx = sx * w * 0.38
          const fz = sz * d * 0.38
          group.add(cyl(0.18, 0.11, trim, fx, -h / 2 - 0.055, fz, 20))
          group.add(cyl(0.185, 0.028, silver, fx, -h / 2 - 0.025, fz, 20))
        }
      }
      break
    }

    case 'board': {
      if (h > d) {
        // 立式 ATX 主板：阻焊纹理 PCB + LGA 金属扣具插座 + VRM 散热装甲/电感电容 + 4x DIMM + PCIe 装甲槽 + 芯片组散热 + I/O 塔 + CMOS 电池
        const boardPcb = pcbMat('teal')
        group.add(rbox(w, h, d, boardPcb, 0, 0, 0, 0.015))

        const zTop = d / 2

        // LGA CPU 插座与金属压杆扣具
        const sockX = -w * 0.14
        const sockY = h * 0.22
        const sockW = w * 0.28
        const sockH = h * 0.23
        group.add(box(sockW, sockH, 0.035, dark, sockX, sockY, zTop + 0.018))
        group.add(box(sockW * 0.84, sockH * 0.84, 0.02, gold, sockX, sockY, zTop + 0.032))
        // 银色金属扣具框
        const frameT = 0.035
        group.add(box(sockW * 1.04, frameT, 0.04, silver, sockX, sockY + sockH / 2, zTop + 0.03))
        group.add(box(sockW * 1.04, frameT, 0.04, silver, sockX, sockY - sockH / 2, zTop + 0.03))
        group.add(box(frameT, sockH, 0.04, silver, sockX - sockW / 2, sockY, zTop + 0.03))
        group.add(box(frameT, sockH, 0.04, silver, sockX + sockW / 2, sockY, zTop + 0.03))
        // 压杆臂
        group.add(cyl(0.012, sockH * 1.05, silver, sockX + sockW * 0.58, sockY, zTop + 0.04, 8))

        // VRM 供电区：电感方阵 + 固态圆柱电容 + 顶部/左侧铝挤散热装甲
        const chokeMat = std(0x363e4a, { metalness: 0.45, roughness: 0.55 })
        for (let i = 0; i < 6; i++) {
          const cx = sockX - sockW * 0.42 + i * (sockW * 0.17)
          group.add(rbox(0.075, 0.075, 0.065, chokeMat, cx, sockY + sockH * 0.68, zTop + 0.032, 0.008))
          group.add(cyl(0.028, 0.075, silver, cx, sockY + sockH * 0.84, zTop + 0.038, 12).rotateX(Math.PI / 2))
        }
        // 顶部 VRM 鳍片散热块
        group.add(rbox(w * 0.36, h * 0.07, 0.16, steel, sockX + 0.04, h * 0.43, zTop + 0.08, 0.015))
        for (let i = 0; i < 7; i++) {
          group.add(box(0.02, h * 0.075, 0.17, silver, sockX - 0.36 + i * 0.13, h * 0.43, zTop + 0.085))
        }

        // 左侧后置 I/O 屏蔽装甲与堆叠接口（USB / RJ45 / HDMI / 音频）
        group.add(rbox(w * 0.12, h * 0.42, 0.22, brushed(0x28313e, 0.65, 0.35), -w * 0.43, h * 0.18, zTop + 0.11, 0.02))
        const ioPorts = [0x2a76c6, 0x2a76c6, 0xc83e3e, 0x4ca66b, 0x3b4452]
        ioPorts.forEach((col, i) => {
          group.add(box(0.05, 0.1, 0.11, silver, -w * 0.495, h * 0.32 - i * 0.2, zTop + 0.08))
          group.add(box(0.055, 0.06, 0.07, std(col, { roughness: 0.45 }), -w * 0.5, h * 0.32 - i * 0.2, zTop + 0.08))
        })

        // 4 条 DIMM 内存插槽（带两端卡扣）
        for (let i = 0; i < 4; i++) {
          const sy = h * 0.34 - i * h * 0.072
          const slotMat = i % 2 === 0 ? dark : std(0x313a48, { roughness: 0.55 })
          group.add(box(w * 0.38, 0.048, 0.09, slotMat, w * 0.24, sy, zTop + 0.045))
          group.add(box(0.035, 0.06, 0.11, silver, w * 0.04, sy, zTop + 0.05))
          group.add(box(0.035, 0.06, 0.11, silver, w * 0.44, sy, zTop + 0.05))
        }

        // PCIe x16 金属装甲主插槽 + 辅助 PCIe x4 插槽
        const pcieY = -h * 0.18
        group.add(box(w * 0.56, 0.072, 0.1, silver, -w * 0.06, pcieY, zTop + 0.05))
        group.add(box(w * 0.54, 0.032, 0.105, dark, -w * 0.06, pcieY, zTop + 0.052))
        group.add(box(w * 0.36, 0.052, 0.085, dark, -w * 0.16, pcieY - 0.36, zTop + 0.042))

        // 芯片组（PCH）拉丝散热装甲 + 强调条
        group.add(rbox(w * 0.24, h * 0.16, 0.11, brushed(0x2d3746, 0.72, 0.32), w * 0.28, -h * 0.26, zTop + 0.055, 0.02))
        group.add(box(w * 0.2, 0.025, 0.118, accent, w * 0.28, -h * 0.22, zTop + 0.058))

        // CR2032 纽扣 CMOS 电池
        group.add(cyl(0.11, 0.035, dark, -w * 0.12, -h * 0.36, zTop + 0.018, 20).rotateX(Math.PI / 2))
        group.add(cyl(0.088, 0.04, silver, -w * 0.12, -h * 0.36, zTop + 0.022, 20).rotateX(Math.PI / 2))

        // 24-pin 主板供电插座与 SATA 接口排
        group.add(box(0.1, 0.48, 0.12, dark, w * 0.44, 0.02, zTop + 0.06))
        for (let i = 0; i < 4; i++) {
          group.add(box(0.09, 0.08, 0.1, matteBlack, w * 0.44, -h * 0.12 - i * 0.11, zTop + 0.05))
        }
      } else {
        // 笔记本卧式高集成主板：双面走线 PCB + BGA 封装 + 屏蔽罩 + ZIF 排线座 + 侧边接口
        const boardPcb = pcbMat('dark')
        group.add(rbox(w, h, d, boardPcb, 0, 0, 0, 0.012))
        const yTop = h / 2

        // SoC 区域封装座 + 周边贴片电容
        group.add(rbox(w * 0.26, 0.04, d * 0.32, dark, -w * 0.18, yTop + 0.02, -d * 0.16, 0.008))
        group.add(box(w * 0.28, 0.025, d * 0.22, silver, w * 0.22, yTop + 0.015, -d * 0.14))
        addChips(group, dark, [w, h, d], 3, 6, yTop + 0.018, 0.62, 0.58)

        // 内存/SSD 连接器 + ZIF 排线卡扣
        for (let i = 0; i < 2; i++) {
          group.add(box(w * 0.34, 0.03, 0.09, matteBlack, w * 0.2, yTop + 0.015, d * 0.18 + i * d * 0.16))
        }
        for (let i = 0; i < 3; i++) {
          group.add(box(0.14, 0.025, 0.05, std(0xdce2ea, { roughness: 0.4 }), -w * 0.32 + i * 0.26, yTop + 0.015, d * 0.38))
        }
        // 侧边 USB-C 金属接口壳
        for (let i = 0; i < 2; i++) {
          group.add(rbox(0.08, 0.055, 0.15, silver, -w / 2 + 0.03, yTop + 0.02, -d * 0.25 + i * 0.24, 0.01))
        }
      }
      break
    }

    case 'chip': {
      // CPU / SoC：根据尺寸自动判断立式（台式机朝 +z）或卧式（笔记本朝 +y）
      const ihsMat = new THREE.MeshStandardMaterial({
        map: cpuIhsTexture(),
        metalness: 0.78,
        roughness: 0.28
      })
      const subMat = pcbMat('teal')
      const smdMat = std(0xc9a366, { metalness: 0.6, roughness: 0.35 })

      if (h > d * 1.5) {
        // 台式机立式 CPU（朝 +z）
        group.add(box(w, h, d * 0.16, gold, 0, 0, -d * 0.42))
        group.add(rbox(w, h, d * 0.28, subMat, 0, 0, -d * 0.22, 0.015))
        // 阶梯式 IHS 镍铜顶盖
        group.add(rbox(w * 0.86, h * 0.86, d * 0.34, silver, 0, 0, d * 0.06, 0.025))
        group.add(rbox(w * 0.78, h * 0.78, d * 0.36, ihsMat, 0, 0, d * 0.18, 0.022))
        // 四周微型贴片电容
        for (let i = 0; i < 5; i++) {
          const off = -w * 0.3 + i * (w * 0.15)
          group.add(box(0.032, 0.018, 0.025, smdMat, off, h * 0.45, -d * 0.05))
          group.add(box(0.032, 0.018, 0.025, smdMat, off, -h * 0.45, -d * 0.05))
        }
      } else {
        // 笔记本卧式 SoC（朝 +y）
        group.add(box(w, h * 0.18, d, gold, 0, -h * 0.4, 0))
        group.add(rbox(w, h * 0.36, d, subMat, 0, -h * 0.12, 0, 0.015))
        // 镜面硅裸晶（Die）+ 周边微电容
        const dieMat = phys(0x283546, { metalness: 0.85, roughness: 0.08, clearcoat: 1 })
        group.add(rbox(w * 0.56, h * 0.32, d * 0.42, dieMat, -w * 0.06, h * 0.22, 0, 0.012))
        group.add(rbox(w * 0.2, h * 0.28, d * 0.34, dieMat, w * 0.3, h * 0.2, 0, 0.01))
        for (let i = 0; i < 6; i++) {
          group.add(box(0.03, h * 0.16, 0.02, smdMat, -w * 0.35 + i * w * 0.14, h * 0.14, d * 0.36))
          group.add(box(0.03, h * 0.16, 0.02, smdMat, -w * 0.35 + i * w * 0.14, h * 0.14, -d * 0.36))
        }
      }
      break
    }

    case 'cooler': {
      if (h > d * 1.25) {
        // 台式机塔式风冷：纯铜底座 + 4 根 U 型弯折铜热管 + 16 层拉丝铝鳍片 + 黑色阳极顶盖 + 侧挂 9 叶 PWM 风扇
        const finMat = brushed(0xc4ccd6, 0.86, 0.26)
        const topCapMat = brushed(0x262e3a, 0.65, 0.35)

        // 纯铜底座与扣具横梁（贴近 -z 主板/CPU 侧）
        group.add(rbox(w * 0.56, h * 0.42, d * 0.14, copper, 0, 0, -d * 0.43, 0.02))
        group.add(box(w * 0.88, h * 0.1, d * 0.05, silver, 0, 0, -d * 0.45))

        // 16 层密集铝散热鳍片
        const finCount = 16
        for (let i = 0; i < finCount; i++) {
          const fy = -h * 0.42 + (i / (finCount - 1)) * (h * 0.84)
          group.add(box(w * 0.94, 0.018, d * 0.62, finMat, 0, fy, -d * 0.05))
        }
        // 顶部黑色拉丝装饰盖板
        group.add(rbox(w * 0.95, 0.045, d * 0.64, topCapMat, 0, h * 0.45, -d * 0.05, 0.015))

        // 4 根穿透鳍片的铜热管 + 顶部热管端帽
        for (const ox of [-0.3, -0.1, 0.1, 0.3]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(ox * w * 0.55, -h * 0.18, -d * 0.42),
            new THREE.Vector3(ox * w * 0.92, -h * 0.34, -d * 0.1),
            new THREE.Vector3(ox * w * 0.92, 0, -d * 0.04),
            new THREE.Vector3(ox * w * 0.92, h * 0.47, -d * 0.04)
          ])
          const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.032, 10, false), copper)
          pipe.castShadow = true
          group.add(pipe)
          group.add(cyl(0.035, 0.04, copper, ox * w * 0.92, h * 0.48, -d * 0.04, 12))
        }

        // 前置 9 叶风扇 + 钢丝扣具
        const fan = new THREE.Group()
        addFan(fan, w * 0.88, h * 0.82, d * 0.24, 0x222a36, part.accent ?? 0x7fd3e6)
        fan.position.set(0, 0, d * 0.38)
        group.add(fan)
      } else {
        // 笔记本铜管均热模组：纯铜冷头（4 颗弹簧螺丝）+ 双扁平弯折铜热管 + 铜铝鳍片排 + 涡轮鼓风机
        const finMat = brushed(0x9aa4b2, 0.84, 0.28)
        // 纯铜冷头
        group.add(rbox(w * 0.38, h * 0.26, d * 0.38, copper, 0.06, -h * 0.12, -d * 0.06, 0.02))
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          group.add(cyl(0.03, h * 0.35, silver, 0.06 + sx * w * 0.16, -h * 0.06, -d * 0.06 + sz * d * 0.16, 10))
        }
        // 双弯折铜热管通往散热鳍片
        for (const dz of [-0.08, 0.08]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(w * 0.2, 0, -d * 0.06 + dz),
            new THREE.Vector3(-w * 0.05, 0.02, -d * 0.2 + dz),
            new THREE.Vector3(-w * 0.38, 0.01, -d * 0.32 + dz * 0.6)
          ])
          const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.036, 10, false), copper)
          pipe.scale.set(1, 0.55, 1)
          group.add(pipe)
        }
        // 后端密集散热鳍片阵
        for (let i = 0; i < 12; i++) {
          group.add(box(0.02, h * 0.55, d * 0.24, finMat, -w * 0.45 + i * (w * 0.055), 0, -d * 0.36))
        }
        // 涡轮鼓风机外壳与叶轮
        const blower = new THREE.Group()
        addFan(blower, w * 0.42, w * 0.42, h * 0.58, 0x252d3a, part.accent ?? 0x7fd3e6, false)
        blower.position.set(-w * 0.26, 0, d * 0.18)
        blower.rotation.x = Math.PI / 2
        group.add(blower)
        group.add(cyl(w * 0.23, h * 0.06, brushed(0x3a4352, 0.7, 0.35), -w * 0.26, -h * 0.3, d * 0.18, 24))
      }
      break
    }

    case 'ram': {
      const ramPcb = pcbMat('dark')
      if (h >= 0.15) {
        // 台式机 DDR5 内存条（带阳极氧化铝散热马甲 + 顶部导光条 + 分段金手指）
        const spreader = brushed(0x283240, 0.76, 0.32)
        group.add(box(w, h * 0.32, d * 0.88, ramPcb, 0, 0, -d * 0.02))
        // 双面铝散热马甲
        group.add(rbox(w * 0.96, h * 0.88, d * 0.72, spreader, 0, 0, d * 0.05, 0.022))
        // 几何斜切凹槽装饰条
        for (let i = 0; i < 5; i++) {
          group.add(box(w * 0.12, h * 0.92, d * 0.04, steel, -w * 0.34 + i * w * 0.17, 0, d * 0.14))
        }
        // 顶部强调色柔光导光条
        group.add(rbox(w * 0.92, h * 0.46, d * 0.13, accent, 0, 0, d * 0.43, 0.015))
        // 底部防呆缺口金手指（朝 -z 主板插槽）
        addGoldFingers(group, w * 0.94, h * 0.38, d * 0.14, gold, 0, 0, -d * 0.42, 0.54)
      } else {
        // 笔记本 SO-DIMM 裸条：8 颗 FBGA 颗粒 + 金手指缺口 + SPD 芯片
        group.add(box(w, h * 0.55, d * 0.86, ramPcb, 0, 0, d * 0.04))
        addGoldFingers(group, w * 0.96, h * 0.62, d * 0.16, gold, 0, 0, -d * 0.42, 0.42)
        addChips(group, dark, [w, h * 1.6, d * 0.62], 1, 8, h * 0.42, 0.78, 0.78)
        group.add(box(w * 0.08, h * 0.4, d * 0.18, silver, -w * 0.42, h * 0.38, d * 0.22))
      }
      break
    }

    case 'wifi': {
      // M.2 / PCIe Wi-Fi 6E 无线网卡：阻焊 PCB + 冲压不锈钢 EMI 屏蔽罩 + 双黄铜 IPEX 天线座
      group.add(box(w, h * 0.52, d, pcbMat('teal'), 0, -h * 0.15, 0))
      addGoldFingers(group, w * 0.14, h * 0.58, d * 0.86, gold, -w * 0.43, -h * 0.15, 0, 0.35)
      // 金属屏蔽罩
      group.add(rbox(w * 0.48, h * 0.55, d * 0.72, silver, 0.02, h * 0.28, 0, 0.015))
      // 两颗黄铜同轴天线接座（IPEX / MHF4）
      for (const sz of [-0.24, 0.24]) {
        group.add(cyl(Math.min(w, d) * 0.14, h * 0.45, gold, w * 0.38, h * 0.25, sz * d, 14))
        group.add(cyl(Math.min(w, d) * 0.05, h * 0.55, silver, w * 0.38, h * 0.28, sz * d, 10))
      }
      break
    }

    case 'gpu': {
      // 独立显卡：拉丝金属背板（+y）+ 散热鳍片与双铜热管外露（+z）+ 侧边品牌灯条 + 12VHPWR 供电口 + 双槽金属 I/O 挡板（-x）+ 双 9 叶风扇（-y）
      const shroudMat = brushed(0x252d3a, 0.58, 0.38)
      const backplateMat = brushed(0x313a4a, 0.78, 0.3)
      const finMat = brushed(0xbcc6d4, 0.88, 0.24)

      // 主体导风罩框架
      group.add(rbox(w * 0.96, h * 0.68, d * 0.94, shroudMat, 0.03, -h * 0.06, 0, 0.045))

      // 顶部拉丝金属背板（+y）+ 尾部镂空散热格栅
      group.add(rbox(w * 0.96, h * 0.1, d * 0.95, backplateMat, 0.03, h * 0.42, 0, 0.018))
      for (let i = 0; i < 6; i++) {
        group.add(box(w * 0.035, h * 0.12, d * 0.58, dark, w * 0.22 + i * w * 0.045, h * 0.425, 0))
      }
      // GPU 核心背面电容区镂空窗
      group.add(box(w * 0.14, h * 0.11, d * 0.3, dark, -w * 0.14, h * 0.425, -d * 0.05))
      addChips(group, gold, [w * 0.14, h * 0.2, d * 0.28], 2, 3, h * 0.48)

      // 朝向观察者的侧面（+z）：密集铝鳍片 + 双铜热管 + 发光装饰条 + 供电接口
      for (let i = 0; i < 22; i++) {
        group.add(box(0.025, h * 0.54, 0.08, finMat, -w * 0.4 + i * (w * 0.038), -h * 0.04, d * 0.47))
      }
      for (const hy of [-0.12, 0.12]) {
        group.add(cyl(0.028, w * 0.78, copper, 0.04, hy * h, d * 0.48, 12).rotateZ(Math.PI / 2))
      }
      // 侧边发光灯条
      group.add(rbox(w * 0.46, h * 0.11, 0.04, ledCyan, -w * 0.08, h * 0.28, d * 0.485, 0.012))
      // 12VHPWR / 8-pin 供电接口座
      group.add(rbox(w * 0.11, h * 0.24, 0.12, matteBlack, w * 0.26, h * 0.24, d * 0.46, 0.012))

      // PCIe x16 金手指（朝 -z 接入主板）
      addGoldFingers(group, w * 0.42, h * 0.08, d * 0.12, gold, -w * 0.16, h * 0.3, -d * 0.5, 0.22)

      // 左侧双槽不锈钢 I/O 挡板（-x）+ DP/HDMI 接口
      group.add(box(0.055, h * 1.06, d * 0.92, silver, -w / 2 + 0.01, 0, 0))
      for (let i = 0; i < 4; i++) {
        group.add(box(0.065, h * 0.14, 0.13, dark, -w / 2 + 0.005, -h * 0.12, -d * 0.28 + i * 0.19))
      }

      // 底部双 9 叶轴流风扇（朝 -y，符合真实装机风道）
      const fanSize = Math.min(w * 0.42, d * 0.84)
      for (const fx of [-0.23, 0.25]) {
        const fan = new THREE.Group()
        addFan(fan, fanSize, fanSize, h * 0.22, 0x1b222e, part.accent ?? 0x7fd3e6, false)
        fan.position.set(w * fx, -h * 0.36, 0)
        fan.rotation.x = Math.PI / 2
        group.add(fan)
      }
      break
    }

    case 'ssd': {
      // M.2 2280 NVMe SSD：深色走线 PCB + M-Key 金手指 + 镀镍主控 + DRAM 缓存 + 双 NAND 闪存 + 尾端螺丝半圆铜环
      group.add(box(w, h * 0.48, d, pcbMat('black'), 0, -h * 0.15, 0))
      addGoldFingers(group, w * 0.13, h * 0.55, d * 0.88, gold, -w * 0.44, -h * 0.15, 0, 0.72)

      // 尾端固定螺丝铜环
      group.add(cyl(d * 0.16, h * 0.56, gold, w * 0.47, -h * 0.15, 0, 14))
      group.add(cyl(d * 0.08, h * 0.62, dark, w * 0.47, -h * 0.15, 0, 12))

      // 镀镍主控芯片
      group.add(rbox(w * 0.17, h * 0.48, d * 0.66, silver, -w * 0.22, h * 0.25, 0, 0.01))
      // DRAM 缓存小芯片
      group.add(rbox(w * 0.1, h * 0.42, d * 0.52, matteBlack, -w * 0.04, h * 0.22, 0, 0.008))
      // 两颗大型 NAND 闪存颗粒
      group.add(rbox(w * 0.22, h * 0.5, d * 0.74, dark, w * 0.16, h * 0.26, 0, 0.01))
      group.add(rbox(w * 0.2, h * 0.5, d * 0.74, dark, w * 0.36, h * 0.26, 0, 0.01))
      break
    }

    case 'hdd': {
      // 3.5 英寸机械硬盘（半剖视工程展示）：压铸黑铝底壳 + 镜面磁碟 + 主轴马达（6 颗微螺丝）+ 铝制音圈磁头臂 + 磁头停泊坡道 + SATA 接口
      const shellMat = std(0x232a36, { metalness: 0.55, roughness: 0.48 })
      const platterMat = phys(0xd4dce6, { metalness: 0.96, roughness: 0.06, clearcoat: 0.9 })

      // 压铸金属底座与四周包边
      group.add(rbox(w, h * 0.72, d, shellMat, 0, -h * 0.14, 0, 0.04))
      // 顶部凹槽护盖边框
      group.add(rbox(w * 0.94, h * 0.16, d * 0.94, brushed(0x8c97a8, 0.78, 0.3), 0, h * 0.2, 0, 0.02))
      // 内部黑色腔室底面
      group.add(box(w * 0.84, h * 0.05, d * 0.84, dark, 0, h * 0.27, 0))

      // 镜面磁碟（Platter）
      const pr = Math.min(w, d) * 0.37
      const pz = -d * 0.06
      group.add(cyl(pr, h * 0.06, platterMat, 0, h * 0.32, pz, 40))
      // 主轴马达毂 + 6 颗固定微螺丝
      group.add(cyl(pr * 0.26, h * 0.11, silver, 0, h * 0.34, pz, 24))
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        group.add(cyl(0.018, h * 0.13, dark, Math.cos(a) * pr * 0.16, h * 0.35, pz + Math.sin(a) * pr * 0.16, 8))
      }

      // 磁头臂枢轴轴承 + 锥形拉丝铝悬臂 + 读/写磁头片
      const pivX = -w * 0.28
      const pivZ = d * 0.28
      group.add(cyl(0.11, h * 0.15, silver, pivX, h * 0.35, pivZ, 20))
      const arm = new THREE.Group()
      arm.position.set(pivX, h * 0.36, pivZ)
      arm.rotation.y = 0.62
      arm.add(rbox(w * 0.44, h * 0.05, 0.09, silver, w * 0.2, 0, 0, 0.01))
      arm.add(box(w * 0.16, h * 0.03, 0.035, gold, w * 0.46, 0.01, 0))
      group.add(arm)

      // 音圈马达磁铁块
      group.add(rbox(w * 0.26, h * 0.12, d * 0.18, copper, -w * 0.26, h * 0.33, d * 0.34, 0.02))

      // 四角壳体螺丝 + 后置 SATA 数据/供电接口
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          group.add(cyl(0.028, h * 0.18, silver, sx * w * 0.44, h * 0.24, sz * d * 0.44, 10))
        }
      }
      group.add(box(w * 0.24, h * 0.18, 0.06, dark, -w * 0.14, -h * 0.22, d / 2))
      group.add(box(w * 0.14, h * 0.18, 0.06, dark, w * 0.14, -h * 0.22, d / 2))
      break
    }

    case 'fan': {
      addFan(group, w, h, d, part.color, part.accent ?? 0xf2a97e, true)
      break
    }

    case 'psu': {
      // 全模组 ATX 电源：磨砂黑钢壳 + 侧面 80 PLUS GOLD 规格铭牌 + 底部/前部散热风扇与铁丝护网 + 后部蜂窝排气 + IEC C14 电源插口 + 翘板开关 + 全模组接口排
      const housing = brushed(0x232a36, 0.48, 0.48)
      group.add(rbox(w, h, d, housing, 0, 0, 0, 0.045))

      // 侧面铭牌贴纸（+x 朝向视角）
      const labelMat = new THREE.MeshStandardMaterial({ map: psuLabelTexture(), roughness: 0.45, metalness: 0.15 })
      const sideLabel = plane(d * 0.72, h * 0.62, labelMat, w / 2 + 0.008, 0, 0)
      sideLabel.rotation.y = Math.PI / 2
      group.add(sideLabel)

      // 顶部（+y）嵌入式风扇与同心圆金属防护网
      const fanR = Math.min(w, d) * 0.36
      const grill = new THREE.Group()
      addFan(grill, fanR * 2, fanR * 2, h * 0.14, 0x1a202c, part.accent ?? 0xf2c45c, false)
      grill.position.set(-w * 0.06, h / 2 - 0.03, 0)
      grill.rotation.x = -Math.PI / 2
      group.add(grill)
      for (const ratio of [0.38, 0.66, 0.94]) {
        const wire = new THREE.Mesh(new THREE.TorusGeometry(fanR * ratio, 0.012, 8, 32), silver)
        wire.rotation.x = Math.PI / 2
        wire.position.set(-w * 0.06, h / 2 + 0.015, 0)
        group.add(wire)
      }

      // 背面（+z）：AC 电源插口（带 3 根黄铜插针）+ 红色翘板总开关 + 蜂窝排风口
      const acX = w * 0.26
      group.add(rbox(0.42, 0.28, 0.06, dark, acX, -h * 0.12, d / 2 + 0.01, 0.015))
      for (const [px, py] of [[-0.08, -0.04], [0.08, -0.04], [0, 0.05]]) {
        group.add(box(0.03, 0.06, 0.07, gold, acX + px, -h * 0.12 + py, d / 2 + 0.02))
      }
      // 电源开关
      group.add(box(0.18, 0.24, 0.05, dark, acX - 0.36, -h * 0.12, d / 2 + 0.01))
      const rocker = box(0.12, 0.16, 0.06, std(0xc83c3c, { roughness: 0.4 }), acX - 0.36, -h * 0.12, d / 2 + 0.03)
      rocker.rotation.x = 0.22
      group.add(rocker)

      // 蜂窝散热窗（+z 左侧）
      const hexMat = new THREE.MeshStandardMaterial({
        map: hexMeshTexture(),
        color: 0x1b222c,
        transparent: true,
        alphaTest: 0.35
      })
      group.add(plane(w * 0.42, h * 0.62, hexMat, -w * 0.24, 0.04, d / 2 + 0.008))

      // 前侧（-z）全模组接口排（24-pin + CPU/PCIe + SATA）
      for (let i = 0; i < 5; i++) {
        const bw = i === 0 ? w * 0.22 : w * 0.11
        const bx = -w * 0.34 + i * w * 0.165
        group.add(box(bw, h * 0.22, 0.06, dark, bx, h * 0.14, -d / 2 - 0.01))
        group.add(box(bw * 0.84, h * 0.14, 0.07, matteBlack, bx, -h * 0.16, -d / 2 - 0.01))
      }
      break
    }

    case 'cable': {
      // 编织包网模组供电线束：6 根平行编织线 + 2 个理线梳（Cable Combs）+ 两端注塑 ATX 8-pin 插头
      const sleeveDark = std(0x242c38, { metalness: 0.1, roughness: 0.82 })
      const sleeveAccent = std(part.color, { metalness: 0.18, roughness: 0.72 })
      const count = 6
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5
        const ox = t * w * 0.82
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(ox, -h * 0.45, -d * 0.12),
          new THREE.Vector3(ox * 1.15, -h * 0.15, d * 0.24),
          new THREE.Vector3(ox * 1.1, h * 0.18, -d * 0.14),
          new THREE.Vector3(ox, h * 0.45, d * 0.1)
        ])
        const mat = i % 2 === 0 ? sleeveDark : sleeveAccent
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.022, 8, false), mat)
        tube.castShadow = true
        group.add(tube)
      }
      // 两枚理线梳
      group.add(rbox(w * 0.92, 0.055, 0.075, matteBlack, 0, -h * 0.14, d * 0.22, 0.01))
      group.add(rbox(w * 0.92, 0.055, 0.075, matteBlack, 0, h * 0.17, -d * 0.12, 0.01))
      // 两端注塑插头与锁扣
      group.add(rbox(w * 0.96, 0.12, 0.13, dark, 0, -h * 0.48, -d * 0.12, 0.015))
      group.add(rbox(w * 0.96, 0.12, 0.13, dark, 0, h * 0.48, d * 0.1, 0.015))
      break
    }

    case 'screen': {
      // 显示器 / 笔记本屏幕：超窄三边边框 + 清晰桌面 UI + 表面高光玻璃 + 金属人体工学支架或双转轴
      const frameMat = brushed(0x222934, 0.52, 0.36)
      group.add(rbox(w, h, d, frameMat, 0, 0, 0, 0.032))

      // 屏幕显示面板（下巴略宽，三边超窄）
      const chin = part.monitor ? h * 0.055 : h * 0.045
      const bezel = Math.min(w, h) * 0.022
      const sw = w - bezel * 2
      const sh = h - bezel - chin
      const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture(), toneMapped: false })
      group.add(plane(sw, sh, screenMat, 0, (chin - bezel) * 0.5, d / 2 + 0.006))

      // 覆盖一层极薄透明微反光玻璃质感
      const coverGlass = phys(0xffffff, {
        roughness: 0.06,
        metalness: 0,
        clearcoat: 1,
        transparent: true,
        opacity: 0.07,
        depthWrite: false
      })
      group.add(plane(w * 0.985, h * 0.985, coverGlass, 0, 0, d / 2 + 0.01))

      if (part.monitor) {
        // 下边框电源指示微灯
        group.add(cyl(0.018, 0.01, ledCyan, w * 0.42, -h / 2 + chin * 0.45, d / 2 + 0.008, 12).rotateX(Math.PI / 2))
        // 背面散热条与 VESA 接口凸起
        group.add(rbox(w * 0.28, h * 0.28, d * 0.5, brushed(0x2a3342, 0.5, 0.4), 0, -h * 0.04, -d * 0.6, 0.02))
        // 倾斜阳极氧化铝支架立柱 + 理线孔 + 倒角金属底座
        const neck = part.standHeight ?? 0.55
        const standMat = brushed(0x8893a4, 0.82, 0.28)
        const pillar = rbox(w * 0.085, neck + h * 0.22, d * 0.72, standMat, 0, -h / 2 - neck / 2 + h * 0.1, -d * 1.15, 0.02)
        pillar.rotation.x = 0.12
        group.add(pillar)
        // 底座配重板
        group.add(rbox(w * 0.4, 0.055, d * 5.6, standMat, 0, -h / 2 - neck + 0.028, -d * 0.35, 0.022))
        group.add(rbox(w * 0.38, 0.016, d * 5.3, dark, 0, -h / 2 - neck + 0.005, -d * 0.35, 0.01))
      } else {
        // 笔记本屏幕下沿双金属转轴筒
        for (const sx of [-0.28, 0.28]) {
          group.add(cyl(0.055, w * 0.18, brushed(0x3a4352, 0.78, 0.28), sx * w, -h / 2 - 0.01, -d * 0.25, 16).rotateZ(Math.PI / 2))
        }
      }
      break
    }

    case 'keyboard': {
      // 台式机机械键盘 & 笔记本 CNC 铝合金 C 面：真实按键行宽分布（空格/回车/Shift/ESC 撞色）+ 笔记本两侧扬声器微孔阵列
      const isLaptop = Boolean(part.keyArea)
      const deckMat = isLaptop ? brushed(part.color, 0.78, 0.28) : brushed(0x2d3544, 0.62, 0.36)
      group.add(rbox(w, h, d, deckMat, 0, 0, 0, isLaptop ? 0.032 : 0.038))

      const area = part.keyArea ?? { w: w * 0.93, d: d * 0.82, z: 0 }
      const zCenter = area.z ?? 0
      // 下沉键盘槽底板
      group.add(box(area.w + 0.05, h * 0.14, area.d + 0.05, dark, 0, h * 0.46, zCenter))

      // 真实 ANSI 5 行按键宽度比例（每行总和 = 15u）
      const rowsLayout: number[][] = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
        [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
        [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
        [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
        [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]
      ]

      const keyNormal = std(isLaptop ? 0x1d232d : 0x3b4454, { metalness: 0.14, roughness: 0.64 })
      const keyMod = std(isLaptop ? 0x191f28 : 0x2c3442, { metalness: 0.16, roughness: 0.66 })
      const keyEsc = std(part.accent ?? 0xd88854, { metalness: 0.2, roughness: 0.5 })

      const unitW = area.w / 15
      const rowD = area.d / rowsLayout.length
      const keyH = isLaptop ? h * 0.28 : h * 0.56
      const z0 = zCenter - area.d / 2

      rowsLayout.forEach((row, r) => {
        let cursor = 0
        row.forEach((u, c) => {
          const kw = u * unitW
          const isEsc = r === 0 && c === 0 && !isLaptop
          const isMod = u > 1.05 || (r === 4 && c !== 3)
          const mat = isEsc ? keyEsc : isMod ? keyMod : keyNormal
          group.add(
            rbox(
              kw * 0.86,
              keyH,
              rowD * 0.78,
              mat,
              -area.w / 2 + (cursor + u / 2) * unitW,
              h * 0.5 + keyH * 0.42,
              z0 + rowD * (r + 0.5),
              0.008
            )
          )
          cursor += u
        })
      })

      if (isLaptop) {
        // 笔记本 C 面左右扬声器微孔饰条 + 右上角 Touch ID 电源键环
        const grilleMat = std(0x3a4350, { metalness: 0.4, roughness: 0.6 })
        for (const sx of [-1, 1]) {
          for (let i = 0; i < 9; i++) {
            group.add(box(0.14, 0.008, 0.025, grilleMat, sx * (w / 2 - 0.15), h * 0.506, zCenter - area.d * 0.42 + i * (area.d * 0.105)))
          }
        }
      }
      break
    }

    case 'mouse': {
      // 人体工学无线鼠标：流线拱背外壳 + 分体左右微动按键缝 + 滚花金属滚轮 + DPI 键 + 左侧双侧键 + 底部特氟龙脚贴
      const shellMat = std(0x2a3240, { metalness: 0.22, roughness: 0.36 })
      const gripMat = std(0x1b212b, { metalness: 0.1, roughness: 0.78 })

      // 鼠标主体（下半底盘 + 拱形掌托）
      const bodyGeo = new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)
      const dome = new THREE.Mesh(bodyGeo, shellMat)
      dome.scale.set(w * 0.5, h * 0.86, d * 0.5)
      dome.position.set(0, -h * 0.24, 0)
      dome.castShadow = true
      dome.receiveShadow = true
      group.add(dome)

      // 平底壳 + 前后脚贴
      group.add(cyl(w * 0.44, h * 0.16, gripMat, 0, -h * 0.36, 0, 24))
      // 左右键中缝 + 横向分割线
      group.add(box(0.012, h * 0.24, d * 0.42, dark, 0, h * 0.22, -d * 0.22))
      group.add(box(w * 0.86, 0.012, 0.014, dark, 0, h * 0.36, -d * 0.02))

      // 滚花金属滚轮
      const wheel = cyl(h * 0.26, w * 0.16, silver, 0, h * 0.34, -d * 0.24, 20)
      wheel.rotation.z = Math.PI / 2
      group.add(wheel)
      const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(h * 0.26, 0.012, 8, 20), accent)
      wheelRing.rotation.y = Math.PI / 2
      wheelRing.position.set(0, h * 0.34, -d * 0.24)
      group.add(wheelRing)

      // 拇指双侧键
      group.add(rbox(0.028, h * 0.16, d * 0.14, silver, -w * 0.46, -h * 0.04, -d * 0.06, 0.008))
      group.add(rbox(0.028, h * 0.16, d * 0.14, silver, -w * 0.46, -h * 0.04, d * 0.12, 0.008))
      break
    }

    case 'speaker': {
      if (h > w) {
        // 台式桌面监听音箱（朝向 +z 观察者）：木纹/石墨箱体 + 低音振膜与金属防尘帽 + 高音球顶波导 + 倒相孔 + 指示灯
        const cabMat = brushed(0x28303d, 0.3, 0.56)
        group.add(rbox(w, h, d, cabMat, 0, 0, 0, 0.045))
        // 前障板微内嵌
        group.add(rbox(w * 0.88, h * 0.92, 0.03, matteBlack, 0, 0, d / 2 - 0.005, 0.02))

        // 下部低音单元（橡胶折环 + 振膜 + 金属相位塞）
        const wooferR = w * 0.33
        const wooferY = -h * 0.15
        const surround = new THREE.Mesh(new THREE.TorusGeometry(wooferR, 0.022, 10, 28), dark)
        surround.position.set(0, wooferY, d / 2 + 0.012)
        group.add(surround)
        group.add(cyl(wooferR * 0.92, 0.02, std(0x303846, { metalness: 0.35, roughness: 0.5 }), 0, wooferY, d / 2 + 0.006, 24).rotateX(Math.PI / 2))
        group.add(cyl(wooferR * 0.32, 0.04, accent, 0, wooferY, d / 2 + 0.016, 20).rotateX(Math.PI / 2))

        // 上部高音球顶单元
        const tweetR = w * 0.17
        const tweetY = h * 0.25
        const ring = new THREE.Mesh(new THREE.TorusGeometry(tweetR, 0.015, 8, 24), silver)
        ring.position.set(0, tweetY, d / 2 + 0.012)
        group.add(ring)
        group.add(cyl(tweetR * 0.72, 0.03, dark, 0, tweetY, d / 2 + 0.012, 20).rotateX(Math.PI / 2))

        // 底部倒相管槽与电源微灯
        group.add(rbox(w * 0.54, h * 0.055, 0.04, dark, 0, -h * 0.41, d / 2 + 0.005, 0.012))
        group.add(cyl(0.015, 0.015, ledCyan, w * 0.32, h * 0.4, d / 2 + 0.01, 10).rotateX(Math.PI / 2))
      } else {
        // 笔记本声学音腔模组：双微型振膜单元 + 橡胶减震脚
        group.add(rbox(w, h, d, matteBlack, 0, 0, 0, 0.03))
        for (const sx of [-0.22, 0.22]) {
          group.add(cyl(d * 0.28, 0.03, dark, sx * w, h / 2 + 0.008, 0, 20))
          group.add(cyl(d * 0.12, 0.04, silver, sx * w, h / 2 + 0.014, 0, 16))
        }
      }
      break
    }

    case 'lid': {
      const shell = brushed(part.color, 0.82, 0.26)
      if (d < 0.5) {
        // 笔记本 CNC 铝合金 A 面顶盖：圆润倒角 + 镜面中心标识 + 双阻尼转轴筒
        group.add(rbox(w, h, d, shell, 0, 0, 0, 0.045))
        group.add(cyl(Math.min(w, h) * 0.055, 0.016, phys(0xe4eaf2, { metalness: 0.95, roughness: 0.08 }), 0, 0.08, -d / 2 - 0.006, 28).rotateX(Math.PI / 2))
        for (const sx of [-0.28, 0.28]) {
          group.add(cyl(0.072, w * 0.2, brushed(0x4b5566, 0.76, 0.3), sx * w, -h / 2 + 0.02, 0, 18).rotateZ(Math.PI / 2))
        }
      } else {
        // 笔记本 CNC 铝合金底壳托盘：侧边雷电 USB-C / 音频 / HDMI 接口开孔 + 底部进风槽 + 四角橡胶脚垫
        const t = 0.07
        group.add(rbox(w, t, d, shell, 0, -h / 2 + t / 2, 0, 0.032))
        group.add(rbox(w, h, t, shell, 0, 0, -d / 2 + t / 2, 0.02))
        group.add(rbox(w, h, t, shell, 0, 0, d / 2 - t / 2, 0.02))
        group.add(rbox(t, h, d, shell, -w / 2 + t / 2, 0, 0, 0.02))
        group.add(rbox(t, h, d, shell, w / 2 - t / 2, 0, 0, 0.02))

        // 左侧双雷电 USB-C + 3.5mm 音频口
        for (let i = 0; i < 2; i++) {
          group.add(rbox(0.025, 0.055, 0.16, dark, -w / 2 - 0.004, 0, -d * 0.24 + i * 0.26, 0.015))
        }
        group.add(cyl(0.032, 0.025, dark, -w / 2 - 0.004, 0, d * 0.16, 12).rotateZ(Math.PI / 2))
        // 右侧 HDMI + SD 卡槽 + USB-C
        group.add(rbox(0.025, 0.065, 0.24, dark, w / 2 + 0.004, 0, -d * 0.22, 0.01))
        group.add(rbox(0.025, 0.045, 0.34, dark, w / 2 + 0.004, 0, d * 0.08, 0.01))

        // 底部 4 个圆盘防滑橡胶脚垫
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            group.add(cyl(0.16, 0.035, dark, sx * w * 0.4, -h / 2 - 0.015, sz * d * 0.38, 18))
          }
        }
        group.add(edges(w, h, d, part.accent ?? 0xa9b2c1, 0.26))
      }
      break
    }

    case 'trackpad': {
      // 蚀刻玻璃 Force Touch 触控板 + 钻石切边铝框
      const glassPad = phys(part.color, { metalness: 0.2, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12 })
      group.add(rbox(w, h * 0.72, d, silver, 0, -h * 0.1, 0, 0.018))
      group.add(rbox(w * 0.97, h * 0.82, d * 0.97, glassPad, 0, h * 0.08, 0, 0.015))
      break
    }

    case 'battery': {
      // 笔记本 4 电芯软包锂聚合物电池：独立鼓包电芯 + 铭牌丝印 + 绝缘胶带 + 排线金手指插头
      const packMat = new THREE.MeshStandardMaterial({ map: batteryLabelTexture(), roughness: 0.56, metalness: 0.15 })
      const cellMat = std(0x232933, { metalness: 0.16, roughness: 0.6 })
      const kapton = std(0xc88a28, { metalness: 0.2, roughness: 0.35 })

      // 4 块独立软包电芯
      const cellW = (w * 0.94) / 4
      for (let i = 0; i < 4; i++) {
        const cx = -w * 0.47 + cellW * (i + 0.5)
        group.add(rbox(cellW * 0.94, h * 0.92, d * 0.94, cellMat, cx, 0, 0, 0.035))
      }
      // 顶面铭牌标签贴纸
      const label = plane(w * 0.9, d * 0.86, packMat, 0, h * 0.47, 0)
      label.rotation.x = -Math.PI / 2
      group.add(label)

      // 琥珀色高温绝缘胶带 + BMS 控制板条 + 供电排线座
      group.add(box(w * 0.92, h * 0.14, d * 0.08, kapton, 0, h * 0.44, -d * 0.44))
      group.add(rbox(w * 0.18, h * 0.24, d * 0.18, dark, -w * 0.36, h * 0.42, -d * 0.42, 0.012))
      group.add(box(w * 0.14, h * 0.12, d * 0.1, gold, -w * 0.36, h * 0.52, -d * 0.42))
      break
    }

    case 'webcam': {
      // 微型高清摄像头模组：PCB 基板 + 金属镜头筒 + 镀膜蓝紫光学镜片（朝 +z 面向用户）+ 隐私绿灯 + 双麦克风孔
      group.add(rbox(w, h, d * 0.72, matteBlack, 0, 0, 0, 0.015))
      const lensR = Math.min(w, h) * 0.38
      // 镜头金属环 + 光学玻璃镜片
      group.add(cyl(lensR, d * 0.45, silver, 0, 0, d * 0.32, 20).rotateX(Math.PI / 2))
      const opticGlass = phys(0x163868, { metalness: 0.35, roughness: 0.04, clearcoat: 1 })
      group.add(cyl(lensR * 0.68, d * 0.5, opticGlass, 0, 0, d * 0.36, 20).rotateX(Math.PI / 2))
      // 绿色隐私指示灯与左右麦克风小孔
      const greenLed = new THREE.MeshBasicMaterial({ color: 0x38d86c })
      group.add(cyl(0.014, 0.02, greenLed, w * 0.28, 0, d * 0.38, 10).rotateX(Math.PI / 2))
      group.add(cyl(0.012, 0.02, dark, -w * 0.32, 0, d * 0.38, 10).rotateX(Math.PI / 2))
      break
    }

    case 'powerboard': {
      // 笔记本电源管理小板：深色走线 PCB + 3 颗屏蔽电感 + 固态电容 + USB-C PD 金属口 + 排线座
      group.add(rbox(w, h * 0.55, d, pcbMat('dark'), 0, -h * 0.15, 0, 0.01))
      const inductorMat = std(0x323a48, { metalness: 0.5, roughness: 0.48 })
      for (let i = 0; i < 3; i++) {
        group.add(rbox(w * 0.16, h * 0.85, d * 0.34, inductorMat, -w * 0.28 + i * w * 0.26, h * 0.3, -d * 0.14, 0.015))
      }
      for (let i = 0; i < 4; i++) {
        group.add(cyl(Math.min(w, d) * 0.08, h * 0.9, silver, -w * 0.32 + i * w * 0.2, h * 0.32, d * 0.24, 14))
      }
      // 金属屏蔽 USB-C PD 充电口
      group.add(rbox(w * 0.16, h * 0.72, d * 0.3, silver, w * 0.42, h * 0.24, 0, 0.015))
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
