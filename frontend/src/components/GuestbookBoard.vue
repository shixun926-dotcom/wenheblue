<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { fetchComments, postComment, uploadImage } from '../lib/api'
import { t } from '../lib/i18n'
import type { Comment, Lang } from '../lib/types'

const props = defineProps<{ lang: Lang }>()

/**
 * 留言小天地：蓝天绿地场景 + 3D 立板 + 便签墙。
 * 状态机：
 * closed → editing → confirming → submitting
 *   → tearing（撕下）→ flying（飞向格位）→ pinning（图钉固定）→ completed
 *   ↳ submitting 失败 → error（保留内容，可重试）
 * 墙上便签默认虚化（远看），点击后放大阅读原文。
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

/* 图片上传（与文章评论共用接口） */
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const imageUrl = ref('')
const imagePreview = ref('')
const imageUploading = ref(false)
const imageError = ref('')

const showEditor = computed(() => mode.value !== 'closed' && mode.value !== 'pinning' && mode.value !== 'completed')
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

/** 纸色：底色 + 黄 / 粉 / 蓝 */
const PAPERS = ['#FFF4D8', '#F8E6A0', '#F4D2D0', '#D7EAF3']
function paperFor(id: number): string {
  return PAPERS[Math.abs(id) % PAPERS.length]
}

/** 昵称下的荧光标记 */
const MARKS = [
  'rgba(226, 168, 86, 0.5)',
  'rgba(196, 120, 110, 0.42)',
  'rgba(126, 168, 120, 0.42)',
  'rgba(120, 150, 196, 0.42)'
]
function markFor(id: number): string {
  return MARKS[(Math.abs(id) * 13) % MARKS.length]
}

/** 图钉四色：红 / 蓝 / 黄 / 绿 */
const PINS = [
  { hi: '#ff9d8a', mid: '#c0392b', dark: '#7e1f14' },
  { hi: '#7cc0ea', mid: '#2f7fb8', dark: '#1c4e75' },
  { hi: '#ffd977', mid: '#d9a62e', dark: '#8a6414' },
  { hi: '#8fd494', mid: '#4e9e57', dark: '#2c5e33' }
]
function pinFor(id: number): { hi: string; mid: string; dark: string } {
  return PINS[(Math.abs(id) * 7) % PINS.length]
}

/** 便签大小随机：宽度抖动 + 字号微调，远看参差错落 */
function sizeFor(id: number): { w: string; fs: string } {
  const h = Math.abs(id) * 17
  const jitters = [0, 22, 44, 66]
  const sizes = ['13px', '13.5px', '14px', '14.5px']
  return {
    w: `calc(100% - ${jitters[h % 4]}px)`,
    fs: sizes[(h >> 2) % 4]
  }
}

function relative(iso: string): string {
  const time = new Date(iso.replace(' ', 'T')).getTime()
  if (Number.isNaN(time)) return ''
  const diff = Date.now() - time
  const minutes = Math.round(diff / 60000)
  const formatter = new Intl.RelativeTimeFormat(props.lang === 'en' ? 'en' : 'zh-CN', {
    numeric: 'auto'
  })
  if (Math.abs(minutes) < 60) return formatter.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return formatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 30) return formatter.format(-days, 'day')
  return iso.slice(0, 10)
}

/* ——— 加载 ——— */
async function load() {
  if (loading.value) return
  loading.value = true
  loadError.value = ''
  try {
    comments.value = await fetchComments('guestbook', props.lang, 50)
  } catch (e) {
    loadError.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function retry() {
  loadError.value = ''
  load()
}

/* ——— 编辑器开合 ——— */
async function openEditor() {
  if (mode.value !== 'closed') return
  mode.value = 'editing'
  await nextTick()
  document.getElementById('note-content')?.focus()
  // 编辑便签悬浮在板面上方；从小桌子发起时把它滚进视野
  editorEl.value?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' })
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
  zoomNote.value = null
  replyTo.value = comment
  if (mode.value === 'closed') mode.value = 'editing'
  nextTick(() => {
    document.getElementById('note-content')?.focus()
    editorEl.value?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' })
  })
}

/* ——— 放大阅读（墙上便签远看虚化，点击看原文） ——— */
function openZoom(comment: Comment, ev: Event) {
  zoomReturnFocus = ev.currentTarget instanceof HTMLElement ? ev.currentTarget : null
  zoomNote.value = comment
  document.addEventListener('keydown', onZoomKeydown)
  nextTick(() => document.querySelector<HTMLElement>('.zoom-note')?.focus())
}

function closeZoom() {
  zoomNote.value = null
  document.removeEventListener('keydown', onZoomKeydown)
  zoomReturnFocus?.focus({ preventScroll: true })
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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) fieldErrors.email = en ? 'Invalid email' : '邮箱格式不正确'
  if (form.content.trim().length < 5) fieldErrors.content = t(props.lang, 'board.contentErr')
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
    const isPending = result.status === 'pending' || !result.comment
    const comment: Comment =
      result.comment ??
      {
        id: -Date.now(),
        pageKey: 'guestbook',
        nickname: form.nickname.trim(),
        content: form.content.trim(),
        imageUrl: imageUrl.value || undefined,
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        status: 'pending',
        lang: props.lang
      }
    await runTearFlyPin(comment)
  } catch (e) {
    // 提交失败：保留便签内容，恢复可编辑并给出明确错误
    submitError.value = (e as Error).message
    mode.value = 'error'
    shaking.value = true
    window.setTimeout(() => (shaking.value = false), 480)
  }
}

