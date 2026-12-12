/**
 * 程序化硬件贴图生成器（纯本地 Canvas，零外部资源请求）。
 * 为 PCB 走线、拉丝金属、散热网孔、CPU 顶盖丝印、硬盘标签、
 * 锂电池铭牌以及高分桌面屏幕生成可复用的 CanvasTexture。
 */

import * as THREE from 'three'

const cache = new Map<string, THREE.CanvasTexture>()

function cached(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options: { srgb?: boolean; repeat?: [number, number] } = {}
): THREE.CanvasTexture {
  const hit = cache.get(key)
  if (hit) return hit

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx, width, height)

  const tex = new THREE.CanvasTexture(canvas)
  if (options.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (options.repeat) {
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(options.repeat[0], options.repeat[1])
  }
  cache.set(key, tex)
  return tex
}

/** 确定性伪随机数，保证每次刷新贴图一致 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 高清桌面 UI 屏幕贴图：顶栏 + 代码编辑器 + 系统监控 + 磨砂 Dock */
export function screenTexture(): THREE.CanvasTexture {
  return cached('screen-ui', 1024, 640, (g, w, h) => {
    // 深邃渐层壁纸
    const wall = g.createLinearGradient(0, 0, w, h)
    wall.addColorStop(0, '#0a2540')
    wall.addColorStop(0.45, '#12537a')
    wall.addColorStop(0.8, '#1e829c')
    wall.addColorStop(1, '#39b3b8')
    g.fillStyle = wall
    g.fillRect(0, 0, w, h)

    // 柔和极光光晕
    for (const [cx, cy, r, col] of [
      [760, 140, 260, 'rgba(130,230,245,0.24)'],
      [210, 470, 300, 'rgba(90,160,255,0.18)'],
      [530, 310, 180, 'rgba(255,220,160,0.12)']
    ] as const) {
      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, r)
      glow.addColorStop(0, col)
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = glow
      g.beginPath()
      g.arc(cx, cy, r, 0, Math.PI * 2)
      g.fill()
    }

    // 顶部状态栏
    g.fillStyle = 'rgba(10, 18, 28, 0.45)'
    g.fillRect(0, 0, w, 28)
    g.fillStyle = 'rgba(255, 255, 255, 0.88)'
    g.font = '600 13px sans-serif'
    g.fillText('●  System Lab   File   Edit   View', 18, 19)
    g.fillText('CPU 24%   RAM 14.2 GB   10:42', w - 220, 19)

    // 圆角矩形辅助
    const roundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
      g.beginPath()
      g.roundRect(x, y, rw, rh, r)
    }

    // 主窗口：IDE 代码编辑器
    g.save()
    g.shadowColor = 'rgba(0,0,0,0.35)'
    g.shadowBlur = 24
    g.shadowOffsetY = 10
    roundRect(84, 68, 520, 360, 12)
    g.fillStyle = 'rgba(18, 24, 34, 0.94)'
    g.fill()
    g.restore()

    // 标题栏
    roundRect(84, 68, 520, 32, [12, 12, 0, 0] as unknown as number)
    g.fillStyle = '#1e2736'
    g.fill()
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][i]
      g.beginPath()
      g.arc(106 + i * 18, 84, 5.5, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = '#8b9ab0'
    g.font = '12px monospace'
    g.fillText('kernel_scheduler.rs — workspace', 180, 88)

    // 侧边文件树
    g.fillStyle = '#151c28'
    g.fillRect(84, 100, 118, 328)
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i === 2 ? 'rgba(90, 180, 230, 0.22)' : 'transparent'
      if (i === 2) g.fillRect(84, 112 + i * 26, 118, 22)
      g.fillStyle = i === 2 ? '#8ad8f0' : '#6c7c92'
      g.fillRect(100 + (i % 2) * 10, 120 + i * 26, 62 + ((i * 19) % 28), 6)
    }

    // 彩色语法高亮代码行
    const codePalette = ['#7fd3e6', '#e6a0c8', '#b9d38b', '#f2c45c', '#c3aee0', '#d8e2ee']
    for (let i = 0; i < 12; i++) {
      const y = 122 + i * 24
      // 行号
      g.fillStyle = '#475569'
      g.fillRect(216, y, 12, 6)
      // 代码段
      let cx = 242 + (i % 3 === 0 ? 0 : i % 3 === 1 ? 18 : 36)
      const segs = 2 + (i % 3)
      for (let s = 0; s < segs; s++) {
        const sw = 34 + ((i * 29 + s * 47) % 82)
        g.fillStyle = codePalette[(i + s * 2) % codePalette.length]
        g.fillRect(cx, y, sw, 7)
        cx += sw + 10
      }
    }

    // 次窗口：实时硬件监控面板
    g.save()
    g.shadowColor = 'rgba(0,0,0,0.32)'
    g.shadowBlur = 22
    g.shadowOffsetY = 8
    roundRect(558, 174, 386, 290, 12)
    g.fillStyle = 'rgba(246, 250, 253, 0.94)'
    g.fill()
    g.restore()

    g.fillStyle = '#1e2c3a'
    g.font = '600 14px sans-serif'
    g.fillText('Hardware Telemetry', 582, 206)

    // 波形曲线图
    g.fillStyle = '#eaf2f8'
    roundRect(582, 222, 338, 118, 8)
    g.fill()
    g.strokeStyle = '#1e88b8'
    g.lineWidth = 3
    g.beginPath()
    for (let i = 0; i <= 24; i++) {
      const px = 592 + (i / 24) * 318
      const py = 282 + Math.sin(i * 0.55) * 24 + Math.cos(i * 1.1) * 12
      if (i === 0) g.moveTo(px, py)
      else g.lineTo(px, py)
    }
    g.stroke()

    // 底部 3 个指标卡
    const cards = [
      { label: 'CPU', val: '4.8 GHz', col: '#1b8ab8' },
      { label: 'GPU', val: '58 °C', col: '#4a9e68' },
      { label: 'MEM', val: '6400 MT/s', col: '#c97e24' }
    ]
    cards.forEach((c, i) => {
      const x = 582 + i * 116
      roundRect(x, 356, 106, 84, 8)
      g.fillStyle = '#eef4f8'
      g.fill()
      g.fillStyle = c.col
      g.fillRect(x + 12, 370, 26, 4)
      g.fillStyle = '#5c6c7c'
      g.font = '600 11px monospace'
      g.fillText(c.label, x + 12, 392)
      g.fillStyle = '#1a2734'
      g.font = '700 15px sans-serif'
      g.fillText(c.val, x + 12, 420)
    })

    // 底部毛玻璃 Dock
    roundRect(272, 566, 480, 52, 16)
    g.fillStyle = 'rgba(255, 255, 255, 0.28)'
    g.fill()
    g.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    g.lineWidth = 1.5
    g.stroke()
    const dockCols = ['#f07864', '#f2be54', '#5cc27c', '#4ea2e6', '#9b7fe0', '#e688b8', '#4ec4cf', '#6e7e94']
    dockCols.forEach((col, i) => {
      roundRect(292 + i * 56, 576, 36, 32, 8)
      g.fillStyle = col
      g.fill()
    })
  })
}

