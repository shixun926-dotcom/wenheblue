<script setup lang="ts">
import {computed,inject,ref} from 'vue'
import {units} from '../lib/starData'
import {libraryUrl} from '../lib/libraryArt'
const props=defineProps<{index:number,state:string}>()
const paper=inject('star-paper',ref(false))
const unit=computed(()=>units[props.index])
const src=computed(()=>libraryUrl(unit.value.files[paper.value?'day':'night'][props.state as 'idle']))
</script>
<template>
 <span class="library-unit fleet-model"><img :src="src" :alt="unit.name" :data-state="state" :data-hit="unit.anchors.hit.join(',')" :data-muzzle="unit.anchors.muzzle.join(',')"/></span>
</template>
<style scoped>
.library-unit{display:block;aspect-ratio:1;max-width:100%;pointer-events:none}
img{width:100%;display:block}
@media(prefers-reduced-motion:no-preference){
 img[data-state=idle]{animation:drift 3s ease-in-out infinite alternate}
 img[data-state=death]{animation:fall 1.3s both}
 img[data-state=attack]{animation:lunge .4s}
}
@keyframes drift{to{transform:translateY(-3%)}}
@keyframes fall{to{transform:translateY(8%) scale(.8);opacity:.16}}
@keyframes lunge{50%{transform:translateX(-10%)}}
</style>
