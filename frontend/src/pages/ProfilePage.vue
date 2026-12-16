<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from '../lib/auth'
import { authApi } from '../lib/api'
import { badgeStore } from '../lib/badgeStore'
import { BADGES, BADGE_BY_ID, type BadgeMeta } from '../lib/badges'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const router = useRouter()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

usePageMeta(
  computed(() => t(lang.value, 'profile.title')),
  computed(() => t(lang.value, 'profile.desc'))
)

const loggedIn = computed(() => auth.isLoggedIn.value)
const user = computed(() => auth.state.user)

// ---------- 头像上传 ----------
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_BYTES = 2 * 1024 * 1024
const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const notice = ref('')
const noticeError = ref(false)
const previewUrl = ref('')
let previewObjectUrl = ''

function initial(name?: string | null): string {
  return (name || '?').trim().slice(0, 1).toUpperCase()
}

function openPicker() {
  fileInput.value?.click()
}

function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!ALLOWED_TYPES.includes(file.type)) {
    notice.value = t(lang.value, 'profile.avatarType')
    noticeError.value = true
    return
  }
  if (file.size > MAX_BYTES) {
    notice.value = t(lang.value, 'profile.avatarSize')
    noticeError.value = true
    return
  }
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl)
  previewObjectUrl = URL.createObjectURL(file)
  previewUrl.value = previewObjectUrl
  notice.value = ''
  void upload(file)
}

async function upload(file: File) {
  uploading.value = true
  notice.value = ''
  try {
    const updated = await authApi.uploadAvatar(file)
    auth.applyUser(updated)
    notice.value = t(lang.value, 'profile.avatarDone')
    noticeError.value = false
  } catch (e) {
    notice.value = (e as Error).message || t(lang.value, 'profile.avatarFailed')
    noticeError.value = true
    previewUrl.value = ''
  } finally {
    uploading.value = false
  }
}

function openLogin() {
  auth.openLogin('login')
}

/** 退出账号：清本地登录态并回到首页 */
function signOut() {
  auth.logout()
  void router.push(lang.value === 'zh' ? '/' : '/en')
}

// ---------- 徽章 ----------
const earnedMap = computed(() => new Map(badgeStore.state.earned.map((b) => [b.id, b])))
const earnedCount = computed(() => badgeStore.state.earned.length)

/** 已获得且佩戴（展示中）的徽章，按 displayOrder 排序 */
const wornBadges = computed(() =>
  badgeStore.state.earned
    .filter((b) => b.equipped)
    .map((b) => BADGE_BY_ID.get(b.id))
    .filter((b): b is BadgeMeta => !!b)
)

/** 展开区展示完整目录：已获得与未获得均在列，未获得以暗色区分 */
const catalog = computed(() => BADGES)

/** 收起态只渲染首行；列数按容器宽度计算，避免响应式下换行 */
const BADGE_COLUMN_WIDTH = 88
const BADGE_COLUMN_GAP = 12
const wornRow = ref<HTMLElement | null>(null)
const wornColumns = ref(11)
const collapsedBadges = computed(() => wornBadges.value.slice(0, wornColumns.value))

function measureWornColumns() {
  const width = wornRow.value?.clientWidth
  if (!width) return
  wornColumns.value = Math.max(
    1,
    Math.floor((width + BADGE_COLUMN_GAP) / (BADGE_COLUMN_WIDTH + BADGE_COLUMN_GAP))
  )
}

onMounted(() => {
  measureWornColumns()
  window.addEventListener('resize', measureWornColumns)
})

const showAll = ref(false)
const detail = ref<BadgeMeta | null>(null)

function badgeName(b: BadgeMeta): string {
  return lang.value === 'zh' ? b.name : b.nameEn
}
function badgeCondition(b: BadgeMeta): string {
  return lang.value === 'zh' ? b.condition : b.conditionEn
}
function isEarned(id: number): boolean {
  return earnedMap.value.has(id)
}
function earnedDate(id: number): string {
  const rec = earnedMap.value.get(id)
  if (!rec) return ''
  return (rec.earnedAt || '').slice(0, 10)
}

/** 点击已获得徽章：切换展示状态并立即保存 */
async function toggleWorn(b: BadgeMeta) {
  const rec = earnedMap.value.get(b.id)
  if (!rec) return
  const items = badgeStore.state.earned.map((item) => ({
    badgeId: item.id,
    equipped: item.id === b.id ? !item.equipped : item.equipped
  }))
  const ok = await badgeStore.saveDisplay(items)
  badgeNotice.value = t(lang.value, ok ? 'badge.saved' : 'badge.saveFail')
  badgeNoticeError.value = !ok
}

const badgeNotice = ref('')
const badgeNoticeError = ref(false)