/** 把便签写进留言数据（真实便签先以隐藏格位占位，飞行结束后揭示） */
function insertComment(comment: Comment) {
  const parent = replyTo.value
  if (parent) {
    const target = comments.value.find((c) => c.id === parent.id)
    if (target) target.replies = [...(target.replies || []), comment]
    else comments.value.unshift(comment)
  } else {
    comments.value.unshift(comment)
  }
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
  load()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncColCount)
  document.removeEventListener('keydown', onZoomKeydown)
  if (imagePreview.value && imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }
})
</script>

<template>
  <section class="scene" aria-label="留言小天地">
    <!-- 蓝天绿地场景层 -->
    <div class="scene-sky" aria-hidden="true" />
    <div class="scene-sun" aria-hidden="true" />
    <div class="scene-clouds" aria-hidden="true" />
    <div class="scene-hill hill-a" aria-hidden="true" />
    <div class="scene-hill hill-b" aria-hidden="true" />
    <div class="scene-ground" aria-hidden="true" />

    <!-- 3D 立板 -->
    <div class="board-3d">
      <div class="board">
        <header class="board-head">
          <div class="wall-sign">
            <p class="sign-title">{{ t(lang, 'board.wallTitle') }}</p>
            <p class="sign-desc">{{ t(lang, 'board.wallDesc') }}</p>
          </div>
          <span class="board-count">{{ t(lang, 'board.countNotes', { n: total }) }}</span>
        </header>

        <div class="board-body" :class="{ 'has-editor': showEditor }">
          <!-- 编辑便签：悬浮于板面之上 -->
          <Transition name="paper">
            <div
              v-if="showEditor"
              ref="editorEl"
              class="note note-editor"
              :class="[`is-${mode}`, { 'is-shaking': shaking, 'has-reply': !!replyTo }]"
              role="form"
              aria-label="写留言"
            >
              <span class="torn-edge" aria-hidden="true" />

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
                    :placeholder="t(lang, 'guestbook.content')"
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
                    📷 {{ t(lang, 'guestbook.image') }}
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
                    📌 {{ mode === 'submitting' ? t(lang, 'board.submitting') : t(lang, 'board.confirmPin') }}
                  </button>
                </div>
              </template>

              <!-- 撕下 / 飞行：呈现为最终便签的样子 -->
              <template v-else>
                <div class="note-head">
                  <span class="note-name">{{ form.nickname || t(lang, 'guestbook.anonymous') }}</span>
                  <time class="note-when">{{ relative(new Date().toISOString().slice(0, 19).replace('T', ' ')) }}</time>
                </div>
                <p class="note-text">{{ form.content }}</p>
                <img v-if="imagePreview" :src="imagePreview" alt="" class="thumb preview-img" />
              </template>
            </div>
          </Transition>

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
                  'is-slot-hidden': landingId === c.id && mode === 'flying',
                  'is-pending': c.status === 'pending'
                }"
                :style="{
                  '--tilt': tiltFor(c.id),
                  '--paper': paperFor(c.id),
                  '--mark': markFor(c.id),
                  '--pin-hi': pinFor(c.id).hi,
                  '--pin-mid': pinFor(c.id).mid,
                  '--pin-dark': pinFor(c.id).dark,
                  '--note-w': sizeFor(c.id).w,
                  '--note-fs': sizeFor(c.id).fs
                }"
                tabindex="-1"
                @click="openZoom(c, $event)"
              >
                <span class="pin" aria-hidden="true" />
                <span v-if="c.status === 'pending'" class="tape">{{ t(lang, 'board.pendingTag') }}</span>

                <div class="note-head">
                  <span class="note-name">{{ c.nickname }}</span>
                  <a v-if="c.website" :href="c.website" target="_blank" rel="noopener nofollow" class="note-site" @click.stop>↗</a>
                  <time class="note-when" :datetime="c.createdAt">{{ relative(c.createdAt) }}</time>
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
                      '--pin-hi': pinFor(r.id + 3).hi,
                      '--pin-mid': pinFor(r.id + 3).mid,
                      '--pin-dark': pinFor(r.id + 3).dark
                    }"
                    tabindex="-1"
                  >
                    <span class="pin mini" aria-hidden="true" />
                    <div class="note-head">
                      <span class="note-name">{{ r.nickname }}</span>
                      <time class="note-when" :datetime="r.createdAt">{{ relative(r.createdAt) }}</time>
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
          <div v-else-if="loadError" class="error-state">
            <p class="error-title">{{ t(lang, 'board.loadError') }}</p>
            <p class="hint">{{ loadError }}</p>
            <button type="button" class="write-btn" @click="retry">{{ t(lang, 'board.retry') }}</button>
          </div>

          <!-- 加载中 -->
          <div v-else-if="loading" class="loading-notes" aria-hidden="true">
            <div
              v-for="i in 3"
              :key="i"
              class="note skeleton-note"
              :style="{ '--tilt': tiltFor(i * 11), '--paper': paperFor(i * 7) }"
            >
              <span class="pin" />
              <span class="ghost-line w40" />
              <span class="ghost-line w90" />
              <span class="ghost-line w75" />
              <span class="ghost-line w60" />
            </div>
          </div>

          <!-- 空状态 -->
          <div v-else class="empty-state">
            <div class="ghost-note" aria-hidden="true">
              <span class="pin" />
              <span class="ghost-line w60" />
              <span class="ghost-line w90" />
              <span class="ghost-line w75" />
            </div>
            <p class="empty-title">{{ t(lang, 'board.emptyTitle') }}</p>
            <p class="empty-hint">{{ t(lang, 'board.emptyHint') }}</p>
            <button type="button" class="write-btn big" @click="openEditor">✎ {{ t(lang, 'board.write') }}</button>
          </div>
        </div>
      </div>

      <!-- 板腿与落地投影 -->
      <div class="board-legs" aria-hidden="true">
        <i class="leg leg-l" />
        <i class="leg leg-r" />
        <i class="ground-shadow" />
      </div>
    </div>

    <!-- 小桌子：空白便签 + 提示语，点它开始写 -->
    <button type="button" class="desk" :aria-label="`${t(lang, 'board.hint')} — ${t(lang, 'board.write')}`" @click="openEditor">
      <span class="desk-hint">
        <i class="hint-pin" aria-hidden="true" />
        {{ t(lang, 'board.hint') }}
      </span>
      <span class="desk-top">
        <i class="blank-note bn-a" aria-hidden="true" />
        <i class="blank-note bn-b" aria-hidden="true" />
        <i class="blank-note bn-c" aria-hidden="true" />
        <i class="pencil" aria-hidden="true" />
      </span>
      <span class="desk-legs" aria-hidden="true">
        <i class="desk-leg" />
        <i class="desk-leg" />
      </span>
      <i class="desk-shadow" aria-hidden="true" />
    </button>
  </section>

  <!-- 放大阅读：墙上便签远看虚化，点击看原文 -->
  <Teleport to="body">
    <Transition name="zoom">
      <div v-if="zoomNote" class="zoom-layer" role="dialog" aria-modal="true" @click.self="closeZoom">
        <div
          class="zoom-note"
          :style="{
            '--tilt': tiltFor(zoomNote.id),
            '--paper': paperFor(zoomNote.id),
            '--mark': markFor(zoomNote.id),
            '--pin-hi': pinFor(zoomNote.id).hi,
            '--pin-mid': pinFor(zoomNote.id).mid,
            '--pin-dark': pinFor(zoomNote.id).dark
          }"
          tabindex="-1"
        >
          <span class="pin" aria-hidden="true" />
          <button type="button" class="zoom-close" :aria-label="t(lang, 'board.zoomClose')" @click="closeZoom">✕</button>

          <div class="note-head">
            <span class="note-name">{{ zoomNote.nickname }}</span>
            <a v-if="zoomNote.website" :href="zoomNote.website" target="_blank" rel="noopener nofollow" class="note-site">↗</a>
            <time class="note-when" :datetime="zoomNote.createdAt">{{ relative(zoomNote.createdAt) }}</time>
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
              :style="{ '--tilt': tiltFor(r.id + 5), '--paper': paperFor(r.id + 2) }"
            >
              <div class="note-head">
                <span class="note-name">{{ r.nickname }}</span>
                <time class="note-when" :datetime="r.createdAt">{{ relative(r.createdAt) }}</time>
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
   场景独立主题：天空 / 草地 / 原木 / 便签纸，全部本地变量，
   color-scheme: light，不随站点主题切换。
   ============================================================ */
