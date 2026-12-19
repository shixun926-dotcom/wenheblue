import relicData from '../assets/wave4/relics.json'
import regionData from '../assets/wave4/regions.json'
const urls=import.meta.glob<string>('../assets/wave4/**/*.svg',{eager:true,query:'?url&no-inline',import:'default'})
export const libraryUrl=(path:string)=>urls['../assets/wave4/'+path]
export const artifacts=relicData.relics
export const zones=regionData.regions