function openDetail(b: BadgeMeta) {
  detail.value = b
}

watch(
  () => auth.state.ready && loggedIn.value,
  (ok) => { if (ok) badgeStore.load() },
  { immediate: true }
)

watch(loggedIn, async (ok) => {
  if (!ok) return
  await nextTick()
  measureWornColumns()
}, { immediate: true })

watch(showAll, async (value) => {
  if (value) return
  await nextTick()
  measureWornColumns()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measureWornColumns)
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl)
})
</script>

<template>
  <main class="profile-page container">
    <header class="page-head">
      <p class="kicker">MEMBERS — {{ lang === 'zh' ? '个人中心' : 'YOUR SPACE' }}</p>
      <h1>{{ t(lang, 'profile.title') }}</h1>
      <p class="lead">{{ t(lang, 'profile.desc') }}</p>
    </header>

    <section v-if="!loggedIn" class="auth-gate panel">
      <p>{{ t(lang, 'profile.loginRequired') }}</p>
      <button class="primary" type="button" @click="openLogin">{{ t(lang, 'auth.login') }}</button>
    </section>

    <section v-else class="profile-grid">
      <div class="panel avatar-panel">
        <h2>{{ t(lang, 'profile.avatarTitle') }}</h2>
        <div class="avatar-stage">
          <span class="avatar-circle">
            <img v-if="previewUrl || user?.avatarUrl" :src="previewUrl || user?.avatarUrl || ''" :alt="user?.nickname || ''" />
            <span v-else>{{ initial(user?.nickname) }}</span>
          </span>
          <span v-if="uploading" class="avatar-loading">{{ t(lang, 'profile.uploading') }}</span>
        </div>
        <input
          ref="fileInput"
          class="visually-hidden"
          type="file"
          :accept="ALLOWED_TYPES.join(',')"
          @change="onPick"
        />
        <button class="primary" type="button" :disabled="uploading" @click="openPicker">
          {{ t(lang, 'profile.uploadAvatar') }}
        </button>
        <p class="hint">{{ t(lang, 'profile.avatarHint') }}</p>
        <p v-if="notice" class="notice" :class="{ error: noticeError }" role="status">{{ notice }}</p>
      </div>

      <div class="panel info-panel">
        <h2>{{ t(lang, 'profile.infoTitle') }}</h2>
        <dl class="info-list">
          <div>
            <dt>{{ t(lang, 'profile.nickname') }}</dt>
            <dd>{{ user?.nickname }}</dd>
          </div>
          <div>
            <dt>{{ t(lang, 'profile.account') }}</dt>
            <dd>{{ user?.username }}</dd>
          </div>
        </dl>
        <p class="hint">{{ t(lang, 'profile.accountHint') }}</p>
        <button class="logout-btn" type="button" @click="signOut">{{ t(lang, 'profile.logout') }}</button>
      </div>
    </section>

    <!-- 徽章区 -->
    <section v-if="loggedIn" class="panel badge-panel">
      <div class="badge-head">
        <div>
          <h2>{{ t(lang, 'badge.title') }}</h2>
          <p class="hint">{{ t(lang, 'badge.desc') }}</p>
        </div>
        <span class="badge-count">{{ t(lang, 'badge.earned').replace('{n}', String(earnedCount)).replace('{total}', String(BADGES.length)) }}</span>
      </div>

      <!-- 收起态：只展示首行 -->
      <div
        v-if="!showAll"
        ref="wornRow"
        class="worn-row"
        :style="{ '--badge-columns': wornColumns }"
      >
        <button
          v-for="b in collapsedBadges"
          :key="b.id"
          class="worn-badge"
          type="button"
          :title="t(lang, 'badge.hide')"
          @click="toggleWorn(b)"
        >
          <span class="medal">
            <img :src="b.img" :alt="badgeName(b)" decoding="async" width="256" height="256" />
          </span>
          <span class="worn-name">{{ badgeName(b) }}</span>
          <span class="worn-mask">{{ t(lang, 'badge.hide') }}</span>
        </button>
        <p v-if="!collapsedBadges.length" class="hint">{{ t(lang, 'badge.hiddenTip') }}</p>
      </div>

      <button class="text-btn" type="button" @click="showAll = !showAll">
        {{ showAll ? t(lang, 'badge.collapse') : t(lang, 'badge.showAll') }}
      </button>

      <!-- 展开态：完整目录，含未获得徽章 -->
      <div v-if="showAll" class="catalog-grid">
        <button
          v-for="b in catalog"
          :key="b.id"
          class="catalog-badge"
          :class="{ locked: !isEarned(b.id) }"
          type="button"
          @click="openDetail(b)"
        >
          <span class="medal">
            <img :src="b.img" :alt="badgeName(b)" loading="lazy" decoding="async" width="256" height="256" />
            <span v-if="!isEarned(b.id)" class="lock-tag">{{ t(lang, 'badge.locked') }}</span>
          </span>
          <span class="catalog-name">{{ badgeName(b) }}</span>
        </button>
      </div>

      <p v-if="badgeNotice" class="notice" :class="{ error: badgeNoticeError }" role="status">{{ badgeNotice }}</p>
    </section>

    <RouterLink class="back-link" :to="lang === 'zh' ? '/' : '/en'">
      <NavArrow name="left" :size="14" />
      {{ t(lang, 'profile.back') }}
    </RouterLink>

    <!-- 详情弹窗 -->
    <Teleport to="body">
      <Transition name="auth-fade">
        <div v-if="detail" class="detail-mask" @click.self="detail = null">
          <div class="detail-card" role="dialog" aria-modal="true">
            <button class="auth-close" type="button" aria-label="close" @click="detail = null">✕</button>
            <p class="detail-kicker">{{ t(lang, 'badge.detailTitle') }}</p>
            <span class="detail-medal" :class="{ locked: !isEarned(detail.id) }">
              <img :src="detail.img" :alt="badgeName(detail)" decoding="async" width="256" height="256" />
            </span>
            <h3>{{ badgeName(detail) }}</h3>
            <p class="detail-cond">
              <span>{{ t(lang, 'badge.condition') }}：</span>{{ badgeCondition(detail) }}
            </p>
            <p v-if="isEarned(detail.id)" class="detail-earned">
              {{ t(lang, 'badge.earnedAt').replace('{date}', earnedDate(detail.id)) }}
            </p>
            <p v-else class="detail-locked">{{ t(lang, 'badge.locked') }}</p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </main>
