<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { addHighlight, buildPartMesh } from './anatomy-geometry'
import { CAMERA_PRESET, PARTS_3D, type Part3D } from '../lib/computer-anatomy-3d'
import { ANATOMY_PARTS, GROUP_META, type DeviceId, type GroupId } from '../lib/computer-anatomy'
import type { Lang } from '../lib/types'

const groupById = new Map<string, GroupId>()
for (const list of Object.values(ANATOMY_PARTS)) {
  for (const part of list) groupById.set(part.id, part.group)
}
function partGroup(part: Part3D): GroupId {
  return groupById.get(part.id) ?? 'structure'
}

const props = defineProps<{
  device: DeviceId
  detached: Record<string, boolean>
  selectedId: string | null
  focusGroup: GroupId | 'all'
  spread: number
  showLabels: boolean
  lang: Lang
  names: Record<string, string>
}>()

const emit = defineEmits<{
  select: [id: string | null]
  interact: []
}>()

const host = ref<HTMLDivElement | null>(null)
const canvasLayer = ref<HTMLDivElement | null>(null)

let renderer: THREE.WebGLRenderer | null = null
let labelRenderer: CSS2DRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let controls: OrbitControls | null = null
let envTarget: THREE.WebGLRenderTarget | null = null
let ground: THREE.Group | null = null
let groundY = -2.7
let lastFrame = 0
let frameGoal: number | null = null
let wasDetached = false
let raf = 0
let resizeObserver: ResizeObserver | null = null
let pointerDown: { x: number; y: number } | null = null
let idleTimer: number | undefined
let tourTimer: number | undefined
let tourRunning = false
let tourIndex = 0

interface Entry {
  part: Part3D
  group: THREE.Group
  outline: THREE.LineSegments
  label: CSS2DObject
  guide: THREE.Line
  home: THREE.Vector3
  target: THREE.Vector3
  baseRotation: THREE.Euler
  materials: THREE.Material[]
  baseOpacity: number[]
  rotors: THREE.Object3D[]
  /** 部件中心到底面的垂直距离，用于让地面跟随最低部件 */
  bottomOffset: number
  /** 标签尺寸缓存，避免每帧读取布局 */
  labelW: number
  labelH: number
}

const entries = new Map<string, Entry>()
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

// 亮色场景下使用加深后的分组色，保证高亮框与虚线导引在白底上清晰可辨
const LIGHT_TONES: Record<GroupId, number> = {
  core: 0x157a9a,
  memory: 0x5a7a24,
  storage: 0x2a6ea8,
  thermal: 0xc25a1e,
  power: 0x9a6b00,
  io: 0x7448a8,
  structure: 0x4a5a6c
}

function groupColor(groupId: GroupId): number {
  return LIGHT_TONES[groupId] ?? Number.parseInt(GROUP_META[groupId].tone.replace('#', ''), 16)
}

/** 部件在装配态下的最低点，用于初始化地面高度 */
function lowestBottom(): number {
  let min = Infinity
  for (const part of PARTS_3D[props.device]) {
    const a = part.rotation?.[0] ?? 0
    const half = (Math.abs(Math.cos(a)) * part.size[1] + Math.abs(Math.sin(a)) * part.size[2]) / 2
    min = Math.min(min, part.home[1] - half)
  }
  return Number.isFinite(min) ? min : -2.7
}

function disposeScene(): void {
  if (controls) {
    controls.removeEventListener('start', onControlStart)
    controls.dispose()
  }
  if (scene) {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(material)) material.forEach((m) => m.dispose())
      else material?.dispose()
    })
  }
  entries.clear()
  envTarget?.dispose()
  envTarget = null
  ground = null
  // 旧画布必须一并移除，否则设备切换后会叠加在场景上
  if (renderer?.domElement.parentNode) {
    renderer.domElement.parentNode.removeChild(renderer.domElement)
  }
  if (labelRenderer?.domElement.parentNode) {
    labelRenderer.domElement.parentNode.removeChild(labelRenderer.domElement)
  }
  renderer?.dispose()
  renderer = null
  labelRenderer = null
  scene = null
  controls = null
}

