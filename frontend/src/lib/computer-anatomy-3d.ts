/**
 * 3D 拆解实验室的几何数据层。
 *
 * 与 computer-anatomy.ts 的双语说明通过 id 对应；本文件只描述三维形态：
 * home 为装机位置，away 为爆炸位置，size 为 [x, y, z] 尺寸（场景单位）。
 * 所有模型均由 Three.js 基础几何体程序化拼装，不依赖外部模型文件。
 *
 * 布局约定：装配态下所有部件都应落在同一「桌面」上——台式机以机箱底面为基准，
 * 笔记本以底壳底面为基准；场景中的地面会跟随当前最低部件自动升降。
 */

import type { DeviceId } from './computer-anatomy'

export type Primitive3D =
  | 'case'
  | 'board'
  | 'chip'
  | 'cooler'
  | 'ram'
  | 'wifi'
  | 'gpu'
  | 'ssd'
  | 'hdd'
  | 'fan'
  | 'psu'
  | 'cable'
  | 'screen'
  | 'keyboard'
  | 'mouse'
  | 'speaker'
  | 'lid'
  | 'trackpad'
  | 'battery'
  | 'webcam'
  | 'powerboard'

export interface Part3D {
  id: string
  primitive: Primitive3D
  /** 宽(x) 高(y) 深(z)，单位与场景一致 */
  size: [number, number, number]
  home: [number, number, number]
  away: [number, number, number]
  /** 初始旋转（弧度） */
  rotation?: [number, number, number]
  /** 主色 / 强调色（十六进制） */
  color: number
  accent?: number
  /** 透明度，玻璃侧板等使用 */
  opacity?: number
  /** 爆炸时保持原位的结构参照件 */
  anchor?: boolean
  /** 键盘键阵区域（相对部件中心），缺省铺满整块；笔记本 C 面用它留出掌托 */
  keyArea?: { w: number; d: number; z?: number }
  /** 独立显示器：渲染立柱与底座 */
  monitor?: boolean
  /** 显示器立柱高度 */
  standHeight?: number
}

const PCB = 0x1d6f68
const PCB_DARK = 0x15524e
const SILICON = 0x252b36
const METAL = 0xa8b2c2
const STEEL = 0x727e90
const GOLD = 0xd8b45a
const PLASTIC = 0x3c4553
const FAN_DARK = 0x222833
const GLASS = 0x2c86bd
const BATTERY = 0x4a5262
const ALUMINUM = 0xc3cbd6

/** 台式机：机箱底面即桌面 */
const DESKTOP_FLOOR = -2.6
/** 笔记本：底壳底面即桌面 */
const LAPTOP_FLOOR = -0.8

// ——————————————————————————— 台式机 ———————————————————————————

