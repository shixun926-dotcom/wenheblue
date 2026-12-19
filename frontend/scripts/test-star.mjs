import assert from 'node:assert/strict'
import fs from 'node:fs'
import {eligible} from '../src/lib/expedition.ts'
import {cardIndex,cardIds,upgraded,names,stats,relics,events,enemies,questions,describe} from '../src/lib/starData.ts'
import {costOf,choices,choose,intent,formation,challengeWhale,fresh,ask,visit,resolveQuiz,play,endTurn,advance,canPlay,range} from '../src/lib/starRun.ts'
assert.deepEqual([names,stats,relics,events,enemies].map(x=>x.length),[152,152,15,15,41])
for(const [id,,a,b,c] of questions.filter(q=>q.length)){
 assert.ok(eligible({id,topic:id.split('/')[0]})&&fs.existsSync('content/knowledge/'+id+'.md'))
 assert.equal(new Set([a,b,c]).size,3)
}
for(const i of range(40)){
 const s=fresh();visit(s,'遭遇');s.hand=[i];s.energy=3
 play(s,0);assert.equal(s.energy,3-stats[i][0]+(stats[i][6]||0));assert.ok(describe(i))
}
const s=fresh()
for(let i=0;i<15;i++){
 visit(s,s.routes[i][0])
 if(s.phase==='整备'){advance(s);continue}
 ask(s,'觉醒',[]);assert.ok(!canPlay(s,0))
 assert.deepEqual(JSON.parse(JSON.stringify(s)),s)
 s.answer=2;resolveQuiz(s);assert.equal(s.ward,false)
 for(const unit of s.escorts)unit.hp=1
 s.enemy=1
 for(let k=0;k<=s.escorts.length;k++){s.hand=[0];s.energy=3;play(s,0)}
 assert.equal(s.phase,'reward')
 advance(s)
}
assert.equal(s.phase,'won')
challengeWhale(s)
assert.equal(s.foes[s.step],15)
assert.equal(s.phase,'battle')
s.enemy=1;s.ward=false
for(const unit of s.escorts)unit.hp=1
for(let k=0;k<=s.escorts.length;k++){s.hand=[0];s.energy=3;play(s,0)}
assert.equal(s.phase,'reward')
advance(s);assert.equal(s.phase,'whaleWon')
const f=fresh();visit(f,'遭遇');endTurn(f);endTurn(f);assert.equal(f.hand.length,5)
f.hp=1;f.shield=0;endTurn(f);assert.equal(f.phase,'lost')
console.log('Star run checks passed')
for(const id of range(80)){
 const game=fresh();visit(game,'遭遇');game.hand=[id];game.energy=3
 ask(game,'出牌',[],0)
 assert.ok(questions[game.q]?.length)
 game.answer=3;resolveQuiz(game)
 assert.deepEqual(game.hand,[]);assert.deepEqual(game.discard,[]);game.hand=[id];assert.equal(game.energy,3)
 ask(game,'出牌',[],0);game.answer=2;resolveQuiz(game)
 assert.equal(game.discard[0],id)
}
for(const id of [...range(12).map(i=>80+i),...range(12).map(i=>120+i)]){
 const a=fresh(true);visit(a,'遭遇');a.hand=[id];a.enemy=100;a.data=3;a.bots=2;a.played=2;a.attacked=true
 ask(a,'出牌',[],0);assert.ok(questions[a.q]?.length)
 const b=JSON.parse(JSON.stringify(a));b.answer=2;resolveQuiz(b)
 assert.equal(b.discard[0],id)
 const bonus=id>=120?4:0
 if(id%40===4)assert.equal(b.enemy,84-bonus)
 if(id%40===8)assert.equal(b.enemy,83-bonus)
 if(id%40===10)assert.equal(b.enemy,91-bonus)
 if(id%40===11){b.hand=[id];play(b,0);assert.equal(b.enemy,86-2*bonus)}
 if(id===80){endTurn(b);assert.equal(b.enemy,90)}
 if(id===85){b.hand=[81,82];endTurn(b);assert.equal(b.hand[0],81)}
 if(id===87){assert.equal(b.bots,2);endTurn(b);assert.equal(b.bots,3);endTurn(b);assert.equal(b.bots,3)}
 if(id===89){endTurn(b);assert.equal(b.shield,3);endTurn(b);assert.equal(b.shield,0)}
}
const wave=fresh(true)
assert.deepEqual(wave.foes.filter(f=>f>=12),[16,17,18,19])
for(let i=0;i<20;i++)advance(wave)
assert.equal(wave.phase,'won')
challengeWhale(wave);assert.equal(wave.foes[20],15)
console.log('Wave 2 passed')