.scene {
  --board-bg: #f3ebdd;
  --wood: #b7875d;
  --wood-dark: #805537;
  --wood-light: #d6b38a;
  --paper-base: #fff4d8;
  --ink: #554334;
  --ink-soft: #8d745c;
  --line: rgba(85, 67, 52, 0.14);
  --sky-a: #9ecdf0;
  --sky-b: #d3e9fa;
  --grass-a: #a3c97c;
  --grass-b: #79a851;
  color-scheme: light;

  position: relative;
  margin-top: 44px;
  border-radius: 28px;
  overflow: hidden;
  min-height: 1240px;
  box-shadow:
    inset 0 0 0 1px rgba(56, 34, 14, 0.35),
    inset 0 -4px 18px rgba(0, 0, 0, 0.18),
    0 34px 80px -30px rgba(46, 28, 10, 0.55);
}

/* 蓝天 */
.scene-sky {
  position: absolute;
  inset: 0 0 38% 0;
  background: linear-gradient(180deg, var(--sky-a) 0%, var(--sky-b) 78%, #e4f1d9 100%);
}

/* 太阳 */
.scene-sun {
  position: absolute;
  top: 34px;
  right: 60px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 246, 200, 0.95) 0 34px, rgba(255, 240, 170, 0.35) 70px, transparent 105px);
  filter: blur(1px);
}

/* 云：缓慢飘移 */
.scene-clouds {
  position: absolute;
  inset: 0 0 45% 0;
  pointer-events: none;
  background-image:
    radial-gradient(46px 20px at 20% 30%, rgba(255, 255, 255, 0.9) 0 60%, transparent 75%),
    radial-gradient(60px 24px at 24% 33%, rgba(255, 255, 255, 0.85) 0 55%, transparent 75%),
    radial-gradient(40px 18px at 68% 18%, rgba(255, 255, 255, 0.85) 0 60%, transparent 75%),
    radial-gradient(52px 20px at 72% 21%, rgba(255, 255, 255, 0.8) 0 55%, transparent 75%),
    radial-gradient(36px 16px at 46% 12%, rgba(255, 255, 255, 0.75) 0 60%, transparent 78%);
  filter: blur(1px);
  animation: clouds-drift 120s ease-in-out infinite alternate;
}

@keyframes clouds-drift {
  from {
    transform: translateX(-24px);
  }
  to {
    transform: translateX(30px);
  }
}