/** PCB 电路板阻焊层 + 铜箔走线 + 过孔 + 丝印纹理 */
export function pcbTexture(variant: 'teal' | 'dark' | 'black' = 'teal'): THREE.CanvasTexture {
  const palette = {
    teal: { base: '#165a54', trace: '#1f7a71', highlight: '#2a9488', silk: 'rgba(220,235,232,0.45)', via: '#c9a64c' },
    dark: { base: '#123e3b', trace: '#1a5652', highlight: '#246f69', silk: 'rgba(210,228,225,0.4)', via: '#c9a64c' },
    black: { base: '#1a1f28', trace: '#242c38', highlight: '#303b4b', silk: 'rgba(205,215,228,0.38)', via: '#cfa952' }
  }[variant]

  return cached(`pcb-${variant}`, 512, 512, (g, w, h) => {
    const rand = mulberry32(variant === 'teal' ? 101 : variant === 'dark' ? 202 : 303)
    g.fillStyle = palette.base
    g.fillRect(0, 0, w, h)

    // 细微阻焊网格肌理
    g.fillStyle = 'rgba(255,255,255,0.02)'
    for (let y = 0; y < h; y += 8) {
      g.fillRect(0, y, w, 1)
    }

    // 总线走线（45 度折线）
    for (let b = 0; b < 26; b++) {
      const horizontal = rand() > 0.45
      const lines = 2 + Math.floor(rand() * 4)
      let x = Math.floor(rand() * 32) * 16
      let y = Math.floor(rand() * 32) * 16
      const seg1 = 60 + rand() * 140
      const diag = (rand() > 0.5 ? 1 : -1) * (24 + rand() * 52)
      const seg2 = 50 + rand() * 140

      g.strokeStyle = b % 3 === 0 ? palette.highlight : palette.trace
      g.lineWidth = 2.2
      for (let l = 0; l < lines; l++) {
        const off = l * 5
        g.beginPath()
        if (horizontal) {
          g.moveTo(x, y + off)
          g.lineTo(x + seg1, y + off)
          g.lineTo(x + seg1 + Math.abs(diag), y + off + diag)
          g.lineTo(x + seg1 + Math.abs(diag) + seg2, y + off + diag)
        } else {
          g.moveTo(x + off, y)
          g.lineTo(x + off, y + seg1)
          g.lineTo(x + off + diag, y + seg1 + Math.abs(diag))
          g.lineTo(x + off + diag, y + seg1 + Math.abs(diag) + seg2)
        }
        g.stroke()
      }
    }

    // 镀金过孔 (Vias)
    for (let i = 0; i < 110; i++) {
      const vx = 16 + rand() * (w - 32)
      const vy = 16 + rand() * (h - 32)
      g.fillStyle = palette.via
      g.beginPath()
      g.arc(vx, vy, 3.2, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#0d1418'
      g.beginPath()
      g.arc(vx, vy, 1.3, 0, Math.PI * 2)
      g.fill()
    }

    // 白色丝印元器件框与编号点
    g.strokeStyle = palette.silk
    g.lineWidth = 1.2
    for (let i = 0; i < 24; i++) {
      const rx = 20 + rand() * (w - 80)
      const ry = 20 + rand() * (h - 80)
      const rw = 16 + rand() * 34
      const rh = 12 + rand() * 26
      g.strokeRect(rx, ry, rw, rh)
    }

    // 四个角落安装孔铜环
    for (const [cx, cy] of [
      [28, 28],
      [w - 28, 28],
      [28, h - 28],
      [w - 28, h - 28]
    ]) {
      g.fillStyle = palette.via
      g.beginPath()
      g.arc(cx, cy, 11, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#0e141a'
      g.beginPath()
      g.arc(cx, cy, 5.5, 0, Math.PI * 2)
      g.fill()
    }
  })
}

/** 金属拉丝凹凸/粗糙度贴图 */
export function brushedMetalTexture(): THREE.CanvasTexture {
  return cached(
    'brushed-metal',
    256,
    256,
    (g, w, h) => {
      const rand = mulberry32(404)
      g.fillStyle = '#808080'
      g.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y++) {
        const v = Math.floor(110 + rand() * 36)
        g.fillStyle = `rgb(${v},${v},${v})`
        g.fillRect(0, y, w, 1)
      }
      for (let i = 0; i < 180; i++) {
        const y = rand() * h
        const v = Math.floor(92 + rand() * 68)
        g.fillStyle = `rgba(${v},${v},${v},0.35)`
        g.fillRect(0, y, w, 1)
      }
    },
    { srgb: false, repeat: [2, 2] }
  )
}

/** 机箱 / 电源六边形蜂窝散热网孔贴图（带透明通道） */
export function hexMeshTexture(): THREE.CanvasTexture {
  return cached(
    'hex-mesh',
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#1f2732'
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'destination-out'
      const r = 10
      const dx = r * 1.78
      const dy = r * 1.54
      for (let row = -1; row < h / dy + 2; row++) {
        for (let col = -1; col < w / dx + 2; col++) {
          const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5)
          const cy = row * dy
          g.beginPath()
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k + Math.PI / 6
            const px = cx + Math.cos(a) * (r * 0.72)
            const py = cy + Math.sin(a) * (r * 0.72)
            if (k === 0) g.moveTo(px, py)
            else g.lineTo(px, py)
          }
          g.closePath()
          g.fill()
        }
      }
      g.globalCompositeOperation = 'source-over'
    },
    { srgb: true, repeat: [4, 5] }
  )
}

