<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, ChevronRight } from 'lucide-vue-next'

type ArrowName = 'up-right' | 'right' | 'left' | 'up' | 'chevron'
type ArrowVariant = 'circle' | 'dot' | 'line'

const props = withDefaults(
  defineProps<{
    /** up-right 用于卡片与外链，right 用于主行动，chevron 用于列表入口 */
    name?: ArrowName
    /** circle 为 34px 圆形描边按钮，dot 为胶囊内小圆，line 为纯线性图标 */
    variant?: ArrowVariant
    size?: number
  }>(),
  { name: 'up-right', variant: 'dot', size: 16 }
)

const icon = computed(() => {
  if (props.name === 'right') return ArrowRight
  if (props.name === 'left') return ArrowLeft
  if (props.name === 'up') return ArrowUp
  if (props.name === 'chevron') return ChevronRight
  return ArrowUpRight
})
</script>

<template>
  <span class="nav-arrow" :class="`nav-arrow--${variant}`" aria-hidden="true">
    <component :is="icon" :size="size" :stroke-width="1.6" />
  </span>
</template>