/* 远山 */
.scene-hill {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.hill-a {
  left: -6%;
  right: 42%;
  top: 52%;
  height: 220px;
  background: radial-gradient(ellipse at 50% 100%, rgba(126, 168, 96, 0.9) 0 62%, transparent 72%);
}

.hill-b {
  left: 38%;
  right: -8%;
  top: 55%;
  height: 260px;
  background: radial-gradient(ellipse at 50% 100%, rgba(112, 155, 88, 0.9) 0 62%, transparent 72%);
}

/* 草地 */
.scene-ground {
  position: absolute;
  inset: 62% 0 0 0;
  background:
    /* 草皮纹理 */
    repeating-linear-gradient(88deg, rgba(255, 255, 255, 0.05) 0 3px, rgba(38, 66, 24, 0.06) 3px 6px, transparent 6px 12px),
    linear-gradient(180deg, var(--grass-a) 0%, var(--grass-b) 40%, #5f8f41 100%);
  box-shadow: inset 0 6px 14px rgba(60, 96, 34, 0.25);
}

/* ========= 3D 立板 ========= */
.board-3d {
  position: absolute;
  left: clamp(16px, 6%, 70px);
  top: 84px;
  width: min(820px, 62%);
  perspective: 1600px;
}

.board {
  position: relative;
  z-index: 1;
  transform: rotateX(3deg);
  transform-origin: bottom center;
  padding: 14px;
  border-radius: 26px;
  background-image:
    repeating-linear-gradient(90deg, rgba(255, 244, 216, 0.06) 0 2px, rgba(66, 40, 18, 0.05) 2px 4px, transparent 4px 11px),
    repeating-linear-gradient(180deg, rgba(0, 0, 0, 0.13) 0 1.5px, rgba(214, 179, 138, 0.1) 1.5px 3px, transparent 3px 92px),
    linear-gradient(180deg, var(--wood-light) 0%, var(--wood) 32%, var(--wood-dark) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 236, 200, 0.35),
    inset 0 0 0 1px rgba(56, 34, 14, 0.55),
    inset 0 -4px 14px rgba(0, 0, 0, 0.26),
    0 26px 44px -22px rgba(44, 62, 22, 0.55);
}

/* 板的厚度：底沿厚木条 */
.board::after {
  content: '';
  position: absolute;
  left: 6px;
  right: 6px;
  bottom: -13px;
  height: 15px;
  border-radius: 4px 4px 12px 12px;
  background: linear-gradient(180deg, #7a5222, #5f3e1d 70%, #4f3016);
  box-shadow: 0 6px 10px -4px rgba(30, 20, 6, 0.45);
}

.board-head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 4px 10px 13px;
}

.wall-sign {
  position: relative;
  padding: 10px 26px 12px;
  border-radius: 12px;
  text-align: center;
  background-image:
    repeating-linear-gradient(90deg, rgba(255, 244, 216, 0.05) 0 2px, transparent 2px 9px),
    linear-gradient(180deg, var(--wood-light), var(--wood) 45%, var(--wood-dark));
  box-shadow:
    inset 0 1px 0 rgba(255, 236, 200, 0.4),
    inset 0 0 0 1px rgba(56, 34, 14, 0.45),
    0 4px 10px rgba(56, 34, 14, 0.35);
}

.wall-sign::before,
.wall-sign::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ecd9ae, #7a5222 70%);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.wall-sign::before {
  left: 9px;
}

.wall-sign::after {
  right: 9px;
}

.sign-title {
  font-family: var(--font-serif);
  font-size: 19px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #fdf3df;
  text-shadow: 0 1px 0 rgba(70, 45, 20, 0.65), 0 -1px 0 rgba(255, 235, 200, 0.16);
}

.sign-desc {
  margin-top: 2px;
  font-size: 11px;
  letter-spacing: 0.02em;
  color: rgba(253, 243, 223, 0.78);
}

.board-count {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: rgba(253, 243, 223, 0.72);
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
}

/* ========= 板面 ========= */
.board-body {
  position: relative;
  min-height: 820px;
  border-radius: 14px;
  padding: 30px 26px 34px;
  background-color: var(--board-bg);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.12) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(128, 85, 55, 0.05) 0 2px, transparent 2px 6px);
  box-shadow:
    inset 0 3px 16px rgba(96, 62, 28, 0.32),
    inset 0 0 0 1px rgba(128, 85, 55, 0.3);
}

.board-body.has-editor {
  min-height: 880px;
}

/* ========= 板腿与投影 ========= */
.board-legs {
  position: absolute;
  left: 10%;
  right: 10%;
  top: 100%;
  height: 170px;
  z-index: 0;
}

.leg {
  position: absolute;
  top: -26px;
  width: 26px;
  height: 190px;
  border-radius: 0 0 6px 6px;
  background: linear-gradient(90deg, #9a6b42, var(--wood-dark) 58%, #6d4429);
  box-shadow:
    inset 0 1px 0 rgba(255, 226, 180, 0.25),
    8px 10px 18px -6px rgba(30, 46, 16, 0.4);
}

.leg-l {
  left: 7%;
}

.leg-r {
  right: 7%;
}

.ground-shadow {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -26px;
  height: 44px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(38, 60, 22, 0.4) 0 40%, transparent 72%);
  filter: blur(6px);
}

/* ========= 小桌子 ========= */
.desk {
  position: absolute;
  right: clamp(16px, 5%, 60px);
  bottom: 96px;
  width: 280px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  text-align: center;
  font: inherit;
  color: var(--ink);
}