</template>

<style scoped>
.profile-page {
  padding-top: calc(var(--header-total-h) + 40px);
  padding-bottom: 80px;
  min-height: 70vh;
}

.page-head { max-width: 720px; margin-bottom: 32px; }
.kicker { font-family: var(--font-mono); font-size: var(--fs-xs); letter-spacing: 0.12em; color: var(--accent); }
.page-head h1 { margin-top: 10px; font-size: var(--fs-h2); font-weight: 600; letter-spacing: -0.02em; }
.lead { margin-top: 10px; font-size: var(--fs-sm); line-height: 1.7; color: var(--text-secondary); }

.panel {
  padding: 24px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-panel);
  background: var(--glass);
  box-shadow: var(--glass-shadow);
}

.auth-gate { max-width: 520px; display: flex; flex-direction: column; align-items: flex-start; gap: 18px; color: var(--text-secondary); }
.profile-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.panel h2 { font-size: var(--fs-lg); font-weight: 600; margin-bottom: 20px; }
.avatar-stage { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; margin-bottom: 18px; }
.avatar-circle {
  display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%;
  overflow: hidden; border: 1px solid var(--border-strong); background: var(--accent-soft);
  color: var(--accent); font-family: var(--font-serif); font-size: 40px;
}
.avatar-circle img { width: 100%; height: 100%; object-fit: cover; }
.avatar-loading { font-size: 12px; color: var(--text-muted); }

.primary {
  height: 40px; padding: 0 20px; border-radius: 999px; background: var(--accent);
  color: var(--accent-contrast); font-size: 13px; font-weight: 500; transition: opacity 160ms linear;
}
.primary:hover:not(:disabled) { opacity: 0.88; }
.primary:disabled { opacity: 0.6; cursor: wait; }

