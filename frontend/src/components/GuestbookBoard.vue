<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { fetchComments, postComment, uploadImage } from '../lib/api'
import { t } from '../lib/i18n'
import type { Comment, Lang } from '../lib/types'

const props = defineProps<{ lang: Lang }>()

/* ——— 状态 ——— */
type Mode = 'closed' | 'editing' | 'confirming' | 'submitting' | 'tearing'
const mode = ref<Mode>('closed')
const comments = ref<Comment[]>([])
const loading = ref(false)
const loadError = ref('')
const replyTo = ref<Comment | null>(null)
const landingId = ref<number | null>(null)
const shaking = ref(false)

const form = reactive({ nickname: '', email: '', website: '', content: '' })
const fieldErrors = reactive<Record<string, string>>({})
const formError = ref('')
const mountedAt = Date.now()
const honey = ref('')

/* 图片上传（与文章评论共用接口） */
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const fileInput = ref<HTMLInputElement | null>(null)
const imageUrl = ref('')
const imagePreview = ref('')
const imageUploading = ref(false)
const imageError = ref('')

const total = computed(() =>
  comments.value.reduce((sum, item) => sum + 1 + (item.replies?.length || 0), 0)
)

/**
 * 便签墙分列：不用 CSS multicol（Chromium 对多列容器内绝对定位后代的
 * 布局有 bug，图钉会被错误放大错位），改为 JS 均匀分发到 N 个 flex 列。
 */
const colCount = ref(3)
let colMqls: MediaQueryList[] = []

function syncColCount() {
  colCount.value = window.innerWidth >= 1100 ? 3 : window.innerWidth >= 720 ? 2 : 1
}

const noteColumns = computed(() => {
  const cols: Comment[][] = Array.from({ length: colCount.value }, () => [])
  comments.value.forEach((c, i) => cols[i % colCount.value].push(c))
  return cols
})

/* ——— 工具 ——— */
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 便签的固定倾斜角：按 id 确定性生成，重排后不跳动 */
function tiltFor(id: number): string {
  const v = ((Math.abs(id) * 37) % 9) - 4
  return `${(v * 0.55).toFixed(2)}deg`
}

const PAPERS = ['#fffbec', '#ffefc0', '#e6f2d8', '#ffe2d6', '#e6edf9']
function paperFor(id: number): string {
  return PAPERS[Math.abs(id) % PAPERS.length]
}

const MARKS = [
  'rgba(255, 202, 92, 0.55)',
  'rgba(126, 197, 130, 0.42)',
  'rgba(240, 148, 138, 0.4)',
  'rgba(139, 195, 249, 0.45)'
]
function markFor(id: number): string {
  return MARKS[(Math.abs(id) * 13) % MARKS.length]
}

function initials(name: string): string {
  return name.trim().slice(0, 1).toUpperCase() || '?'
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
function openEditor() {
  if (mode.value !== 'closed') return
  mode.value = 'editing'
  nextTick(() => document.getElementById('note-content')?.focus())
}

function foldEditor() {
  if (mode.value === 'submitting' || mode.value === 'tearing') return
  mode.value = 'closed'
}

function clearDraft() {
  form.nickname = ''
  form.email = ''
  form.website = ''
  form.content = ''
  formError.value = ''
  Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key])
  clearImage()
  replyTo.value = null
}

function startReply(comment: Comment) {
  replyTo.value = comment
  if (mode.value === 'closed') mode.value = 'editing'
  nextTick(() => document.getElementById('note-content')?.focus())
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
  if (mode.value === 'submitting' || mode.value === 'tearing') return
  formError.value = ''
  mode.value = 'editing'
  nextTick(() => document.getElementById('note-content')?.focus())
}

