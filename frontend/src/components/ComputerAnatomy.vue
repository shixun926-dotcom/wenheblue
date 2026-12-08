<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import AnatomyScene3D from './AnatomyScene3D.vue'
import {
  ANATOMY_PARTS,
  DEVICE_META,
  GROUP_META,
  GROUP_ORDER,
  type DeviceId,
  type GroupId
} from '../lib/computer-anatomy'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const props = defineProps<{ lang: Lang }>()

const device = ref<DeviceId>('desktop')
const detached = ref<Record<string, boolean>>({})
const selectedId = ref<string | null>(null)
const focusGroup = ref<GroupId | 'all'>('all')
const showLabels = ref(true)
const spread = ref(1)
const sceneRef = ref<InstanceType<typeof AnatomyScene3D> | null>(null)

const parts = computed(() => ANATOMY_PARTS[device.value])
const meta = computed(() => DEVICE_META[device.value])
const selected = computed(() => parts.value.find((p) => p.id === selectedId.value))
const detachedCount = computed(() => parts.value.filter((p) => detached.value[p.id]).length)
const allDetached = computed(() => detachedCount.value === parts.value.length)
const names = computed(() => Object.fromEntries(parts.value.map((p) => [p.id, p.name[props.lang]])))

const focusParts = computed(() =>
  focusGroup.value === 'all'
    ? parts.value
    : parts.value.filter((p) => p.group === focusGroup.value)
)
const focusDetached = computed(() => focusParts.value.every((p) => detached.value[p.id]))

function isDetached(id: string): boolean {
  return detached.value[id] === true
}

function setAll(value: boolean) {
  for (const part of parts.value) detached.value[part.id] = value
}

function setFocus(value: boolean) {
  for (const part of focusParts.value) detached.value[part.id] = value
}

function togglePart(id: string) {
  detached.value[id] = !isDetached(id)
}

function switchDevice(id: DeviceId) {
  if (device.value === id) return
  device.value = id
  detached.value = {}
  selectedId.value = null
  focusGroup.value = 'all'
  spread.value = 1
}

function reset() {
  detached.value = {}
  selectedId.value = null
  focusGroup.value = 'all'
  spread.value = 1
  sceneRef.value?.resetView()
}

function selectPart(id: string | null) {
  if (!id) {
    selectedId.value = null
    return
  }
  selectedId.value = selectedId.value === id ? null : id
}

