import {computed,inject,ref} from 'vue'
import night from './fleet.json'
import day from '../assets/daylight/fleet.json'

export function useFleet(){
 const paper=inject('star-paper',ref(false))
 return computed(()=>paper.value?day:night)
}
