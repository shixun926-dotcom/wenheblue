import {cardIds,cardIndex as idx,cardType,rarity,upgraded,effect,family,names,enemies} from './starData.ts'
import type {Run} from './starRun.ts'

// Card identity is below 400. Temporary flags travel with an individual copy.
export const COPY=1,FREE=2,LESS=4,WEAK=8,STACK=16,MARK=32
export const tagged=(id:number,flag:number)=>Boolean(Math.floor(id/400)&flag)
export const tag=(id:number,flag:number)=>tagged(id,flag)?id:id+400*flag
export const clean=(id:number)=>id%400+(tagged(id,COPY)?400:0)
export const baseCost=(id:number)=>effect(id).cost
const common=(id:number)=>rarity(idx(id))==='普通'
const keys=(a:unknown[])=>a.map((_,i)=>i)
export function extensions(){
 return {scan:0,undo:[] as number[],snapshot:[] as number[],reserve:-1,bookmark:-1,delivery:[] as number[][],
  declaration:'',remaining:0,repeat:-1,previous:-1,deferring:-1,debt:[0,0,0],locked:[0,0,0],trap:[0,0,0],
  preferred:false,tracking:-1,lazy:false,around:false,eventsLeft:0,generated:0,recycle:false,points:0,
  uses:{} as Record<number,number>,lastUse:{} as Record<number,number>,clock:0,bitmap:-1,wheel:0,
  windowOn:false,window:[] as number[],matches:0,proof:false,review:[] as number[],sample:[] as number[],
  selected:[] as number[],merge:-1,catching:false,shells:0,broken:0,cover:-1,barrier:[0,0,0],history:[] as number[],
  mail:[] as number[],expired:false,links:2,renew:0}
}
export function options(s:Run,n:number){
 const h=keys(s.hand),p=keys(s.pile).reverse(),d=keys(s.discard)
 const matching=d.filter(i=>s.hand.some(x=>idx(x)===idx(s.discard[i])))
 switch(n){
  case 105:return h.filter(i=>common(s.hand[i])&&cardType(idx(s.hand[i]))==='技能'&&!tagged(s.hand[i],COPY)&&idx(s.hand[i])!==105)
  case 107:return p.slice(0,3)
  case 109:return [0,1]
  case 122:case 131:return [0,1].filter(i=>attributes(s)[i]<3)
  case 114:return p.slice(0,5).filter(i=>baseCost(s.pile[i])<=1)
  case 117:return h.filter(i=>!tagged(s.hand[i],COPY)&&matching.some(j=>idx(s.hand[i])===idx(s.discard[j])))
  case 217:return d.filter(i=>idx(s.discard[i])===idx(s.hand[s.merge]))
  case 127:return [s.fire,s.armor,s.scan].flatMap((x,i)=>x?[i]:[])
  case 134:return matching
  case 137:return d.sort((a,b)=>(s.uses[idx(s.discard[a])]||0)-(s.uses[idx(s.discard[b])]||0)).slice(0,2)
  case 140:return [s.enemy,...s.escorts.map(u=>u.hp)].flatMap((hp,i)=>hp&&i!==s.focus?[i]:[])
  case 143:return d.filter(i=>common(s.discard[i]))
  case 144:return s.sample
  case 147:return h.sort((a,b)=>baseCost(s.hand[a])-baseCost(s.hand[b])).slice(0,2)
  case 148:return [...new Set(s.pile.map(baseCost))].sort((a,b)=>a-b)
  case 151:return d.filter(i=>{const k=family(idx(s.discard[i]));return common(s.discard[i])&&s.schools.includes(k)&&!s.selected.includes(k)})
  default:return h
 }
}
export function label(s:Run,i:number){
 const n=s.choice
 if(n===109)return ['攻击','技能'][i]
 if([122,127,131].includes(n))return ['火力','装甲','扫描'][i]
 if(n===140)return enemies[s.escorts[i-1].id]
 if(n===148)return i+' 费'
 const id=([107,114,144].includes(n)?s.pile:[134,137,143,151,217].includes(n)?s.discard:s.hand)[i]
 return names[idx(id)]+(upgraded(id)?' +':'')+' · '+baseCost(id)+' 费'
}
export function attributes(s:Run){return [s.fire,s.armor,s.scan]}
export function remember(s:Run,before:number[]){
 if(before.some((v,i)=>v!==attributes(s)[i]))s.undo=before
}
export function setAttrs(s:Run,a:number[]){[s.fire,s.armor,s.scan]=a}
export function allowed(s:Run,n:number){
 if([102,105,106,107,111,116,117,122,127,134,135,136,137,138,146,147].includes(n)&&!options(s,n).length)return false
 if(n===108&&!s.catching&&s.hp<2||n===110&&s.previous<0||n===116&&s.reserve>=0||n===119&&!s.undo.length)return false
 if(n===126&&(!s.bots||s.data<2)||n===131&&!(s.fire+s.armor+s.scan+s.bots)||n===146&&s.bookmark>=0)return false
 if(n===123&&!s.bots||n===144&&!s.pile.length||n===148&&!s.pile.length)return false
 return true
}
export function gainCard(s:Run,id:number){
 if(s.hand.length>=9){s.pile.push(id);return}
 if(s.remaining&&cardType(idx(id))===s.declaration){s.remaining--;id=tag(id,LESS)}
 s.hand.push(id);s.extra++
}
export function discard(s:Run,id:number){if(!tagged(id,COPY))s.discard.push(id%400)}
type Actions={draw:(s:Run,n:number)=>void,remove:(s:Run,i:number)=>number,shuffle:(a:number[])=>number[]}
export function selectPage(s:Run,i:number,{draw,remove,shuffle}:Actions){
 const n=s.choice,before=attributes(s),h=s.hand[i]
 s.choice=0
 switch(n){
  case 102:s.pile.push(tag(tag(clean(remove(s,i)),LESS),STACK));break
  case 105:gainCard(s,tag(h%400,COPY));break
  case 106:s.hand[i]=tag(h,WEAK);break
  case 107:case 114:case 144:
   gainCard(s,s.pile.splice(i,1)[0])
   if(n===144){s.pile=shuffle(s.pile);s.sample=[]}
   break
  case 109:s.declaration=i?'技能':'攻击';s.remaining=2;break
  case 111:{
   const group=family(idx(h));let left=3
   s.discard=s.discard.filter(x=>{if(left&&family(idx(x))===group){s.pile.push(x);left--;return false}return true})
   s.pile=shuffle(s.pile);draw(s,2);break
  }
  case 116:s.reserve=clean(remove(s,i));draw(s,2);break
  case 117:s.merge=i;s.choice=217;break
  case 217:s.discard.splice(i,1);s.hand[s.merge]=cardIds[idx(s.hand[s.merge])]+40;s.merge=-1;break
  case 122:case 131:
   if(i)s.armor=Math.min(3,s.armor+1);else s.fire=Math.min(3,s.fire+1)
   if(n===131&&--s.points>0)s.choice=131
   break
  case 127:{const a=attributes(s);draw(s,Math.min(2,a[i]));a[i]=0;setAttrs(s,a);break}
  case 134:case 143:gainCard(s,s.discard.splice(i,1)[0]);break
  case 135:s.pile.push(clean(remove(s,i)));gainCard(s,s.pile.shift()!);break
  case 137:s.discard.splice(i,1);draw(s,2);break
  case 138:s.delivery.push([s.turn+2,clean(remove(s,i))]);break
  case 140:[s.poison[i],s.poison[s.focus]]=[s.poison[s.focus],s.poison[i]];break
  case 146:s.bookmark=i;s.hand[i]=tag(h,MARK);break
  case 147:s.hand[i]=tag(h,FREE);break
  case 148:gainCard(s,s.pile.splice(s.pile.findIndex(x=>baseCost(x)===i),1)[0]);break
  case 151:
   if(i>=0){
    const x=s.discard.splice(i,1)[0];s.order.push(x);s.selected.push(family(idx(x)))
    if(options(s,151).length){s.choice=151;break}
   }
   s.pile.push(...s.order.reverse());s.order=[];s.selected=[];draw(s,2);break
 }
 remember(s,before)
}
export function pageEffect(s:Run,n:number,{draw,remove,shuffle}:Actions){
 const f=s.focus
 if([110,126,131,141,142,150,151].includes(n))s.used.push(n)
 switch(n){
  case 103:{const top=s.pile.at(-1);draw(s,top!==undefined&&tagged(top,STACK)?2:1);break}
  case 104:if(s.vulnerable[f])draw(s,2);else s.vulnerable[f]=1;break
  case 108:if(!s.catching)s.hp--;draw(s,1);break
  case 110:s.repeat=s.previous;break
  case 112:{
   const seen=new Set<number>()
   for(let i=0;i<s.hand.length;i++){
    const name=idx(s.hand[i])
    if(seen.has(name)){discard(s,remove(s,i--));s.data++}else seen.add(name)
   }break
  }
  case 113:{
   const top=s.pile.splice(-4).sort((a,b)=>baseCost(a)-baseCost(b))
   if(top.length)top[top.length-1]=tag(top[top.length-1],LESS)
   s.pile.push(...top);break
  }
  case 114:if(options(s,n).length)s.choice=n;else s.data+=2;break
  case 115:
   if(s.reserve>=0){gainCard(s,s.reserve);s.reserve=-1}
   else {const j=s.pile.findLastIndex(common);if(j>=0)gainCard(s,s.pile.splice(j,1)[0]);else draw(s,1)}
   break
  case 118:s.deferring=f;break
  case 119:setAttrs(s,s.undo);s.undo=[];draw(s,1);break
  case 120:s.locked[f]=2;s.locked[f===0?1:f-1]=2;break
  case 121:draw(s,Math.min(3,Math.floor(s.temp/2)));s.temp=0;break
  case 123:s.preferred=true;break
  case 124:s.tracking=f;break
  case 125:s.lazy=true;break
  case 126:s.bots--;s.data-=2;s.temp=Math.max(0,s.temp-2);s.scan++;break
  case 128:s.around=true;break
  case 129:s.eventsLeft=2;break
  case 130:s.recycle=true;break
  case 131:s.points=Math.min(5,s.fire+s.armor+s.scan+s.bots);s.fire=s.armor=s.scan=s.bots=0;s.choice=n;break
  case 132:if(s.poison[f]===1)s.poison[f]=3;break
  case 133:s.trap[f]=2;break
  case 136:{
   const oldest=keys(s.hand).sort((a,b)=>(s.lastUse[idx(s.hand[a])]||0)-(s.lastUse[idx(s.hand[b])]||0))[0]
   remove(s,oldest);draw(s,2);break
  }
  case 139:s.bitmap=0;break
  case 140:if(options(s,n).length)s.choice=n;else s.poison[f]=Math.min(6,s.poison[f]+1);break
  case 141:s.wheel=3;break
  case 142:s.review.push(s.qLast);draw(s,1);break
  case 143:if(s.proof&&options(s,n).length)s.choice=n;else draw(s,1);break
  case 144:s.sample=shuffle(keys(s.pile)).slice(0,3);s.choice=n;break
  case 145:[s.fire,s.armor]=[s.armor,s.fire];break
  case 149:s.windowOn=true;break
  case 150:s.snapshot=attributes(s);break
  case 151:if(options(s,n).length)s.choice=n;else draw(s,2);break
  default:if(options(s,n).length)s.choice=n
 }
}