/** CPU 镍铜顶盖（IHS）激光刻字贴图 */
export function cpuIhsTexture(): THREE.CanvasTexture {
  return cached('cpu-ihs', 256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#cfd6df')
    grad.addColorStop(0.5, '#b8c1cc')
    grad.addColorStop(1, '#c8d0da')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)

    // 微弱拉丝纹理
    const rand = mulberry32(505)
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = `rgba(255,255,255,${0.03 + rand() * 0.04})`
      g.fillRect(0, y, w, 1)
    }

    // 外圈微倒角边框
    g.strokeStyle = 'rgba(70, 82, 96, 0.35)'
    g.lineWidth = 4
    g.strokeRect(16, 16, w - 32, h - 32)

    // 激光蚀刻文字
    g.fillStyle = 'rgba(42, 52, 66, 0.78)'
    g.font = '700 22px monospace'
    g.textAlign = 'center'
    g.fillText('ARCH-X9', w / 2, 96)
    g.font = '600 14px monospace'
    g.fillText('16-CORE  5.6GHz', w / 2, 126)
    g.fillStyle = 'rgba(58, 70, 86, 0.62)'
    g.font = '12px monospace'
    g.fillText('LGA-1851  SRN42', w / 2, 154)
    g.fillText('3NM FINFET', w / 2, 176)

    // Pin-1 金色三角标识
    g.fillStyle = '#d4aa48'
    g.beginPath()
    g.moveTo(26, h - 26)
    g.lineTo(52, h - 26)
    g.lineTo(26, h - 52)
    g.closePath()
    g.fill()
  })
}

