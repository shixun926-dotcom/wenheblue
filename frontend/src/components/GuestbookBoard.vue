<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { BackendUnavailableError, fetchComments, postComment, uploadImage } from '../lib/api'
import { CommentSocket } from '../lib/commentSocket'
import { t } from '../lib/i18n'
import type { Comment, Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const props = defineProps<{ lang: Lang }>()

/**
 * 留言板：一张写实的浅橡木框亚麻布留言板，便签与图钉叠加其上。
 * 状态机：
 * closed → editing → confirming → submitting
 *   → tearing（撕下）→ flying（飞向格位）→ pinning（图钉固定）→ completed
 *   ↳ submitting 失败 → error（保留内容，可重试）
 * 便签默认清晰可读，点击后放大阅读原文。
 */
type Mode =
  | 'closed'
  | 'editing'
  | 'confirming'
  | 'submitting'
  | 'tearing'
  | 'flying'
  | 'pinning'
  | 'completed'
  | 'error'

const mode = ref<Mode>('closed')
const comments = ref<Comment[]>([])
const loading = ref(false)
const loadError = ref('')
/** 当前环境没有后端（如静态预览）：显示「未接入」而非报错，也不再建立实时通道 */
const backendOffline = ref(false)
const replyTo = ref<Comment | null>(null)
const landingId = ref<number | null>(null)
const shaking = ref(false)

/** 放大阅读的便签（点击墙上虚化便签后展示原文） */
const zoomNote = ref<Comment | null>(null)
let zoomReturnFocus: HTMLElement | null = null

const form = reactive({ nickname: '', email: '', website: '', content: '' })
const fieldErrors = reactive<Record<string, string>>({})
const submitError = ref('')
const mountedAt = Date.now()
const honey = ref('')

const editorEl = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
let live: CommentSocket | undefined

/* 图片上传（与文章评论共用接口） */
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const imageUrl = ref('')
const imagePreview = ref('')
const imageUploading = ref(false)
const imageError = ref('')

const showEditor = computed(() => mode.value !== 'closed' && mode.value !== 'pinning' && mode.value !== 'completed')
/** 错误 / 离线 / 空状态不需要完整木板高度，手机上收紧画布 */
const boardInState = computed(
  () => Boolean(loadError.value || backendOffline.value || (!loading.value && !comments.value.length))
)
const formVisible = computed(() => mode.value === 'editing' || mode.value === 'error')
const confirmVisible = computed(() => mode.value === 'confirming' || mode.value === 'submitting')

const total = computed(() =>
  comments.value.reduce((sum, item) => sum + 1 + (item.replies?.length || 0), 0)
)

/* ——— 工具 ——— */
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const raf = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
const raf2 = async () => {
  await raf()
  await raf()
}
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 便签倾角：-2° ~ 2°，按 id 确定性生成 */
function tiltFor(id: number): string {
  const v = ((Math.abs(id) * 37) % 9) - 4
  return `${(v * 0.5).toFixed(2)}deg`
}

/** 纸色：极低饱和的白 / 象牙 / 浅灰，肉眼几乎同色，只在光下略有差异 */
const PAPERS = ['#FCFBF7', '#FAF7F1', '#F8F6F0', '#FBF9F4']
function paperFor(id: number): string {
  return PAPERS[Math.abs(id) % PAPERS.length]
}

/** 昵称下的标记：一层几乎看不见的暖灰，替代原来的荧光笔 */
const MARKS = [
  'rgba(186, 168, 140, 0.22)',
  'rgba(176, 160, 138, 0.2)',
  'rgba(192, 176, 150, 0.2)',
  'rgba(182, 166, 142, 0.22)'
]
function markFor(id: number): string {
  return MARKS[(Math.abs(id) * 13) % MARKS.length]
}

/** 图钉：写实拉丝金属，透明 PNG */
const PIN_IMG = '/assets/guestbook/pin-nickel.png'
function pinSrc(_id: number): string {
  return PIN_IMG
}

/** 便签宽度只有很小的抖动，像同一叠纸上撕下来的 */
function sizeFor(id: number): { w: string; fs: string } {
  const h = Math.abs(id) * 17
  const jitters = [0, 4, 8, 12]
  const sizes = ['13px', '13px', '13.5px', '13px']
  return {
    w: `calc(100% - ${jitters[h % 4]}px)`,
    fs: sizes[(h >> 2) % 4]
  }
}

/* ——— 时间 ———
 * 便签显示具体时刻而非相对时长：今天 15:43 / 昨天 15:43 / 12-01 15:43。
 * 后端 createdAt 是服务器本地时间（Asia/Shanghai）的 "YYYY-MM-DD HH:mm:ss"，
 * 这里按本地时间解析，避免把 UTC 当本地造成 8 小时偏移。
 * clock 每分钟走一次，跨零点时「今天 / 昨天」自动切换。
 */
const clock = ref(Date.now())
let clockTimer: number | undefined

function twoDigit(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(String(value).replace(' ', 'T'))
  return Number.isNaN(date.getTime()) ? null : date
}

/** 便签角落的时间：精度到分钟，长度随新近程度变化 */
function stamp(value: string | Date): string {
  void clock.value
  const date = toDate(value)
  if (!date) return ''
  const now = new Date(clock.value)
  const en = props.lang === 'en'
  const hm = `${twoDigit(date.getHours())}:${twoDigit(date.getMinutes())}`
  if (sameDay(date, now)) return hm
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (sameDay(date, yesterday)) return en ? `Yesterday ${hm}` : `昨天 ${hm}`
  if (date.getFullYear() === now.getFullYear()) {
    return en
      ? `${date.toLocaleString('en-US', { month: 'short' })} ${date.getDate()}, ${hm}`
      : `${twoDigit(date.getMonth() + 1)}-${twoDigit(date.getDate())} ${hm}`
  }
  return en
    ? `${date.toLocaleString('en-US', { month: 'short' })} ${date.getDate()}, ${date.getFullYear()}`
    : `${date.getFullYear()}-${twoDigit(date.getMonth() + 1)}-${twoDigit(date.getDate())}`
}

/** 悬停时给出完整时间 */
function fullStamp(value: string | Date): string {
  const date = toDate(value)
  if (!date) return ''
  return `${date.getFullYear()}-${twoDigit(date.getMonth() + 1)}-${twoDigit(date.getDate())} ${twoDigit(
    date.getHours()
  )}:${twoDigit(date.getMinutes())}:${twoDigit(date.getSeconds())}`
}

/** <time datetime> 需要 ISO 形式 */
function isoAttr(value: string): string {
  return value.replace(' ', 'T')
}

/* ——— 加载 ——— */
/** @returns 后端是否可用；不可用时实时通道也没有意义，调用方据此决定是否连接 */
async function load(): Promise<boolean> {
  if (loading.value) return !backendOffline.value
  loading.value = true
  loadError.value = ''
  try {
    comments.value = await fetchComments('guestbook', props.lang, 50)
    backendOffline.value = false
    return true
  } catch (e) {
    if (e instanceof BackendUnavailableError) backendOffline.value = true
    else loadError.value = (e as Error).message
    return false
  } finally {
    loading.value = false
  }
}

function retry() {
  loadError.value = ''
  // 首次加载失败时实时通道没建成，这里成功后补上，避免之后收不到新便签
  load().then((ok) => {
    if (ok && !live) startLive()
  })
}

/* ——— 编辑器开合 ——— */
async function openEditor() {
  if (mode.value !== 'closed' || backendOffline.value) return
  mode.value = 'editing'
  await nextTick()
  document.getElementById('note-content')?.focus()
  // 编辑便签悬浮在板面中央；只在必要时最小幅度滚动，避免页面跳动
  editorEl.value?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' })
}

function foldEditor() {
  if (mode.value === 'submitting' || mode.value === 'tearing' || mode.value === 'flying') return
  mode.value = 'closed'
}

function clearDraft() {
  form.nickname = ''
  form.email = ''
  form.website = ''
  form.content = ''
  submitError.value = ''
  Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key])
  clearImage()
  replyTo.value = null
}