.desk-top {
  position: relative;
  display: block;
  height: 26px;
  border-radius: 10px;
  background-image:
    repeating-linear-gradient(90deg, rgba(255, 244, 216, 0.07) 0 2px, transparent 2px 9px),
    linear-gradient(180deg, var(--wood-light), var(--wood) 55%, var(--wood-dark));
  box-shadow:
    inset 0 1px 0 rgba(255, 236, 200, 0.45),
    inset 0 -3px 6px rgba(0, 0, 0, 0.24),
    0 8px 16px -6px rgba(30, 46, 16, 0.45);
  transition: transform 240ms var(--ease);
}

.desk:hover .desk-top {
  transform: translateY(-2px);
}

/* 桌上的空白便签 */
.blank-note {
  position: absolute;
  bottom: 12px;
  width: 62px;
  height: 58px;
  border-radius: 3px;
  box-shadow: 0 3px 7px rgba(70, 45, 20, 0.4);
  transition: transform 240ms var(--ease);
}

.bn-a {
  left: 26px;
  background: linear-gradient(180deg, #fff4d8, #f6e7b4);
  transform: rotate(-4deg);
}

.bn-b {
  left: 104px;
  background: linear-gradient(180deg, #f8e6a0, #efd884);
  transform: rotate(3deg);
  width: 56px;
  height: 52px;
}

.bn-c {
  right: 26px;
  background: linear-gradient(180deg, #f4d2d0, #ecc0bd);
  transform: rotate(-2deg);
  width: 50px;
  height: 54px;
}

/* 桌上的铅笔 */
.pencil {
  position: absolute;
  right: 92px;
  bottom: 13px;
  width: 52px;
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(90deg, #e8b04b 0 78%, #d99a36 78% 88%, #e8d3a0 88%);
  transform: rotate(-2deg);
  box-shadow: 0 1px 2px rgba(70, 45, 20, 0.35);
}

/* 提示语小牌 */
.desk-hint {
  position: absolute;
  left: 50%;
  bottom: 30px;
  transform: translateX(-50%) rotate(-2deg);
  width: 150px;
  padding: 12px 10px 16px;
  border-radius: 4px 4px 10px 4px;
  background: linear-gradient(180deg, #fff4d8, #f8e6a0);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.08em;
  box-shadow: 0 4px 10px rgba(70, 45, 20, 0.4);
  transition: transform 240ms var(--ease);
}

.hint-pin {
  position: absolute;
  top: -6px;
  left: 50%;
  width: 11px;
  height: 11px;
  margin-left: -5.5px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ff9d8a, #c0392b 62%, #7e1f14);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.desk:hover .desk-hint {
  transform: translateX(-50%) rotate(0deg) translateY(-3px) scale(1.04);
}

.desk:hover .blank-note {
  transform: translateY(-3px);
}

.desk-legs {
  position: relative;
  display: block;
  height: 74px;
  margin: 0 22px;
}

.desk-leg {
  position: absolute;
  top: 0;
  width: 16px;
  height: 74px;
  background: linear-gradient(90deg, #9a6b42, var(--wood-dark) 60%, #6d4429);
}

.desk-leg:first-child {
  left: 0;
}

.desk-leg:last-child {
  right: 0;
}

.desk-shadow {
  position: absolute;
  left: 6px;
  right: 6px;
  bottom: -30px;
  height: 34px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(38, 60, 22, 0.42) 0 40%, transparent 72%);
  filter: blur(6px);
}

/* ========= 便签 ========= */
.note {
  position: relative;
  width: var(--note-w, 100%);
  margin-inline: auto;
  padding: 28px 16px 12px;
  border-radius: 3px 3px 12px 4px;
  background-color: var(--paper, var(--paper-base));
  background-image: repeating-linear-gradient(180deg, transparent 0 23px, var(--line) 23px 24px);
  color: var(--ink);
  font-size: var(--note-fs, 14px);
  box-shadow:
    0 1px 2px rgba(85, 67, 52, 0.35),
    0 12px 24px -10px rgba(96, 62, 28, 0.5);
  transform: rotate(var(--tilt, 0deg));
  /* 远看虚化；悬停稍微清晰，点击放大看原文 */
  filter: blur(2.6px) saturate(0.96);
  cursor: zoom-in;
  transition: filter 260ms ease, transform 240ms var(--ease), box-shadow 240ms var(--ease);
}

.note:hover {
  filter: blur(1.1px) saturate(1);
  transform: rotate(calc(var(--tilt, 0deg) * 0.4)) translateY(-2px) scale(1.02);
  box-shadow: 0 4px 8px rgba(85, 67, 52, 0.3), 0 18px 34px -10px rgba(96, 62, 28, 0.55);
  z-index: 3;
}

.note:focus-visible {
  outline: 2px dashed var(--wood-dark);
  outline-offset: 3px;
  filter: none;
}

.note::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  background: linear-gradient(315deg, rgba(128, 85, 55, 0.3) 0 50%, transparent 50%);
  border-radius: 0 0 12px 0;
}

.pin {
  position: absolute;
  top: -7px;
  left: 50%;
  width: 15px;
  height: 15px;
  margin-left: -7.5px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    var(--pin-hi, #ff9d8a),
    var(--pin-mid, #c0392b) 58%,
    var(--pin-dark, #7e1f14)
  );
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.4),
    inset 0 -1.5px 2px rgba(0, 0, 0, 0.28),
    inset 0 1px 1px rgba(255, 255, 255, 0.45);
  z-index: 2;
}

.pin::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 100%;
  width: 2px;
  height: 5px;
  transform: translateX(-50%);
  background: linear-gradient(#b9b3a8, #55504a);
}

.pin.mini {
  width: 11px;
  height: 11px;
  margin-left: -5.5px;
  top: -5px;
}

.note-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 6px;
}

.note-name {
  font-size: 1em;
  font-weight: 700;
  background: linear-gradient(transparent 62%, var(--mark, rgba(226, 168, 86, 0.5)) 62%);
  padding: 0 1px;
}

.note-site {
  font-size: 11px;
  color: var(--ink-soft);
}

.note-site:hover {
  color: #a3541c;
}

.note-when {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.03em;
  color: var(--ink-soft);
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
  max-width: min(260px, 100%);
  max-height: 180px;
  border-radius: 6px;
  box-shadow: 0 2px 6px rgba(85, 67, 52, 0.3);
}

.note-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 6px;
}

.reply-btn {
  font-size: 11.5px;
  color: var(--ink-soft);
  border-bottom: 1px dashed rgba(141, 116, 92, 0.55);
  padding-bottom: 1px;
  transition: color 160ms linear;
}

.reply-btn:hover {
  color: #a3541c;
  border-bottom-color: currentColor;
}

.is-pending {
  opacity: 0.82;
}

.tape {
  position: absolute;
  top: 6px;
  right: -8px;
  padding: 2px 10px;
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--ink);
  background: rgba(255, 249, 224, 0.85);
  box-shadow: 0 1px 3px rgba(85, 67, 52, 0.25);
  transform: rotate(4deg);
  pointer-events: none;
}

.mini-notes {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mini-note {
  position: relative;
  padding: 20px 12px 8px;
  border-radius: 2px 2px 8px 3px;
  background-color: var(--paper, var(--paper-base));
  color: var(--ink);
  box-shadow: 0 1px 3px rgba(85, 67, 52, 0.3);
  transform: rotate(var(--tilt, 0deg));
}

.mini-note .note-text {
  font-size: 12.5px;
  line-height: 1.7;
}

/* ========= 编辑便签：悬浮于板面之上（不虚化） ========= */
.note-editor {
  position: absolute;
  top: 16px;
  left: 50%;
  width: min(540px, calc(100% - 40px));
  margin: 0;
  padding: 20px 18px 14px;
  border-radius: 4px 4px 14px 5px;
  background-color: var(--paper-base);
  background-image: repeating-linear-gradient(180deg, transparent 0 23px, var(--line) 23px 24px);
  color: var(--ink);
  font-size: 13.5px;
  transform: translateX(-50%) rotate(-0.6deg);
  filter: none;
  cursor: default;
  box-shadow:
    0 1px 2px rgba(85, 67, 52, 0.3),
    0 26px 56px -14px rgba(70, 44, 18, 0.55);
  z-index: 20;
}

.note-editor:hover {
  transform: translateX(-50%) rotate(-0.6deg);
  filter: none;
}

.torn-edge {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -9px;
  height: 10px;
  background: var(--paper-base);
  clip-path: polygon(0 0, 100% 0, 100% 40%, 96% 90%, 92% 35%, 87% 85%, 81% 30%, 76% 88%, 70% 42%, 64% 80%, 58% 32%, 52% 92%, 47% 38%, 41% 84%, 35% 30%, 29% 90%, 24% 44%, 18% 82%, 12% 36%, 7% 88%, 3% 42%, 0 78%);
  filter: drop-shadow(0 2px 2px rgba(85, 67, 52, 0.3));
  opacity: 0;
  transition: opacity 300ms linear;
}

.is-tearing .torn-edge,
.is-flying .torn-edge {
  opacity: 1;
}

.fields {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 10px 14px;
  margin-bottom: 8px;
}

.f {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.f > span {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
}

.note-editor input,
.note-editor textarea {
  width: 100%;
  font: inherit;
  font-size: 13.5px;
  color: var(--ink);
  background: transparent;
  border: none;
  border-bottom: 1px dashed rgba(141, 116, 92, 0.55);
  padding: 4px 2px;
}

.note-editor textarea {
  resize: vertical;
  min-height: 96px;
  line-height: 24px;
}

.note-editor input:focus,
.note-editor textarea:focus {
  outline: none;
  border-bottom-style: solid;
  border-bottom-color: #a3541c;
}

.field-foot {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 2px;
}

.counter {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--ink-soft);
}

.err {
  font-size: 12px;
  color: #a3541c;
  font-weight: 600;
}

.hint {
  font-size: 11px;
  color: var(--ink-soft);
}

.attach {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 6px 0 2px;
}

.file-input {
  display: none;
}

.ghost-btn {
  padding: 6px 12px;
  font-size: 12px;
  border-radius: 7px;
  color: var(--ink);
  border: 1px solid rgba(141, 116, 92, 0.45);
  background: rgba(255, 253, 244, 0.6);
  transition: color 160ms linear, border-color 160ms linear, transform 160ms var(--ease);
}

.ghost-btn:hover:not(:disabled) {
  color: #a3541c;
  border-color: #a3541c;
}

.ghost-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.ghost-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.thumb-wrap {
  position: relative;
  display: inline-flex;
}

.thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
  box-shadow: 0 2px 5px rgba(85, 67, 52, 0.3);
}

.thumb-x {
  position: absolute;
  top: -7px;
  right: -7px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--wood-dark);
  color: #fdf3df;
  font-size: 10px;
  display: grid;
  place-items: center;
}

.editor-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}