function groupName(id: GroupId): string {
  return GROUP_META[id].name[props.lang]
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const key = event.key.toLowerCase()
  if (key === 'e') setAll(true)
  else if (key === 'a') setAll(false)
  else if (key === '1') switchDevice('desktop')
  else if (key === '2') switchDevice('laptop')
  else if (key === 'v') sceneRef.value?.resetView()
  else if (event.key === 'Escape') selectedId.value = null
  else return
  event.preventDefault()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section class="anatomy" :aria-label="t(lang, 'lab.title')">
    <header class="lab-head">
      <div>
        <p class="kicker"><span class="dot" />INTERACTIVE 3D LAB — 01</p>
        <h2>{{ t(lang, 'lab.title') }}</h2>
        <p class="lede">{{ t(lang, 'lab.subtitle') }}</p>
      </div>
      <div class="device-tabs" role="tablist" :aria-label="t(lang, 'lab.device')">
        <button
          v-for="id in (['desktop', 'laptop'] as DeviceId[])"
          :key="id"
          role="tab"
          :aria-selected="device === id"
          :class="{ active: device === id }"
          @click="switchDevice(id)"
        >
          <span class="tab-index">{{ id === 'desktop' ? '01' : '02' }}</span>
          {{ DEVICE_META[id].name[lang] }}
        </button>
      </div>
    </header>

    <div class="lab-toolbar">
      <div class="actions">
        <button class="btn primary" :disabled="allDetached" @click="setAll(true)">{{ t(lang, 'lab.explodeAll') }}</button>
        <button class="btn" :disabled="detachedCount === 0" @click="setAll(false)">{{ t(lang, 'lab.assembleAll') }}</button>
        <button class="btn ghost" @click="reset">{{ t(lang, 'lab.reset') }}</button>
      </div>
      <div class="toggles">
        <label class="slider">
          <span>{{ t(lang, 'lab.spread') }}</span>
          <input v-model.number="spread" type="range" min="0.6" max="1.25" step="0.05" />
          <em>{{ Math.round(spread * 100) }}%</em>
        </label>
        <button class="chip-toggle" :class="{ on: showLabels }" @click="showLabels = !showLabels">
          {{ showLabels ? t(lang, 'lab.hideLabels') : t(lang, 'lab.showLabels') }}
        </button>
      </div>
    </div>

    <div class="group-bar">
      <span class="group-label">{{ t(lang, 'lab.byGroup') }}</span>
      <div class="group-chips">
        <button :class="{ active: focusGroup === 'all' }" @click="focusGroup = 'all'">
          {{ t(lang, 'lab.allGroups') }}
        </button>
        <button
          v-for="id in GROUP_ORDER"
          :key="id"
          :class="{ active: focusGroup === id }"
          :style="{ '--tone': GROUP_META[id].tone }"
          @click="focusGroup = id"
        >
          {{ groupName(id) }}
        </button>
      </div>
      <button v-if="focusGroup !== 'all'" class="group-action" @click="setFocus(!focusDetached)">
        {{ focusDetached ? t(lang, 'lab.assembleGroup') : t(lang, 'lab.explodeGroup') }}
        <span>{{ groupName(focusGroup) }}</span>
      </button>
    </div>

    <div class="lab-grid">
      <div class="stage-col">
        <div class="stage">
          <div class="stage-top">
            <span>{{ meta.badge[lang] }}</span>
            <span class="counter">
              {{ t(lang, 'lab.detached') }} <strong>{{ detachedCount }}</strong> / {{ parts.length }}
            </span>
          </div>
          <div class="progress"><span :style="{ width: `${(detachedCount / parts.length) * 100}%` }" /></div>

          <AnatomyScene3D
            ref="sceneRef"
            :device="device"
            :detached="detached"
            :selected-id="selectedId"
            :focus-group="focusGroup"
            :spread="spread"
            :show-labels="showLabels"
            :lang="lang"
            :names="names"
            @select="selectPart"
          />

          <div class="stage-foot">
            <span class="hint">
              <span class="hint-desktop">{{ t(lang, 'lab.dragHint') }}</span>
              <span class="hint-touch">{{ t(lang, 'lab.dragHintTouch') }}</span>
              <span class="swipe-hint">{{ t(lang, 'lab.swipeHint') }}</span>
            </span>
            <button class="view-btn" @click="sceneRef?.resetView()">{{ t(lang, 'lab.resetView') }} <span aria-hidden="true">⌖</span></button>
          </div>
        </div>

        <div class="legend">
          <span class="legend-title">{{ t(lang, 'lab.legend') }}</span>
          <span v-for="id in GROUP_ORDER" :key="id" class="legend-item">
            <i :style="{ background: GROUP_META[id].tone }" />
            {{ groupName(id) }}
            <em>{{ parts.filter((p) => p.group === id).length }}</em>
          </span>
        </div>
      </div>

      <aside class="inspector">
        <div v-if="selected" class="detail" :key="selected.id">
          <div class="detail-head">
            <span class="detail-index">{{ pad(selected.index) }}</span>
            <div>
              <h3>{{ selected.name[lang] }}</h3>
              <p class="detail-sub">{{ selected.subtitle[lang] }}</p>
            </div>
          </div>
          <span class="detail-group" :style="{ '--tone': GROUP_META[selected.group].tone }">
            {{ groupName(selected.group) }}
          </span>

          <div class="detail-block">
            <h4>{{ t(lang, 'lab.specs') }}</h4>
            <p>{{ selected.specs[lang] }}</p>
          </div>
          <div class="detail-block">
            <h4>{{ t(lang, 'lab.role') }}</h4>
            <p>{{ selected.role[lang] }}</p>
          </div>
          <div class="detail-block note">
            <h4>{{ t(lang, 'lab.note') }}</h4>
            <p>{{ selected.note[lang] }}</p>
          </div>

          <button class="part-action" @click="togglePart(selected.id)">
            {{ isDetached(selected.id) ? t(lang, 'lab.attachPart') : t(lang, 'lab.detachPart') }}
            <span aria-hidden="true">{{ isDetached(selected.id) ? '↑' : '↓' }}</span>
          </button>
        </div>

        <div v-else class="empty-detail">
          <span class="empty-mark">◎</span>
          <h3>{{ meta.name[lang] }}</h3>
          <p>{{ meta.desc[lang] }}</p>
          <p class="empty-hint">{{ t(lang, 'lab.emptyHint') }}</p>
        </div>

        <div class="parts-list">
          <h4 class="list-title">
            {{ t(lang, 'lab.partsList') }} <span>{{ parts.length }}</span>
          </h4>
          <div class="list-scroll">
            <button
              v-for="part in parts"
              :key="part.id"
              class="list-row"
              :class="{ active: selectedId === part.id, off: isDetached(part.id) }"
              @click="selectPart(part.id)"
            >
              <span class="row-index">{{ pad(part.index) }}</span>
              <span class="row-name">{{ part.name[lang] }}</span>
              <span class="row-dot" :style="{ '--tone': GROUP_META[part.group].tone }" />
            </button>
          </div>
        </div>
      </aside>
    </div>

    <footer class="lab-foot">
      <span>{{ t(lang, 'lab.keyboardHint3d') }}</span>
      <span class="copyright">{{ t(lang, 'lab.footnote') }}</span>
    </footer>
  </section>
</template>

<style scoped>
.anatomy {
  /* 实验区固定为亮色展台：即使站点处于深色主题，也保持明亮的拆装台观感 */
  color-scheme: light;
  --bg-base: #f3efe6;
  --bg-subtle: #eae4d8;
  --bg-elevated: #faf7f0;
  --text-primary: #161a20;
  --text-secondary: #414952;
  --text-muted: #625b4f;
  --border-subtle: rgba(22, 32, 50, 0.13);
  --border-strong: rgba(22, 32, 50, 0.28);
  --accent: #8a5c10;
  --accent-strong: #6f4a0b;
  --accent-soft: rgba(138, 92, 16, 0.1);
  --accent-text: #8a5c10;
  --accent-fill: #e0b14a;
  --accent-fill-strong: #edc266;
  --accent-on-fill: #171204;
  --glass-soft: rgba(22, 32, 50, 0.04);
  --shadow-card: 0 1px 2px rgba(60, 52, 36, 0.08), 0 10px 26px rgba(60, 52, 36, 0.06);
  --an-accent: var(--accent);
  --an-text: var(--text-primary);

  margin: 56px 0 0;
  padding: 30px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-panel);
  background: color-mix(in srgb, var(--bg-elevated) 90%, var(--bg-base));
  box-shadow: var(--shadow-card);
}