function startReply(comment: Comment) {
  // 从放大层点「回复」时统一走 closeZoom，避免只清 zoomNote 而残留
  // Esc 监听器与焦点引用，导致关闭/还原后键盘交互与状态不一致。
  if (zoomNote.value) closeZoom()
  replyTo.value = comment
  if (mode.value === 'closed') mode.value = 'editing'
  nextTick(() => {
    document.getElementById('note-content')?.focus()
    editorEl.value?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' })
  })
}

/* ——— 放大阅读（墙上便签远看虚化，点击看原文） ——— */
function openZoom(comment: Comment, ev: Event) {
  zoomReturnFocus = ev.currentTarget instanceof HTMLElement ? ev.currentTarget : null
  zoomNote.value = comment
  // 先移除再添加，避免重复打开时叠加多个相同监听器
  document.removeEventListener('keydown', onZoomKeydown)
  document.addEventListener('keydown', onZoomKeydown)
  nextTick(() => document.querySelector<HTMLElement>('.zoom-note')?.focus())
}

function closeZoom() {
  if (!zoomNote.value) return
  zoomNote.value = null
  document.removeEventListener('keydown', onZoomKeydown)
  // 焦点目标可能已从列表移除（实时更新等），失焦时不应抛错
  if (zoomReturnFocus?.isConnected) zoomReturnFocus.focus({ preventScroll: true })
  zoomReturnFocus = null
}

function onZoomKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeZoom()
  }
}

/* ——— 校验与提交 ——— */
function validate(): boolean {
  Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key])
  const en = props.lang === 'en'
  if (form.nickname.trim().length < 2) fieldErrors.nickname = en ? 'At least 2 characters' : '至少 2 个字'
  // 邮箱选填：留空直接通过，只有填了才校验格式
  const email = form.email.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = en ? 'Invalid email' : '邮箱格式不正确'
  }
  if (!form.content.trim()) fieldErrors.content = t(props.lang, 'board.contentErr')
  if (form.content.length > 1000) fieldErrors.content = en ? 'Max 1000 characters' : '最多 1000 字'
  return Object.keys(fieldErrors).length === 0
}

function toEditing() {
  if (mode.value === 'submitting' || mode.value === 'tearing' || mode.value === 'flying') return
  submitError.value = ''
  mode.value = 'editing'
  nextTick(() => document.getElementById('note-content')?.focus())
}

async function pinNote() {
  // 防重复提交：只有「确认中」可以发起
  if (mode.value !== 'confirming') return
  if (imageUploading.value) {
    submitError.value = t(props.lang, 'guestbook.imageUploading')
    return
  }
  if (!validate()) {
    mode.value = 'editing'
    return
  }
  mode.value = 'submitting'
  submitError.value = ''
  try {
    const result = await postComment({
      pageKey: 'guestbook',
      nickname: form.nickname.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      content: form.content.trim(),
      parentId: replyTo.value?.id,
      lang: props.lang,
      imageUrl: imageUrl.value || undefined,
      honey: honey.value,
      elapsedMs: Date.now() - mountedAt
    })
    // 本站不做审核，成功即入库公开；没有 comment 说明这条被静默丢弃，不伪造便签
    if (!result.comment) {
      throw new Error(t(props.lang, 'board.submitRetry'))
    }
    await runTearFlyPin(result.comment)
  } catch (e) {
    // 提交失败：保留便签内容，恢复可编辑并给出明确错误
    submitError.value = (e as Error).message
    mode.value = 'error'
    shaking.value = true
    window.setTimeout(() => (shaking.value = false), 480)
  }
}

/** 本地提交与远端推送都可能写入同一条，先按 id 判断避免重复 */
function hasComment(id: number): boolean {
  return comments.value.some(
    (c) => c.id === id || (c.replies || []).some((r) => r.id === id)
  )
}

/** 把便签写进留言数据（真实便签先以隐藏格位占位，飞行结束后揭示） */
function insertComment(comment: Comment) {
  if (hasComment(comment.id)) return
  const parent = replyTo.value
  if (parent) {
    const target = comments.value.find((c) => c.id === parent.id)
    if (target) target.replies = [...(target.replies || []), comment]
    else comments.value.unshift(comment)
  } else {
    comments.value.unshift(comment)
  }
}

/** 远端新增静默并入列表，不触发本地提交动画 */
function applyRemoteAdded(comment: Comment) {
  if (hasComment(comment.id)) return
  if (comment.parentId != null) {
    const parent = comments.value.find((c) => c.id === comment.parentId)
    if (parent) {
      parent.replies = [...(parent.replies || []), comment]
      return
    }
  }
  comments.value.unshift(comment)
}

/** 管理端下架后同步移除，避免已删除内容继续显示 */
function startLive() {
  live = new CommentSocket({
    pageKey: 'guestbook',
    lang: props.lang,
    onEvent: (event) => {
      if (event.type === 'comment_added' && event.comment) applyRemoteAdded(event.comment)
    },
    onStatus: (status) => {
      // 重连成功后拉一次权威列表，补齐断线期间可能漏掉的事件
      if (status === 'open' && live?.reconnected && mode.value === 'closed') load()
    },
    onError: (error) => console.warn('[guestbook] 实时通道异常', error)
  })
  live.connect()
}

