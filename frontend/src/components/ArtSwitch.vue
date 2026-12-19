<script setup lang="ts">
defineProps<{paper:boolean}>()
defineEmits<{toggle:[]}>()
</script>
<template>
  <span class="art-switch" role="group" aria-label="游戏风格">
   <button data-mode="night" :aria-pressed="!paper" @click="paper && $emit('toggle')"><span class="dot"></span>星夜原版</button>
   <button data-mode="day" :aria-pressed="paper" @click="!paper && $emit('toggle')"><span class="dot"></span>白昼手账</button>
  </span>
</template>