.ink-btn {
  padding: 8px 18px;
  border-radius: 8px;
  background: var(--wood-dark);
  color: #fdf3df;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 5px rgba(70, 45, 20, 0.35);
  transition: background-color 160ms linear, transform 160ms var(--ease);
}

.ink-btn:hover:not(:disabled) {
  background: #6d4523;
  transform: translateY(-1px);
}

.pin-btn {
  padding: 8px 18px;
  border-radius: 8px;
  background: #c0392b;
  color: #fff3e2;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 3px 8px rgba(120, 30, 16, 0.45);
  transition: background-color 160ms linear, transform 160ms var(--ease);
}

.pin-btn:hover:not(:disabled) {
  background: #cf4130;
  transform: translateY(-1px);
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
  margin-bottom: 10px;
  padding: 6px 10px;
  border-radius: 7px;
  background: rgba(183, 135, 93, 0.16);
  font-size: 12px;
  color: var(--ink);
}

.reply-bar button {
  margin-left: auto;
  color: var(--ink-soft);
  font-size: 12px;
}

.reply-bar button:hover {
  color: #a3541c;
}

.preview {
  min-height: 72px;
}

.preview-name {
  width: fit-content;
  margin-bottom: 6px;
  padding: 0 1px;
  font-size: 13.5px;
  font-weight: 700;
  background: linear-gradient(transparent 62%, var(--mark, rgba(226, 168, 86, 0.5)) 62%);
}

