<script setup lang="ts">
import {computed} from 'vue'
import type {Run} from '../lib/starRun'
import {enemies} from '../lib/starData'
const props=defineProps<{run:Run,regions:string[]}>()
const emit=defineEmits<{enter:[route:string]}>()
const start=computed(()=>Math.floor(props.run.step/5)*5)
const stops=computed(()=>props.run.routes.slice(start.value,start.value+5))
function y(count:number,i:number){return count===1?85:i===0?40:130}
</script>
<template>
<div class="chart">
 <div class="regions"><span v-for="(name,i) in regions" :key="name" :class="{here:i*5===start}">{{i*5<start?'✓':'0'+(i+1)}} {{name}}</span></div>
 <svg viewBox="0 0 500 170" aria-label="当前星域航线">
  <g v-for="(stop,i) in stops.slice(0,4)" :key="i">
   <g v-for="(a,j) in stop" :key="j">
    <path v-for="(b,k) in stops[i+1]" :key="k" :class="{sailed:run.trail[start+i]===a && (run.trail[start+i+1]===b||start+i+1===run.step)}"
     :d="'M'+(50+i*100)+' '+y(stop.length,j)+' c50 0 50 '+(y(stops[i+1].length,k)-y(stop.length,j))+' 100 '+(y(stops[i+1].length,k)-y(stop.length,j))"/>
   </g>
  </g>
  <g v-for="(stop,i) in stops" :key="i" :transform="'translate('+(50+i*100)+' 0)'">
   <g v-for="(a,j) in stop" :key="j" :transform="'translate(0 '+y(stop.length,j)+')'" :class="{active:start+i===run.step,done:run.trail[start+i]===a}" @click="start+i===run.step&&emit('enter',a)">
    <circle v-if="start+i===run.step" r="25" class="halo"/>
    <circle r="18"/>
    <text y="6">{{run.trail[start+i]===a?'✓':a==='守卫'?'♛':a==='整备'?'✚':a==='事件'?'?':a==='精英'?'◆':'✦'}}</text>
    <text y="37" class="caption">{{a==='守卫'?enemies[run.foes[start+i]]:a}}</text>
   </g>
  </g>
 </svg>
 <small>✓ 已航行　　双圈 · 可前往　　虚线 · 未探索</small>
</div>
</template>
<style scoped>
.chart{max-width:790px;margin:18px auto;padding:14px 6px 16px;border:1px solid #d7b67155;border-radius:20px;background:radial-gradient(ellipse at 50% 40%,#273f6588,#080f23cb)}
.regions{display:flex;justify-content:space-evenly;gap:5px;flex-wrap:wrap;font-size:clamp(11px,1.5vw,15px);color:#9caaca}
.here,.active{color:#ffdb91}
svg{width:100%;display:block;margin:8px auto 14px;overflow:visible;color:#a7b6d6}
path{stroke:#8295b6;stroke-dasharray:3 4;fill:none}
.sailed{stroke:#7be7d9;stroke-width:2;stroke-dasharray:none}
circle{stroke:currentColor;fill:#121d36}
.done{color:#7be7d9}
.active{cursor:pointer;filter:drop-shadow(0 0 4px #e9b35488)}
.halo{opacity:.6;fill:none;stroke-dasharray:2 3}
text{text-anchor:middle;fill:currentColor;font-size:18px}
.caption{font-size:13px}
small{font-size:12px;color:#bed1ea}
@media(max-width:550px){.caption{font-size:16px}.regions span{width:44%}}
</style>
