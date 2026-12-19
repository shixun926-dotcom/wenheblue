<script setup lang="ts">
defineProps<{hp:number,max:number,label:string,enemy?:boolean}>()
</script>
<template>
 <span class="meter" :class="{enemy,low:hp<=max*.25}" role="meter" :aria-label="label+'生命值'" aria-valuemin="0" :aria-valuenow="hp" :aria-valuemax="max">
  <i :style="{width:100*hp/max+'%'}"/><b>{{hp}} / {{max}}</b>
 </span>
</template>
<style scoped>
.meter{--fill:#45ddc3;display:block;position:relative;isolation:isolate;overflow:hidden;background:#060e1e;border:1px solid #b3dded57;border-radius:12px;box-shadow:inset 0 2px 5px #0008;text-align:center;font:700 12px/18px system-ui;font-variant-numeric:tabular-nums;color:white}
.enemy{--fill:#ff836d}.low{--fill:#ff385e;border-color:#ff8a8a}
i{display:block;position:absolute;inset:0 auto 0 0;z-index:-1;background:linear-gradient(#fff4,transparent 42%,#0005),var(--fill);transition:width .34s ease}
b{text-shadow:0 1px 3px #000,0 0 4px #000}
@media(prefers-reduced-motion:reduce){i{transition:none}}
</style>