/**
 * 撕下 → 飞行 → 钉固 → 完成。
 * 编辑便签悬浮于板面之上：撕下后转 fixed，用 FLIP 从当前位置飞向
 * 已插入数据的隐藏格位，到达后揭示真实便签并落下图钉。
 */
async function runTearFlyPin(comment: Comment) {
  const reduced = prefersReducedMotion()

  if (reduced) {
    insertComment(comment)
    landingId.value = comment.id
    await completePin(comment.id, true)
    return
  }

  // —— TEARING ——
  mode.value = 'tearing'
  await sleep(640)

  // —— FLYING ——
  insertComment(comment)
  landingId.value = comment.id
  mode.value = 'flying'
  await nextTick()

  const targetEl = document.getElementById(`note-${comment.id}`)
  const to = targetEl!.getBoundingClientRect()
  const flyEl = editorEl.value!
  const from = flyEl.getBoundingClientRect()

  flyEl.style.position = 'fixed'
  flyEl.style.left = `${from.x}px`
  flyEl.style.top = `${from.y}px`
  flyEl.style.width = `${from.width}px`
  flyEl.style.margin = '0'
  flyEl.style.transformOrigin = 'top left'
  flyEl.style.zIndex = '60'
  flyEl.style.transform = 'rotate(-3.5deg) translateY(-14px) scale(1.03)'
  flyEl.style.boxShadow = '0 34px 60px -14px rgba(96, 62, 28, 0.55)'

  const dx = to.x - from.x
  const dy = to.y - from.y
  const scale = to.width / from.width
  const tilt = tiltFor(comment.id)
  await raf2()
  flyEl.style.transition = 'transform 780ms cubic-bezier(.30,.75,.35,1), box-shadow 780ms ease'
  flyEl.style.transform = `translate(${dx}px, ${dy}px) rotate(${tilt}) scale(${scale})`
  flyEl.style.boxShadow = '0 2px 6px rgba(96, 62, 28, 0.28)'
  await sleep(810)

  // —— PINNING ——
  flyEl.style.opacity = '0'
  mode.value = 'pinning'
  await completePin(comment.id, false)
}

async function completePin(commentId: number, reduced: boolean) {
  if (!reduced) await sleep(560)
  landingId.value = null
  mode.value = 'completed'
  form.content = ''
  clearImage()
  replyTo.value = null
  await nextTick()
  const el = document.getElementById(`note-${commentId}`)
  el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' })
  el?.focus({ preventScroll: true })
  if (reduced) mode.value = 'closed'
  else window.setTimeout(() => { if (mode.value === 'completed') mode.value = 'closed' }, 60)
}

/* ——— 图片 ——— */
async function onImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  imageError.value = ''
  if (!file) return
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    imageError.value = t(props.lang, 'guestbook.imageTypeError')
    return
  }
  if (file.size > MAX_IMAGE_BYTES) {
    imageError.value = t(props.lang, 'guestbook.imageTooLarge')
    return
  }
  clearImage(false)
  imagePreview.value = URL.createObjectURL(file)
  imageUploading.value = true
  try {
    imageUrl.value = await uploadImage(file)
  } catch (e) {
    imageError.value = (e as Error).message || t(props.lang, 'guestbook.imageFailed')
    clearImage(false)
  } finally {
    imageUploading.value = false
  }
}

