import {names} from './starData'

/** 四系卡框 / 徽章 / 落款主题（对应 card-style-spec.md §3.2、§4.8） */
export const cardSchools = [
  {
    name: 'Java',
    label: 'JAVA · 递归系',
    ink: '#ffb392',
    glyph: 'M0 -8L8.4 6.4H-8.4Z',
    vars: {
      '--ink': '#ffb392', '--ink-soft': '#ffd0b6',
      '--enamel-1': '#ea7b5a', '--enamel-2': '#c2462c', '--enamel-3': '#8c2918', '--enamel-4': '#4b120a',
      '--glow-rgb': '255,140,100', '--rib-text': '#ffe2c9', '--glyph-fill': '#4a130a', '--tip': '#4b120a'
    }
  },
  {
    name: 'MySQL',
    label: 'MYSQL · 数据系',
    ink: '#83d9ff',
    glyph: 'M-7 -7H7V7H-7Z',
    vars: {
      '--ink': '#83d9ff', '--ink-soft': '#c9f2ff',
      '--enamel-1': '#46a3cf', '--enamel-2': '#1f6a96', '--enamel-3': '#0f3c5c', '--enamel-4': '#082233',
      '--glow-rgb': '90,190,255', '--rib-text': '#dff5ff', '--glyph-fill': '#062438', '--tip': '#082233'
    }
  },
  {
    name: 'Spring',
    label: 'SPRING · 组件系',
    ink: '#8aefbc',
    glyph: 'M0 -9.5Q10 -2 4 8H-4Q-10 -2 0 -9.5Z',
    vars: {
      '--ink': '#8aefbc', '--ink-soft': '#c8ffe2',
      '--enamel-1': '#4fc498', '--enamel-2': '#1f8060', '--enamel-3': '#0f4634', '--enamel-4': '#08271d',
      '--glow-rgb': '100,235,180', '--rib-text': '#dcffee', '--glyph-fill': '#06291c', '--tip': '#08271d'
    }
  },
  {
    name: 'Redis',
    label: 'REDIS · 缓存系',
    ink: '#d3afff',
    glyph: 'M-8 5L-3 -8L8 -4L4 8Z',
    vars: {
      '--ink': '#d3afff', '--ink-soft': '#e6d4ff',
      '--enamel-1': '#9776d8', '--enamel-2': '#6141a3', '--enamel-3': '#3a2468', '--enamel-4': '#1d113a',
      '--glow-rgb': '180,140,255', '--rib-text': '#f0e2ff', '--glyph-fill': '#1e0f3a', '--tip': '#1d113a'
    }
  }
] as const

type Pal = {
  sky: [string, string, string, string]
  neb: [string, number, number, number, number, number][]
  core: [string, string]
  edge: [string, string, string]
  node: [string, string, string]
  nodeStroke: string
  planet: [string, string, string]
  planetRing: string
  watermark: string
  ring: string
  dial: string
  leaf: string
  dust: string
  moon: string
}

const PAL: Pal[] = [
  { // Java：靛蓝夜空 + 珊瑚暖光
    sky: ['#0a1738', '#102b55', '#0b1735', '#060b1d'],
    neb: [['#2c8fbe', 66, 72, 98, 58, .4], ['#c4503c', 302, 126, 92, 62, .34], ['#5b4cc0', 188, 34, 124, 38, .32], ['#2a7a9e', 38, 196, 82, 40, .26]],
    core: ['#ffb27e', '#ff7f56'],
    edge: ['#ffecd2', '#ffb890', '#ffe2c8'],
    node: ['#fffaf0', '#ffe0bc', '#ff9f72'], nodeStroke: '#fff0dc',
    planet: ['#ffdcb6', '#e98460', '#642a50'], planetRing: '#f0c98e',
    watermark: '#ffcfae', ring: '#ffd9b8', dial: '#8fe9ff', leaf: '#fff3dc', dust: '#ffe2c2', moon: '#ffe9d2'
  },
  { // MySQL：深蓝 + 星青冷光 + 少量暖金
    sky: ['#081b36', '#11345c', '#0a2143', '#040d20'],
    neb: [['#1f7f9e', 66, 72, 98, 58, .4], ['#2b5fb8', 300, 126, 92, 62, .34], ['#33c4d9', 188, 34, 124, 38, .3], ['#1a5a8c', 38, 196, 82, 40, .24]],
    core: ['#bfeaff', '#4aa6d0'],
    edge: ['#f2fbff', '#9fe4ff', '#d6f4ff'],
    node: ['#ffffff', '#c9f2ff', '#5fb5e0'], nodeStroke: '#eafaff',
    planet: ['#d6f4ff', '#4aa6d0', '#173e63'], planetRing: '#f0d29e',
    watermark: '#bfeaff', ring: '#bfeeff', dial: '#8fe9ff', leaf: '#e8fbff', dust: '#cdefff', moon: '#eafaff'
  },
  { // Spring：墨绿 + 翠绿极光
    sky: ['#061c19', '#0d322c', '#08231f', '#040e10'],
    neb: [['#1f8f6a', 66, 70, 96, 56, .38], ['#2bbf8a', 300, 128, 92, 58, .32], ['#57d6a8', 186, 34, 120, 36, .26], ['#2a6f7e', 40, 196, 82, 40, .24]],
    core: ['#c9ffe2', '#3aa87c'],
    edge: ['#f0fff6', '#9af0c6', '#cdffe6'],
    node: ['#ffffff', '#c8ffe2', '#58c998'], nodeStroke: '#f0fff6',
    planet: ['#dcffee', '#55c494', '#1d4d5e'], planetRing: '#d9f7df',
    watermark: '#b7f5d2', ring: '#c8ffe4', dial: '#8fe9d8', leaf: '#eafff2', dust: '#cdffe2', moon: '#e8fff2'
  },
  { // Redis：暗紫 + 幽紫脉冲
    sky: ['#100b2c', '#1e1652', '#150e3a', '#070415'],
    neb: [['#6b3fb8', 68, 72, 98, 58, .4], ['#a05cff', 300, 124, 92, 60, .34], ['#3f6fd0', 188, 34, 124, 38, .3], ['#7c4ed0', 40, 196, 82, 40, .24]],
    core: ['#f0dcff', '#9a6fe0'],
    edge: ['#f8f0ff', '#c9a6ff', '#e8d8ff'],
    node: ['#ffffff', '#e2ceff', '#9a6fe0'], nodeStroke: '#f6ecff',
    planet: ['#ecd9ff', '#7f5cc9', '#2f1f5a'], planetRing: '#d9c2ff',
    watermark: '#d4bbff', ring: '#e0ccff', dial: '#a8b8ff', leaf: '#efe2ff', dust: '#e0c8ff', moon: '#f0e4ff'
  }
]