.preview-text {
  font-size: 14px;
  line-height: 1.78;
  white-space: pre-wrap;
  word-break: break-word;
}

.preview-img {
  margin-top: 8px;
}

.confirm-hint {
  margin-top: 10px;
  font-size: 12px;
  color: var(--ink-soft);
}

/* ============================================================
   动画
   ============================================================ */
.paper-enter-active {
  animation: note-unfold 480ms var(--ease);
  transform-origin: center bottom;
}

.paper-leave-active {
  animation: note-fold 240ms ease-in;
  transform-origin: center bottom;
}

@keyframes note-unfold {
  0% {
    opacity: 0;
    transform: translateX(-50%) perspective(900px) rotateX(-72deg) rotate(-4deg) scale(0.82);
  }
  62% {
    opacity: 1;
    transform: translateX(-50%) perspective(900px) rotateX(6deg) rotate(1deg) scale(1.03);
  }
  100% {
    opacity: 1;
    transform: translateX(-50%) rotate(-0.6deg);
  }
}

@keyframes note-fold {
  0% {
    opacity: 1;
    transform: translateX(-50%) rotate(-0.6deg);
  }
  100% {
    opacity: 0;
    transform: translateX(-50%) perspective(900px) rotateX(-72deg) rotate(-4deg) scale(0.86);
  }
}

.is-tearing {
  animation: note-tear 640ms ease-in-out both;
  pointer-events: none;
}

@keyframes note-tear {
  0% {
    transform: translateX(-50%) rotate(-0.6deg);
    box-shadow: 0 1px 2px rgba(85, 67, 52, 0.3), 0 26px 56px -14px rgba(70, 44, 18, 0.55);
  }
  14% {
    transform: translateX(-50%) rotate(-2.8deg) translateY(-3px);
  }
  30% {
    transform: translateX(-50%) rotate(2.2deg) translateY(-1px);
  }
  46% {
    transform: translateX(-50%) rotate(-3.2deg) translateY(-6px);
  }
  100% {
    transform: translateX(-50%) rotate(-3.5deg) translateY(-16px) scale(1.03);
    box-shadow: 0 40px 70px -16px rgba(96, 62, 28, 0.6);
  }
}

.is-flying {
  pointer-events: none;
}

.is-pinning {
  animation: note-settle 480ms var(--ease) both;
}

@keyframes note-settle {
  0% {
    transform: rotate(var(--tilt, 0deg)) scale(1.06);
    box-shadow: 0 18px 30px -10px rgba(96, 62, 28, 0.5);
  }
  45% {
    transform: rotate(calc(var(--tilt, 0deg) - 1deg)) scale(0.982);
  }
  72% {
    transform: rotate(calc(var(--tilt, 0deg) + 0.5deg)) scale(1.008);
  }
  100% {
    transform: rotate(var(--tilt, 0deg));
    box-shadow: 0 1px 2px rgba(85, 67, 52, 0.35), 0 12px 24px -10px rgba(96, 62, 28, 0.5);
  }
}