function buildScene(): void {
  if (!host.value || !canvasLayer.value) return
  disposeScene()

  const width = host.value.clientWidth || 900
  const height = host.value.clientHeight || 620

  scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0xeaf1f7, 0.013)

  camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 200)
  const preset = CAMERA_PRESET[props.device]
  camera.position.set(...preset.position)

  // 窄屏降载：关闭 MSAA 与软阴影、像素比上限降到 1.5，显著降低 GPU 填充开销
  const compact = window.matchMedia('(max-width: 639px)').matches
  renderer = new THREE.WebGLRenderer({
    antialias: !compact,
    alpha: true,
    powerPreference: compact ? 'default' : 'high-performance'
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2))
  renderer.setSize(width, height)
  renderer.shadowMap.enabled = !compact
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.domElement.className = 'scene-canvas'
  renderer.domElement.setAttribute('aria-label', `${props.device} 3D model`)
  canvasLayer.value.appendChild(renderer.domElement)

  // 环境反射：让金属与塑料件出现真实高光，而不是一片纯色
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  envTarget = pmrem.fromScene(room, 0.04)
  scene.environment = envTarget.texture
  scene.environmentIntensity = 0.85
  room.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    mesh.geometry?.dispose()
    const material = mesh.material as THREE.Material | THREE.Material[] | undefined
    if (Array.isArray(material)) material.forEach((m) => m.dispose())
    else material?.dispose()
  })
  pmrem.dispose()

  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(width, height)
  labelRenderer.domElement.className = 'scene-labels'
  host.value.appendChild(labelRenderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(...preset.target)
  controls.enableDamping = true
  controls.dampingFactor = 0.075
  controls.minDistance = 7
  controls.maxDistance = 46
  controls.maxPolarAngle = Math.PI * 0.88
  controls.autoRotateSpeed = 0.42
  controls.update()
  controls.addEventListener('start', onControlStart)

  // 初始取景：按当前拆解状态决定相机距离
  const startDetached = Object.values(props.detached).some(Boolean)
  wasDetached = startDetached
  frameGoal = null
  applyFrame(startDetached)
  controls.update()

  // 灯光：半球柔光 + 主光 + 冷补光 + 暖轮廓光，增强金属与材质层次
  scene.add(new THREE.AmbientLight(0xffffff, 0.82))
  scene.add(new THREE.HemisphereLight(0xf6f9fc, 0xc7d3de, 0.55))
  const key = new THREE.DirectionalLight(0xfffdf8, 2.25)
  key.position.set(9, 15, 11)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -18
  key.shadow.camera.right = 18
  key.shadow.camera.top = 18
  key.shadow.camera.bottom = -18
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.02
  key.shadow.radius = 3
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xbad6ee, 0.95)
  fill.position.set(-12, 6, -9)
  scene.add(fill)
  const rim = new THREE.PointLight(0xf0c26b, 28, 32)
  rim.position.set(6, 3, -9)
  scene.add(rim)

  // 地面网格与基座：整组上下移动，始终贴在当前最低部件之下
  ground = new THREE.Group()
  const grid = new THREE.GridHelper(46, 46, 0x9bb4c7, 0xc8d6e0)
  ;(grid.material as THREE.Material).transparent = true
  ;(grid.material as THREE.Material).opacity = 0.55
  ground.add(grid)
  const base = new THREE.Mesh(
    new THREE.CircleGeometry(15, 64),
    new THREE.MeshStandardMaterial({
      color: 0xdfe9f1,
      transparent: true,
      opacity: 0.82,
      metalness: 0.05,
      roughness: 0.95
    })
  )
  base.rotation.x = -Math.PI / 2
  base.position.y = -0.02
  base.receiveShadow = true
  ground.add(base)
  groundY = lowestBottom() - 0.14
  ground.position.y = groundY
  scene.add(ground)

  for (const part of PARTS_3D[props.device]) {
    const group = buildPartMesh(part)
    const home = new THREE.Vector3(...part.home)
    group.position.copy(home)
    if (part.rotation) group.rotation.set(...part.rotation)
    scene.add(group)

    // 先量出包围盒再挂高亮框与标签，避免把辅助线算进高度
    const bbox = new THREE.Box3().setFromObject(group)
    const bottomOffset = home.y - bbox.min.y

    const color = groupColor(partGroup(part))
    const outline = addHighlight(group, part, color)

    // 标签跟随部件，拆解或选中时显示
    const labelEl = document.createElement('div')
    labelEl.className = 'part-label'
    labelEl.textContent = props.names[part.id] ?? part.id
    const label = new CSS2DObject(labelEl)
    label.position.set(0, part.size[1] / 2 + 0.42, 0)
    label.visible = false
    group.add(label)

    // 拆解后保留回装配位的虚线导引
    const guideGeo = new THREE.BufferGeometry().setFromPoints([home.clone(), home.clone()])
    const guide = new THREE.Line(
      guideGeo,
      new THREE.LineDashedMaterial({
        color,
        dashSize: 0.16,
        gapSize: 0.13,
        transparent: true,
        opacity: 0.42
      })
    )
    guide.computeLineDistances()
    guide.visible = false
    scene.add(guide)

    const materials: THREE.Material[] = []
    const baseOpacity: number[] = []
    const rotors: THREE.Object3D[] = []
    group.traverse((obj) => {
      if (obj.userData.isRotor) rotors.push(obj)
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      mats.forEach((m) => {
        if (materials.includes(m)) return
        materials.push(m)
        baseOpacity.push((m as THREE.MeshStandardMaterial).opacity ?? 1)
      })
    })

    entries.set(part.id, {
      part,
      group,
      outline,
      label,
      guide,
      home,
      target: home.clone(),
      baseRotation: group.rotation.clone(),
      materials,
      baseOpacity,
      rotors,
      bottomOffset,
      labelW: 0,
      labelH: 0
    })
  }

  syncLabelText()
  syncTargets()
  syncVisual()
  scheduleTour()
}