const desktop3D: Part3D[] = [
  {
    id: 'dt-case',
    primitive: 'case',
    size: [3.9, 5.2, 4.2],
    home: [0, 0, 0],
    away: [0, 0, 0],
    color: STEEL,
    accent: 0x7fd3e6,
    opacity: 0.12,
    anchor: true
  },
  {
    id: 'dt-board',
    primitive: 'board',
    size: [2.9, 3.5, 0.14],
    home: [-0.35, 0.55, -0.15],
    away: [-3.0, 0.2, 4.2],
    color: PCB,
    accent: GOLD
  },
  {
    id: 'dt-cpu',
    primitive: 'chip',
    size: [0.72, 0.72, 0.16],
    home: [-0.7, 1.35, 0.12],
    away: [-3.4, 3.5, 1.8],
    color: SILICON,
    accent: GOLD
  },
  {
    id: 'dt-cooler',
    primitive: 'cooler',
    size: [1.15, 1.25, 0.85],
    home: [-0.7, 1.35, 0.62],
    away: [-3.4, 5.0, 1.2],
    color: METAL,
    accent: 0x7fd3e6
  },
  {
    id: 'dt-ram',
    primitive: 'ram',
    size: [1.7, 0.2, 0.42],
    home: [0.42, 1.5, 0.16],
    away: [-1.6, 5.0, 1.2],
    color: PCB_DARK,
    accent: 0xb9d38b
  },
  {
    id: 'dt-wifi',
    primitive: 'wifi',
    size: [1.0, 0.16, 0.32],
    home: [0.45, -0.75, 0.16],
    away: [1.6, 5.0, 1.2],
    color: PCB_DARK,
    accent: 0xc3aee0
  },
  {
    id: 'dt-gpu',
    primitive: 'gpu',
    size: [3.15, 0.48, 1.15],
    home: [-0.15, -0.55, 0.5],
    away: [-0.6, -0.9, 4.8],
    color: SILICON,
    accent: 0x7fd3e6
  },
  {
    id: 'dt-ssd',
    primitive: 'ssd',
    size: [1.0, 0.12, 0.3],
    home: [0.35, 0.45, 0.22],
    away: [-1.8, 3.5, 1.8],
    color: PCB_DARK,
    accent: 0x9dc4e8
  },
  {
    id: 'dt-hdd',
    primitive: 'hdd',
    size: [1.7, 0.42, 1.9],
    home: [0.95, -1.95, -0.75],
    away: [2.2, 3.6, 1.6],
    color: STEEL,
    accent: 0x9dc4e8
  },
  {
    id: 'dt-front-fan',
    primitive: 'fan',
    size: [1.35, 1.35, 0.22],
    home: [0.05, 1.15, -2.05],
    away: [0.0, 3.5, 1.8],
    color: FAN_DARK,
    accent: 0xf2a97e
  },
  {
    id: 'dt-rear-fan',
    primitive: 'fan',
    size: [1.05, 1.05, 0.2],
    home: [-0.35, 1.65, 2.04],
    away: [0.0, 5.0, 1.2],
    color: FAN_DARK,
    accent: 0xf2a97e
  },
  {
    id: 'dt-psu',
    primitive: 'psu',
    size: [2.5, 0.9, 2.0],
    home: [0, -2.15, 0.75],
    away: [3.0, -1.6, 4.2],
    color: PLASTIC,
    accent: 0xf2c45c
  },
  {
    id: 'dt-cable',
    primitive: 'cable',
    size: [0.34, 1.3, 0.34],
    home: [0.75, -1.1, 0.35],
    away: [3.2, 5.0, 1.2],
    color: GOLD,
    accent: 0xf2c45c
  },
  {
    id: 'dt-monitor',
    primitive: 'screen',
    size: [3.6, 2.2, 0.16],
    home: [5.4, DESKTOP_FLOOR + 0.07 + 0.55 + 1.1, -1.1],
    away: [6.6, 1.4, -2.2],
    color: PLASTIC,
    accent: GLASS,
    monitor: true,
    standHeight: 0.55
  },
  {
    id: 'dt-keyboard',
    primitive: 'keyboard',
    size: [2.9, 0.14, 0.95],
    home: [5.2, DESKTOP_FLOOR + 0.07, 1.15],
    away: [5.6, -2.0, 2.2],
    color: PLASTIC,
    accent: 0xc3aee0
  },
  {
    id: 'dt-mouse',
    primitive: 'mouse',
    size: [0.42, 0.18, 0.68],
    home: [7.5, DESKTOP_FLOOR + 0.09, 1.45],
    away: [7.2, -2.0, 2.6],
    color: PLASTIC,
    accent: 0xc3aee0
  },
  {
    id: 'dt-speaker',
    primitive: 'speaker',
    size: [0.48, 1.05, 0.48],
    home: [7.7, DESKTOP_FLOOR + 0.525, -0.6],
    away: [7.6, -0.6, -1.0],
    color: PLASTIC,
    accent: 0xc3aee0
  }
]

// ——————————————————————————— 笔记本 ———————————————————————————
// 屏幕组绕 X 轴后仰 SCREEN_TILT，铰链位于底壳后沿；下列坐标由铰链点推算，
// 保证装配态下顶盖、屏幕、摄像头与机身严丝合缝。

const SCREEN_TILT = -0.2
const HINGE: [number, number, number] = [0, -0.2, -1.62]
const UP_Y = Math.cos(SCREEN_TILT)
const UP_Z = Math.sin(SCREEN_TILT)
const NORMAL_Y = -Math.sin(SCREEN_TILT)
const NORMAL_Z = Math.cos(SCREEN_TILT)

const LID_H = 3.15
const LID_T = 0.14
const lidCenter: [number, number, number] = [
  HINGE[0],
  HINGE[1] + UP_Y * (LID_H / 2),
  HINGE[2] + UP_Z * (LID_H / 2)
]
const SCREEN_H = 2.85
const SCREEN_T = 0.08
const screenOffset = LID_T / 2 + SCREEN_T / 2 + 0.01
const screenCenter: [number, number, number] = [
  lidCenter[0],
  lidCenter[1] + NORMAL_Y * screenOffset,
  lidCenter[2] + NORMAL_Z * screenOffset
]
const webcamOffsetY = SCREEN_H / 2 - 0.14
const webcamCenter: [number, number, number] = [
  screenCenter[0],
  screenCenter[1] + UP_Y * webcamOffsetY + NORMAL_Y * 0.06,
  screenCenter[2] + UP_Z * webcamOffsetY + NORMAL_Z * 0.06
]

