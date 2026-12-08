<script setup lang="ts">
import { computed } from 'vue'

/**
 * 真实画面封面：把截图作为主视觉，标题 / 副标题 / 说明文字叠在图上。
 *
 * - fit="bleed"（默认）：横版截图铺满画布，底部渐变压暗承载文字
 * - fit="plate"：方形 / 竖版截图按比例居中放置，文字留在左侧暗面
 *
 * 所有文案都由外部传入（项目 frontmatter / games.json），组件内不写死。
 */
const props = defineProps<{
  src: string
  alt?: string
  title: string
  subtitle?: string
  note?: string
  status?: { label: string; tone?: 'accent' | 'good' | 'muted' }
  fit?: 'bleed' | 'plate'
  position?: string
  eager?: boolean
}>()

const fit = computed(() => props.fit || 'bleed')
const imgStyle = computed(() => ({ objectPosition: props.position || 'center 35%' }))
/** 与 CoverImage 一致：本地 jpg/png 优先用同名 WebP，外链保持原样 */
const webpSrc = computed(() =>
  /^\/assets\/.+\.(jpe?g|png)$/i.test(props.src)
    ? props.src.replace(/\.(jpe?g|png)$/i, '.webp')
    : ''
)
</script>

<template>
  <div class="cover-art" :class="`is-${fit}`">
    <picture class="shot-picture">
      <source v-if="webpSrc" :srcset="webpSrc" type="image/webp" />
      <img
        class="shot"
        :src="src"
        :alt="alt || title"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : 'auto'"
        decoding="async"
        :style="imgStyle"
      />
    </picture>
    <span class="veil" aria-hidden="true" />

    <div class="copy">
      <span v-if="status" class="chip" :class="`tone-${status.tone || 'good'}`">{{ status.label }}</span>
      <p class="title">{{ title }}</p>
      <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
      <p v-if="note" class="note">{{ note }}</p>
    </div>
  </div>
</template>

<style scoped>
.cover-art {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  isolation: isolate;
  border-radius: var(--radius-img);
  border: 1px solid var(--glass-border);
  background: #070c18;
  container-type: inline-size;
}

.shot-picture {
  position: absolute;
  inset: 0;
  display: block;
}

.shot {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 800ms var(--ease);
}

.cover-art:hover .shot {
  transform: scale(1.02);
}

/* ——— bleed：整幅截图 + 底部渐隐 ——— */
.is-bleed .veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      rgba(4, 8, 16, 0.12) 0%,
      rgba(4, 8, 16, 0.1) 34%,
      rgba(4, 8, 16, 0.58) 68%,
      rgba(4, 8, 16, 0.9) 92%,
      rgba(4, 8, 16, 0.95) 100%
    ),
    linear-gradient(105deg, rgba(4, 8, 16, 0.5) 0%, rgba(4, 8, 16, 0) 52%);
}

.is-bleed .copy {
  position: absolute;
  left: 5.5%;
  right: 12%;
  bottom: 6.5%;
}

/* ——— plate：方形截图居中，文字留左 ——— */
.is-plate {
  background:
    radial-gradient(90% 120% at 88% 12%, rgba(78, 138, 168, 0.22), transparent 62%),
    radial-gradient(70% 90% at 4% 96%, rgba(242, 196, 92, 0.12), transparent 60%),
    linear-gradient(160deg, #0b1424 0%, #070c18 70%);
}

.is-plate::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(214, 227, 255, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(214, 227, 255, 0.055) 1px, transparent 1px);
  background-size: 7% 11%;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 82%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 82%);
  pointer-events: none;
}

.is-plate .shot {
  inset: auto 5% auto auto;
  top: 50%;
  width: 50%;
  height: auto;
  max-height: 86%;
  transform: translateY(-50%);
  object-fit: contain;
  border-radius: 4px;
  border: 1px solid rgba(214, 227, 255, 0.16);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
}

.cover-art.is-plate:hover .shot {
  transform: translateY(-50%) scale(1.015);
}

.is-plate .veil {
  display: none;
}

.is-plate .copy {
  position: absolute;
  left: 5.5%;
  right: 53%;
  top: 50%;
  transform: translateY(-50%);
}

/* ——— 文字层级 ——— */
.title {
  font-family: var(--font-serif);
  font-size: clamp(17px, 5.6cqw, 34px);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.015em;
  color: #f6f3ec;
  text-wrap: balance;
}

.is-plate .title {
  font-size: clamp(19px, 6.4cqw, 40px);
}

.subtitle {
  margin-top: 0.5em;
  font-size: clamp(10.5px, 2.35cqw, 14px);
  line-height: 1.55;
  color: rgba(246, 243, 236, 0.84);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note {
  margin-top: 0.7em;
  font-family: var(--font-mono);
  font-size: clamp(8.5px, 1.6cqw, 11px);
  line-height: 1.5;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(246, 243, 236, 0.68);
}

/* ——— 角标与编号：放在文字块内，避免遮挡截图自身的导航与头像 ——— */
.chip {
  display: inline-flex;
  align-items: center;
  margin-bottom: 0.75em;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(246, 243, 236, 0.24);
  background: rgba(8, 14, 27, 0.72);
  font-family: var(--font-mono);
  font-size: clamp(8.5px, 1.7cqw, 10.5px);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #f6f3ec;
}

.chip.tone-accent {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.chip.tone-good {
  border-color: rgba(168, 199, 137, 0.55);
  color: #c3dbab;
}

.chip.tone-muted {
  color: rgba(246, 243, 236, 0.62);
}


@container (max-width: 380px) {
  /* 小卡片上省掉第三行说明，保证标题与一句话卖点不被压扁 */
  .note {
    display: none;
  }

  .chip {
    margin-bottom: 0.6em;
    padding: 3px 8px;
  }

  .subtitle {
    margin-top: 0.35em;
    -webkit-line-clamp: 2;
  }
}

@container (max-width: 240px) {
  /* 首页小卡：只保留状态与名称，避免叠字压住画面 */
  .subtitle,
  .note {
    display: none;
  }

  .title {
    font-size: 7.2cqw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .shot,
  .cover-art:hover .shot {
    transition: none;
    transform: none;
  }
  .cover-art.is-plate:hover .shot {
    transform: translateY(-50%);
  }
}

/* 手机端压在深色封面上的字：守住可读下限，不跟容器宽度继续缩 */
@media (max-width: 639px) {
  .chip {
    font-size: var(--fs-chip);
    padding: 5px 10px;
    background: rgba(8, 14, 27, 0.86);
  }
  .subtitle {
    font-size: 12.5px;
  }
  .note {
    font-size: 11px;
  }
}
</style>