.hint { margin-top: 12px; font-size: 12px; line-height: 1.6; color: var(--text-muted); }
.notice { margin-top: 12px; font-size: 12px; color: var(--accent); }
.notice.error { color: var(--accent); }
.logout-btn {
  margin-top: 18px;
  height: 38px;
  padding: 0 18px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  font-size: 13px;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear, background-color 160ms linear;
}
.logout-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}
.info-list { display: flex; flex-direction: column; gap: 16px; }
.info-list > div { display: flex; flex-direction: column; gap: 4px; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle); }
.info-list dt { font-size: 12px; color: var(--text-muted); }
.info-list dd { font-size: 14px; color: var(--text-primary); word-break: break-all; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

/* 徽章区 */
.badge-panel { margin-top: 20px; }
.badge-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.badge-head h2 { margin-bottom: 4px; }
.badge-count { flex-shrink: 0; font-family: var(--font-mono); font-size: 12px; color: var(--accent); }

/* 徽章奖章容器：透明图形 + 柔和底纹，供各处复用 */
.medal {
  position: relative; display: grid; place-items: center; aspect-ratio: 1; width: 100%;
  border-radius: 50%; border: 1px solid var(--border-subtle);
  background: radial-gradient(circle at 50% 40%, rgba(255, 244, 214, 0.12), transparent 70%), var(--bg-subtle);
}
.medal img { width: 92%; height: 92%; object-fit: contain; display: block; }

.worn-row {
  display: grid;
  grid-template-columns: repeat(var(--badge-columns, 11), minmax(0, 88px));
  justify-content: start;
  gap: 12px;
  margin: 18px 0 14px;
}
.worn-row > .hint { grid-column: 1 / -1; }
.worn-badge {
  position: relative; width: 100%; max-width: 88px; display: flex; flex-direction: column; align-items: center;
  gap: 6px; border: 0; background: transparent; cursor: pointer; padding: 0;
}
.worn-badge .medal { transition: transform 160ms ease, border-color 160ms linear; }
.worn-badge:hover .medal { transform: translateY(-2px); border-color: var(--accent); }
.worn-name { font-size: 11px; color: var(--text-secondary); text-align: center; }
.worn-mask {
  position: absolute; top: 34px; left: 50%; transform: translateX(-50%);
  padding: 2px 7px; font-size: 10px; white-space: nowrap; border-radius: 999px;
  background: var(--scrim); color: var(--text-primary); opacity: 0; transition: opacity 160ms linear;
}
.worn-badge:hover .worn-mask { opacity: 1; }

.text-btn {
  font-size: 12px; color: var(--accent); border-bottom: 1px solid currentColor;
  padding-bottom: 2px; margin-top: 4px;
}
.text-btn:hover { opacity: 0.82; }

.catalog-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 14px 10px; margin-top: 20px;
}
.catalog-badge {
  display: flex; flex-direction: column; align-items: center; gap: 7px;
  padding: 6px 4px; border: 0; background: transparent; cursor: pointer;
}
.catalog-badge:not(.locked) .medal { border-color: var(--border-strong); }
.catalog-badge:not(.locked):hover .medal { transform: translateY(-2px); border-color: var(--accent); }
.catalog-badge .medal { transition: transform 160ms ease, border-color 160ms linear; }
.catalog-badge.locked .medal img { filter: grayscale(1) brightness(0.5); opacity: 0.55; }
.catalog-badge.locked .catalog-name { color: var(--text-muted); }
.catalog-name { font-size: 11px; color: var(--text-secondary); text-align: center; line-height: 1.35; }
.lock-tag {
  position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%);
  padding: 1px 6px; font-size: 9px; white-space: nowrap;
  border-radius: 999px; background: var(--scrim); color: var(--text-muted);
}

.back-link { display: inline-flex; align-items: center; gap: 6px; margin-top: 32px; font-size: 13px; color: var(--text-muted); }
.back-link:hover { color: var(--accent); }

/* 详情弹窗 */
.detail-mask {
  position: fixed; inset: 0; z-index: 320; display: grid; place-items: center; padding: 20px;
  background: rgba(8, 12, 20, 0.7); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
}
.detail-card {
  position: relative; width: min(360px, 100%); padding: 28px; border: 1px solid var(--border-strong);
  border-radius: 18px; background: var(--bg-elevated); box-shadow: var(--shadow-float); text-align: center;
}
.auth-close { position: absolute; top: 14px; right: 16px; font-size: 14px; color: var(--text-muted); }
.auth-close:hover { color: var(--accent); }
.detail-kicker { font-family: var(--font-mono); font-size: var(--fs-xs); letter-spacing: 0.12em; color: var(--accent); }
.detail-medal {
  position: relative; display: grid; place-items: center; width: 180px; height: 180px;
  margin: 16px auto 12px; border-radius: 50%; border: 1px solid var(--border-strong);
  background: radial-gradient(circle at 50% 40%, rgba(255, 244, 214, 0.14), transparent 70%), var(--bg-subtle);
}
.detail-medal img { width: 92%; height: 92%; object-fit: contain; display: block; }
.detail-medal.locked img { filter: grayscale(1) brightness(0.5); opacity: 0.55; }
.detail-card h3 { font-family: var(--font-serif); font-size: 20px; color: var(--text-primary); }
.detail-cond { margin-top: 12px; font-size: 13px; line-height: 1.6; color: var(--text-secondary); }
.detail-cond span { color: var(--text-muted); }
.detail-earned { margin-top: 10px; font-size: 12px; color: var(--accent); }
.detail-locked { margin-top: 10px; font-size: 12px; color: var(--text-muted); }

.auth-fade-enter-active, .auth-fade-leave-active { transition: opacity 180ms linear; }
.auth-fade-enter-from, .auth-fade-leave-to { opacity: 0; }

@media (max-width: 719px) {
  .profile-grid { grid-template-columns: 1fr; }
}
</style>
