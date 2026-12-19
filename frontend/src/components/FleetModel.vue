<script setup lang="ts">
import {useFleet} from '../lib/useFleet'
const fleet=useFleet()
import '../styles/fleet.css'
defineProps<{index:number,state:string}>()
</script>
<template>
 <span class="fleet-model"><span class="unit" :class="'u-'+fleet.units[index].id" :data-state="state" v-html="fleet.units[index].svg"/></span>
</template>
<style scoped>
.fleet-model{display:block;width:min(100%,195px);aspect-ratio:1;margin:auto;pointer-events:none}
.fleet-model .unit{display:block}
</style>