function targetFor(part: Part3D): THREE.Vector3 {
  if (!props.detached[part.id] || part.anchor) return new THREE.Vector3(...part.home)
  const home = new THREE.Vector3(...part.home)
  const away = new THREE.Vector3(...part.away)
  return home.lerp(away, props.spread)
}

function syncTargets(): void {
  for (const [id, entry] of entries) {
    entry.target.copy(targetFor(entry.part))
    if (props.selectedId === id && entry.part.anchor === undefined) {
      // 选中件轻微抬起，避免被其它部件遮挡
      entry.target.y += 0.18
    }
    void id
  }
}

function syncVisual(): void {
  const anyDetached = Object.values(props.detached).some(Boolean)
  for (const [id, entry] of entries) {
    const isSelected = props.selectedId === id
    const detached = props.detached[id] === true
    const dimmed = props.focusGroup !== 'all' && partGroup(entry.part) !== props.focusGroup
    // 结构参照件（机箱、顶盖）在有部件拆出时转为半透明，避免遮挡内部
    const ghosted = entry.part.anchor === true && anyDetached && !isSelected
    entry.outline.visible = isSelected
    entry.label.visible = props.showLabels && (detached || isSelected)
    entry.guide.visible = detached && !entry.part.anchor

    entry.materials.forEach((material, i) => {
      const mat = material as THREE.MeshStandardMaterial
      if (mat.emissive && 'emissiveIntensity' in mat) {
        mat.emissive.setHex(isSelected ? groupColor(partGroup(entry.part)) : 0x000000)
        mat.emissiveIntensity = isSelected ? 0.32 : 0
      }
      const base = entry.baseOpacity[i]
      const opacity = dimmed ? base * 0.22 : ghosted ? Math.min(base, 0.34) : base
      mat.transparent = dimmed || ghosted || base < 1
      mat.opacity = opacity
      mat.depthWrite = !dimmed && !ghosted && base > 0.85
    })
  }
}

const projected = new THREE.Vector3()
const labelBoxes: { x: number; y: number; w: number; h: number }[] = []

