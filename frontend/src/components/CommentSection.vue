<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { BackendUnavailableError, fetchComments, postComment, uploadImage } from '../lib/api'
import { auth } from '../lib/auth'
import { CommentSocket } from '../lib/commentSocket'
import { t } from '../lib/i18n'
import type { Comment, Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const props = defineProps<{ pageKey: string; lang: Lang; collapsible?: boolean; heading?: string }>()

/** 模板不会解包嵌套对象里的 ref */
const loggedIn = computed(() => auth.isLoggedIn.value)

const comments = ref<Comment[]>([])
const loading = ref(false)
const loaded = ref(false)
const expanded = ref(!props.collapsible)
const error = ref('')
/** 当前环境没有后端（如静态预览） */
const offline = ref(false)
const pending = ref(false)
const notice = ref('')
const replyTo = ref<Comment | null>(null)
const mountedAt = Date.now()
const honey = ref('')
let live: CommentSocket | undefined

const form = reactive({ content: '' })
const fieldErrors = reactive<Record<string, string>>({})

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const fileInput = ref<HTMLInputElement | null>(null)
const imageUrl = ref('')
const imagePreview = ref('')
const imageUploading = ref(false)
const imageError = ref('')

const total = computed(() => comments.value.reduce((sum, item) => sum + 1 + (item.replies?.length || 0), 0))
const headingText = computed(() => {
  const template = props.heading || 'post.comments'
  return t(props.lang, template, { n: total.value })
})

function initials(name: string): string {
  return name.trim().slice(0, 1).toUpperCase() || '?'
}

function avatarColor(name: string): string {
  const palette = ['#3c5b63', '#6b4a32', '#4f5d3e', '#4b3f58', '#31445f']
  let value = 0
  for (const ch of name) value = (value * 31 + ch.charCodeAt(0)) % 9973
  return palette[value % palette.length]
}

function relative(iso: string): string {
  const time = new Date(iso.replace(' ', 'T')).getTime()
  const diff = Date.now() - time
  const minutes = Math.round(diff / 60000)
  const formatter = new Intl.RelativeTimeFormat(props.lang === 'en' ? 'en' : 'zh-CN', { numeric: 'auto' })
  if (Math.abs(minutes) < 60) return formatter.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return formatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 30) return formatter.format(-days, 'day')
  return iso.slice(0, 10)
}

/** @returns 后端是否可用；未接入时实时通道的握手必然失败，调用方据此决定是否连接 */
async function load(): Promise<boolean> {
  if (loading.value) return !offline.value
  loading.value = true
  error.value = ''
  try {
    comments.value = await fetchComments(props.pageKey, props.lang, 50)
    loaded.value = true
    offline.value = false
    return true
  } catch (e) {
    offline.value = e instanceof BackendUnavailableError
    error.value = (e as Error).message
    return false
  } finally {
    loading.value = false
  }
}

function expand() {
  expanded.value = true
  if (!loaded.value) {
    load().then((ok) => {
      if (ok) startLive()
    })
  }
}

function validate(): boolean {
  Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key])
  if (form.content.trim().length < 5) fieldErrors.content = props.lang === 'en' ? 'At least 5 characters' : '至少 5 个字'
  if (form.content.length > 1000) fieldErrors.content = props.lang === 'en' ? 'Max 1000 characters' : '最多 1000 字'
  return Object.keys(fieldErrors).length === 0
}

async function submit() {
  if (!auth.requireLogin()) return
  if (pending.value || !validate()) return
  if (imageUploading.value) {
    error.value = t(props.lang, 'guestbook.imageUploading')
    return
  }
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    const result = await postComment({
      pageKey: props.pageKey,
      // 昵称由服务端从登录会话读取，客户端传入值仅用于兼容旧协议
      nickname: auth.state.user?.nickname || '',
      email: '',
      website: '',
      content: form.content.trim(),
      parentId: replyTo.value?.id,
      lang: props.lang,
      imageUrl: imageUrl.value || undefined,
      honey: honey.value,
      elapsedMs: Date.now() - mountedAt
    }, { member: true })
    if (!result.comment) {
      notice.value = t(props.lang, 'guestbook.submitted')
    } else {
      insertLocal(result.comment)
      notice.value = ''
    }
    form.content = ''
    clearImage()
    replyTo.value = null
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    pending.value = false
  }
}

/** 本地提交与远端推送可能同时到达，按 id 去重后再插入 */
function hasComment(id: number): boolean {
  return comments.value.some(
    (c) => c.id === id || (c.replies || []).some((r) => r.id === id)
  )
}

function insertLocal(comment: Comment) {
  if (hasComment(comment.id)) return
  if (replyTo.value) {
    const parent = comments.value.find((c) => c.id === replyTo.value!.id)
    if (parent) {
      parent.replies = [...(parent.replies || []), comment]
      return
    }
  }
  comments.value.unshift(comment)
}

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