.lab-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.kicker {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.14em;
  color: var(--text-muted);
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

.lab-head h2 {
  margin: 14px 0 0;
  font-size: clamp(26px, 3vw, 40px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.035em;
}

.lede {
  max-width: 620px;
  margin: 10px 0 0;
  font-size: var(--fs-sm);
  line-height: 1.75;
  color: var(--text-secondary);
}

.device-tabs {
  display: flex;
  gap: 6px;
  padding: 5px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  background: var(--glass-soft);
}

.device-tabs button {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 40px;
  padding: 0 17px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--fs-sm);
  font-weight: 500;
  cursor: pointer;
  transition: background-color 180ms linear, color 180ms linear;
}

.device-tabs button:hover {
  color: var(--text-primary);
}

.device-tabs button.active {
  background: var(--accent-fill);
  color: var(--accent-on-fill);
}

.tab-index {
  font-family: var(--font-mono);
  font-size: 10px;
  opacity: 0.62;
}

.lab-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 26px;
  padding: 16px 0;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}

.actions,
.toggles {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.btn {
  min-height: 38px;
  padding: 0 15px;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  background: transparent;
  color: var(--text-primary);
  font-size: var(--fs-sm);
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 160ms linear, background-color 160ms linear, color 160ms linear;
}

.btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent-text);
}

.btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.btn.primary {
  border-color: var(--accent-fill);
  background: var(--accent-fill);
  color: var(--accent-on-fill);
  font-weight: 600;
}

.btn.primary:hover:not(:disabled) {
  background: var(--accent-fill-strong);
  border-color: var(--accent-fill-strong);
  color: var(--accent-on-fill);
}

.btn.ghost {
  border-color: transparent;
  color: var(--text-muted);
}

.slider {
  display: flex;
  align-items: center;
  gap: 9px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.slider input {
  width: 88px;
  accent-color: var(--accent);
  cursor: pointer;
}

.slider em {
  min-width: 34px;
  font-style: normal;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

.chip-toggle {
  position: relative;
  min-height: 34px;
  padding: 0 11px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font-size: var(--fs-xs);
  cursor: pointer;
}

/* 视觉高度 34px，命中区补到 ≥44px */
.chip-toggle::after {
  content: '';
  position: absolute;
  inset: -5px 0;
}

.chip-toggle.on {
  border-color: var(--accent);
  color: var(--accent-text);
}

.group-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 0 18px;
}

.group-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.group-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.group-chips button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 30px;
  padding: 0 10px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--fs-xs);
  cursor: pointer;
  transition: all 160ms linear;
}

.group-chips button::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--tone, var(--text-muted));
  opacity: 0.65;
}

/* 视觉 30px，命中区补到 ≥44px */
.group-chips button::after {
  content: '';
  position: absolute;
  inset: -7px 0;
}

.group-chips button:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.group-chips button.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-text);
  font-weight: 600;
}

.group-action {
  min-height: 30px;
  padding: 0 12px;
  margin-left: auto;
  border: 1px dashed var(--accent);
  border-radius: 6px;
  background: transparent;
  color: var(--accent-text);
  font-size: var(--fs-xs);
  cursor: pointer;
}

.group-action span {
  margin-left: 4px;
  opacity: 0.7;
}

.lab-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 306px;
  gap: 16px;
  align-items: start;
}

.stage,
.inspector {
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  background: color-mix(in srgb, var(--bg-subtle) 62%, transparent);
}

.stage {
  overflow: hidden;
}

.stage-top,
.stage-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 15px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.stage-top {
  border-bottom: 1px solid var(--border-subtle);
}

.counter strong {
  color: var(--accent-text);
  font-variant-numeric: tabular-nums;
}

.progress {
  height: 2px;
  background: var(--border-subtle);
}

.progress span {
  display: block;
  height: 100%;
  background: var(--accent);
  transition: width 600ms var(--ease);
}

.stage-foot {
  border-top: 1px solid var(--border-subtle);
}

.hint {
  font-family: var(--font-sans);
}

.swipe-hint {
  display: none;
}

.view-btn {
  min-height: 28px;
  padding: 0 10px;
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  white-space: nowrap;
  cursor: pointer;
}

.view-btn:hover {
  border-color: var(--accent);
  color: var(--accent-text);
}

.view-btn span {
  margin-left: 4px;
}

.legend {
  display: flex;
  align-items: center;
  gap: 8px 16px;
  flex-wrap: wrap;
  margin-top: 11px;
  padding: 0 4px;
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.legend-title {
  font-family: var(--font-mono);
  letter-spacing: 0.1em;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-item i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.legend-item em {
  font-family: var(--font-mono);
  font-style: normal;
  opacity: 0.55;
}

.inspector {
  display: flex;
  flex-direction: column;
  max-height: 768px;
  overflow: hidden;
}

.detail,
.empty-detail {
  padding: 18px;
  border-bottom: 1px solid var(--border-subtle);
}

.detail-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.detail-index {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--accent);
  border-radius: 7px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--accent-text);
}