function clearImage(clearError = true) {
  if (imagePreview.value && imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }
  imagePreview.value = ''
  imageUrl.value = ''
  if (clearError) imageError.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

/* ——— 便签墙分列（规避 multicol 对绝对定位后代的布局 bug） ——— */
const colCount = ref(3)
function syncColCount() {
  colCount.value = window.innerWidth >= 1100 ? 3 : window.innerWidth >= 720 ? 2 : 1
}
const noteColumns = computed(() => {
  const cols: Comment[][] = Array.from({ length: colCount.value }, () => [])
  comments.value.forEach((c, i) => cols[i % colCount.value].push(c))
  return cols
})

onMounted(() => {
  syncColCount()
  window.addEventListener('resize', syncColCount, { passive: true })
  // 时间按具体时刻显示，每分钟重算一次，保证跨零点时「今天 / 昨天」正确
  clockTimer = window.setInterval(() => {
    clock.value = Date.now()
  }, 60_000)
  load().then((ok) => {
    // 没有后端时 /ws/comments 的握手必然 404，连上去只会无休止地退避重连
    if (ok) startLive()
  })
})

onBeforeUnmount(() => {
  live?.destroy()
  live = undefined
  window.removeEventListener('resize', syncColCount)
  if (clockTimer !== undefined) window.clearInterval(clockTimer)
  document.removeEventListener('keydown', onZoomKeydown)
  if (imagePreview.value && imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }
})
</script>
<template>
  <section class="scene" aria-label="留言小天地">
    <!-- 留言板主体：一张完整实拍照片，木框与亚麻布面均来自素材 -->
    <div class="board" :class="{ 'is-state': boardInState }">
      <picture>
        <source media="(max-width: 899px)" srcset="/assets/guestbook/board-mobile.webp" />
        <img
          class="board-photo"
          src="/assets/guestbook/board-desk.webp"
          alt=""
          decoding="async"
        />
      </picture>

      <!-- 板面：便签与图钉叠加在照片的布面区域内 -->
      <div class="board-surface">
        <div class="board-scroll">
          <!-- 便签墙 -->
          <div v-if="comments.length" class="notes">
            <ul v-for="(col, ci) in noteColumns" :key="ci" class="note-col">
              <li
                v-for="c in col"
                :id="`note-${c.id}`"
                :key="c.id"
                class="note"
                :class="{
                  'is-pinning': landingId === c.id && mode === 'pinning',
                  'is-slot-hidden': landingId === c.id && mode === 'flying'
                }"
                :style="{
                  '--tilt': tiltFor(c.id),
                  '--paper': paperFor(c.id),
                  '--mark': markFor(c.id),
                  '--note-w': sizeFor(c.id).w,
                  '--note-fs': sizeFor(c.id).fs
                }"
                tabindex="-1"
                @click="openZoom(c, $event)"
              >
                <img class="pin-img" :src="pinSrc(c.id)" alt="" draggable="false" />
                <div class="note-head">
                  <span class="note-name">{{ c.nickname }}</span>
                  <a v-if="c.website" :href="c.website" target="_blank" rel="noopener nofollow" class="note-site" @click.stop><NavArrow name="up-right" variant="line" /></a>
                  <time class="note-when" :datetime="isoAttr(c.createdAt)" :title="fullStamp(c.createdAt)">{{ stamp(c.createdAt) }}</time>
                </div>
                <p class="note-text">{{ c.content }}</p>
                <a v-if="c.imageUrl" :href="c.imageUrl" target="_blank" rel="noopener" class="note-img-link" @click.stop>
                  <img :src="c.imageUrl" alt="" class="note-img" loading="lazy" />
                </a>

                <div class="note-foot">
                  <button type="button" class="reply-btn" @click.stop="startReply(c)">{{ t(lang, 'guestbook.reply') }}</button>
                </div>

                <ul v-if="c.replies?.length" class="mini-notes">
                  <li
                    v-for="r in c.replies"
                    :id="`note-${r.id}`"
                    :key="r.id"
                    class="mini-note"
                    :class="{ 'is-pinning': landingId === r.id && mode === 'pinning' }"
                    :style="{
                      '--tilt': tiltFor(r.id + 5),
                      '--paper': paperFor(r.id + 2),
                      '--mark': markFor(r.id + 2)
                    }"
                    tabindex="-1"
                  >
                    <img class="pin-img mini" :src="pinSrc(r.id + 3)" alt="" draggable="false" />
                    <div class="note-head">
                      <span class="note-name">{{ r.nickname }}</span>
                      <time class="note-when" :datetime="isoAttr(r.createdAt)" :title="fullStamp(r.createdAt)">{{ stamp(r.createdAt) }}</time>
                    </div>
                    <p class="note-text">{{ r.content }}</p>
                    <a v-if="r.imageUrl" :href="r.imageUrl" target="_blank" rel="noopener" class="note-img-link" @click.stop>
                      <img :src="r.imageUrl" alt="" class="note-img" loading="lazy" />
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </div>

          <!-- 加载失败 -->
          <div v-else-if="loadError" class="board-state">
            <p class="state-title">{{ t(lang, 'board.loadError') }}</p>
            <p class="state-hint">{{ loadError }}</p>
            <button type="button" class="ghost-btn" @click="retry">{{ t(lang, 'board.retry') }}</button>
          </div>

          <!-- 后端未接入：静态预览等没有 /api 的环境，不是故障，重试也无济于事 -->
          <div v-else-if="backendOffline" class="board-state is-offline">
            <div class="ghost-note" aria-hidden="true">
              <img class="pin-img" :src="pinSrc(1)" alt="" draggable="false" />
            </div>
            <p class="state-title">{{ t(lang, 'board.offlineTitle') }}</p>
            <p class="state-hint">{{ t(lang, 'board.offlineHint') }}</p>
          </div>

          <!-- 加载中 -->
          <div v-else-if="loading" class="notes" aria-hidden="true">
            <div
              v-for="i in 3"
              :key="i"
              class="note skeleton-note"
              :style="{ '--tilt': tiltFor(i * 11), '--paper': paperFor(i * 7) }"
            >
              <img class="pin-img" :src="pinSrc(i)" alt="" draggable="false" />
              <span class="ghost-line w40" />
              <span class="ghost-line w90" />
              <span class="ghost-line w75" />
              <span class="ghost-line w60" />
            </div>
          </div>

          <!-- 空状态 -->
          <div v-else class="board-state is-empty">
            <div class="ghost-note" aria-hidden="true">
              <img class="pin-img" :src="pinSrc(1)" alt="" draggable="false" />
            </div>
            <p class="state-title">{{ t(lang, 'board.emptyTitle') }}</p>
            <p class="state-hint">{{ t(lang, 'board.emptyHint') }}</p>
            <button type="button" class="write-btn" @click="openEditor">{{ t(lang, 'board.write') }}</button>
          </div>
        </div>

        <!-- 编辑便签：放在板面上的一张纸 -->
        <Transition name="paper">
          <div
            v-if="showEditor"
            ref="editorEl"
            class="note note-editor"
            :class="[`is-${mode}`, { 'is-shaking': shaking, 'has-reply': !!replyTo }]"
            role="form"
            aria-label="写留言"
          >
            <div v-if="replyTo" class="reply-bar">
              <span>{{ t(lang, 'guestbook.replyTo', { name: replyTo.nickname }) }}</span>
              <button
                type="button"
                :disabled="mode === 'submitting' || mode === 'tearing' || mode === 'flying'"
                @click="replyTo = null"
              >
                ✕
              </button>
            </div>

            <!-- 编辑 / 出错：表单 -->
            <template v-if="formVisible">
              <div class="fields">
                <label class="f">
                  <span>{{ t(lang, 'guestbook.name') }}</span>
                  <input v-model="form.nickname" type="text" maxlength="20" autocomplete="nickname" />
                </label>
                <label class="f">
                  <span>{{ t(lang, 'guestbook.email') }}</span>
                  <input v-model="form.email" type="email" autocomplete="email" />
                </label>
              </div>
              <span v-if="fieldErrors.nickname" class="err">{{ fieldErrors.nickname }}</span>
              <span v-else-if="fieldErrors.email" class="err">{{ fieldErrors.email }}</span>

              <label class="f">
                <span>{{ t(lang, 'guestbook.content') }}</span>
                <textarea
                  id="note-content"
                  v-model="form.content"
                  maxlength="1000"
                  rows="4"
                  :placeholder="t(lang, 'board.hint')"
                />
              </label>
              <div class="field-foot">
                <span v-if="fieldErrors.content" class="err">{{ fieldErrors.content }}</span>
                <span class="counter">{{ form.content.length }} / 1000</span>
              </div>

              <div class="attach">
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  class="file-input"
                  @change="onImageChange"
                />
                <button type="button" class="ghost-btn" :disabled="mode === 'submitting'" @click="fileInput?.click()">
                  {{ t(lang, 'guestbook.image') }}
                </button>
                <button type="button" class="ghost-btn" :disabled="mode === 'submitting'" @click="clearDraft()">
                  {{ t(lang, 'board.clear') }}
                </button>
                <span v-if="imageUploading" class="hint">{{ t(lang, 'guestbook.imageUploading') }}</span>
                <span v-if="imageError" class="err">{{ imageError }}</span>
                <span v-if="imagePreview" class="thumb-wrap">
                  <img :src="imagePreview" alt="" class="thumb" />
                  <button type="button" class="thumb-x" :aria-label="t(lang, 'guestbook.imageRemove')" @click="clearImage()">✕</button>
                </span>
              </div>

              <p v-if="submitError" class="err">{{ submitError }}</p>

              <div class="editor-actions">
                <button
                  type="button"
                  class="ghost-btn fold"
                  :disabled="mode === 'submitting'"
                  @click="foldEditor"
                >
                  {{ t(lang, 'board.fold') }}
                </button>
                <button
                  type="button"
                  class="ink-btn"
                  :disabled="mode === 'submitting'"
                  @click="mode = 'confirming'"
                >
                  {{ t(lang, 'board.done') }}
                </button>
              </div>
              <p class="hint">{{ t(lang, 'guestbook.emailHint') }}</p>
            </template>

            <!-- 确认 / 提交中：预览 -->
            <template v-else-if="confirmVisible">
              <div class="preview">
                <p class="preview-name">{{ form.nickname || t(lang, 'guestbook.anonymous') }}</p>
                <p class="preview-text">{{ form.content }}</p>
                <img v-if="imagePreview" :src="imagePreview" alt="" class="thumb preview-img" />
              </div>
              <p v-if="submitError" class="err">{{ submitError }}</p>
              <p class="confirm-hint">
                {{ mode === 'submitting' ? t(lang, 'board.submitting') : t(lang, 'board.confirmHint') }}
              </p>
              <div class="editor-actions">
                <button type="button" class="ghost-btn" :disabled="mode === 'submitting'" @click="toEditing">
                  {{ t(lang, 'board.confirmEdit') }}
                </button>
                <button type="button" class="pin-btn" :disabled="mode === 'submitting'" @click="pinNote">
                  {{ mode === 'submitting' ? t(lang, 'board.submitting') : t(lang, 'board.confirmPin') }}
                </button>
              </div>
            </template>

            <!-- 撕下 / 飞行：呈现为最终便签的样子 -->
            <template v-else>
              <div class="note-head">
                <span class="note-name">{{ form.nickname || t(lang, 'guestbook.anonymous') }}</span>
                <time class="note-when">{{ stamp(new Date()) }}</time>
              </div>
              <p class="note-text">{{ form.content }}</p>
              <img v-if="imagePreview" :src="imagePreview" alt="" class="thumb preview-img" />
            </template>
          </div>
        </Transition>
      </div>
    </div>

    <!-- 板下：只保留计数与写入入口 -->
    <div class="board-foot">
      <p class="board-count">{{ t(lang, 'board.countNotes', { n: total }) }}</p>
      <button v-if="!backendOffline" type="button" class="write-btn" @click="openEditor">{{ t(lang, 'board.write') }}</button>
    </div>
  </section>

  <!-- 放大阅读 -->
  <Teleport to="body">
    <Transition name="zoom">
      <div v-if="zoomNote" class="zoom-layer" role="dialog" aria-modal="true" @click.self="closeZoom">
        <div
          class="zoom-note"
          :style="{
            '--tilt': tiltFor(zoomNote.id),
            '--paper': paperFor(zoomNote.id),
            '--mark': markFor(zoomNote.id)
          }"
          tabindex="-1"
        >
          <img class="pin-img" :src="pinSrc(zoomNote.id)" alt="" draggable="false" />
          <button type="button" class="zoom-close" :aria-label="t(lang, 'board.zoomClose')" @click="closeZoom">✕</button>

          <div class="note-head">
            <span class="note-name">{{ zoomNote.nickname }}</span>
            <a v-if="zoomNote.website" :href="zoomNote.website" target="_blank" rel="noopener nofollow" class="note-site"><NavArrow name="up-right" variant="line" /></a>
            <time class="note-when" :datetime="isoAttr(zoomNote.createdAt)" :title="fullStamp(zoomNote.createdAt)">{{ stamp(zoomNote.createdAt) }}</time>
          </div>
          <p class="zoom-text">{{ zoomNote.content }}</p>
          <a v-if="zoomNote.imageUrl" :href="zoomNote.imageUrl" target="_blank" rel="noopener" class="note-img-link">
            <img :src="zoomNote.imageUrl" alt="" class="note-img" loading="lazy" />
          </a>

          <div class="zoom-foot">
            <button type="button" class="reply-btn" @click="startReply(zoomNote)">
              {{ t(lang, 'guestbook.reply') }}
            </button>
          </div>

          <ul v-if="zoomNote.replies?.length" class="mini-notes">
            <li
              v-for="r in zoomNote.replies"
              :key="r.id"
              class="mini-note"
              :style="{ '--tilt': tiltFor(r.id + 5), '--paper': paperFor(r.id + 2), '--mark': markFor(r.id + 2) }"
            >
              <div class="note-head">
                <span class="note-name">{{ r.nickname }}</span>
                <time class="note-when" :datetime="isoAttr(r.createdAt)" :title="fullStamp(r.createdAt)">{{ stamp(r.createdAt) }}</time>
              </div>
              <p class="note-text">{{ r.content }}</p>
            </li>
          </ul>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ============================================================
   写实极简：一块实拍留言板 + 真实纸便签。
   所有木质、布面、墙面质感都来自照片本身，不再用渐变拼接。
   场景色板固定为浅色，不随站点主题切换。
   ============================================================ */