function startLive() {
  live = new CommentSocket({
    pageKey: props.pageKey,
    lang: props.lang,
    onEvent: (event) => {
      if (event.type === 'comment_added' && event.comment) applyRemoteAdded(event.comment)
    },
    onStatus: (status) => {
      // 重连后拉一次权威列表，补齐断线期间的缺口
      if (status === 'open' && live?.reconnected && loaded.value) load()
    },
    onError: (error) => console.warn('[comments] 实时通道异常', error)
  })
  live.connect()
}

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

function startReply(comment: Comment) {
  replyTo.value = comment
  document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

onBeforeUnmount(() => {
  live?.destroy()
  live = undefined
  if (imagePreview.value && imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }
})

onMounted(() => {
  // 可折叠形态在展开时才加载并连接实时通道
  if (!props.collapsible) {
    load().then((ok) => {
      // 没有后端时不去连 /ws/comments，避免无休止的退避重连
      if (ok) startLive()
    })
  }
})
</script>

<template>
  <section class="comments" aria-label="评论">
    <div v-if="collapsible && !expanded" class="collapsed">
      <button type="button" class="expand" @click="expand">
        <span>{{ total ? t(lang, 'post.comments', { n: total }) : t(lang, 'post.commentEmpty') }}</span>
        <span class="arrow">↓</span>
      </button>
    </div>

    <template v-else>
      <h2 class="section-title">{{ headingText }}</h2>

      <div v-if="!loggedIn" class="gate">
        <p class="gate-text">{{ t(lang, 'auth.commentGate') }}</p>
        <button type="button" class="btn" @click="auth.openLogin()">{{ t(lang, 'auth.loginToComment') }}</button>
      </div>

      <form v-else id="comment-form" class="form" @submit.prevent="submit">
        <div v-if="replyTo" class="reply-bar">
          <span>{{ t(lang, 'guestbook.replyTo', { name: replyTo.nickname }) }}</span>
          <button type="button" @click="replyTo = null">{{ t(lang, 'common.cancel') }}</button>
        </div>

        <div class="identity">
          <span class="identity-mark" aria-hidden="true">{{ (auth.state.user?.nickname || '?').slice(0, 1).toUpperCase() }}</span>
          <span>{{ t(lang, 'auth.postingAs', { name: auth.state.user?.nickname || '' }) }}</span>
        </div>

        <div class="field">
          <label for="c-content">{{ t(lang, 'guestbook.content') }}</label>
          <textarea id="c-content" v-model="form.content" maxlength="1000" rows="4" />
          <div class="field-foot">
            <span v-if="fieldErrors.content" class="err">{{ fieldErrors.content }}</span>
            <span class="counter">{{ form.content.length }} / 1000</span>
          </div>
        </div>

        <div class="img-row">
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            class="img-input"
            @change="onImageChange"
          />
          <button type="button" class="img-btn" @click="fileInput?.click()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="1.6" />
              <path d="M21 15l-4.5-4.5L9 18" />
            </svg>
            {{ t(lang, 'guestbook.image') }}
          </button>
          <span v-if="imageUploading" class="img-status">{{ t(lang, 'guestbook.imageUploading') }}</span>
          <span v-if="imageError" class="err">{{ imageError }}</span>

          <span v-if="imagePreview" class="img-thumb-wrap">
            <img :src="imagePreview" alt="" class="img-thumb" />
            <button type="button" class="img-remove" :aria-label="t(lang, 'guestbook.imageRemove')" @click="clearImage()">✕</button>
          </span>
        </div>

        <div class="hp" aria-hidden="true">
          <label for="c-hp">Website2</label>
          <input id="c-hp" v-model="honey" type="text" tabindex="-1" autocomplete="off" />
        </div>

        <div class="actions">
          <p v-if="notice" class="notice">{{ notice }}</p>
          <p v-if="error" class="err">{{ error }}</p>
          <button type="submit" class="btn" :disabled="pending">
            {{ pending ? t(lang, 'guestbook.sending') : t(lang, 'guestbook.submit') }}
          </button>
        </div>
      </form>

      <ul v-if="comments.length" class="list">
        <li v-for="comment in comments" :key="comment.id" class="item">
          <div class="avatar" :style="{ background: avatarColor(comment.nickname) }">
            <img v-if="comment.avatarUrl" :src="comment.avatarUrl" :alt="comment.nickname" class="avatar-img" />
            <template v-else>{{ initials(comment.nickname) }}</template>
          </div>
          <div class="body">
            <div class="head">
              <span class="name">{{ comment.nickname }}</span>
              <a v-if="comment.website" :href="comment.website" target="_blank" rel="noopener nofollow" class="site"><NavArrow name="up-right" variant="line" /></a>
              <time class="when" :datetime="comment.createdAt">{{ relative(comment.createdAt) }}</time>
            </div>
            <p class="text">{{ comment.content }}</p>
            <a v-if="comment.imageUrl" :href="comment.imageUrl" target="_blank" rel="noopener" class="img-link">
              <img :src="comment.imageUrl" alt="" class="img" loading="lazy" />
            </a>
            <button type="button" class="reply" @click="startReply(comment)">{{ t(lang, 'guestbook.reply') }}</button>

            <ul v-if="comment.replies?.length" class="replies">
              <li v-for="reply in comment.replies" :key="reply.id" class="reply-item">
                <div class="head">
                  <span class="name">{{ reply.nickname }}</span>
                  <time class="when" :datetime="reply.createdAt">{{ relative(reply.createdAt) }}</time>
                </div>
                <p class="text">{{ reply.content }}</p>
                <a v-if="reply.imageUrl" :href="reply.imageUrl" target="_blank" rel="noopener" class="img-link">
                  <img :src="reply.imageUrl" alt="" class="img" loading="lazy" />
                </a>
              </li>
            </ul>
          </div>
        </li>
      </ul>

      <p v-else-if="loading" class="empty">
        <span class="skeleton line" />
      </p>
      <p v-else class="empty">{{ t(lang, 'guestbook.empty') }}</p>
    </template>
  </section>
</template>

<style scoped>
.collapsed {
  padding: 36px 0 0;
  border-top: 1px solid var(--border-subtle);
}

.expand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-primary);
  transition: border-color 160ms linear, color 160ms linear,
    background-color 160ms linear;
}

