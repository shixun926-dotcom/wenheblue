<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  src?: string
  alt?: string
  title: string
  ratio?: '16/9' | '16/10' | '2/1' | '4/3' | 'thumb'
  label?: string
  index?: string
  eager?: boolean
  showTitle?: boolean
}>()

const palettes = [
  { ink: '#0e1417', glow: '#1d4b53', edge: '#82c9c3' },
  { ink: '#15100c', glow: '#5a3620', edge: '#e0a36d' },
  { ink: '#10130e', glow: '#33472a', edge: '#a8c789' },
  { ink: '#121015', glow: '#3c2d4c', edge: '#c0a9d8' },
  { ink: '#0d1117', glow: '#283f5c', edge: '#9dbede' }
]

const hash = computed(() => {
  let value = 0
  for (const char of props.title) value = (value * 31 + char.charCodeAt(0)) % 9973
  return value
})

const paletteIndex = computed(() => {
  const label = (props.label || '').toLowerCase()
  if (label.includes('项目') || label.includes('project')) return 4
  if (label.includes('技术') || label.includes('engineer') || label.includes('code')) return 0
  if (label.includes('阅读') || label.includes('reading')) return 1
  if (label.includes('生活') || label.includes('life')) return 2
  return hash.value % palettes.length
})

const palette = computed(() => palettes[paletteIndex.value])
const initial = computed(() => props.title.trim().slice(0, 1).toUpperCase())

const posterStyle = computed(() => ({
  '--ink': palette.value.ink,
  '--glow': palette.value.glow,
  '--edge': palette.value.edge
}))

const aspect = computed(() => {
  switch (props.ratio) {
    case '16/10':
      return '16 / 10'
    case '2/1':
      return '2 / 1'
    case '4/3':
      return '4 / 3'
    case 'thumb':
      return '3 / 2'
    default:
      return '16 / 9'
  }
})
</script>

<template>
  <div
    class="cover"
    :style="{ aspectRatio: aspect }"
    :class="{ 'is-thumb': ratio === 'thumb', 'no-title': showTitle === false }"
  >
    <img
      v-if="src"
      :src="src"
      :alt="alt || title"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
    />
    <div v-else class="generated" :style="posterStyle" role="img" :aria-label="`${title} — cover`">
      <span class="wash" />
      <span class="mesh" />
      <span class="frame" />
      <span class="glyph">{{ initial }}</span>
      <span class="top">
        <span v-if="label" class="label">{{ label }}</span>
        <span v-if="index" class="index">{{ index }}</span>
      </span>
      <span class="bottom">
        <span v-if="showTitle !== false" class="title">{{ title }}</span>
        <span class="sig">WENHE — 2026</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.cover {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-img);
  border: 1px solid var(--border-subtle);
  background: var(--bg-subtle);
  container-type: inline-size;
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 700ms var(--ease), filter 400ms linear;
}

.cover:hover img {
  transform: scale(1.035);
}

.generated {
  position: absolute;
  inset: 0;
  overflow: hidden;
  color: #f1ede4;
  background: #0a0a09;
  transition: transform 900ms var(--ease);
}

.cover:hover .generated {
  transform: scale(1.018);
}

/* 卡片外已有标题时，海报改为“题头 + 单字徽记”的构图，避免标题重复 */
.no-title .glyph {
  right: 8%;
  bottom: 10%;
  font-size: 26cqw;
  line-height: 1;
  opacity: 0.4;
  color: var(--edge);
}

.no-title .label {
  /* label 仍参与调色板判定，但在无标题构图里让位给外部元素（状态徽章等） */
  display: none;
}

.no-title .bottom {
  gap: 0;
}

.wash {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(110% 95% at 82% 6%, var(--glow) 0%, transparent 58%),
    radial-gradient(90% 80% at 8% 100%, rgba(0, 0, 0, 0.55) 0%, transparent 65%),
    linear-gradient(158deg, var(--ink) 0%, #080807 105%);
}

.mesh {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(241, 237, 228, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(241, 237, 228, 0.06) 1px, transparent 1px);
  background-size: 9% 9%;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 78%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 78%);
}

.frame {
  position: absolute;
  inset: 4.5%;
  border: 1px solid rgba(241, 237, 228, 0.16);
  pointer-events: none;
}

.glyph {
  position: absolute;
  right: -1%;
  bottom: -12%;
  z-index: 1;
  font-family: var(--font-serif);
  font-size: 56cqw;
  font-weight: 600;
  line-height: 0.72;
  color: var(--edge);
  opacity: 0.08;
  user-select: none;
}

.top {
  position: absolute;
  top: 8%;
  left: 8%;
  right: 8%;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.label {
  font-family: var(--font-mono);
  font-size: clamp(9px, 1.25cqw, 11px);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--edge);
}

.index {
  font-family: var(--font-mono);
  font-size: clamp(9px, 1.25cqw, 11px);
  letter-spacing: 0.12em;
  color: rgba(241, 237, 228, 0.56);
}

.bottom {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 8%;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.title {
  max-width: 82%;
  font-family: var(--font-serif);
  font-size: clamp(13px, 3.5cqw, 28px);
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.015em;
  color: #f1ede4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-wrap: balance;
}

.sig {
  font-family: var(--font-mono);
  font-size: clamp(8px, 1.05cqw, 9.5px);
  letter-spacing: 0.18em;
  color: rgba(241, 237, 228, 0.5);
}

/* 缩略图：字形只作水印纹理，不抢读；不显示标题与标签（卡片外已有） */
.is-thumb .glyph {
  top: auto;
  left: auto;
  right: -6%;
  bottom: -18%;
  transform: none;
  font-size: 52cqw;
  line-height: 1;
  opacity: 0.12;
}

.is-thumb .frame {
  inset: 6%;
  border-color: rgba(241, 237, 228, 0.12);
}

.is-thumb .top,
.is-thumb .bottom,
.is-thumb .mesh {
  display: none;
}
</style>