for(const base of [...range(40),...range(12).map(i=>80+i)]){
 const a=fresh();visit(a,'遭遇')
 const seen=new Set()
 for(let i=0;i<50;i++){
  a.hand=[base+(i%2)*40]
  ask(a,'出牌',[],0)
  assert.ok(!seen.has(questions[a.q][1]));seen.add(questions[a.q][1])
  a.answer=3;resolveQuiz(a)
 }
}
console.log('52 cards rotated without repeated question IDs')
for(const step of [0,4,5,9,10,14]){
 const g=fresh();g.step=step;visit(g,g.routes[step][0])
 assert.equal(formation(g).length,step===0?1:step<=5?2:3)
 if(!g.escorts.length)continue
 const before=intent(g)
 g.focus=1;g.escorts[0].hp=1;g.hand=[0];play(g,0)
 assert.equal(g.focus,0);assert.ok(intent(g)<before);assert.equal(g.phase,'battle')
 const hp=g.hp,loss=intent(g);endTurn(g);assert.equal(g.hp,hp-loss)
}
const group=fresh();group.step=9;visit(group,'守卫')
group.enemy=1;group.hand=[0];play(group,0)
assert.equal(group.phase,'battle');assert.equal(group.focus,1)
assert.ok(intent(group)>0)
console.log('Formation OK')
const legacy = fresh()
visit(legacy,'遭遇')
delete legacy.escorts
delete legacy.focus
const resumed = {...fresh(),...legacy}
assert.equal(formation(resumed).length,1)
assert.equal(resumed.focus,0)
assert.ok(intent(resumed)>0)

function combat(index,plus=false){
 const a=fresh()
 visit(a,'遭遇')
 a.enemy=a.max=200
 a.hand=[cardIds[index]+(plus?40:0),0,5]
 a.pile=[5,0,1,2]
 a.data=8;a.bots=2;a.energy=8
 return a
}
assert.equal(new Set(cardIds.flatMap(id=>[id,id+40])).size,304)
for(const [n,id] of cardIds.entries()){
 for(const boost of [0,40]){
  assert.equal(cardIndex(id+boost),n)
  assert.equal(upgraded(id+boost),!!boost)
  if(n<52||n>=102)continue
  const a=combat(n,!!boost)
  ask(a,'出牌',[],0)
  assert.ok(questions[a.q]?.length,n+' question')
  a.answer=2
  const b=JSON.parse(JSON.stringify(a))
  resolveQuiz(b)
  for(let k=0;b.choice&&k<4;k++)choose(b,choices(b)[0])
  assert.equal(b.choice,0)
  assert.equal(b.played,1)
  assert.ok(b.hand.length<=9&&b.energy>=0&&b.energy<=8)
  assert.ok(b.shield>=(boost?4:0))
  assert.deepEqual(JSON.parse(JSON.stringify(b)),b)
  endTurn(b)
  assert.equal(b.turn,2)
 }
}
for(const kind of ['出牌','强化']){
 const a=combat(100)
 a.streak=9
 ask(a,kind,[],0);a.answer=3
 const b=JSON.parse(JSON.stringify(a))
 resolveQuiz(b);resolveQuiz(b)
 assert.deepEqual(b.hand,[0,5]);assert.equal(b.streak,0)
 assert.equal(b.energy,8);assert.deepEqual(b.deck,a.deck)
 assert.deepEqual(b.discard,[])
}
const resonant=combat(52)
resonant.streak=9
ask(resonant,'出牌',[],0);resonant.answer=2;resolveQuiz(resonant)
assert.equal(costOf(resonant,0),0)
play(resonant,0);assert.equal(costOf(resonant,0),1)
const aoe=combat(101)
aoe.escorts=[{id:1,hp:10,max:10},{id:2,hp:25,max:25}]
play(aoe,0)
assert.deepEqual(formation(aoe).map(u=>u.hp),[178,0,5])
const freeze=combat(91)
play(freeze,0);assert.equal(intent(freeze),0)
endTurn(freeze);assert.equal(freeze.hp,80);assert.ok(intent(freeze)>0)
const order=combat(86)
play(order,0);choose(order,1);choose(order,2);choose(order,1)
assert.deepEqual(order.pile,[5,1,2,0])
const grow=combat(81)
play(grow,0)
for(let n=0;n<6;n++){grow.hp=80;endTurn(grow)}
assert.equal(grow.bots,7)
const temp=combat(64)
play(temp,0);temp.hand=[cardIds[68]];play(temp,0);endTurn(temp)
assert.equal(temp.data,6)
console.log('Wave 3 passed: 304 IDs, both forms, choices, shatter, resonance, AoE and turn effects')
for(const pilot of [0,1,2]){
 const a=fresh()
 visit(a,'遭遇',pilot)
 assert.equal(a.shield,pilot===1?3:0)
 assert.equal(a.hand.length,pilot===2?6:5)
 a.hand=[0,0];a.enemy=100
 play(a,0);play(a,0)
 assert.equal(a.enemy,pilot===0?82:84)
}
const bleed=combat(98)
play(bleed,0);choose(bleed,1)
assert.equal(bleed.hp,75);assert.equal(bleed.hand.length,3)
const safe=combat(98);safe.hp=5;play(safe,0);assert.equal(safe.choice,0)
const lock=combat(67)
play(lock,0);play(lock,0)
assert.equal(lock.enemy,188);assert.equal(lock.vulnerable[0],1)
const poison=combat(83)
poison.bots=0;play(poison,0);endTurn(poison)
assert.equal(poison.enemy,184);assert.equal(poison.poison[0],1)
endTurn(poison);assert.equal(poison.enemy,183)
const power=combat(58)
power.hand=[cardIds[58],cardIds[72],15]
play(power,0);play(power,0);play(power,0)
assert.equal(power.armor+power.fire,2)
const beforeReset=power.shield
choose(power,1);assert.equal(power.shield,beforeReset+4);assert.equal(power.armor+power.fire,0)
const reshuffle=combat(16)
reshuffle.discard=[2,3];play(reshuffle,0);choose(reshuffle,1)
assert.equal(reshuffle.pile.length,7);assert.equal(reshuffle.discard.length,0)
console.log('Pilot, reset, poison and vulnerability passed')