/** 语言切换后同步标签文字，并清空尺寸缓存 */
function syncLabelText(): void {
  for (const entry of entries.values()) {
    const el = entry.label.element as HTMLElement
    const text = props.names[entry.part.id] ?? entry.part.id
    if (el.textContent !== text) {
      el.textContent = text
      entry.labelW = 0
      entry.labelH = 0
    }
  }
}

/** 标签避让：选中件与靠近相机的标签优先，重叠者淡出 */
function declutterLabels(): void {
  if (!camera || !renderer) return
  const width = renderer.domElement.clientWidth
  const height = renderer.domElement.clientHeight
  const items: { entry: Entry; x: number; y: number; w: number; h: number; depth: number }[] = []

  for (const entry of entries.values()) {
    const el = entry.label.element as HTMLElement
    if (!entry.label.visible) {
      el.style.opacity = '0'
      continue
    }
    if (!entry.labelW) {
      entry.labelW = el.offsetWidth || 64
      entry.labelH = el.offsetHeight || 22
    }
    entry.label.getWorldPosition(projected)
    projected.project(camera)
    if (projected.z > 1 || projected.z < -1) {
      el.style.opacity = '0'
      continue
    }
    items.push({
      entry,
      x: (projected.x * 0.5 + 0.5) * width,
      y: (-projected.y * 0.5 + 0.5) * height,
      w: entry.labelW,
      h: entry.labelH,
      depth: projected.z
    })
  }

  items.sort((a, b) => {
    const sa = props.selectedId === a.entry.part.id ? 0 : 1
    const sb = props.selectedId === b.entry.part.id ? 0 : 1
    return sa !== sb ? sa - sb : a.depth - b.depth
  })

  labelBoxes.length = 0
  for (const item of items) {
    const left = item.x - item.w / 2
    const top = item.y - item.h - 8
    const hit = labelBoxes.some(
      (b) => left < b.x + b.w + 4 && left + item.w + 4 > b.x && top < b.y + b.h + 3 && top + item.h + 3 > b.y
    )
    ;(item.entry.label.element as HTMLElement).style.opacity = hit ? '0' : '1'
    if (!hit) labelBoxes.push({ x: left, y: top, w: item.w, h: item.h })
  }
}

function animate(): void {
  raf = requestAnimationFrame(animate)
  if (!renderer || !scene || !camera || !controls) return

  // 按时间插值，避免低帧率设备上拆装动画过慢
  const now = performance.now()
  const dt = Math.min(0.1, (now - lastFrame) / 1000)
  lastFrame = now
  const alpha = 1 - Math.exp(-dt * 5.2)

  let minBottom = Infinity
  for (const entry of entries.values()) {
    entry.group.position.lerp(entry.target, alpha)
    const bottom = entry.group.position.y - entry.bottomOffset
    if (bottom < minBottom) minBottom = bottom
    for (const rotor of entry.rotors) rotor.rotation.z += dt * 3.2
    if (entry.guide.visible) {
      const pos = entry.guide.geometry.getAttribute('position') as THREE.BufferAttribute
      pos.setXYZ(0, entry.home.x, entry.home.y, entry.home.z)
      pos.setXYZ(1, entry.group.position.x, entry.group.position.y, entry.group.position.z)
      pos.needsUpdate = true
      entry.guide.computeLineDistances()
    }
  }

  // 地面跟随当前最低部件，拆装过程中平滑升降
  if (ground && Number.isFinite(minBottom)) {
    groundY += (minBottom - 0.06 - groundY) * alpha
    ground.position.y = groundY
  }

  controls.update()

  // 自动取景：沿当前视线方向平滑改变相机距离
  if (frameGoal !== null) {
    const offset = camera.position.clone().sub(controls.target)
    const dist = offset.length()
    const next = dist + (frameGoal - dist) * alpha
    if (Math.abs(frameGoal - dist) < 0.03) {
      frameGoal = null
    } else {
      camera.position.copy(controls.target).add(offset.normalize().multiplyScalar(next))
    }
  }

  declutterLabels()
  renderer.render(scene, camera)
  labelRenderer?.render(scene, camera)
}