.is-pinning .pin {
  animation: pin-drop 420ms 60ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes pin-drop {
  0% {
    opacity: 0;
    transform: translateY(-16px) scale(1.45);
  }
  58% {
    opacity: 1;
    transform: translateY(-1px) scale(1.02);
  }
  78% {
    transform: translateY(1.5px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

.is-shaking {
  animation: note-shake 460ms ease-in-out both;
}

@keyframes note-shake {
  20% {
    transform: translateX(-50%) rotate(-2.4deg) translateX(-5px);
  }
  45% {
    transform: translateX(-50%) rotate(2deg) translateX(4px);
  }
  70% {
    transform: translateX(-50%) rotate(-1.4deg) translateX(-3px);
  }
  100% {
    transform: translateX(-50%) rotate(-0.6deg);
  }
}

.is-slot-hidden {
  visibility: hidden;
}

/* ========= 放大阅读层 ========= */
.zoom-layer {
  position: fixed;
  inset: 0;
  z-index: 400;
  background: rgba(70, 50, 26, 0.5);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  padding: 24px;
}

.zoom-note {
  position: relative;
  width: min(540px, 94vw);
  max-height: 86vh;
  overflow-y: auto;
  padding: 34px 22px 16px;
  border-radius: 4px 4px 16px 6px;
  background-color: var(--paper, var(--paper-base));
  background-image: repeating-linear-gradient(180deg, transparent 0 27px, var(--line) 27px 28px);
  color: var(--ink);
  font-size: 15px;
  box-shadow: 0 40px 90px -20px rgba(50, 32, 12, 0.65);
  transform: rotate(calc(var(--tilt, 0deg) * 0.5));
  filter: none;
}

.zoom-note:focus-visible {
  outline: none;
  box-shadow:
    0 40px 90px -20px rgba(50, 32, 12, 0.65),
    0 0 0 2px rgba(255, 244, 216, 0.85);
}

.zoom-text {
  font-size: 15.5px;
  line-height: 1.85;
  white-space: pre-wrap;
  word-break: break-word;
}

.zoom-close {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(128, 85, 55, 0.18);
  color: var(--ink-soft);
  font-size: 13px;
  display: grid;
  place-items: center;
  transition: background-color 160ms linear, color 160ms linear;
}

.zoom-close:hover {
  background: rgba(128, 85, 55, 0.32);
  color: var(--ink);
}

.zoom-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.zoom-enter-active,
.zoom-leave-active {
  transition: opacity 220ms ease;
}

.zoom-enter-active .zoom-note,
.zoom-leave-active .zoom-note {
  transition: transform 260ms var(--ease);
}

.zoom-enter-from,
.zoom-leave-to {
  opacity: 0;
}

.zoom-enter-from .zoom-note,
.zoom-leave-to .zoom-note {
  transform: rotate(calc(var(--tilt, 0deg) * 0.5)) scale(0.86);
}

/* ========= 骨架 / 空状态 / 错误 ========= */
.loading-notes,
.notes {
  display: flex;
  align-items: flex-start;
  gap: 22px;
}

.notes {
  margin: 0;
  padding: 0;
}

.note-col {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.skeleton-note {
  pointer-events: none;
}

.ghost-line {
  display: block;
  height: 12px;
  margin: 12px 6px 0;
  border-radius: 6px;
  background: rgba(85, 67, 52, 0.16);
  animation: skeleton-pulse 1.4s ease-in-out infinite;
}

.ghost-line.w40 { width: 40%; }
.ghost-line.w60 { width: 60%; }
.ghost-line.w75 { width: 75%; }
.ghost-line.w90 { width: 90%; }

@keyframes skeleton-pulse {
  50% {
    opacity: 0.45;
  }
}

.empty-state,
.error-state {
  min-height: 640px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  color: var(--ink);
}

.ghost-note {
  position: relative;
  width: 190px;
  padding: 30px 16px 22px;
  border-radius: 3px 3px 10px 3px;
  border: 1.5px dashed rgba(128, 85, 55, 0.5);
  background: rgba(255, 244, 216, 0.5);
  transform: rotate(-2deg);
  margin-bottom: 10px;
}

.empty-title {
  font-size: 16px;
  font-weight: 700;
}

.empty-hint {
  font-size: 13px;
  color: var(--ink-soft);
}

.error-state .hint {
  max-width: 420px;
}

/* ========= 响应式 ========= */
@media (max-width: 899px) {
  .scene {
    min-height: 0;
    padding: 40px 16px 46px;
  }

  .board-3d {
    position: static;
    width: min(720px, 100%);
    margin: 0 auto;
  }

  .board-body {
    min-height: 700px;
  }

  .board-body.has-editor {
    min-height: 760px;
  }

  .board-legs {
    position: relative;
    left: auto;
    right: auto;
    top: auto;
    height: 120px;
    margin-top: -6px;
  }

  .leg {
    height: 130px;
    top: -20px;
  }

  .desk {
    position: relative;
    right: auto;
    bottom: auto;
    width: 260px;
    margin: 26px auto 20px;
  }

  .note {
    filter: blur(2px) saturate(0.96);
  }

  .note:hover {
    filter: blur(1px) saturate(1);
  }
}

@media (max-width: 639px) {
  .scene {
    margin-top: 32px;
    border-radius: 20px;
    padding: 28px 12px 34px;
  }

  .scene-sun {
    width: 100px;
    height: 100px;
    top: 20px;
    right: 30px;
  }

  .board-body {
    min-height: 620px;
    padding: 22px 14px 26px;
  }

  .board-body.has-editor {
    min-height: 700px;
  }

  .board-head {
    flex-wrap: wrap;
    gap: 10px;
    padding: 4px 8px 11px;
  }

  .wall-sign {
    width: 100%;
    padding: 9px 30px 10px;
  }

  .note-editor {
    width: calc(100% - 24px);
    top: 8px;
    padding: 18px 13px 12px;
  }

  .fields {
    grid-template-columns: 1fr;
  }

  .editor-actions {
    flex-wrap: wrap;
  }

  .tape {
    right: -4px;
  }

  .zoom-layer {
    padding: 14px;
  }
}

/* 降级：偏好减少动态时关闭动画 */
@media (prefers-reduced-motion: reduce) {
  .note,
  .mini-note,
  .note-editor,
  .pin,
  .write-btn,
  .torn-edge,
  .scene-clouds,
  .desk-top,
  .desk-hint,
  .blank-note,
  .zoom-note {
    animation: none !important;
    transition: none !important;
  }
}
</style>