for(let n=102;n<=151;n++)for(const boosted of [false,true]){
 const a=combat(n,boosted)
 a.discard=[0,5,2,10,30];a.previous=5;a.fire=1;a.undo=[0,0,0];a.schools=[0,1,2,3]
 assert.equal(cardIndex(a.hand[0]),n)
 assert.ok(canPlay(a,0),'play '+n)
 ask(a,'出牌',[],0)
 assert.ok(questions[a.q]?.length,'question '+n)
 a.answer=2;resolveQuiz(a)
 for(let k=0;k<8&&a.choice;k++){
  assert.ok(choices(a).length,'options '+n)
  choose(a,choices(a)[0])
 }
 assert.equal(a.choice,0,'choice '+n)
 assert.equal(a.played,1)
 for(let t=0;t<3;t++){endTurn(a);assert.ok(a.hand.length<=9)}
 assert.deepEqual(JSON.parse(JSON.stringify(a)),a)
}
const journey=fresh(false,true)
for(let step=0;step<35;step++){
 const id=journey.foes[step]
 assert.equal(Math.floor((id-20)/3),Math.floor(step/5))
 if(step%5===4){
  visit(journey,'守卫')
  assert.equal(journey.escorts.length,2)
  for(let turn=0;turn<6;turn++){
   journey.hp=80;endTurn(journey)
   assert.ok(Number.isFinite(journey.hp))
  }
 }
 advance(journey)
}
assert.equal(journey.phase,'won')
console.log('Library: 50 cards x 2, 35 stops and seven bosses passed')

const stack=combat(102)
stack.hand=[cardIds[102],cardIds[103],2]
play(stack,0);choose(stack,1);play(stack,0)
assert.equal(cardIndex(stack.hand[0]),2);assert.equal(costOf(stack,0),1);assert.equal(stack.hand.length,2)
const timer=combat(141);timer.pile.push(1,2);play(timer,0);endTurn(timer);assert.equal(timer.hand.length,7)
endTurn(timer);assert.equal(timer.energy,4);endTurn(timer);assert.equal(timer.poison[0],2)
const battle=fresh(false,true)
for(let step=0;step<35;step++){
 const route=battle.routes[step][0]
 visit(battle,route)
 if(battle.phase==='battle'){
  for(let k=0;k<90&&battle.phase==='battle';k++){
   const first=formation(battle).findLastIndex(u=>u.hp>0)
   battle.focus=first;battle.energy=8;battle.hand=[9];play(battle,0)
  }
  assert.equal(battle.phase,'reward','clear stop '+step)
 }
 advance(battle)
}
assert.equal(battle.phase,'won')
challengeWhale(battle);assert.equal(battle.foes[35],15)
console.log('Library route cleared, stack and wheel passed')


const batch=combat(151)
batch.hand=[0,0,cardIds[151],5];batch.energy=0
batch.boosted=true // a legacy save must not block further upgrades
for(const target of [0,1,2]){
 ask(batch,'强化',[],target);assert.ok(batch.q>=0)
 batch.answer=2;resolveQuiz(batch)
 assert.ok(upgraded(batch.hand[target]))
 ask(batch,'强化',[],target);assert.equal(batch.q,-1)
}
batch.hand.push(5)
ask(batch,'强化',[],3);batch.answer=3;resolveQuiz(batch)
assert.deepEqual(batch.hand,[40,40,cardIds[151]+40,5])
assert.equal(batch.energy,0)
ask(batch,'强化',[],3);assert.ok(batch.q>=0)
console.log('Per-card upgrades passed')
