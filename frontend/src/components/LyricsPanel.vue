<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ slug: string; time: number; enabled: boolean; zh: boolean }>()
const emit = defineEmits<{ seek: [seconds: number] }>()
const files = import.meta.glob<string>('../../content/lyrics/*.lrc', { query: '?raw', import: 'default', eager: true })
const raw = computed(() => files['../../content/lyrics/' + props.slug + '.lrc'] || '')
const source = computed(() => raw.value.match(/https:\/\/lrclib\.net\/api\/get\/\d+/)?.[0])
const lines = computed(() => Array.from(raw.value.matchAll(/^\[(\d+):(\d+(?:\.\d+)?)\][ \t]*(.+)$/gm),
  m => ({ time: Number(m[1])*60 + Number(m[2]), text: m[3].trim() }))
  .filter(line => line.text).sort((a,b) => a.time - b.time))
const active = computed(() => lines.value.reduce((idx,line,i) => line.time <= props.time ? i : idx, -1))
const panel = ref<HTMLElement>()
watch([active, () => props.slug], ([i,slug], old) => {
  const box = panel.value
  const row = box?.children[Math.max(0,i)] as HTMLElement | undefined
  if (box && row) box.scrollTo({
    top: row.offsetTop + (row.offsetHeight - box.clientHeight)/2,
    behavior: slug !== old?.[1] || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  })
}, { flush:'post', immediate:true })
</script>

<template>
  <div class="lyrics">
    <div ref="panel" class="lines" tabindex="0" :aria-label="zh ? '歌词' : 'Lyrics'">
      <button v-for="(line,i) in lines" :key="slug+i" :disabled="!enabled"
        :class="{current: i === active || (active < 0 && i === 0 && time === 0)}" @click="emit('seek',line.time)">{{ line.text }}</button>
      <p v-if="!lines.length">{{ zh ? '暂无歌词' : 'Lyrics unavailable' }}</p>
    </div>
    <a v-if="source" :href="source" target="_blank" rel="noopener">{{ zh ? '歌词' : 'Lyrics' }} · LRCLIB ↗</a>
  </div>
</template>

<style scoped>
.lyrics {
  --height: clamp(280px, 30vw, 420px);
  background: radial-gradient(ellipse at top left,#20675f99,transparent 75%),linear-gradient(#101938cc,#071421f5),url('/assets/background/starry-night.jpg') center/cover;
  border-radius: 18px;
  color: white;
  text-align: center;
  padding: 14px 0;
}
.lines {
  position: relative;
  box-sizing: border-box;
  height: var(--height);
  padding: calc(var(--height)/2 - 24px) 6%;
  overflow: auto;
  scrollbar-width: none;
  mask-image: linear-gradient(transparent,#000 18% 82%,transparent);
}
button {
  display:block; width:100%; min-height:48px; padding:9px 0;
  color:#dceaeaba; font-size:clamp(15px,1.25vw,19px); line-height:1.6;
  text-align:center; cursor:pointer; opacity:1;
}
button:disabled { cursor:default }
button:enabled:hover { color:white }
.current { color:#70f2be; font-weight:700; transform:scale(1.08) }
a { color:#c4dedb; font-size:12px; letter-spacing:.06em }
@media (prefers-reduced-motion:no-preference) {
  button { transition:color .3s, transform .3s }
}
</style>