async function pinNote() {
  // 防重复提交：只有「确认中」状态可以发起，提交中直接忽略后续点击
  if (mode.value !== 'confirming') return
  if (imageUploading.value) {
    formError.value = t(props.lang, 'guestbook.imageUploading')
    return
  }
  if (!validate()) {
    mode.value = 'editing'
    return
  }
  mode.value = 'submitting'
  formError.value = ''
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
    if (result.status === 'pending' || !result.comment) {
      // 首次留言进审核队列：先造一张本地便签，钉上去但标记「审核中」，刷新后随服务端为准
      await finishPin({
        id: -Date.now(),
        pageKey: 'guestbook',
        nickname: form.nickname.trim(),
        content: form.content.trim(),
        imageUrl: imageUrl.value || undefined,
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        status: 'pending',
        lang: props.lang
      })
    } else {
      await finishPin(result.comment)
    }
  } catch (e) {
    formError.value = (e as Error).message
    mode.value = 'confirming'
    shaking.value = true
    window.setTimeout(() => (shaking.value = false), 480)
  }
}

/**
 * 撕下 → 钉上 → 落定 三段动画。
 * 撕下的是编辑便签（上方），同时真正的便签在留言区从高处落下、图钉砸下。
 */
async function finishPin(comment: Comment) {
  mode.value = 'tearing'
  const reduced = prefersReducedMotion()
  const tearMs = reduced ? 0 : 560
  const insertDelay = tearMs ? Math.max(140, tearMs - 180) : 0

  if (insertDelay) await sleep(insertDelay)

  const parent = replyTo.value
  if (parent) {
    const target = comments.value.find((c) => c.id === parent.id)
    if (target) target.replies = [...(target.replies || []), comment]
    else comments.value.unshift(comment)
  } else {
    comments.value.unshift(comment)
  }
  landingId.value = comment.id

  const restMs = reduced ? 0 : Math.max(720, tearMs - insertDelay + 720)
  if (restMs) await sleep(restMs)

  mode.value = 'closed'
  landingId.value = null

  // 动画结束后的状态处理：清稿（保留昵称/邮箱方便连续留言）、滚到新便签、移交焦点
  form.content = ''
  clearImage()
  replyTo.value = null
  await nextTick()
  const el = document.getElementById(`note-${comment.id}`)
  el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  el?.focus({ preventScroll: true })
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

onMounted(() => {
  syncColCount()
  window.addEventListener('resize', syncColCount, { passive: true })
  load()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncColCount)
  if (imagePreview.value && imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }
})
</script>