/** 笔记本锂聚合物电池铭牌贴图 */
export function batteryLabelTexture(): THREE.CanvasTexture {
  return cached('battery-label', 512, 192, (g, w, h) => {
    g.fillStyle = '#252b34'
    g.fillRect(0, 0, w, h)

    // 4 电芯分格缝
    g.fillStyle = '#181d24'
    for (let i = 1; i < 4; i++) {
      g.fillRect((w * i) / 4 - 2, 0, 4, h)
    }

    // 铭牌丝印
    g.fillStyle = 'rgba(218, 226, 236, 0.76)'
    g.font = '700 18px sans-serif'
    g.fillText('Li-Polymer Battery Pack', 24, 48)
    g.font = '600 13px monospace'
    g.fillStyle = 'rgba(180, 194, 210, 0.72)'
    g.fillText('11.55V  ⎓  72.4Wh  6270mAh', 24, 76)
    g.fillText('MODEL: A2485-LP4   CELLS: 4S1P', 24, 100)

    // 安全警示框
    g.strokeStyle = 'rgba(242, 196, 92, 0.65)'
    g.lineWidth = 2
    g.strokeRect(24, 122, 190, 40)
    g.fillStyle = 'rgba(242, 196, 92, 0.85)'
    g.font = '700 12px monospace'
    g.fillText('▲ DO NOT PUNCTURE', 38, 147)

    // 条形码装饰
    g.fillStyle = 'rgba(220, 228, 236, 0.75)'
    const rand = mulberry32(606)
    let bx = 300
    while (bx < 480) {
      const bw = 2 + Math.floor(rand() * 4)
      g.fillRect(bx, 118, bw, 44)
      bx += bw + 2 + Math.floor(rand() * 3)
    }
  })
}

/** 电源侧面板规格铭牌贴图 */
export function psuLabelTexture(): THREE.CanvasTexture {
  return cached('psu-label', 256, 128, (g, w, h) => {
    g.fillStyle = '#1d232c'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#e8b948'
    g.fillRect(0, 0, 12, h)
    g.fillStyle = '#eef3f8'
    g.font = '700 22px sans-serif'
    g.fillText('850W', 26, 44)
    g.fillStyle = '#e8b948'
    g.font = '700 12px monospace'
    g.fillText('80 PLUS GOLD  ATX 3.1', 26, 66)
    g.fillStyle = '#8b99ab'
    g.font = '11px monospace'
    g.fillText('+12V 70.8A  FULL MODULAR', 26, 94)
  })
}