function stopTour(restart = true): void {
  tourRunning = false
  if (idleTimer) window.clearTimeout(idleTimer)
  if (tourTimer) window.clearInterval(tourTimer)
  if (controls) controls.autoRotate = false
  if (restart) scheduleTour()
}

function scheduleTour(): void {
  if (idleTimer) window.clearTimeout(idleTimer)
  idleTimer = window.setTimeout(startTour, 24000)
}

function startTour(): void {
  if (!entries.size || !controls) return
  tourRunning = true
  controls.autoRotate = true
  const list = [...entries.values()]
  tourIndex = 0
  tourTimer = window.setInterval(() => {
    const entry = list[tourIndex % list.length]
    tourIndex += 1
    emit('select', entry.part.id)
  }, 4200)
}

function onControlStart(): void {
  if (tourRunning) stopTour()
  else scheduleTour()
  frameGoal = null
  emit('interact')
}

function onPointerDown(event: PointerEvent): void {
  pointerDown = { x: event.clientX, y: event.clientY }
}

function onPointerUp(event: PointerEvent): void {
  if (!pointerDown || !renderer) return
  const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y)
  pointerDown = null
  if (moved > 5) return
  if (tourRunning) stopTour()
  else scheduleTour()

  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera!)

  const meshes: THREE.Object3D[] = []
  for (const entry of entries.values()) meshes.push(entry.group)
  const hits = raycaster.intersectObjects(meshes, true)
  let found: string | null = null
  for (const hit of hits) {
    let obj: THREE.Object3D | null = hit.object
    while (obj && !obj.userData.partId) obj = obj.parent
    if (obj?.userData.partId) {
      found = obj.userData.partId as string
      break
    }
  }
  emit('select', found)
  emit('interact')
}

function onWheel(): void {
  if (tourRunning) stopTour()
  else scheduleTour()
  emit('interact')
}

function resetView(): void {
  if (!camera || !controls) return
  stopTour()
  const preset = CAMERA_PRESET[props.device]
  controls.target.set(...preset.target)
  applyFrame(Object.values(props.detached).some(Boolean))
  controls.update()
  frameGoal = null
  emit('interact')
}
defineExpose({ resetView })

/** 装配态的拉近比例：台式机外设横向展开更宽，收得少一些 */
function assembledScale(): number {
  return props.device === 'desktop' ? 0.9 : 0.8
}

/** 窄屏（竖屏）下拉远相机，避免横向展开的部件被裁切 */
function fitFactor(): number {
  if (!renderer) return 1
  const aspect = renderer.domElement.clientWidth / Math.max(1, renderer.domElement.clientHeight)
  return aspect >= 1.25 ? 1 : Math.min(1.9, 1.25 / aspect)
}

/** 按装配/拆解状态直接设置相机距离（沿预设视线方向） */
function applyFrame(detached: boolean): void {
  if (!camera || !controls) return
  const preset = CAMERA_PRESET[props.device]
  const target = new THREE.Vector3(...preset.target)
  const offset = new THREE.Vector3(...preset.position).sub(target).multiplyScalar((detached ? 1 : assembledScale()) * fitFactor())
  camera.position.copy(target).add(offset)
}

/** 装配态拉近、拆解态拉远，保证两种状态都完整入画 */
function frameFor(detached: boolean): void {
  if (!camera || !controls) return
  const preset = CAMERA_PRESET[props.device]
  const base = new THREE.Vector3(...preset.position).distanceTo(new THREE.Vector3(...preset.target))
  frameGoal = base * (detached ? 1 : assembledScale()) * fitFactor()
}

function onResize(): void {
  if (!host.value || !camera || !renderer || !labelRenderer) return
  const width = host.value.clientWidth
  const height = host.value.clientHeight
  if (!width || !height) return
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  labelRenderer.setSize(width, height)
}