const KINDS = [
  // Java
  'callChain', 'pillars', 'tree', 'rails', 'prism', 'dome', 'nested', 'chain', 'stack', 'burst',
  // MySQL
  'streams', 'scan', 'barrier', 'funnel', 'tables', 'rewind', 'timeline', 'frame', 'crystal', 'grid',
  // Spring
  'cluster', 'inject', 'container', 'petals', 'assembly', 'ward', 'broadcast', 'cycle', 'loading', 'context',
  // Redis
  'warm', 'key', 'timer', 'crystal', 'pierce', 'pipe', 'queue', 'twin', 'expand', 'anchor'
]

type Node3 = [number, number, number]
type Scene = {
  body: string[]
  rings: string[]
  nodes: Node3[]
  leaves: Node3[]
  focus: [number, number]
  halo: [number, number, number, number, number]
}

function makeScene(kind: string): Scene {
  const body: string[] = []
  const rings: string[] = []
  const nodes: Node3[] = []
  const leaves: Node3[] = []
  const b = (d: string, w = 2.1, extra = '') => body.push(`<path d="${d}" stroke-width="${w}"${extra}/>`)
  const rg = (cx: number, cy: number, rx: number, ry: number, op: number, extra = '') =>
    rings.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke-opacity="${op}"${extra}/>`)
  const rc = (cx: number, cy: number, r: number, op: number, extra = '') =>
    rings.push(`<circle cx="${cx}" cy="${cy}" r="${r}" stroke-opacity="${op}"${extra}/>`)
  const nd = (x: number, y: number, r: number) => nodes.push([x, y, r])
  const lf = (x: number, y: number, s: number) => leaves.push([x, y, s])
  let focus: [number, number] = [180, 146]
  let halo: [number, number, number, number, number] = [180, 142, 54, 66, .72]

  switch (kind) {
    case 'tree': { // 递归展开：分形星树
      focus = [180, 150]; halo = [180, 146, 52, 66, .75]
      b('M180 204L180 156', 3.1)
      b('M180 156C180 138 130 136 130 112M180 156C180 138 230 136 230 112', 2.3)
      b('M130 112C122 96 104 84 96 68M130 112C136 92 148 78 156 62M230 112C224 96 214 82 208 64M230 112C238 94 254 82 266 70', 1.85)
      b('M96 68C90 58 82 48 76 40M96 68C102 54 108 44 112 34M156 62C150 50 144 42 140 34M156 62C162 48 166 36 170 26M208 64C202 50 196 38 192 28M208 64C214 52 218 42 222 34M266 70C262 58 254 46 250 36M266 70C276 58 280 50 284 42', 1.35)
      rc(180, 203, 15, .5, ' stroke-dasharray="2 4" stroke-width="1"')
      rc(180, 203, 24, .22, ' stroke-width=".8"')
      rc(130, 112, 9, .3, ' stroke-width=".8"'); rc(230, 112, 9, .3, ' stroke-width=".8"')
      rc(96, 68, 7, .24, ' stroke-width=".7"'); rc(266, 70, 7, .24, ' stroke-width=".7"')
      nd(180, 203, 7.2); nd(180, 156, 5.2); nd(130, 112, 4.6); nd(230, 112, 4.6)
      nd(96, 68, 3.8); nd(156, 62, 3.8); nd(208, 64, 3.8); nd(266, 70, 3.8)
      lf(76, 40, .95); lf(112, 34, .8); lf(140, 34, .85); lf(170, 26, 1.05)
      lf(192, 28, 1); lf(222, 34, .85); lf(250, 36, .8); lf(284, 42, .95)
      break
    }
    case 'callChain': { // 方法调用：调用链
      focus = [180, 140]; halo = [180, 134, 62, 60, .72]
      b('M180 204L180 110', 2.6)
      b('M180 110C148 110 112 128 92 166', 2.3)
      b('M180 110C212 110 248 128 268 166', 2.3)
      b('M80 162C78 150 88 140 100 142', 1.4)
      b('M280 162C282 150 272 140 260 142', 1.4)
      b('M146 158C156 150 166 144 176 142', 1.35)
      b('M214 158C204 150 194 144 184 142', 1.35)
      rc(180, 204, 13, .4, ' stroke-dasharray="2 4"')
      rc(180, 110, 11, .3, ' stroke-width=".8"')
      nd(180, 204, 6); nd(180, 110, 5.6); nd(92, 166, 4.4); nd(268, 166, 4.4); nd(136, 166, 2.6); nd(224, 166, 2.6)
      lf(180, 84, .7); lf(68, 138, .55); lf(292, 138, .55); lf(146, 80, .45); lf(214, 80, .45)
      break
    }
    case 'pillars': { // 方法重载：三重星柱
      focus = [180, 140]; halo = [180, 126, 64, 66, .68]
      b('M180 202V96', 3.1)
      b('M100 202V150', 2.3); b('M260 202V132', 2.3)
      b('M132 202V172', 1.35); b('M228 202V164', 1.35)
      b('M100 150C120 112 154 100 180 96', 1.85); b('M180 96C212 100 242 112 260 132', 1.85)
      rc(180, 202, 16, .36, ' stroke-dasharray="2 4"')
      nd(180, 96, 6); nd(100, 150, 4.6); nd(260, 132, 4.6); nd(180, 202, 5.4); nd(132, 172, 3.2); nd(228, 164, 3.2)
      lf(180, 70, .8); lf(100, 128, .55); lf(260, 110, .55); lf(132, 152, .4); lf(228, 144, .4)
      break
    }
    case 'rails': { // 并行线程：并行光轨
      focus = [180, 140]; halo = [180, 132, 58, 72, .7]
      b('M120 204C118 160 106 110 86 58', 2.3)
      b('M156 204C158 156 158 108 150 48', 1.85)
      b('M200 204C200 156 204 106 214 52', 1.85)
      b('M238 204C244 158 258 116 280 64', 2.3)
      b('M142 204H220', 1.35)
      rc(180, 204, 16, .4, ' stroke-dasharray="2 4"')
      nd(180, 204, 6); nd(98, 112, 4.2); nd(153, 118, 4.2); nd(206, 116, 4.2); nd(264, 120, 4.2)
      lf(86, 58, .7); lf(150, 48, .8); lf(214, 52, .75); lf(280, 64, .7); lf(180, 74, .45)
      break
    }
    case 'prism': { // 即时编译：棱镜流光
      focus = [180, 134]; halo = [180, 134, 68, 60, .74]
      b('M168 86L214 134L168 182L122 134Z', 2.3)
      b('M168 108L194 134L168 160L142 134Z', 1.35)
      b('M46 158L122 138', 2.3)
      b('M214 134H312', 2.3)
      b('M214 134L286 88', 1.85); b('M214 134L286 182', 1.85)
      b('M214 134L306 112', 1.35); b('M214 134L304 158', 1.35)
      nd(168, 134, 5.2); nd(46, 158, 3.6); nd(286, 88, 3.6); nd(286, 182, 3.6)
      lf(304, 134, .65); lf(296, 76, .5); lf(296, 192, .5); lf(80, 120, .4)
      break
    }
    case 'dome': { // 异常捕获：捕获穹顶
      focus = [180, 148]; halo = [180, 150, 64, 44, .74]
      b('M58 190C58 84 302 84 302 190', 2.3)
      b('M84 190C84 108 276 108 276 190', 1.35, ' stroke-dasharray="3 5"')
      b('M120 108C150 140 210 140 240 108', 1.35)
      b('M104 134C145 170 215 170 256 134', 1.35)
      b('M58 190C100 198 260 198 302 190', 1.6)
      b('M190 160C208 176 228 184 246 186', 1.85)
      rc(180, 154, 18, .3, ' stroke-dasharray="2 4"')
      nd(180, 152, 5.8); nd(58, 190, 4); nd(302, 190, 4)
      lf(180, 122, .55); lf(118, 92, .45); lf(244, 92, .45); lf(276, 152, .45)
      break
    }
    case 'nested': { // 继承：嵌套三角
      focus = [180, 150]; halo = [180, 140, 62, 66, .66]
      b('M180 52L286 200H74Z', 2.3)
      b('M180 108L238 190H122Z', 1.85)
      b('M180 146L204 180H156Z', 1.35)
      rc(180, 52, 10, .35, ' stroke-width=".8"')
      nd(180, 52, 5.2); nd(286, 200, 4.2); nd(74, 200, 4.2); nd(180, 108, 4.2); nd(238, 190, 3.4); nd(122, 190, 3.4)
      lf(180, 28, .7); lf(262, 172, .45); lf(98, 172, .45)
      break
    }
    case 'chain': { // 链式调用：星链
      focus = [180, 146]; halo = [180, 146, 74, 50, .66]
      b('M70 190Q96 156 122 152', 2.3)
      b('M122 152Q150 170 178 160', 2.1)
      b('M178 160Q206 128 232 118', 2.1)
      b('M232 118Q262 88 290 84', 2)
      rc(96, 166, 5, .32, ' stroke-width=".8"'); rc(152, 164, 4.6, .3, ' stroke-width=".8"')
      rc(208, 138, 4.6, .3, ' stroke-width=".8"'); rc(262, 100, 4.4, .3, ' stroke-width=".8"')
      nd(70, 190, 5.2); nd(122, 152, 4.6); nd(178, 160, 4.6); nd(232, 118, 4.6); nd(290, 84, 5)
      lf(56, 164, .5); lf(302, 62, .55); lf(180, 132, .45); lf(120, 128, .4)
      break
    }
    case 'stack': { // 栈帧：层叠星阶
      focus = [180, 134]; halo = [180, 134, 58, 66, .68]
      b('M84 196L276 196L264 168L96 168Z', 2.1)
      b('M100 156L260 156L250 130L110 130Z', 2.1)
      b('M116 118L244 118L236 96L124 96Z', 2.1)
      b('M132 84L228 84L222 66L138 66Z', 1.6)
      b('M180 30V62', 1.85)
      nd(180, 182, 4.6); nd(180, 143, 4.6); nd(180, 107, 4.2); nd(180, 75, 4.6); nd(180, 30, 3.6)
      lf(180, 18, .65); lf(108, 144, .4); lf(252, 144, .4)
      break
    }
    case 'burst': { // 解构：碎星爆发
      focus = [180, 140]; halo = [180, 140, 60, 60, .8]
      b('M180 140L84 58', 2.3); b('M180 140L278 58', 2.3); b('M180 140L318 148', 2.3)
      b('M180 140L62 150', 1.85); b('M180 140L110 224', 1.85); b('M180 140L250 224', 1.85); b('M180 140L180 42', 1.85)
      b('M110 128A74 40 0 0 1 150 100', 1.35)
      b('M224 98A74 34 0 0 1 250 128', 1.35)
      b('M238 168A66 30 0 0 1 200 182', 1.35)
      b('M72 60L86 40L94 64Z', 1.85); b('M286 50L300 62L280 74Z', 1.85)
      b('M308 160L322 178L300 180Z', 1.6); b('M50 158L66 172L48 180Z', 1.6)
      nd(180, 140, 5.4); nd(84, 58, 3.6); nd(278, 58, 3.8); nd(318, 148, 3.4); nd(62, 150, 3.6); nd(110, 224, 3.2); nd(250, 224, 3.2)
      lf(180, 30, .75); lf(68, 42, .5); lf(304, 44, .55); lf(332, 130, .45); lf(44, 136, .45)
      break
    }
    case 'streams': { // 数据写入：汇入星核
      focus = [180, 148]; halo = [180, 166, 58, 46, .8]
      b('M56 44C92 86 128 112 172 162', 2.3)
      b('M104 34C128 84 150 122 176 164', 1.85)
      b('M180 30C180 76 180 120 180 162', 2.6)
      b('M96 96C124 118 154 138 174 168', 1.35)
      b('M112 200C140 210 220 210 248 200', 1.85)
      rc(180, 176, 16, .36, ' stroke-dasharray="2 4"')
      nd(180, 176, 6.2); nd(180, 30, 3.6); nd(56, 44, 3.2); nd(104, 34, 3); nd(92, 82, 3.4); nd(132, 96, 3); nd(180, 96, 3.4)
      lf(56, 30, .45); lf(240, 120, .4); lf(180, 200, .4)
      break
    }
    case 'scan': { // 索引扫描：星环扫描
      focus = [180, 132]; halo = [180, 132, 58, 58, .7]
      b('M76 132A104 72 0 1 1 284 132', 2.3)
      b('M48 132H312', 1.85)
      b('M180 132L276 88', 2.3)
      b('M180 132L286 148', 1.35)
      rg(180, 132, 86, 60, .36, ' stroke-dasharray="2 5"')
      rg(180, 132, 58, 40, .28)
      rg(180, 132, 32, 22, .22, ' stroke-dasharray="1 4"')
      nd(180, 132, 5.4); nd(228, 74, 4.2); nd(140, 196, 4); nd(264, 130, 3.6)
      lf(180, 46, .6); lf(264, 66, .55); lf(60, 152, .4)
      break
    }
    case 'barrier': { // 事务隔离：隔离穹顶
      focus = [180, 146]; halo = [180, 160, 54, 44, .78]
      b('M92 188C92 100 268 100 268 188', 2.3)
      b('M116 188C116 122 244 122 244 188', 1.85, ' stroke-dasharray="3 5"')
      b('M140 188C140 142 220 142 220 188', 1.35)
      b('M92 188V204M268 188V204', 2.3)
      b('M92 204H268', 1.85)
      nd(180, 164, 5.6); nd(92, 188, 4); nd(268, 188, 4); nd(180, 204, 3.6)
      lf(180, 86, .7); lf(120, 104, .45); lf(240, 104, .45)
      break
    }
    case 'funnel': { // 数据聚合：聚合涡流
      focus = [180, 146]; halo = [180, 150, 58, 56, .8]
      b('M60 48C96 100 140 132 176 156', 1.85)
      b('M104 36C132 94 158 130 178 158', 2.3)
      b('M180 30C180 80 180 120 180 158', 2.6)
      b('M256 40C228 96 202 132 182 158', 2.3)
      b('M304 56C268 104 224 136 184 160', 1.85)
      b('M180 166V198', 2.3)
      rc(180, 164, 16, .38, ' stroke-dasharray="2 4"')
      nd(180, 164, 6.2); nd(130, 88, 3.8); nd(230, 90, 3.8); nd(180, 86, 3.6); nd(60, 48, 3.2); nd(304, 56, 3.2); nd(180, 30, 3.4)
      lf(120, 64, .45); lf(242, 68, .45); lf(276, 120, .4)
      break
    }
    case 'tables': { // 联表查询：双环联表
      focus = [180, 136]; halo = [180, 136, 56, 44, .68]
      rg(134, 136, 62, 46, .55, ' stroke-width="2.1"')
      rg(226, 136, 62, 46, .55, ' stroke-width="2.1"')
      b('M134 96V176', 1.35); b('M226 96V176', 1.35)
      b('M82 128H288', 1, ' stroke-dasharray="2 5"')
      b('M134 136H226', 2.3)
      nd(134, 136, 4.8); nd(226, 136, 4.8); nd(180, 112, 3.8); nd(180, 160, 3.8)
      lf(134, 80, .55); lf(226, 80, .55); lf(180, 58, .45)
      break
    }
    case 'rewind': { // 回滚：倒转星轨
      focus = [180, 138]; halo = [180, 138, 54, 52, .74]
      b('M262 92A96 80 0 1 0 280 154', 2.6)
      b('M250 78L270 82L262 102', 2.3)
      b('M118 166A58 48 0 1 1 248 142', 1.85, ' stroke-dasharray="3 5"')
      b('M180 138V116M180 138L198 146', 1.85)
      rc(180, 138, 12, .32, ' stroke-width=".8"')
      nd(180, 138, 5.4); nd(262, 92, 4); nd(280, 154, 3.6)
      lf(296, 104, .55); lf(72, 116, .5); lf(180, 56, .5)
      break
    }
    case 'timeline': { // 日志同步：时间线
      focus = [180, 140]; halo = [180, 140, 60, 48, .68]
      b('M50 142H310', 2.4)
      b('M70 112H98V142', 1.85); b('M112 100H146V142', 1.85); b('M160 108H192V142', 1.85)
      b('M206 98H240V142', 1.85); b('M254 110H288V142', 1.85)
      b('M150 190C160 178 200 178 210 190', 1.6)
      nd(98, 142, 4); nd(146, 142, 4); nd(192, 142, 4); nd(240, 142, 4); nd(288, 142, 4)
      nd(180, 190, 4.6); nd(50, 142, 3.2); nd(310, 142, 3.2)
      lf(146, 82, .5); lf(240, 80, .5); lf(180, 170, .4)
      break
    }
    case 'frame': { // 视图：投影取景窗
      focus = [180, 138]; halo = [180, 138, 50, 46, .72]
      b('M96 74H264L288 198H72Z', 2.3)
      b('M114 96H246L262 178H98Z', 1.6, ' stroke-dasharray="3 5"')
      b('M180 138L114 96M180 138L246 96M180 138L262 178M180 138L98 178', 1)
      b('M180 40L180 74', 1.85)
      nd(180, 138, 5.2); nd(114, 96, 3.4); nd(246, 96, 3.4); nd(98, 178, 3.2); nd(262, 178, 3.2); nd(180, 40, 3.6)
      lf(180, 24, .65); lf(80, 62, .45); lf(280, 62, .45)
      break
    }
    case 'crystal': { // 快照存储：星晶切面
      focus = [180, 132]; halo = [180, 132, 58, 62, .76]
      b('M180 48L258 96L232 178L128 178L102 96Z', 2.3)
      b('M180 48V178', 1.35)
      b('M102 96L180 132L258 96', 1.6)
      b('M180 132L232 178M180 132L128 178', 1.35)
      rg(180, 132, 110, 82, .28, ' stroke-dasharray="3 6"')
      nd(180, 48, 4.2); nd(102, 96, 3.8); nd(258, 96, 3.8); nd(180, 132, 5.2); nd(128, 178, 3.8); nd(232, 178, 3.8)
      lf(180, 30, .65); lf(84, 80, .45); lf(276, 80, .45)
      break
    }
    case 'grid': { // 批处理：批处理星阵
      focus = [180, 140]; halo = [180, 140, 60, 54, .7]
      b('M72 96H288', 1.85); b('M64 140H296', 1.85); b('M72 184H288', 1.85)
      b('M108 96V184M180 96V184M252 96V184', 1, ' stroke-dasharray="2 4"')
      ;[[108, 96], [180, 96], [252, 96], [84, 140], [144, 140], [204, 140], [264, 140], [108, 184], [180, 184], [252, 184]]
        .forEach(([x, y]) => nd(x, y, x === 180 && y === 140 ? 5.2 : 4))
      lf(108, 74, .45); lf(180, 72, .55); lf(252, 74, .45)
      break
    }
    case 'cluster': { // 组件注册：组件星群
      focus = [180, 142]; halo = [180, 142, 60, 58, .76]
      rg(180, 142, 108, 66, .36, ' transform="rotate(-12 180 142)" stroke-dasharray="3 6"')
      rg(180, 142, 70, 42, .3, ' transform="rotate(20 180 142)"')
      b('M180 142L112 96', 2); b('M180 142L250 100', 2); b('M180 142L268 168', 2)
      b('M180 142L128 190', 2); b('M180 142L92 154', 1.6); b('M180 142L204 76', 1.6)
      nd(180, 142, 6); nd(112, 96, 4.2); nd(250, 100, 4.2); nd(268, 168, 4.2); nd(128, 190, 4.2); nd(92, 154, 4); nd(204, 76, 4)
      lf(88, 82, .5); lf(276, 86, .55); lf(180, 52, .5)
      break
    }
    case 'inject': { // 依赖注入：注入光束
      focus = [190, 144]; halo = [190, 146, 60, 52, .78]
      b('M96 82C122 104 152 124 186 144', 2.6)
      b('M174 128L192 146L168 148', 2.3)
      b('M300 96C264 114 232 134 210 148', 1.85)
      b('M74 194H292', 1.6)
      rc(202, 152, 18, .38, ' stroke-dasharray="2 4"')
      nd(92, 78, 5.2); nd(202, 152, 5.8); nd(292, 194, 4); nd(300, 96, 3.8)
      lf(68, 46, .55); lf(300, 74, .5); lf(150, 100, .4)
      break
    }
    case 'container': { // 容器启动：星舱
      focus = [180, 134]; halo = [180, 130, 58, 56, .78]
      b('M96 104L118 186H242L264 104', 2.3)
      b('M180 104V42', 2.6)
      b('M132 106C140 88 220 88 228 106', 1.85)
      rg(180, 104, 84, 22, .5, ' stroke-width="2.1"')
      nd(180, 148, 6.2); nd(96, 104, 4.2); nd(264, 104, 4.2); nd(180, 186, 4.4); nd(150, 128, 3); nd(210, 128, 3); nd(180, 42, 4)
      lf(180, 24, .75); lf(84, 88, .45); lf(276, 88, .45)
      break
    }
    case 'petals': { // 切面增强：轨道花瓣
      focus = [180, 138]; halo = [180, 138, 56, 56, .78]
      b('M180 138C136 118 104 78 118 54C150 60 174 96 180 138', 2.1)
      b('M180 138C224 118 256 78 242 54C210 60 186 96 180 138', 2.1)
      b('M180 138C120 150 68 138 58 108C92 92 140 108 180 138', 1.85)
      b('M180 138C240 150 292 138 302 108C268 92 220 108 180 138', 1.85)
      b('M180 138C150 168 108 196 82 186C86 158 122 136 180 138', 1.85)
      b('M180 138C210 168 252 196 278 186C274 158 238 136 180 138', 1.85)
      rc(180, 138, 24, .4)
      nd(180, 138, 5.4); nd(118, 54, 4.2); nd(242, 54, 4.2); nd(58, 108, 3.8); nd(302, 108, 3.8); nd(82, 186, 3.6); nd(278, 186, 3.6)
      lf(104, 40, .55); lf(256, 40, .55); lf(42, 98, .45); lf(318, 98, .45); lf(180, 86, .45)
      break
    }
    case 'assembly': { // 自动装配：装配轨道
      focus = [180, 140]; halo = [180, 140, 60, 54, .72]
      rg(180, 140, 112, 62, .34, ' transform="rotate(-12 180 140)" stroke-dasharray="3 6"')
      b('M180 140L94 112', 1.85); b('M180 140L264 106', 1.85); b('M180 140L242 188', 1.85)
      b('M84 102H104V122H84Z', 1.6, ' transform="rotate(-14 94 112)"')
      b('M254 96H274V116H254Z', 1.6, ' transform="rotate(10 264 106)"')
      b('M232 178H252V198H232Z', 1.6, ' transform="rotate(-8 242 188)"')
      nd(180, 140, 5.8); nd(94, 112, 3.6); nd(264, 106, 3.6); nd(242, 188, 3.6)
      lf(70, 92, .45); lf(280, 86, .5); lf(180, 64, .5)
      break
    }
    case 'ward': { // 代理拦截：拦截护盾
      focus = [180, 146]; halo = [180, 150, 56, 46, .8]
      b('M92 190C92 96 268 96 268 190', 2.6)
      b('M118 190C118 122 242 122 242 190', 1.35, ' stroke-dasharray="3 5"')
      b('M34 120L104 138', 2.3); b('M104 138L62 164', 1.85)
      b('M326 116L256 136', 2.3); b('M256 136L302 160', 1.85)
      b('M92 190H268', 1.6)
      rc(180, 164, 16, .36, ' stroke-dasharray="2 4"')
      nd(180, 162, 5.8); nd(104, 138, 3.8); nd(256, 136, 3.8); nd(34, 120, 3.2); nd(326, 116, 3.2)
      lf(170, 88, .55); lf(198, 82, .45); lf(62, 150, .4); lf(300, 148, .4)
      break
    }
    case 'broadcast': { // 事件广播：广播声波
      focus = [172, 132]; halo = [170, 130, 60, 54, .76]
      b('M130 120A36 36 0 0 1 153 160', 2.3)
      b('M138 100A58 58 0 0 1 175 164', 1.85)
      b('M145 79A80 80 0 0 1 197 168', 1.85)
      b('M153 58A102 102 0 0 1 218 172', 1.35)
      b('M62 196H298', 1.6)
      b('M118 154L90 112', 1.85)
      rc(118, 154, 14, .36, ' stroke-dasharray="2 4"')
      nd(118, 154, 5.6); nd(250, 96, 4.2); nd(282, 64, 4); nd(90, 112, 3.2)
      lf(270, 48, .6); lf(300, 84, .45); lf(240, 70, .45)
      break
    }
    case 'cycle': { // 生命周期：循环轨道
      focus = [180, 138]; halo = [180, 138, 56, 50, .74]
      b('M180 64A100 74 0 1 1 179.9 64', 2.2)
      b('M172 54L186 62L172 74', 2.1)
      b('M102 138A78 54 0 1 1 102.1 138', 1.35, ' stroke-dasharray="3 5"')
      nd(180, 138, 5.4); nd(180, 64, 4.2); nd(280, 138, 4.2); nd(80, 138, 4.2); nd(180, 212, 3.6)
      lf(180, 38, .6); lf(296, 116, .45); lf(64, 116, .45)
      break
    }
    case 'loading': { // 资源加载：入轨星流
      focus = [192, 140]; halo = [200, 148, 58, 50, .78]
      rg(204, 150, 86, 56, .36, ' transform="rotate(-18 204 150)" stroke-dasharray="3 6"')
      rg(204, 150, 56, 36, .32, ' transform="rotate(22 204 150)"')
      b('M52 58C96 86 142 112 190 140', 2.3)
      b('M84 36C118 76 154 106 194 136', 1.85)
      b('M122 168C144 160 170 155 198 152', 1.35)
      nd(204, 150, 5.8); nd(86, 76, 3.6); nd(128, 94, 3.4); nd(168, 122, 3.8); nd(268, 116, 3.6); nd(132, 168, 3.4)
      lf(46, 48, .55); lf(204, 82, .5); lf(300, 142, .45)
      break
    }
    case 'context': { // 上下文：嵌套星环
      focus = [180, 138]; halo = [180, 138, 56, 50, .72]
      b('M56 138A124 86 0 1 0 304 138A124 86 0 1 0 56 138', 2.1)
      b('M90 138A90 62 0 1 0 270 138A90 62 0 1 0 90 138', 1.85)
      b('M122 138A58 40 0 1 0 238 138A58 40 0 1 0 122 138', 1.6)
      b('M152 138A28 20 0 1 0 208 138A28 20 0 1 0 152 138', 1.35)
      nd(180, 138, 5.6); nd(260, 158, 3.8); nd(100, 116, 3.6); nd(304, 138, 4.2); nd(56, 138, 4.2)
      lf(180, 38, .6); lf(298, 80, .45); lf(60, 90, .4)
      break
    }
    case 'warm': { // 缓存预热：预热星核
      focus = [180, 148]; halo = [180, 152, 60, 58, .84]
      b('M180 150V72', 2.6)
      b('M150 158C138 132 122 112 104 92', 2.1)
      b('M210 158C222 132 238 112 256 92', 2.1)
      b('M126 170C104 158 84 144 64 126', 1.85)
      b('M234 170C256 158 276 144 296 126', 1.85)
      rg(180, 168, 60, 24, .42, ' stroke-width="1.6"')
      rg(180, 168, 92, 34, .3)
      rg(180, 168, 124, 44, .22, ' stroke-dasharray="2 5"')
      nd(180, 168, 6.2); nd(180, 72, 3.8); nd(104, 92, 3.6); nd(256, 92, 3.6); nd(64, 126, 3.2); nd(296, 126, 3.2)
      lf(180, 52, .7); lf(104, 74, .5); lf(256, 74, .5); lf(50, 112, .45); lf(310, 112, .45)
      break
    }
    case 'key': { // 热点键：炽热星键
      focus = [160, 140]; halo = [160, 144, 62, 54, .78]
      b('M124 136A22 22 0 1 1 123.9 136', 2.6)
      b('M124 148A10 10 0 1 1 123.9 148', 1.6)
      b('M144 150L266 92', 2.8)
      b('M240 104V121', 2.1); b('M256 97V114', 2.1)
      b('M88 128L64 112', 1.85); b('M92 168L64 180', 1.6); b('M124 122V92', 1.85)
      b('M156 188L176 212', 1.6); b('M284 66L302 48', 1.6)
      nd(124, 158, 5); nd(190, 128, 3.6); nd(266, 92, 4.4); nd(302, 48, 3.2)
      lf(54, 102, .5); lf(304, 38, .6); lf(180, 76, .5); lf(72, 192, .4)
      break
    }
    case 'timer': { // 过期策略：倒计时星盘
      focus = [180, 136]; halo = [180, 136, 58, 52, .74]
      b('M180 62A98 74 0 0 1 278 136', 2.6)
      b('M278 136A98 74 0 0 1 204 208', 2.1)
      b('M180 62V72M251 89L244 96M278 136H267M251 183L244 176M180 210V200M109 183L116 176M82 136H93M109 89L116 96', 1.35)
      b('M180 136L180 86', 2.3); b('M180 136L224 152', 1.85)
      b('M180 92A70 50 0 0 1 250 136', 1.6, ' stroke-dasharray="3 5"')
      rc(180, 136, 12, .34, ' stroke-width=".8"')
      nd(180, 136, 5.4); nd(278, 136, 4); nd(204, 208, 3.6)
      lf(180, 40, .55); lf(294, 110, .45); lf(84, 100, .4)
      break
    }
    case 'pierce': { // 缓存穿透：贯穿星环
      focus = [180, 124]; halo = [180, 124, 56, 50, .82]
      rg(180, 136, 78, 58, .4, ' transform="rotate(-18 180 136)" stroke-width="2.1"')
      rg(180, 136, 54, 40, .34, ' transform="rotate(-18 180 136)" stroke-dasharray="3 5"')
      b('M46 42L296 194', 2.6)
      b('M282 178L300 196L276 194', 2.3)
      b('M132 92A70 52 0 0 1 188 76', 1.6)
      b('M226 150A70 52 0 0 1 244 164', 1.6)
      b('M124 172C150 186 190 190 220 176', 1.35)
      nd(180, 123, 5.8); nd(96, 72, 3.6); nd(268, 178, 4.2); nd(46, 42, 3.2)
      lf(40, 28, .55); lf(310, 206, .6); lf(136, 62, .45)
      break
    }
    case 'pipe': { // 管道：双管数据流
      focus = [180, 140]; halo = [180, 140, 60, 46, .66]
      b('M56 104H304A12 12 0 0 1 304 128H56A12 12 0 0 1 56 104Z', 2.1)
      b('M56 152H304A12 12 0 0 1 304 176H56A12 12 0 0 1 56 152Z', 2.1)
      b('M120 98V134M220 98V134M100 146V182M200 146V182', 1.6)
      nd(96, 116, 3.6); nd(190, 116, 3.8); nd(268, 116, 3.4); nd(140, 164, 3.6); nd(236, 164, 3.6)
      lf(322, 116, .5); lf(322, 164, .5); lf(36, 140, .45)
      break
    }
    case 'queue': { // 队列弹出：队列与弹出星
      focus = [210, 138]; halo = [210, 140, 56, 52, .76]
      b('M56 170H304', 2.3)
      b('M76 152V188M116 152V188M156 152V188M196 152V188', 1.35)
      b('M244 158C244 130 244 110 244 90', 2.3)
      b('M232 104L244 84L256 104', 2.1)
      rc(244, 78, 14, .34, ' stroke-dasharray="2 4"')
      nd(96, 170, 4.2); nd(136, 170, 4.2); nd(176, 170, 4.2); nd(216, 170, 4.2); nd(244, 78, 5.2); nd(56, 170, 3.2); nd(304, 170, 3.2)
      lf(244, 50, .65); lf(318, 148, .45); lf(48, 148, .4)
      break
    }
    case 'twin': { // 主从同步：双核同步
      focus = [180, 138]; halo = [180, 138, 60, 50, .74]
      b('M96 132A32 32 0 1 1 159.9 132', 2.3)
      b('M228 152A24 24 0 1 1 275.9 152', 1.85)
      b('M176 108C200 96 226 104 240 120', 2.1)
      b('M232 106L244 122L226 124', 1.85)
      b('M238 168C214 182 184 176 170 160', 1.85)
      b('M178 168L164 158L178 148', 1.6)
      rc(128, 132, 12, .32, ' stroke-width=".8"')
      nd(128, 132, 6.2); nd(252, 152, 4.6)
      lf(128, 82, .6); lf(214, 70, .5); lf(110, 94, .4)
      break
    }
    case 'expand': { // 集群扩展：六角星群
      focus = [180, 146]; halo = [180, 146, 58, 54, .76]
      b('M180 112L210 130V164L180 182L150 164V130Z', 2.3)
      b('M204 122L238 102', 1.85); b('M214 152L252 164', 1.85)
      b('M146 152L108 166', 1.85); b('M156 122L122 100', 1.85)
      b('M180 112V74', 1.85); b('M180 182V206', 1.6)
      nd(180, 146, 5.6); nd(240, 100, 4); nd(254, 166, 4); nd(106, 168, 4); nd(122, 98, 4); nd(180, 72, 4.4); nd(180, 206, 3.2)
      lf(262, 82, .5); lf(280, 174, .5); lf(86, 182, .5); lf(102, 80, .45); lf(180, 44, .6)
      break
    }
    case 'anchor': { // 持久化：落锚星盘
      focus = [180, 128]; halo = [180, 128, 58, 56, .74]
      b('M104 106A76 20 0 1 1 256 106A76 20 0 1 1 104 106', 2.3)
      b('M104 106V152M256 106V152', 2.1)
      b('M104 152A76 20 0 0 0 256 152', 2.1)
      b('M104 130A76 20 0 0 0 256 130', 1.6)
      b('M88 162A92 22 0 0 0 272 162', 1.6)
      b('M180 56V186', 2.6)
      b('M168 168L180 190L192 168', 2.3)
      nd(180, 56, 5.2); nd(104, 106, 3.8); nd(256, 106, 3.8); nd(180, 190, 4.2)
      lf(180, 32, .6); lf(80, 126, .45); lf(280, 126, .45)
      break
    }
  }
  return {body, rings, nodes, leaves, focus, halo}
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cache = new Map<number, string>()

/** 生成单张卡牌的内联 SVG 卡画（按 id%40 缓存；强化态的星辉组随 SVG 输出，由 CSS 显示） */
export function renderStarCardArt(id: number): string {
  const base = ((id % 40) + 40) % 40
  const hit = cache.get(base)
  if (hit) return hit

  const school = Math.floor(base / 10)
  const pal = PAL[school]
  const schoolMeta = cardSchools[school]
  const kind = KINDS[base]
  const sc = makeScene(kind)
  const u = `sc${base}`
  const r = rng(base * 7919 + 131)

  // 星点
  let stars = ''
  for (let i = 0; i < 27; i++) {
    const x = 8 + r() * 344, y = 6 + r() * 228
    const rad = .5 + r() * .9, op = (.32 + r() * .28).toFixed(2)
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" opacity="${op}"/>`
  }
  const twPos: [number, number, number][] = [[54, 44, .62], [122, 86, .5], [248, 40, .58], [304, 100, .5], [36, 150, .55]]
  const twinkles = twPos.map(([x, y, s], i) =>
    `<use href="#sp_${u}" transform="translate(${x} ${y}) scale(${s})" class="tw" style="animation-delay:-${(.4 + i * .55).toFixed(2)}s"/>`
  ).join('')

  // 主天体：四种构图按牌序轮换
  const ringed = (cx: number, cy: number, rot: number, rad: number) => {
    const rx = rad * 1.77, ry = rad * .41
    return `<g transform="translate(${cx} ${cy}) rotate(${rot})">
      <ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${pal.planetRing}" stroke-opacity=".5" stroke-width="1.8"/>
      <circle r="${rad}" fill="url(#pl_${u})"/>
      <ellipse cy="${(rad * .23).toFixed(1)}" rx="${rad}" ry="${(rad * .64).toFixed(1)}" fill="#0a1226" opacity=".34"/>
      <path d="M${(-rx).toFixed(1)} 0a${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(rx * 2).toFixed(1)} 0" fill="none" stroke="${pal.planetRing}" stroke-opacity=".85" stroke-width="1.6"/>
      <circle cx="${(-rad).toFixed(1)}" cy="${(-rad * .52).toFixed(1)}" r="2" fill="${pal.moon}" opacity=".7"/>
    </g>`
  }
  const dotPlanet = (cx: number, cy: number, rad: number, op = 1) =>
    `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#pl_${u})" opacity="${op}"/>`
  const crescent = (cx: number, cy: number, rad: number) =>
    `<g transform="translate(${cx} ${cy})">
      <circle r="${rad}" fill="${pal.moon}" opacity=".9"/>
      <circle cx="${(rad * .36).toFixed(1)}" cy="${(-rad * .28).toFixed(1)}" r="${(rad * .88).toFixed(1)}" fill="${pal.sky[0]}"/>
    </g>`

  let planet = ''
  const variant = base % 4
  if (variant === 0) {
    planet = `${ringed(318, 52, -16, 22)}${crescent(52, 76, 8.5)}${dotPlanet(278, 92, 3.6, .85)}`
  } else if (variant === 1) {
    planet = `${ringed(60, 64, 16, 19)}${dotPlanet(300, 98, 8.5, .9)}${dotPlanet(282, 122, 3, .7)}`
  } else if (variant === 2) {
    planet = `${ringed(306, 66, -20, 19)}${dotPlanet(70, 58, 6.5, .85)}${dotPlanet(300, 116, 3.4, .7)}${crescent(46, 108, 5.5)}`
  } else {
    planet = `${crescent(306, 62, 14)}${ringed(64, 78, 12, 10)}${dotPlanet(86, 50, 2.8, .8)}${dotPlanet(286, 104, 3, .75)}`
  }

  // 星盘底座
  const dial = `<g fill="none" stroke="${pal.dial}">
      <ellipse cx="180" cy="206" rx="162" ry="27" stroke-opacity=".34" stroke-dasharray="2 6"/>
      <ellipse cx="180" cy="206" rx="128" ry="20" stroke-opacity=".22"/>
      <ellipse cx="180" cy="206" rx="96" ry="14" stroke-opacity=".16" stroke-dasharray="1 5"/>
    </g>
    <ellipse cx="180" cy="206" rx="120" ry="34" fill="url(#co_${u})" opacity=".5" filter="url(#bm_${u})"/>
    <ellipse cx="180" cy="206" rx="82" ry="18" fill="url(#co_${u})" opacity=".85"/>`

  const nodeSvg = sc.nodes.map(([x, y, rad]) => `<circle cx="${x}" cy="${y}" r="${rad}"/>`).join('')
  const leafSvg = sc.leaves.map(([x, y, s]) => `<use href="#sp_${u}" transform="translate(${x} ${y}) scale(${s})"/>`).join('')

  // 光尘
  let dust = ''
  for (let i = 0; i < 8; i++) {
    const x = 72 + r() * 216, y = 86 + r() * 112
    const rad = (1 + r() * .6).toFixed(2), op = (.45 + r() * .25).toFixed(2)
    dust += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad}" opacity="${op}"/>`
  }

  // 强化星辉
  const [fx, fy] = sc.focus
  const cx = (v: number) => Math.max(40, Math.min(320, v))
  const cy = (v: number) => Math.max(26, Math.min(212, v))
  const auraPos: [number, number, number][] = [[-62, -36, .5], [64, -30, .55], [-72, 16, .45], [70, 26, .5], [4, -64, .45]]
  const auraLeaves = auraPos.map(([dx, dy, s]) =>
    `<use href="#sp_${u}" transform="translate(${cx(fx + dx)} ${cy(fy + dy)}) scale(${s})"/>`
  ).join('')
  const aura = `<g class="plus-aura">
      <ellipse cx="${fx}" cy="${fy - 2}" rx="46" ry="34" fill="none" stroke="#ffe0a6" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="3 5"/>
      <g fill="#ffe9a8" filter="url(#gb_${u})">${auraLeaves}</g>
    </g>`

  const [hx, hy, hrx, hry, hop] = sc.halo
  const [s0, s1, s2, s3] = pal.sky

  const svg = `<svg viewBox="0 0 360 242" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${names[base]} 星图卡画">
  <defs>
    <linearGradient id="sky_${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s0}"/><stop offset=".42" stop-color="${s1}"/><stop offset=".76" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/>
    </linearGradient>
    <radialGradient id="co_${u}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${pal.core[0]}" stop-opacity=".9"/>
      <stop offset=".42" stop-color="${pal.core[1]}" stop-opacity=".32"/>
      <stop offset="1" stop-color="${pal.core[1]}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ed_${u}" gradientUnits="userSpaceOnUse" x1="0" y1="242" x2="0" y2="10">
      <stop offset="0" stop-color="${pal.edge[0]}"/><stop offset=".5" stop-color="${pal.edge[1]}"/><stop offset="1" stop-color="${pal.edge[2]}"/>
    </linearGradient>
    <radialGradient id="nd_${u}" cx="42%" cy="38%" r="65%">
      <stop offset="0" stop-color="${pal.node[0]}"/><stop offset=".55" stop-color="${pal.node[1]}"/><stop offset="1" stop-color="${pal.node[2]}"/>
    </radialGradient>
    <linearGradient id="pl_${u}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${pal.planet[0]}"/><stop offset=".45" stop-color="${pal.planet[1]}"/><stop offset="1" stop-color="${pal.planet[2]}"/>
    </linearGradient>
    <linearGradient id="fd_${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050916" stop-opacity="0"/><stop offset="1" stop-color="#050916" stop-opacity=".92"/>
    </linearGradient>
    <filter id="bb_${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="15"/></filter>
    <filter id="bm_${u}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="gb_${u}" x="-150%" y="-150%" width="400%" height="400%">
      <feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="gg_${u}" x="-200%" y="-200%" width="500%" height="500%">
      <feGaussianBlur stdDeviation="4.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <path id="sp_${u}" d="M0 -5.2L1.3 -1.3L5.2 0L1.3 1.3L0 5.2L-1.3 1.3L-5.2 0L-1.3 -1.3Z"/>
  </defs>

  <rect width="360" height="242" fill="url(#sky_${u})"/>
  <g filter="url(#bb_${u})">
    ${pal.neb.map(([c, nx, ny, nrx, nry, op]) => `<ellipse cx="${nx}" cy="${ny}" rx="${nrx}" ry="${nry}" fill="${c}" opacity="${op}"/>`).join('')}
  </g>

  ${planet}

  <g fill="#ffffff">${stars}</g>
  <g fill="${pal.leaf}">${twinkles}</g>

  <g transform="translate(180 122) scale(8)" fill="none" stroke="${pal.watermark}">
    <path d="${schoolMeta.glyph}" stroke-opacity=".13" stroke-width=".14"/>
    <path d="${schoolMeta.glyph}" transform="scale(.62)" stroke-opacity=".1" stroke-width=".2" stroke-dasharray=".25 .6"/>
  </g>

  ${dial}

  <ellipse cx="${hx}" cy="${hy}" rx="${hrx}" ry="${hry}" fill="url(#co_${u})" opacity="${hop}"/>

  <g filter="url(#gb_${u})" fill="none" stroke="url(#ed_${u})" stroke-linecap="round">
    ${sc.body.join('')}
  </g>

  <g fill="none" stroke="${pal.ring}">${sc.rings.join('')}</g>

  <g filter="url(#gg_${u})">
    <g fill="url(#nd_${u})" stroke="${pal.nodeStroke}" stroke-width=".8">${nodeSvg}</g>
    <g fill="${pal.leaf}">${leafSvg}</g>
  </g>

  <g fill="${pal.dust}" filter="url(#gb_${u})">${dust}</g>

  ${aura}

  <rect y="196" width="360" height="46" fill="url(#fd_${u})"/>
</svg>`

  cache.set(base, svg)
  return svg
}