<template>
  <section class="board" aria-label="留言板">
    <header class="board-head">
      <span class="board-title">GUESTBOOK · 留言栏</span>
      <span class="board-count">{{ t(lang, 'board.countNotes', { n: total }) }}</span>
      <button v-if="mode === 'closed'" type="button" class="write-btn" @click="openEditor">
        ✎ {{ t(lang, 'board.write') }}
      </button>
    </header>

    <div class="board-body">
      <!-- 编辑便签 -->
      <Transition name="paper">
        <div
          v-if="mode !== 'closed'"
          class="note note-editor"
          :class="[`is-${mode}`, { 'is-shaking': shaking, 'has-reply': !!replyTo }]"
          role="form"
          aria-label="写留言"
        >
          <span class="torn-edge" aria-hidden="true" />

          <div v-if="replyTo" class="reply-bar">
            <span>{{ t(lang, 'guestbook.replyTo', { name: replyTo.nickname }) }}</span>
            <button type="button" :disabled="mode === 'submitting' || mode === 'tearing'" @click="replyTo = null">
              ✕
            </button>
          </div>

          <template v-if="mode === 'editing' || mode === 'submitting'">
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
              <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/gif,image/webp" class="file-input" @change="onImageChange" />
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

            <p v-if="formError" class="err">{{ formError }}</p>

            <div class="editor-actions">
              <button type="button" class="ghost-btn fold" :disabled="mode === 'submitting'" @click="foldEditor">
                {{ t(lang, 'board.fold') }}
              </button>
              <button type="button" class="ink-btn" :disabled="mode === 'submitting'" @click="mode = 'confirming'">
                {{ t(lang, 'board.done') }}
              </button>
            </div>
            <p class="hint">{{ t(lang, 'guestbook.emailHint') }}</p>
          </template>

          <!-- 确认 / 提交中：预览 -->
          <template v-else>
            <div class="preview">
              <p class="preview-name">{{ form.nickname || t(lang, 'guestbook.anonymous') }}</p>
              <p class="preview-text">{{ form.content }}</p>
              <img v-if="imagePreview" :src="imagePreview" alt="" class="thumb preview-img" />
            </div>
            <p v-if="formError" class="err">{{ formError }}</p>
            <p class="confirm-hint">{{ mode === 'submitting' ? t(lang, 'board.submitting') : t(lang, 'board.confirmHint') }}</p>
            <div class="editor-actions">
              <button type="button" class="ghost-btn" :disabled="mode === 'submitting'" @click="toEditing">
                {{ t(lang, 'board.confirmEdit') }}
              </button>
              <button type="button" class="pin-btn" :disabled="mode === 'submitting'" @click="pinNote">
                📌 {{ mode === 'submitting' ? t(lang, 'board.submitting') : t(lang, 'board.confirmPin') }}
              </button>
            </div>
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
            :class="{ 'is-landing': landingId === c.id, 'is-pending': c.status === 'pending' }"
            :style="{ '--tilt': tiltFor(c.id), '--paper': paperFor(c.id), '--mark': markFor(c.id) }"
            tabindex="-1"
          >
            <span class="pin" aria-hidden="true" />
            <span v-if="c.status === 'pending'" class="tape">{{ t(lang, 'board.pendingTag') }}</span>

            <div class="note-head">
              <span class="note-name">{{ c.nickname }}</span>
              <a v-if="c.website" :href="c.website" target="_blank" rel="noopener nofollow" class="note-site">↗</a>
              <time class="note-when" :datetime="c.createdAt">{{ relative(c.createdAt) }}</time>
            </div>
            <p class="note-text">{{ c.content }}</p>
            <a v-if="c.imageUrl" :href="c.imageUrl" target="_blank" rel="noopener" class="note-img-link">
              <img :src="c.imageUrl" alt="" class="note-img" loading="lazy" />
            </a>

            <div class="note-foot">
              <button type="button" class="reply-btn" @click="startReply(c)">{{ t(lang, 'guestbook.reply') }}</button>
            </div>

            <ul v-if="c.replies?.length" class="mini-notes">
              <li
                v-for="r in c.replies"
                :id="`note-${r.id}`"
                :key="r.id"
                class="mini-note"
                :class="{ 'is-landing': landingId === r.id }"
                :style="{ '--tilt': tiltFor(r.id + 5), '--paper': paperFor(r.id + 2) }"
                tabindex="-1"
              >
                <span class="pin mini" aria-hidden="true" />
                <div class="note-head">
                  <span class="note-name">{{ r.nickname }}</span>
                  <time class="note-when" :datetime="r.createdAt">{{ relative(r.createdAt) }}</time>
                </div>
                <p class="note-text">{{ r.content }}</p>
                <a v-if="r.imageUrl" :href="r.imageUrl" target="_blank" rel="noopener" class="note-img-link">
                  <img :src="r.imageUrl" alt="" class="note-img" loading="lazy" />
                </a>
              </li>
            </ul>
          </li>
        </ul>
      </div>

      <!-- 空状态 -->
      <div v-else-if="!loading && !loadError" class="empty-state">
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

      <!-- 加载失败 -->
      <div v-else-if="loadError" class="error-state">
        <p>{{ t(lang, 'board.loadError') }}</p>
        <p class="hint">{{ loadError }}</p>
        <button type="button" class="write-btn" @click="retry">{{ t(lang, 'board.retry') }}</button>
      </div>

      <!-- 加载中 -->
      <div v-else class="loading-notes" aria-hidden="true">
        <div v-for="i in 3" :key="i" class="note skeleton-note" :style="{ '--tilt': tiltFor(i * 11), '--paper': paperFor(i * 7) }">
          <span class="pin" />
          <span class="ghost-line w40" />
          <span class="ghost-line w90" />
          <span class="ghost-line w75" />
          <span class="ghost-line w60" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* ========= 木板：颜色全部写死，不跟随系统主题 ========= */