.detail-head h3 {
  margin: 0;
  font-size: var(--fs-xl);
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.detail-sub {
  margin: 2px 0 0;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.detail-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
  padding: 4px 9px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-size: var(--fs-xs);
  color: var(--text-secondary);
}

.detail-group::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--tone);
}

.detail-block {
  margin-top: 18px;
}

.detail-block h4 {
  margin: 0 0 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.detail-block p {
  margin: 0;
  font-size: var(--fs-sm);
  line-height: 1.78;
  color: var(--text-secondary);
}

.detail-block.note p {
  padding-left: 10px;
  border-left: 2px solid var(--accent);
}

.part-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 38px;
  margin-top: 20px;
  padding: 0 13px;
  border: 1px solid var(--accent);
  border-radius: 7px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: var(--fs-sm);
  font-weight: 600;
  cursor: pointer;
}

.part-action:hover {
  background: var(--accent);
  color: var(--accent-on-fill);
}

.empty-mark {
  display: block;
  font-size: 26px;
  color: var(--accent);
  line-height: 1;
}

.empty-detail h3 {
  margin: 12px 0 0;
  font-size: var(--fs-xl);
  font-weight: 600;
}

.empty-detail p {
  margin: 9px 0 0;
  font-size: var(--fs-sm);
  line-height: 1.75;
  color: var(--text-secondary);
}

.empty-detail .empty-hint {
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.parts-list {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 14px 12px 12px;
}

.list-title {
  display: flex;
  justify-content: space-between;
  margin: 0 4px 10px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.list-title span {
  color: var(--accent-text);
}

.list-scroll {
  display: grid;
  gap: 2px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.list-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 30px;
  padding: 0 8px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-secondary);
  text-align: left;
  font-size: var(--fs-xs);
  cursor: pointer;
  transition: background-color 140ms linear, color 140ms linear;
}

.list-row:hover {
  background: var(--glass-soft);
  color: var(--text-primary);
}

.list-row.active {
  background: var(--accent-soft);
  color: var(--accent-text);
}

.row-index {
  font-family: var(--font-mono);
  font-size: 10px;
  opacity: 0.55;
}

.row-name {
  flex: 1;
}

.row-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--tone);
  opacity: 0.4;
}

.list-row.off .row-dot {
  opacity: 1;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tone) 20%, transparent);
}

/* 浅底上提高分组色可见度 */
.group-chips button::before,
.row-dot {
  opacity: 0.85;
}

.legend-item i,
.group-chips button::before,
.row-dot {
  box-shadow: 0 0 0 1px rgba(22, 32, 50, 0.1);
}

.lab-foot {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 18px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.copyright {
  opacity: 0.7;
}

@media (max-width: 1180px) {
  .lab-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .inspector {
    max-height: none;
  }

  .list-scroll {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-height: 260px;
  }
}

@media (max-width: 767px) {
  .anatomy {
    margin: 40px -8px 0;
    padding: 18px 14px;
  }

  .lab-head h2 {
    font-size: 26px;
  }

  .device-tabs {
    width: 100%;
  }

  .device-tabs button {
    flex: 1;
    justify-content: center;
    padding: 0 8px;
  }

  .lab-toolbar,
  .group-bar {
    align-items: flex-start;
  }

  .actions,
  .toggles {
    width: 100%;
  }

  .toggles {
    justify-content: space-between;
  }

  .actions .btn {
    flex: 1 1 auto;
    padding: 0 6px;
    font-size: 12px;
  }

  .group-action {
    margin-left: 0;
  }

  .stage-top,
  .stage-foot {
    padding: 9px 11px;
  }

  .hint {
    max-width: 62%;
    line-height: 1.5;
  }

  .swipe-hint {
    display: inline;
  }

  .list-scroll {
    grid-template-columns: minmax(0, 1fr);
    max-height: 220px;
  }
}
</style>