/* 纸面色板同时挂在 .scene 与 .zoom-layer 上：
   放大层经 Teleport 到 body，脱离 .scene 作用域，若只在此处定义，
   Teleport 内 var(--ink) 等会失效并回退到继承的浅色文字，造成放大后内容不可读。 */
.scene,
.zoom-layer {
  --ink: #4a4139;
  --ink-soft: #8b8175;
  --ink-faint: #a99e90;
  --paper: #fbfaf6;
  --hair: rgba(74, 65, 57, 0.14);
  --hair-soft: rgba(74, 65, 57, 0.08);
  --accent: #7a5c3c;
  color-scheme: light;
}

.scene {
  /* 布面安全区：top right bottom left，按素材木框内沿 + 等距留白标定 */
  --surface: 17.3% 16.3% 13.3% 16.5%;

  position: relative;
  margin-top: 44px;
}

.board {
  position: relative;
  box-shadow: 0 26px 60px -46px rgba(46, 36, 24, 0.5);
}

.board-photo {
  display: block;
  width: 100%;
  height: auto;
  /* 两套素材比例不同，按断点占位，避免切换时布局跳动 */
  aspect-ratio: 1294 / 923;
  object-fit: cover;
  border-radius: 2px;
  /* 只让最外圈墙面淡出，木框（11.5% 起）不受影响 */
  mask-image:
    linear-gradient(to right, transparent 0, #000 3.8%, #000 96.2%, transparent 100%),
    linear-gradient(to bottom, transparent 0, #000 3.8%, #000 96.2%, transparent 100%);
  mask-composite: intersect;
  -webkit-mask-composite: source-in;
}

/* 布面区域：便签只在这里流动 */
.board-surface {
  position: absolute;
  inset: var(--surface);
}

.board-scroll {
  position: absolute;
  inset: 0;
  padding: 24px 2.4% 26px;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-width: none;
  /* 滚动途中被板沿截断的便签，用极短渐隐收口 */
  mask-image: linear-gradient(to bottom, #000 calc(100% - 18px), transparent 100%);
}

.board-scroll::-webkit-scrollbar {
  display: none;
}

/* ========= 便签 ========= */
.note {
  position: relative;
  width: var(--note-w, 100%);
  margin-inline: auto;
  padding: 23px 16px 14px;
  border-radius: 2px;
  background-color: var(--paper, #fbfaf6);
  background-image: url('/assets/guestbook/paper-white.webp');
  background-size: cover;
  background-position: center;
  background-blend-mode: multiply;
  color: var(--ink);
  font-size: var(--note-fs, 13px);
  line-height: 1.75;
  box-shadow:
    inset 0 0 0 1px rgba(92, 72, 50, 0.045),
    0 1px 2px rgba(52, 38, 22, 0.14),
    0 4px 9px -3px rgba(52, 38, 22, 0.18),
    0 14px 24px -16px rgba(52, 38, 22, 0.32);
  transform: rotate(var(--tilt, 0deg));
  cursor: zoom-in;
  transition: transform 220ms var(--ease), box-shadow 220ms var(--ease);
}

.note:hover {
  transform: rotate(calc(var(--tilt, 0deg) * 0.35)) translateY(-3px);
  box-shadow:
    0 2px 4px rgba(52, 38, 22, 0.12),
    0 12px 20px -8px rgba(52, 38, 22, 0.22),
    0 26px 42px -24px rgba(52, 38, 22, 0.34);
  z-index: 3;
}

.note:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

/* 纸角微微翘起 */
.note::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  width: 14px;
  height: 14px;
  border-radius: 0 0 2px 0;
  background: linear-gradient(315deg, rgba(120, 100, 76, 0.07), transparent 55%);
  pointer-events: none;
}

.pin-img {
  position: absolute;
  top: -15px;
  left: 50%;
  width: 30px;
  height: 30px;
  margin-left: -15px;
  object-fit: contain;
  filter: drop-shadow(0 1px 1.5px rgba(50, 38, 24, 0.3));
  pointer-events: none;
  user-select: none;
  z-index: 2;
}

.pin-img.mini {
  top: -10px;
  width: 20px;
  height: 20px;
  margin-left: -10px;
}

.note-head {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin-bottom: 7px;
}

.note-name {
  font-size: 0.95em;
  font-weight: 600;
  letter-spacing: 0.01em;
  padding: 0 1px;
  background: linear-gradient(transparent 58%, var(--mark, rgba(186, 168, 140, 0.2)) 58%);
}

.note-site {
  font-size: var(--fs-xs);
  color: var(--ink-soft);
}

.note-site:hover {
  color: var(--accent);
}

.note-when {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.02em;
  color: var(--ink-faint);
  white-space: nowrap;
}

.note-text {
  font-size: 1em;
  line-height: 1.78;
  white-space: pre-wrap;
  word-break: break-word;
}

.note-img-link {
  display: inline-block;
  margin-top: 8px;
}

.note-img {
  display: block;
  max-width: min(240px, 100%);
  max-height: 170px;
  border-radius: 1px;
  box-shadow: 0 1px 3px rgba(58, 44, 28, 0.25);
}

.note-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 6px;
}

.reply-btn {
  font-size: var(--fs-xs);
  color: var(--ink-faint);
  border-bottom: 1px solid transparent;
  padding-bottom: 1px;
  transition: color 160ms linear, border-color 160ms linear;
}

.reply-btn:hover {
  color: var(--accent);
  border-bottom-color: currentColor;
}

/* 回复：叠在主便签下的小纸片 */
.mini-notes {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mini-note {
  position: relative;
  padding: 18px 11px 9px;
  border-radius: 2px;
  background-color: var(--paper, #fbfaf6);
  background-image: url('/assets/guestbook/paper-white.webp');
  background-size: cover;
  background-position: center;
  background-blend-mode: multiply;
  color: var(--ink);
  box-shadow:
    0 1px 1px rgba(58, 44, 28, 0.1),
    0 2px 6px -2px rgba(58, 44, 28, 0.14);
  transform: rotate(var(--tilt, 0deg));
}

.mini-note .note-text {
  font-size: 12px;
  line-height: 1.7;
}

/* ========= 编辑便签 ========= */
.note-editor {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(520px, calc(100% - 24px));
  max-height: calc(100% + 26px);
  margin: 0;
  padding: 22px 20px 16px;
  border-radius: 2px;
  background-color: var(--paper);
  background-image: url('/assets/guestbook/paper-white.webp');
  background-size: cover;
  background-position: center;
  background-blend-mode: multiply;
  color: var(--ink);
  font-size: 13px;
  line-height: 1.7;
  overflow-y: auto;
  cursor: default;
  transform: translate(-50%, -50%) rotate(-0.5deg);
  box-shadow:
    0 2px 4px rgba(58, 44, 28, 0.1),
    0 18px 40px -12px rgba(58, 44, 28, 0.28),
    0 44px 76px -34px rgba(58, 44, 28, 0.34);
  z-index: 20;
  scrollbar-width: thin;
}

.note-editor:hover {
  transform: translate(-50%, -50%) rotate(-0.5deg);
}

.fields {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 10px 16px;
  margin-bottom: 10px;
}

.f {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.f > span {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.07em;
  color: var(--ink-soft);
}

.note-editor input,
.note-editor textarea {
  width: 100%;
  font: inherit;
  font-size: 13px;
  color: var(--ink);
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--hair);
  padding: 5px 1px;
  transition: border-color 160ms linear;
}

.note-editor textarea {
  resize: vertical;
  min-height: 92px;
  line-height: 23px;
  border-bottom-style: solid;
}

.note-editor input:focus,
.note-editor textarea:focus {
  outline: none;
  border-bottom-color: var(--accent);
}

.note-editor input::placeholder,
.note-editor textarea::placeholder {
  color: rgba(169, 158, 144, 0.75);
}

.field-foot {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 3px;
}

.counter {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--ink-soft);
}

.err {
  font-size: var(--fs-xs);
  color: #9a4f33;
}

.hint {
  font-size: var(--fs-xs);
  color: var(--ink-faint);
}

.attach {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0 2px;
}

.file-input {
  display: none;
}

.ghost-btn {
  padding: 6px 12px;
  font-size: 12px;
  color: var(--ink);
  border: 1px solid var(--hair);
  border-radius: 2px;
  background: transparent;
  transition: border-color 160ms linear, background-color 160ms linear, transform 160ms var(--ease);
}

.ghost-btn:hover:not(:disabled) {
  border-color: var(--ink-soft);
  background: rgba(74, 65, 57, 0.035);
}

.ghost-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.ghost-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.thumb-wrap {
  position: relative;
  display: inline-flex;
}

.thumb {
  width: 46px;
  height: 46px;
  object-fit: cover;
  border-radius: 1px;
  box-shadow: 0 1px 3px rgba(58, 44, 28, 0.22);
}

.thumb-x {
  position: absolute;
  top: -7px;
  right: -7px;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: #5c4a38;
  color: #fbfaf6;
  font-size: var(--fs-xs);
  display: grid;
  place-items: center;
}

.editor-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 9px;
  margin-top: 14px;
}

.ink-btn {
  padding: 8px 18px;
  border-radius: 2px;
  background: #4b4238;
  color: #fbfaf6;
  font-size: 12.5px;
  letter-spacing: 0.02em;
  transition: background-color 160ms linear, transform 160ms var(--ease);
}

.ink-btn:hover:not(:disabled) {
  background: #3b332b;
}

.pin-btn {
  padding: 8px 18px;
  border-radius: 2px;
  background: #6b5238;
  color: #fbfaf6;
  font-size: 12.5px;
  letter-spacing: 0.02em;
  box-shadow: 0 2px 5px rgba(58, 44, 28, 0.24);
  transition: background-color 160ms linear, transform 160ms var(--ease);
}

.pin-btn:hover:not(:disabled) {
  background: #5b452f;
}

.pin-btn:disabled,
.ink-btn:disabled {
  opacity: 0.6;
  cursor: wait;
  transform: none;
}

.reply-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding: 6px 10px;
  border-left: 2px solid var(--accent);
  background: rgba(122, 92, 60, 0.06);
  font-size: var(--fs-xs);
  color: var(--ink-soft);
}

.reply-bar button {
  margin-left: auto;
  color: var(--ink-faint);
  font-size: var(--fs-xs);
}

.reply-bar button:hover {
  color: var(--accent);
}

.preview {
  min-height: 70px;
}

.preview-name {
  width: fit-content;
  margin-bottom: 6px;
  padding: 0 1px;
  font-size: 13px;
  font-weight: 600;
  background: linear-gradient(transparent 58%, var(--mark, rgba(186, 168, 140, 0.2)) 58%);
}

.preview-text {
  font-size: 13.5px;
  line-height: 1.78;
  white-space: pre-wrap;
  word-break: break-word;
}

.preview-img {
  margin-top: 8px;
}

.confirm-hint {
  margin-top: 12px;
  font-size: var(--fs-xs);
  color: var(--ink-faint);
}

/* ========= 便签墙布局 ========= */
.notes {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.note-col {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.skeleton-note {
  pointer-events: none;
}

.ghost-line {
  display: block;
  height: 9px;
  margin: 12px 2px 0;
  border-radius: 1px;
  background: rgba(74, 65, 57, 0.1);
  animation: skeleton-pulse 1.6s ease-in-out infinite;
}

.ghost-line.w40 { width: 40%; }
.ghost-line.w60 { width: 60%; }
.ghost-line.w75 { width: 75%; }
.ghost-line.w90 { width: 90%; }

@keyframes skeleton-pulse {
  50% { opacity: 0.45; }
}

/* ========= 空 / 错误状态 ========= */
.board-state {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
  color: var(--ink);
}

.board-state .ghost-btn,
.board-state .write-btn {
  margin-top: 12px;
}

.ghost-note {
  position: relative;
  width: 200px;
  height: 154px;
  margin-bottom: 22px;
  border-radius: 2px;
  background-color: #fbfaf6;
  background-image: url('/assets/guestbook/paper-white.webp');
  background-size: cover;
  background-position: center;
  background-blend-mode: multiply;
  box-shadow:
    0 1px 1px rgba(58, 44, 28, 0.1),
    0 4px 10px -4px rgba(58, 44, 28, 0.16),
    0 16px 26px -18px rgba(58, 44, 28, 0.28);
  transform: rotate(-1.4deg);
}

.state-title {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.state-hint {
  font-size: 12px;
  color: var(--ink-soft);
}

/* ========= 板下操作区 ========= */
.board-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 22px;
  padding: 0 2px;
}

.board-count {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.write-btn {
  display: inline-flex;
  align-items: center;
  padding: 7px 15px;
  font-size: 12px;
  letter-spacing: 0.03em;
  color: var(--text-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 2px;
  background: transparent;
  transition: color 180ms linear, border-color 180ms linear, background-color 180ms linear;
}

.write-btn:hover {
  color: var(--text-primary);
  border-color: var(--text-muted);
  background: var(--glass-soft);
}

/* ============================================================
   动画：全部由 CSS 控制便签位置、倾角与状态
   ============================================================ */
.paper-enter-active {
  animation: note-unfold 420ms var(--ease);
}

.paper-leave-active {
  animation: note-fold 220ms ease-in;
}

@keyframes note-unfold {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(-3deg) scale(0.96);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(-0.5deg) scale(1);
  }
}

@keyframes note-fold {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(-0.5deg) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(1.5deg) scale(0.97);
  }
}

.is-tearing {
  animation: note-tear 640ms ease-in-out both;
  pointer-events: none;
}

@keyframes note-tear {
  0% {
    transform: translate(-50%, -50%) rotate(-0.5deg);
    box-shadow: 0 2px 4px rgba(58, 44, 28, 0.1), 0 18px 40px -12px rgba(58, 44, 28, 0.28);
  }
  16% {
    transform: translate(-50%, -50%) rotate(-2.2deg) translateY(-3px);
  }
  34% {
    transform: translate(-50%, -50%) rotate(1.6deg) translateY(-1px);
  }
  52% {
    transform: translate(-50%, -50%) rotate(-2.6deg) translateY(-6px);
  }
  100% {
    transform: translate(-50%, -50%) rotate(-3deg) translateY(-14px) scale(1.02);
    box-shadow: 0 30px 56px -18px rgba(58, 44, 28, 0.4);
  }
}

.is-flying {
  pointer-events: none;
}

.is-pinning {
  animation: note-settle 440ms var(--ease) both;
}

@keyframes note-settle {
  0% {
    transform: rotate(var(--tilt, 0deg)) scale(1.04);
    box-shadow: 0 14px 26px -10px rgba(58, 44, 28, 0.32);
  }
  55% {
    transform: rotate(calc(var(--tilt, 0deg) - 0.8deg)) scale(0.988);
  }
  100% {
    transform: rotate(var(--tilt, 0deg)) scale(1);
    box-shadow:
      0 1px 1px rgba(58, 44, 28, 0.1),
      0 3px 8px -3px rgba(58, 44, 28, 0.16),
      0 12px 22px -16px rgba(58, 44, 28, 0.3);
  }
}

.is-pinning .pin-img {
  animation: pin-drop 380ms 60ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes pin-drop {
  0% {
    opacity: 0;
    transform: translateY(-12px) scale(1.3);
  }
  62% {
    opacity: 1;
    transform: translateY(-1px) scale(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

.is-shaking {
  animation: note-shake 440ms ease-in-out both;
}

@keyframes note-shake {
  22% {
    transform: translate(-50%, -50%) rotate(-2deg) translateX(-4px);
  }
  48% {
    transform: translate(-50%, -50%) rotate(1.6deg) translateX(3px);
  }
  74% {
    transform: translate(-50%, -50%) rotate(-1.2deg) translateX(-2px);
  }
  100% {
    transform: translate(-50%, -50%) rotate(-0.5deg);
  }
}

.is-slot-hidden {
  visibility: hidden;
}

/* ========= 放大阅读 ========= */
.zoom-layer {
  position: fixed;
  inset: 0;
  z-index: 400;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(38, 31, 23, 0.42);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.zoom-note {
  position: relative;
  width: min(520px, 94vw);
  max-height: 86vh;
  overflow-y: auto;
  padding: 34px 22px 16px;
  border-radius: 2px;
  background-color: var(--paper, #fbfaf6);
  background-image: url('/assets/guestbook/paper-white.webp');
  background-size: cover;
  background-position: center;
  background-blend-mode: multiply;
  color: var(--ink);
  font-size: 14.5px;
  box-shadow:
    0 4px 10px rgba(40, 30, 20, 0.18),
    0 40px 90px -24px rgba(30, 22, 12, 0.55);
  transform: rotate(calc(var(--tilt, 0deg) * 0.5));
}

.zoom-note .pin-img {
  top: 8px;
}

.zoom-note:focus-visible {
  outline: none;
  box-shadow:
    0 4px 10px rgba(40, 30, 20, 0.18),
    0 40px 90px -24px rgba(30, 22, 12, 0.55),
    0 0 0 2px rgba(251, 250, 246, 0.9);
}

.zoom-text {
  font-size: 15px;
  line-height: 1.85;
  white-space: pre-wrap;
  word-break: break-word;
}

.zoom-close {
  position: absolute;
  top: 10px;
  right: 11px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(74, 65, 57, 0.06);
  color: var(--ink-faint);
  font-size: 12px;
  display: grid;
  place-items: center;
  transition: background-color 160ms linear, color 160ms linear;
}

.zoom-close:hover {
  background: rgba(74, 65, 57, 0.12);
  color: var(--ink);
}

.zoom-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.zoom-enter-active,
.zoom-leave-active {
  transition: opacity 200ms ease;
}

.zoom-enter-active .zoom-note,
.zoom-leave-active .zoom-note {
  transition: transform 240ms var(--ease);
}

.zoom-enter-from,
.zoom-leave-to {
  opacity: 0;
}

.zoom-enter-from .zoom-note,
.zoom-leave-to .zoom-note {
  transform: rotate(calc(var(--tilt, 0deg) * 0.5)) scale(0.94);
}

/* ========= 响应式 ========= */
@media (max-width: 899px) {
  .scene {
    /* 收紧到木框内沿附近，尽量放大布面可用区（实测内沿约 12%/10%/11%/9%）。
       留出约 0.5% 余量避免便签压到木框，视觉上更接近桌面端的大板面。 */
    --surface: 12.4% 10.2% 11.6% 9.4%;
    margin-top: 32px;
  }

  .board-photo {
    aspect-ratio: 758 / 1044;
  }

  .board-scroll {
    padding: 16px 3% 18px;
  }

  .notes {
    gap: 14px;
  }

  .note-col {
    gap: 16px;
  }

  /* 桌面字号为 13px；移动端对齐该尺寸，只压缩内边距保持紧凑 */
  .note {
    padding: 20px 12px 11px;
    font-size: 13px;
  }

  .note-when {
    font-size: var(--fs-xs);
  }

  .board-foot {
    margin-top: 16px;
  }

  /* 放大阅读：贴近桌面端的大尺寸卡片，宽度与字号都上调 */
  .zoom-layer {
    padding: 12px;
  }

  .zoom-note {
    width: min(560px, calc(100vw - 24px));
    max-height: 90vh;
    padding: 30px 18px 16px;
    font-size: 15px;
  }

  .zoom-text {
    font-size: 16px;
  }
}

@media (max-width: 639px) {
  .board.is-state .board-photo {
    aspect-ratio: 16 / 9;
  }

  .board-scroll {
    padding: 14px 2.5% 16px;
  }

  .note-editor {
    width: calc(100% - 12px);
    max-height: calc(100% + 18px);
    padding: 16px 13px 12px;
    font-size: 12.5px;
  }

  .note-editor input,
  .note-editor textarea {
    font-size: 12.5px;
  }

  .note-editor textarea {
    min-height: 74px;
    line-height: 21px;
  }

  .fields {
    grid-template-columns: 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }

  .editor-actions {
    flex-wrap: wrap;
    margin-top: 10px;
  }

  .attach {
    margin: 8px 0 0;
  }

  .zoom-layer {
    padding: 10px;
  }

  .zoom-note {
    width: calc(100vw - 20px);
    padding: 28px 16px 14px;
  }

  .board-count {
    font-size: var(--fs-xs);
  }
}

/* 降级：偏好减少动态 */
@media (prefers-reduced-motion: reduce) {
  .note,
  .mini-note,
  .note-editor,
  .write-btn,
  .ghost-note,
  .skeleton-note,
  .zoom-note,
  .pin-img {
    animation: none !important;
    transition: none !important;
  }
}
</style>
