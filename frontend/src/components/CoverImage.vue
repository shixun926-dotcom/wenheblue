<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  src?: string
  /** 首页 3:2 缩略图专用图；仅在 ratio="thumb" 时替换 src */
  thumbSrc?: string
  alt?: string
  title: string
  ratio?: '16/9' | '16/10' | '2/1' | '4/3' | 'thumb'
  label?: string
  index?: string
  eager?: boolean
  /** 卡片外已有标题时置 true，海报只留栏头与编号 */
  hideTitle?: boolean
}>()

/**
 * 生成式封面：编辑式字样海报。
 * 没有真实配图时，用「分类色 + 标题排版 + 印刷元素」构成一张可读的宣传图，
 * 而不是一块渐变加一个巨大的首字。
 */
const palettes = [
  { ink: '#061019', mid: '#0d3b4a', edge: '#7fd3e6' }, // 技术实践 · 冷青
  { ink: '#150f08', mid: '#4a2c14', edge: '#e8b06a' }, // 阅读思考 · 暖棕
  { ink: '#0c120a', mid: '#2c3d1e', edge: '#b9d38b' }, // 生活切片 · 苔绿
  { ink: '#0f0d16', mid: '#33254a', edge: '#c3aee0' }, // 项目 · 暮紫
  { ink: '#081018', mid: '#1d3a5c', edge: '#9dc4e8' } // 默认 · 深蓝
]

const hash = computed(() => {
  let value = 0
  for (const char of props.title) value = (value * 31 + char.charCodeAt(0)) % 9973
  return value
})

const paletteIndex = computed(() => {
  const label = (props.label || '').toLowerCase()
  if (label.includes('项目') || label.includes('project')) return 3
  if (label.includes('技术') || label.includes('engineer') || label.includes('code')) return 0
  if (label.includes('阅读') || label.includes('reading')) return 1
  if (label.includes('生活') || label.includes('life')) return 2
  return hash.value % palettes.length
})

const palette = computed(() => palettes[paletteIndex.value])

const posterStyle = computed(() => ({
  '--ink': palette.value.ink,
  '--mid': palette.value.mid,
  '--edge': palette.value.edge,
  '--tilt': `${(hash.value % 7) - 3}deg`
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

/**
 * 站内配图都同时提供了 WebP 版本（体积约为 JPEG 的 40%）。
 * 只对本地 /assets 下的 jpg/png 做替换，外链图片保持原样。
 */
const activeSrc = computed(() =>
  props.ratio === 'thumb' && props.thumbSrc ? props.thumbSrc : props.src
)

const webpSrc = computed(() => {
  const src = activeSrc.value || ''
  return /^\/assets\/.+\.(jpe?g|png)$/i.test(src) ? src.replace(/\.(jpe?g|png)$/i, '.webp') : ''
})
</script>

<template>
  <div
    class="cover"
    :style="{ aspectRatio: aspect }"
    :class="{ 'is-thumb': ratio === 'thumb', 'no-title': hideTitle }"
  >
    <picture v-if="activeSrc">
      <source v-if="webpSrc" :srcset="webpSrc" type="image/webp" />
      <img
        :src="activeSrc"
        :alt="alt || title"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : 'auto'"
        decoding="async"
      />
    </picture>
    <div v-else class="generated" :style="posterStyle" role="img" :aria-label="`${title} — cover`">
      <span class="wash" />
      <span class="ring" />
      <span class="grid" />
      <span class="grain" />
      <span class="veil" />

      <span class="top">
        <span v-if="label" class="label">{{ label }}</span>
        <span v-if="index" class="index">{{ index }}</span>
      </span>

      <span class="bottom">
        <span v-if="!hideTitle" class="rule" />
        <span v-if="!hideTitle" class="title">{{ title }}</span>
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

.cover picture {
  display: block;
  width: 100%;
  height: 100%;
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
  color: #f5f1e8;
  background: var(--ink);
  transition: transform 900ms var(--ease);
}

.cover:hover .generated {
  transform: scale(1.018);
}

/* 分类色的斜向印色 + 右上冷光 */
.wash {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(78% 70% at 84% 4%, color-mix(in srgb, var(--edge) 32%, transparent) 0%, transparent 62%),
    linear-gradient(158deg, var(--ink) 6%, var(--mid) 62%, #05080e 118%);
}

/* 印刷感的圆环，压在左下角出画 */
.ring {
  position: absolute;
  left: -18%;
  bottom: -52%;
  width: 78%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid color-mix(in srgb, var(--edge) 42%, transparent);
  opacity: 0.55;
}

/* 细网格，只在上半部可见 */
.grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(245, 241, 232, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(245, 241, 232, 0.07) 1px, transparent 1px);
  background-size: 11% 15%;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.85), transparent 62%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.85), transparent 62%);
}

.grain {
  position: absolute;
  inset: 0;
  opacity: 0.16;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
}

/* 标题区压暗：让衬线白字在任何分类底色上都稳定达到可读对比度 */
.veil {
  position: absolute;
  inset: 42% 0 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgba(4, 7, 12, 0) 0%,
    rgba(4, 7, 12, 0.42) 48%,
    rgba(4, 7, 12, 0.72) 100%
  );
  pointer-events: none;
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
  gap: 10px;
}

.label {
  font-family: var(--font-mono);
  font-size: clamp(8px, 3.6cqw, 10.5px);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--edge);
  white-space: nowrap;
}

.index {
  font-family: var(--font-mono);
  font-size: clamp(8px, 3.4cqw, 10px);
  letter-spacing: 0.12em;
  color: rgba(245, 241, 232, 0.5);
  font-variant-numeric: tabular-nums;
}

.bottom {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 7.5%;
  z-index: 2;
  display: flex;
  flex-direction: column;
}

/* 标题上方的一道短杠：报纸式栏头 */
.rule {
  width: 22px;
  height: 2px;
  margin-bottom: clamp(4px, 1.6cqw, 9px);
  background: var(--edge);
}

.title {
  font-family: var(--font-serif);
  font-size: clamp(11px, 8.2cqw, 27px);
  font-weight: 600;
  line-height: 1.26;
  letter-spacing: 0.005em;
  color: #f8f5ee;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-wrap: balance;
  text-shadow: 0 1px 12px rgba(3, 6, 12, 0.6);
}

.sig {
  margin-top: clamp(3px, 1.4cqw, 9px);
  font-family: var(--font-mono);
  font-size: clamp(6.5px, 2.6cqw, 8.5px);
  letter-spacing: 0.18em;
  color: rgba(245, 241, 232, 0.42);
}

/* 缩略图：标题承担主视觉，去掉签名行，标题最多三行 */
.is-thumb .title {
  font-size: clamp(13px, 11.6cqw, 26px);
  -webkit-line-clamp: 3;
  line-clamp: 3;
  line-height: 1.24;
  letter-spacing: -0.005em;
}

.is-thumb .sig {
  display: none;
}

.is-thumb .bottom {
  bottom: 8%;
}

/* 卡片外已有标题时，只保留栏头与编号 */
.no-title .title,
.no-title .rule {
  display: none;
}
</style>
