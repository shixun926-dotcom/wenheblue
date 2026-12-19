<script setup lang="ts">
import {computed,inject,ref,onUnmounted} from 'vue'
import {libraryUrl} from '../lib/libraryArt'
const props=defineProps<{scene:string,stage:number}>()
const paper=inject('star-paper',ref(false))
const media=window.matchMedia('(orientation: portrait)')
const portrait=ref(media.matches)
const rotate=()=>portrait.value=media.matches
media.addEventListener('change',rotate)
onUnmounted(()=>media.removeEventListener('change',rotate))
const sheets=import.meta.glob<string>('../assets/daylight/routes/*.svg',{eager:true,query:'?raw',import:'default'})
const sheet=computed(()=>sheets['../assets/daylight/routes/'+props.scene+'-'+(portrait.value?'port':'land')+'.svg'])
const assets=import.meta.glob('../assets/route-bg/*.png',{eager:true,import:'default',query:'?url'}) as Record<string,string>
const url=(aspect:string)=>props.scene.startsWith('region-')?libraryUrl(props.scene+'/'+(paper.value?'day':'night')+'/bg-'+aspect+'.svg'):assets['../assets/route-bg/'+props.scene+'-'+aspect+'.png']
const variant=computed(()=>props.scene==='unreg-clock'?'clock':['arrival','near','deep','beacon','guard'][props.stage])
</script>
<template>
 <div class="backdrop" :class="[scene,variant]" aria-hidden="true">
  <div v-if="paper&&sheet" class="sheet" v-html="sheet"/>
  <picture v-else-if="scene" :key="scene">
   <source media="(orientation: portrait)" :srcset="url('port')"/>
   <img :src="url('land')" alt="" fetchpriority="high" decoding="async"/>
  </picture>
  <span v-if="scene&&!paper" class="light"></span>
 </div>
</template>
<style scoped>
.backdrop{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:#070e20;--light:255,190,101}
.backdrop:not(:has(picture)){background:radial-gradient(ellipse at 52% 20%,#33488766,transparent 65%),linear-gradient(#07172dd9,#080b20ef),url(/assets/background/starry-night.jpg) center/cover}
picture,img,.light,.backdrop:after{position:absolute;inset:0;display:block;width:100%;height:100%}
img{object-fit:cover;object-position:50% 25%;transform-origin:50% 24%;transition:transform 1.5s ease}
.near img{transform:scale(1.05)}
.deep img{transform:scale(1.11)}
.beacon img{transform:scale(1.15)}
.guard img{transform:scale(1.19)}
.forge-port{--light:255,92,36}
.backdrop:after{content:'';background:linear-gradient(#030a19a6,transparent 25%,#060b1e33 50%,#05091b70)}
.beacon .light{background:radial-gradient(ellipse at 50% 24%,rgba(var(--light),.28),transparent 32%);animation:signal 3.6s ease-in-out infinite alternate}
.guard .light{background:radial-gradient(ellipse at 50% 24%,rgba(var(--light),.22),transparent 45%),radial-gradient(ellipse,transparent 48%,#9c312644)}
.clock .light{background:radial-gradient(ellipse at 50% 24%,#ffe3a125,transparent 35%);animation:signal 6s ease-in-out infinite alternate}
@keyframes signal{to{opacity:.28}}
@media(prefers-reduced-motion:reduce){.backdrop img{transform:none;transition:none}.backdrop .light{animation:none}}
.backdrop:has(.sheet){background:#fff9ea}
.backdrop[class*="region-"]:after,.backdrop:has(.sheet):after,.backdrop:not(.guard,.clock) :deep(.dl-guard){display:none}
/* Cropped margins carry static plate captions. The live HUD shows the current location. */
.sheet :deep(text:not([text-anchor="middle"])){display:none}
.sheet{position:absolute;inset:0}
</style>