.board {
  --ink: #4a3421;
  --ink-soft: #7d6244;
  --paper-line: rgba(122, 92, 60, 0.16);
  position: relative;
  margin-top: 44px;
  padding: 12px;
  border-radius: 24px;
  background: linear-gradient(180deg, #6d4523, #5a381b 70%, #4f3016);
  box-shadow:
    inset 0 1px 0 rgba(255, 224, 178, 0.28),
    inset 0 0 0 1px rgba(38, 22, 8, 0.65),
    inset 0 -2px 6px rgba(0, 0, 0, 0.3),
    0 30px 70px -24px rgba(26, 15, 4, 0.6);
}

/* 木框四角的铜钉 */
.board::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 24px;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 22px 22px, #ecd9ae 0 2.5px, #7a5222 3px 4.5px, transparent 5.5px),
    radial-gradient(circle at calc(100% - 22px) 22px, #ecd9ae 0 2.5px, #7a5222 3px 4.5px, transparent 5.5px),
    radial-gradient(circle at 22px calc(100% - 22px), #ecd9ae 0 2.5px, #7a5222 3px 4.5px, transparent 5.5px),
    radial-gradient(circle at calc(100% - 22px) calc(100% - 22px), #ecd9ae 0 2.5px, #7a5222 3px 4.5px, transparent 5.5px);
}

.board-head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 12px 12px 14px;
}

.board-title {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.22em;
  color: #f2e3c4;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.45);
}

.board-count {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: rgba(242, 227, 196, 0.62);
}

/* ========= 板面：横向木板 + 木纹 ========= */
.board-body {
  position: relative;
  min-height: 360px;
  border-radius: 14px;
  padding: 28px 28px 34px;
  background-image:
    repeating-linear-gradient(90deg, rgba(255, 236, 200, 0.05) 0 3px, rgba(64, 38, 14, 0.07) 3px 5px, transparent 5px 10px),
    repeating-linear-gradient(180deg, rgba(56, 32, 10, 0.26) 0 1.5px, rgba(255, 220, 170, 0.05) 1.5px 3px, transparent 3px 76px),
    linear-gradient(180deg, #bd905b, #ab7641 55%, #9f6c37);
  box-shadow:
    inset 0 2px 16px rgba(48, 26, 6, 0.5),
    inset 0 0 0 1px rgba(56, 32, 10, 0.4);
}

/* ========= 板头的小木牌按钮 ========= */
.write-btn {
  position: relative;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 8px;
  background: linear-gradient(180deg, #fffbe9, #fbf0cb);
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  box-shadow: 0 3px 8px rgba(40, 22, 6, 0.4), inset 0 0 0 1px rgba(163, 122, 62, 0.3);
  transform: rotate(-1.4deg);
  transition: transform 240ms var(--ease), box-shadow 240ms var(--ease);
}

.write-btn::before {
  content: '';
  position: absolute;
  top: -5px;
  left: 50%;
  width: 9px;
  height: 9px;
  margin-left: -4.5px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ff8a77, #b5321f 62%, #6e1a0d);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.write-btn:hover {
  transform: rotate(0deg) translateY(-1px) scale(1.02);
  box-shadow: 0 6px 14px rgba(40, 22, 6, 0.45), inset 0 0 0 1px rgba(163, 122, 62, 0.4);
}

.write-btn:active {
  transform: rotate(-0.6deg) scale(0.98);
}

.write-btn.big {
  margin: 18px auto 0;
  padding: 12px 24px;
  font-size: 14px;
}

/* ========= 便签 ========= */
.note {
  position: relative;
  break-inside: avoid;
  padding: 28px 16px 12px;
  border-radius: 3px 3px 12px 4px;
  background-color: var(--paper, #fffbec);
  background-image: repeating-linear-gradient(180deg, transparent 0 23px, var(--paper-line) 23px 24px);
  color: var(--ink);
  box-shadow:
    0 1px 2px rgba(56, 32, 10, 0.35),
    0 12px 24px -10px rgba(40, 20, 4, 0.5);
  transform: rotate(var(--tilt, 0deg));
  transition: transform 240ms var(--ease), box-shadow 240ms var(--ease);
}

.note:hover {
  transform: rotate(0deg) translateY(-2px);
  box-shadow: 0 4px 8px rgba(56, 32, 10, 0.3), 0 18px 34px -10px rgba(40, 20, 4, 0.55);
  z-index: 2;
}

.note:focus-visible {
  outline: 2px dashed #7a5222;
  outline-offset: 3px;
}

.note::after {
  /* 右下角一点点卷边 */
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  background: linear-gradient(315deg, rgba(90, 56, 24, 0.28) 0 50%, transparent 50%);
  border-radius: 0 0 12px 0;
}

/* 大头钉 */
.pin {
  position: absolute;
  top: -7px;
  left: 50%;
  width: 15px;
  height: 15px;
  margin-left: -7.5px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ff8a77, #c0392b 58%, #7e1f14);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(0, 0, 0, 0.3);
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
  font-size: 13.5px;
  font-weight: 700;
  background: linear-gradient(transparent 62%, var(--mark, rgba(255, 202, 92, 0.5)) 62%);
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
  font-size: 14px;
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
  box-shadow: 0 2px 6px rgba(56, 32, 10, 0.3);
}

.note-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 6px;
}

.reply-btn {
  font-size: 11.5px;
  color: var(--ink-soft);
  border-bottom: 1px dashed rgba(122, 92, 60, 0.5);
  padding-bottom: 1px;
  transition: color 160ms linear;
}

.reply-btn:hover {
  color: #a3541c;
  border-bottom-color: currentColor;
}

/* 审核中的便签：胶带 + 半透明 */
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
  background: rgba(255, 249, 224, 0.82);
  box-shadow: 0 1px 3px rgba(56, 32, 10, 0.25);
  transform: rotate(4deg);
  pointer-events: none;
}

/* 回复：小号便签贴在大便签下缘 */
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
  background-color: var(--paper, #fffdf2);
  color: var(--ink);
  box-shadow: 0 1px 3px rgba(56, 32, 10, 0.3);
  transform: rotate(var(--tilt, 0deg));
}

.mini-note .note-text {
  font-size: 12.5px;
  line-height: 1.7;
}

/* ========= 编辑便签 ========= */
.note-editor {
  width: min(520px, 100%);
  margin: 0 auto 26px;
  padding: 22px 18px 14px;
  background-color: #fffdf4;
  background-image: repeating-linear-gradient(180deg, transparent 0 23px, var(--paper-line) 23px 24px);
  transform: rotate(-0.6deg);
  z-index: 3;
}

.note-editor:hover {
  transform: rotate(-0.6deg);
}

/* 便签垫的撕边 */
.torn-edge {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -9px;
  height: 10px;
  background: #fffdf4;
  clip-path: polygon(0 0, 100% 0, 100% 40%, 96% 90%, 92% 35%, 87% 85%, 81% 30%, 76% 88%, 70% 42%, 64% 80%, 58% 32%, 52% 92%, 47% 38%, 41% 84%, 35% 30%, 29% 90%, 24% 44%, 18% 82%, 12% 36%, 7% 88%, 3% 42%, 0 78%);
  filter: drop-shadow(0 2px 2px rgba(56, 32, 10, 0.28));
  opacity: 0;
  transition: opacity 200ms linear;
}

.is-tearing .torn-edge {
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
  border-bottom: 1px dashed rgba(122, 92, 60, 0.55);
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
  border: 1px solid rgba(122, 92, 60, 0.45);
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
  box-shadow: 0 2px 5px rgba(56, 32, 10, 0.3);
}

.thumb-x {
  position: absolute;
  top: -7px;
  right: -7px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #5c3a1c;
  color: #fdf3cf;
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
  background: #5c3a1c;
  color: #fdf3cf;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 5px rgba(40, 22, 6, 0.35);
  transition: background-color 160ms linear, transform 160ms var(--ease);
}

.ink-btn:hover:not(:disabled) {
  background: #6d4523;
  transform: translateY(-1px);
}

.pin-btn {
  padding: 8px 18px;
  border-radius: 8px;
  background: #b5321f;
  color: #fff3e2;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 3px 8px rgba(90, 20, 8, 0.45);
  transition: background-color 160ms linear, transform 160ms var(--ease);
}

.pin-btn:hover:not(:disabled) {
  background: #c23a24;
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
  background: rgba(163, 122, 62, 0.14);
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

/* 确认预览 */
.preview {
  min-height: 72px;
}

.preview-name {
  font-size: 13.5px;
  font-weight: 700;
  background: linear-gradient(transparent 62%, var(--mark, rgba(255, 202, 92, 0.5)) 62%);
  width: fit-content;
  padding: 0 1px;
  margin-bottom: 6px;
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

/* ========= 动画 ========= */
/* 展开 / 收起 */
.paper-enter-active {
  animation: note-unfold 460ms var(--ease);
  transform-origin: top center;
}

.paper-leave-active {
  animation: note-fold 240ms ease-in;
  transform-origin: top center;
}

@keyframes note-unfold {
  from {
    opacity: 0;
    transform: perspective(900px) rotateX(-74deg) scale(0.94);
  }
  to {
    opacity: 1;
    transform: rotate(-0.6deg);
  }
}

@keyframes note-fold {
  to {
    opacity: 0;
    transform: perspective(900px) rotateX(-74deg) scale(0.94);
  }
}

/* 撕下：左右挣扎 → 松脱坠落 */
.is-tearing {
  animation: note-tear 560ms ease-in both;
  pointer-events: none;
}

@keyframes note-tear {
  0% {
    transform: rotate(-0.6deg);
  }
  16% {
    transform: rotate(-3deg) translateY(-5px);
  }
  34% {
    transform: rotate(2.6deg) translateY(-2px);
  }
  52% {
    transform: rotate(-5.5deg) translateY(10px) scale(0.99);
    opacity: 1;
  }
  100% {
    transform: rotate(11deg) translateY(70px) scale(0.88);
    opacity: 0;
  }
}

/* 钉上：新便签从高处落下，带一点回弹 */
.is-landing {
  animation: note-land 640ms var(--ease) both;
}

@keyframes note-land {
  0% {
    opacity: 0;
    transform: translateY(-52px) rotate(-7deg) scale(1.26);
  }
  55% {
    opacity: 1;
    transform: translateY(3px) rotate(calc(var(--tilt, 0deg) * -0.4)) scale(0.95);
  }
  76% {
    transform: translateY(-3px) rotate(var(--tilt, 0deg)) scale(1.04);
  }
  100% {
    opacity: 1;
    transform: rotate(var(--tilt, 0deg));
  }
}

.is-landing .pin {
  animation: pin-drop 380ms 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes pin-drop {
  0% {
    opacity: 0;
    transform: translateY(-18px) scale(1.5);
  }
  55% {
    opacity: 0;
    transform: translateY(-18px) scale(1.5);
  }
  70% {
    opacity: 1;
    transform: translateY(-2px) scale(1.05);
  }
  86% {
    transform: translateY(1px) scale(0.92);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

/* 确认出错时抖一下 */
.is-shaking {
  animation: note-shake 460ms ease-in-out both;
}

@keyframes note-shake {
  20% {
    transform: rotate(-2.4deg) translateX(-5px);
  }
  45% {
    transform: rotate(2deg) translateX(4px);
  }
  70% {
    transform: rotate(-1.4deg) translateX(-3px);
  }
  100% {
    transform: rotate(-0.6deg);
  }
}

/* ========= 骨架 / 空状态 / 错误 ========= */
.loading-notes,
.notes {
  /* 便签墙：JS 分列的 flex 瀑布，避免 multicol 对绝对定位后代的布局 bug */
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
  gap: 22px;
}

.skeleton-note {
  pointer-events: none;
}

.ghost-line {
  display: block;
  height: 12px;
  margin: 12px 6px 0;
  border-radius: 6px;
  background: rgba(122, 92, 60, 0.18);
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
  min-height: 300px;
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
  border: 1.5px dashed rgba(90, 56, 24, 0.45);
  background: rgba(255, 251, 236, 0.4);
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
@media (max-width: 639px) {
  .board {
    margin-top: 32px;
    padding: 9px;
    border-radius: 18px;
  }

  .board::before {
    border-radius: 18px;
  }

  .board-head {
    padding: 4px 8px 9px 10px;
    gap: 10px;
    flex-wrap: wrap;
  }

  .board-count {
    order: 3;
    width: 100%;
    margin-left: 2px;
  }

  .board-body {
    padding: 20px 14px 24px;
    min-height: 300px;
  }

  .note-editor {
    padding: 20px 13px 12px;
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
}

@media (prefers-reduced-motion: reduce) {
  .note,
  .mini-note,
  .note-editor,
  .pin,
  .write-btn {
    animation: none !important;
    transition: none !important;
  }
}
</style>