const laptop3D: Part3D[] = [
  {
    id: 'nb-upper',
    primitive: 'lid',
    size: [5.0, LID_H, LID_T],
    home: lidCenter,
    away: [-5.0, 2.6, 0.6],
    rotation: [SCREEN_TILT, 0, 0],
    color: ALUMINUM,
    accent: 0x7fd3e6,
    anchor: false
  },
  {
    id: 'nb-screen',
    primitive: 'screen',
    size: [4.7, SCREEN_H, SCREEN_T],
    home: screenCenter,
    away: [3.8, 3.0, -1.0],
    rotation: [SCREEN_TILT, 0, 0],
    color: PLASTIC,
    accent: GLASS
  },
  {
    id: 'nb-webcam',
    primitive: 'webcam',
    size: [0.28, 0.12, 0.1],
    home: webcamCenter,
    away: [3.8, 4.8, -1.2],
    rotation: [SCREEN_TILT, 0, 0],
    color: SILICON,
    accent: 0xc3aee0
  },
  {
    id: 'nb-keyboard',
    primitive: 'keyboard',
    size: [4.9, 0.14, 3.2],
    home: [0, -0.23, 0],
    away: [-4.6, 0.2, 0.6],
    color: ALUMINUM,
    accent: 0xc3aee0,
    keyArea: { w: 4.3, d: 1.55, z: -0.72 }
  },
  {
    id: 'nb-trackpad',
    primitive: 'trackpad',
    size: [1.75, 0.05, 1.0],
    home: [0, -0.14, 1.05],
    away: [0.4, 4.8, 0.6],
    color: 0x9aa6b6,
    accent: 0xc3aee0
  },
  {
    id: 'nb-powerboard',
    primitive: 'powerboard',
    size: [1.0, 0.1, 0.55],
    home: [1.65, -0.57, -0.4],
    away: [2.6, 3.4, 0.6],
    color: PCB_DARK,
    accent: 0xf2c45c
  },
  {
    id: 'nb-battery',
    primitive: 'battery',
    size: [3.6, 0.34, 0.95],
    home: [0.1, -0.57, 1.0],
    away: [1.0, -1.6, 3.4],
    color: BATTERY,
    accent: 0xf2c45c
  },
  {
    id: 'nb-speaker',
    primitive: 'speaker',
    size: [0.7, 0.26, 0.5],
    home: [2.0, -0.52, 0.25],
    away: [2.4, 2.0, 0.6],
    color: FAN_DARK,
    accent: 0xc3aee0
  },
  {
    id: 'nb-lower',
    primitive: 'lid',
    size: [5.0, 0.5, 3.3],
    home: [0, LAPTOP_FLOOR + 0.25, 0],
    away: [0, -0.55, 0],
    color: ALUMINUM,
    accent: 0xa9b2c1,
    anchor: true
  },
  {
    id: 'nb-board',
    primitive: 'board',
    size: [3.0, 0.1, 1.9],
    home: [-0.5, -0.62, -0.5],
    away: [1.2, 0.6, 3.6],
    color: PCB,
    accent: GOLD
  },
  {
    id: 'nb-cpu',
    primitive: 'chip',
    size: [0.68, 0.12, 0.68],
    home: [-1.0, -0.51, -0.8],
    away: [-2.0, 2.0, 0.6],
    color: SILICON,
    accent: GOLD
  },
  {
    id: 'nb-cooler',
    primitive: 'cooler',
    size: [1.5, 0.28, 1.25],
    home: [-1.0, -0.44, -0.8],
    away: [-0.4, 2.0, 0.6],
    color: METAL,
    accent: 0x7fd3e6
  },
  {
    id: 'nb-ram',
    primitive: 'ram',
    size: [1.35, 0.09, 0.26],
    home: [0.4, -0.52, -1.25],
    away: [-1.4, 3.4, 0.6],
    color: PCB_DARK,
    accent: 0xb9d38b
  },
  {
    id: 'nb-ssd',
    primitive: 'ssd',
    size: [1.25, 0.08, 0.26],
    home: [0.5, -0.53, -0.75],
    away: [0.0, 3.4, 0.6],
    color: PCB_DARK,
    accent: 0x9dc4e8
  },
  {
    id: 'nb-wifi',
    primitive: 'wifi',
    size: [0.85, 0.08, 0.3],
    home: [1.5, -0.53, -1.25],
    away: [1.4, 3.4, 0.6],
    color: PCB_DARK,
    accent: 0xc3aee0
  },
  {
    id: 'nb-fan',
    primitive: 'fan',
    size: [0.95, 0.95, 0.16],
    home: [-1.9, -0.46, -0.1],
    away: [1.2, 2.0, 0.6],
    color: FAN_DARK,
    accent: 0xf2a97e,
    rotation: [Math.PI / 2, 0, 0]
  }
]

export const PARTS_3D: Record<DeviceId, Part3D[]> = {
  desktop: desktop3D,
  laptop: laptop3D
}

/** 场景相机初始参数：位置与目标点 */
export const CAMERA_PRESET: Record<DeviceId, { position: [number, number, number]; target: [number, number, number] }> = {
  desktop: { position: [13.6, 9.2, 16.1], target: [1.4, 0.9, 0] },
  laptop: { position: [11.0, 7.2, 12.0], target: [0.5, 1.2, -0.5] }
}