onMounted(() => {
  buildScene()
  if (host.value) {
    resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(host.value)
    host.value.addEventListener('wheel', onWheel, { passive: true })
  }
  if (canvasLayer.value) {
    canvasLayer.value.addEventListener('pointerdown', onPointerDown)
    canvasLayer.value.addEventListener('pointerup', onPointerUp)
  }
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  if (idleTimer) window.clearTimeout(idleTimer)
  if (tourTimer) window.clearInterval(tourTimer)
  resizeObserver?.disconnect()
  if (host.value) host.value.removeEventListener('wheel', onWheel)
  if (canvasLayer.value) {
    canvasLayer.value.removeEventListener('pointerdown', onPointerDown)
    canvasLayer.value.removeEventListener('pointerup', onPointerUp)
  }
  disposeScene()
})

watch(() => props.device, () => {
  stopTour(false)
  buildScene()
})

watch(
  () => [props.detached, props.spread, props.selectedId, props.focusGroup, props.showLabels, props.names] as const,
  () => {
    syncLabelText()
    syncTargets()
    syncVisual()
    const anyDetached = Object.values(props.detached).some(Boolean)
    if (anyDetached !== wasDetached) {
      wasDetached = anyDetached
      frameFor(anyDetached)
    }
  },
  { deep: true }
)
</script>

<template>
  <div ref="host" class="scene3d" :class="{ 'is-tour': tourRunning }">
    <div ref="canvasLayer" class="scene-canvas-layer" />
    <div class="scene-vignette" />
    <div class="scene-badge">
      <span class="live-dot" />
      <span>LIVE 3D</span>
      <em>{{ tourRunning ? (lang === 'zh' ? '自动导览中' : 'AUTO TOUR') : (lang === 'zh' ? '交互模式' : 'INTERACTIVE') }}</em>
    </div>
  </div>
</template>

<style scoped>
.scene3d {
  position: relative;
  width: 100%;
  height: clamp(420px, 56vw, 620px);
  overflow: hidden;
  border-radius: 10px;
  background:
    radial-gradient(circle at 52% 38%, rgba(255, 255, 255, 0.92), transparent 62%),
    radial-gradient(circle at 80% 78%, rgba(197, 222, 238, 0.5), transparent 48%),
    linear-gradient(160deg, #f7fafc 0%, #e6eef5 100%);
  touch-action: none;
}

.scene-canvas-layer,
.scene-vignette {
  position: absolute;
  inset: 0;
}

.scene-canvas-layer {
  z-index: 1;
}

.scene-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.scene-canvas:active {
  cursor: grabbing;
}

.scene-vignette {
  z-index: 2;
  pointer-events: none;
  box-shadow: inset 0 0 72px 18px rgba(255, 255, 255, 0.55), inset 0 0 24px 4px rgba(96, 124, 148, 0.1);
}

.scene-badge {
  position: absolute;
  z-index: 4;
  left: 14px;
  bottom: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 1px solid rgba(30, 80, 110, 0.18);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.86);
  color: #2b3f4d;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  pointer-events: none;
}

.scene-badge em {
  font-style: normal;
  color: #187a9a;
  opacity: 0.9;
}

.live-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #187a9a;
  box-shadow: 0 0 8px rgba(24, 122, 154, 0.7);
  animation: pulse 2.4s ease-in-out infinite;
}

.is-tour .live-dot {
  background: #b87913;
  box-shadow: 0 0 8px rgba(184, 121, 19, 0.7);
}

@keyframes pulse {
  50% { opacity: 0.32; }
}

:deep(.part-label) {
  padding: 3px 8px;
  border: 1px solid rgba(30, 80, 110, 0.22);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.94);
  color: #1e3442;
  font-family: var(--font-sans);
  font-size: 11px;
  line-height: 1.3;
  white-space: nowrap;
  pointer-events: none;
  transform: translateY(-6px);
  box-shadow: 0 4px 14px rgba(36, 64, 84, 0.16);
  transition: opacity 200ms ease;
}

:deep(.scene-labels) {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}

@media (max-width: 767px) {
  .scene3d {
    height: 430px;
  }
}
</style>