.expand:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.expand .arrow {
  color: var(--text-muted);
  font-size: var(--fs-xs);
}

.section-title {
  padding-top: 28px;
  border-top: 1px solid var(--border-subtle);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.gate {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 20px 22px;
  border: 1px dashed var(--border-strong);
  border-radius: 14px;
  background: var(--bg-subtle);
}

.gate-text {
  flex: 1;
  min-width: 220px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.gate .btn {
  height: 38px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-size: 13px;
}

.form {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.identity {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--text-muted);
}

.identity-mark {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 12px;
}

.row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.field-foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.counter {
  margin-left: auto;
  font-size: 12px;
  color: var(--text-muted);
}

.err {
  font-size: 12px;
  color: var(--accent);
}

.hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.img-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.img-input {
  display: none;
}

.img-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-size: 12px;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear, background-color 160ms linear;
}

.img-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}

.img-btn:active {
  transform: scale(0.97);
}

.img-status {
  font-size: 12px;
  color: var(--text-muted);
}

.img-thumb-wrap {
  position: relative;
  display: inline-flex;
}

.img-thumb {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
}

.img-remove {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  font-size: var(--fs-xs);
  line-height: 1;
  color: var(--text-secondary);
  display: grid;
  place-items: center;
  transition: color 160ms linear, border-color 160ms linear;
}

.img-remove:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.img-link {
  display: inline-block;
  margin-top: 10px;
}

.img {
  display: block;
  max-width: min(420px, 100%);
  max-height: 320px;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
}

.actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.actions .notice,
.actions .err {
  margin-right: auto;
}

.reply-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--text-secondary);
  background: var(--bg-subtle);
  padding: 8px 12px;
  border-radius: var(--radius-btn);
}

.reply-bar button {
  margin-left: auto;
  font-size: 12px;
  color: var(--text-muted);
}

.list {
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
}

.item {
  display: flex;
  gap: 14px;
  padding: 24px 0;
  border-top: 1px solid var(--border-subtle);
}

.avatar {
  width: 38px;
  height: 38px;
  border-radius: 3px;
  overflow: hidden;
  color: #f1ede4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 500;
  flex-shrink: 0;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.body {
  flex: 1;
  min-width: 0;
}

.head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name {
  font-size: 14px;
  font-weight: 500;
}

.site {
  font-size: 12px;
  color: var(--text-muted);
}

.when {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.text {
  margin-top: 7px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

.reply {
  margin-top: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

.reply:hover {
  color: var(--accent);
}

.replies {
  list-style: none;
  margin: 12px 0 0;
  padding: 12px 0 0 14px;
  border-left: 2px solid var(--border-subtle);
}

.reply-item + .reply-item {
  margin-top: 14px;
}

.empty {
  margin-top: 32px;
  font-size: 14px;
  color: var(--text-muted);
}

.skeleton.line {
  display: block;
  height: 40px;
}

@media (max-width: 767px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
  .actions {
    flex-wrap: wrap;
  }
}
</style>
