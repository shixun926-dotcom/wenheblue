import { byTile, countTiles, rel, winning } from './rules.js?v=1617'

export const PEEK_MS = 3000, SHOW_MS = 1000, COOLDOWN_MS = 30000, STEP_MS = 500
const people = [0,1,2,3]
const random = (min,max) => min + Math.floor(Math.random()*(max-min))
const actionRank = {win:3, kong:2, pong:2, chi:1, pass:0}
const remove = (hand,t) => hand.splice(hand.indexOf(t),1)

function shuffle() {
  const tiles = Array.from({length:136},(_,i) => i>>2)
  for (let i=135; i>0; i--) {
    const j = random(0,i+1)
    ;[tiles[i],tiles[j]] = [tiles[j],tiles[i]]
  }
  return tiles
}
export function reactions(hand, t, next, canKong, mode, melds) {
  const opts = []
  const c = countTiles(hand)
  if (winning([...hand,t],mode,melds)) opts.push({kind:'win'})
  if (c[t] === 3 && canKong) opts.push({kind:'kong',tiles:[t,t,t]})
  if (c[t] >= 2) opts.push({kind:'pong',tiles:[t,t]})
  if (next && (!mode || mode==="changsha") && t < 27) {
    for (let first=t-2; first<=t; first++) {
      if (first < 0 || first%9 > 6 || first+2 >= 27) continue
      const tiles = [first,first+1,first+2].filter(x => x !== t)
      if (tiles.every(x => c[x])) opts.push({kind:'chi',tiles})
    }
  }
  if (opts.length) opts.push({kind:'pass'})
  return opts
}

function aiDiscard(hand) {
  const c=countTiles(hand)
  let low=Infinity, pick=0
  hand.forEach((t,i) => {
    let v = c[t] * 2.4 + Math.random() * 1.2
    if (t<27) {
      for (const d of [-2,-1,1,2]) {
        if (Math.floor(t/9) === Math.floor((t+d)/9) && c[t+d]) v += Math.abs(d)===1 ? 1.6 : .85
      }
    }
    if (v < low) { low=v; pick=i }
  })
  return pick
}

export class Game {
  constructor({mode,bots, practice=false, round=1, now=Date.now(), intro=false}) {
    this.bots = bots
    this.practice = practice
    this.round = round
    this.dice=intro?[random(1,7),random(1,7)]:null
    this.dealer=intro?(this.dice[0]+this.dice[1]-1)%4:(round-1)%4
    this.openUntil=intro?now+3300:0
    this.mode=mode
    this.wall = shuffle().filter(t=>t<27 || !['sichuan','changsha'].includes(mode))
    this.players = people.map(() => ({
      hand:this.wall.splice(0,13).sort(byTile), melds:[], river:[], ready:[0,0,0,0]
    }))
    this.peeks = []
    this.event = null
    this.result = null
    this.last = null
    this.sequence = 0
    this.revision = 0

    this.nextPrank = practice ? Infinity : now + random(9000,16000)
    this.draw(this.dealer,this.openUntil||now)
  }
  emit(type, data, now) {
    this.event = {type, ...data, at:now, seq:++this.sequence}
  }
  schedule(phase,turn,now) {
    this.phase=phase
    this.turn=turn
    this.revision++
    this.deadline=this.practice ? 0 : now + (phase==='claim'?8000:30000)
    this.thinkAt=now+(phase==='claim'?random(560,1000):random(1350,2000))
  }
  draw(seat,now) {
    if (!this.wall.length) return this.end(null,null,now)
    const p=this.players[seat]
    p.hand.sort(byTile)
    p.hand.push(this.wall.pop())
    this.drawn=true
    this.schedule('discard',seat,now)
    if(p.listen!=null){
      if(p.listen.includes(p.hand.at(-1)))this.end(seat,null,now)
      else this.thinkAt=now+850
    }
  }
  end(seat,from,now) {
    const tile=from===null ? null : this.last.tile
    const hand=seat===null?[]:[...this.players[seat].hand,...(tile===null?[]:[tile])]
    this.result={seat,from,tile,style:seat===null?'流局':winning(hand,this.mode,this.players[seat].melds)}
    this.peeks=[]
    this.schedule('over',seat,now)
    this.deadline=0
    this.emit('end',{seat},now)
  }
  options(seat) {
    if (this.phase==='claim') return this.answers[seat] ? [] : this.choices[seat]
    if (this.phase!=='discard' || seat!==this.turn || !this.drawn) return []
    const {hand,melds}=this.players[seat]
    const opts=[]
    if(this.players[seat].listen!=null)return []
    if (winning(hand,this.mode,melds)) opts.push({kind:'win'})
    if (this.wall.length) {
      countTiles(hand).forEach((n,t) => {
        if (n===4) opts.push({kind:'hidden',tiles:[t]})
        if (n && melds.some(m=>m.kind==='pong' && m.tiles[0]===t)) opts.push({kind:'add',tiles:[t]})
      })
    }
    return opts
  }
  waits(seat){
    const p=this.players[seat]
    if(this.mode!=='sixian'||this.phase!=='discard'||seat!==this.turn||p.listen!=null)return {}
    const waits={}
    const owned=countTiles([...p.hand,...p.melds.flatMap(m=>m.tiles)])
    for(const discard of new Set(p.hand)){
      const rest=p.hand.slice()
      remove(rest,discard)
      const targets=[]
      for(let t=0;t<34;t++){
        if(owned[t]<4 && winning([...rest,t]))targets.push(t)
      }
      if(targets.length)waits[discard]=targets
    }
    return waits
  }
  discard(seat,i,now,declare=false) {
    const p=this.players[seat]
    if (this.phase!=='discard' || seat!==this.turn || !Number.isInteger(i) || i<0 || i>=p.hand.length) return false
    if(p.listen!=null && i!==p.hand.length-1)return false
    if(declare){
      const waits=this.waits(seat)[p.hand[i]]
      if(!waits?.length)return false
      p.listen=waits
      this.peeks=this.peeks.filter(a=>a.seat!==seat)
    }
    const tile=p.hand.splice(i,1)[0]
    p.hand.sort(byTile)
    p.river.push(tile)
    this.last={tile,seat}
    this.drawn=false
    this.emit('discard',this.last,now)
    this.choices=this.players.map((other,s)=>{
      if(s===seat)return []
      if(other.listen!=null)return other.listen.includes(tile)?[{kind:'win'}]:[]
      return reactions(other.hand,tile,rel(s,seat)===1,this.wall.length>0,this.mode,other.melds)
    })
    this.answers=this.choices.map(opts=>opts.length===1?opts[0]:opts.length?null:{kind:'pass'})
    this.schedule('claim',seat,now)
    this.resolve(now)
    return true
  }
  choose(seat,i,now) {
    if (!Number.isInteger(i)) return false
    const opt=this.options(seat)[i]
    if (!opt) return false
    if (this.phase==='claim') {
      this.answers[seat]=opt
      this.resolve(now)
    } else if (opt.kind==='win') this.end(seat,null,now)
    else {
      const p=this.players[seat]
      const t=opt.tiles[0]
      if (opt.kind==='hidden') {
        p.hand=p.hand.filter(x=>x!==t)
        p.melds.push({kind:'hidden',tiles:[t,t,t,t]})
      } else {
        remove(p.hand,t)
        const m=p.melds.find(m=>m.kind==='pong' && m.tiles[0]===t)
        m.kind='add'
        m.tiles.push(t)
      }
      this.emit('meld',{seat,kind:opt.kind},now)
      this.draw(seat,now)
    }
    return true
  }
  resolve(now) {
    const seats=[1,2,3].map(i=>(this.turn+i)%4)
    const rank = (s,o) => actionRank[o.kind]*4-rel(s,this.turn)
    const best=seats.filter(s=>this.answers[s] && this.answers[s].kind!=='pass')
      .sort((a,b)=>rank(b,this.answers[b])-rank(a,this.answers[a]))[0]
    if (seats.some(s=>!this.answers[s] && (best===undefined || rank(s,this.choices[s][0])>rank(best,this.answers[best])))) return
    if (best===undefined) return this.draw(seats[0],now)
    const opt=this.answers[best]
    if (opt.kind==='win') return this.end(best,this.turn,now)
    const p=this.players[best]
    for (const t of opt.tiles) remove(p.hand,t)
    const tile=this.players[this.turn].river.pop()
    p.melds.push({kind:opt.kind,tiles:[...opt.tiles,tile].sort(byTile)})
    this.emit('meld',{seat:best,kind:opt.kind},now)
    this.last=null
    if (opt.kind==='kong') this.draw(best,now)
    else this.schedule('discard',best,now)
  }
  peek(seat,target,now) {
    if (this.players[seat].listen!=null || !people.includes(target) || rel(target,seat)%2!==1 || this.players[seat].ready[target]>now || this.peeks.some(a=>a.seat===seat)) return false
    this.players[seat].ready[target]=now+COOLDOWN_MS
    const hand=this.players[target].hand.slice()
    if(rel(target,seat)===3)hand.reverse()
    const attempt={seat,target,start:now,show:false,hand,seen:1}
    if (this.bots[target] && Math.random()<.31) attempt.counterAt=now+random(1350,2870)
    this.peeks.push(attempt)
    return true
  }
  slap(seat,target,now) {
    const i=this.peeks.findIndex(p=>p.target===seat && p.seat===target && now<p.start+PEEK_MS)
    if (i<0) return false
    this.peeks.splice(i,1)
    this.emit('slap',{seat,target},now)
    this.hit=this.event
    return true
  }
  act(seat,msg,now=Date.now()) {
    if (this.openUntil || this.result || !people.includes(seat)) return false
    if (this.practice && !isFinite(this.nextPrank)) this.nextPrank=now+random(8000,12000)
    if (msg.type==='peek') return this.peek(seat,msg.target,now)
    if (msg.type==='slap') return this.slap(seat,msg.target,now)
    if (msg.revision!==this.revision || msg.round!==this.round) return false
    if(this.players[seat].listen!=null)return false
    if(msg.type==='listen')return this.discard(seat,msg.i,now,true)
    if (msg.type==='discard') return this.discard(seat,msg.i,now)
    if (msg.type==='choose') return this.choose(seat,msg.i,now)
    return false
  }
  tick(now=Date.now()) {
    if (this.result) return false
    if(this.openUntil){if(now<this.openUntil)return false; this.openUntil=0;return true}
    let dirty=false
    for (const a of [...this.peeks]) {
      if (a.counterAt<=now && now<a.start+PEEK_MS && this.bots[a.target]) {
        this.slap(a.target,a.seat,now)
        dirty=true
      } else if (now>=a.start+PEEK_MS+SHOW_MS) {
        this.peeks.splice(this.peeks.indexOf(a),1)
        dirty=true
      } else if (!a.show && now>=a.start+PEEK_MS) {
        a.show=true
        dirty=true
      } else if (!a.show && now>=a.start+a.seen*STEP_MS) {
        a.seen=1+Math.floor((now-a.start)/STEP_MS)
        dirty=true
      }
    }
    if (now>=this.nextPrank && !this.peeks.length) {
      const targets=people.flatMap(s=>!this.bots[s] ? [(s+3)%4,(s+1)%4].filter(i=>this.bots[i] && this.players[i].ready[s]<=now).map(i=>[i,s]) : [])
      if (targets.length) dirty=this.peek(...targets[random(0,targets.length)],now)||dirty
      this.nextPrank=now+random(21000,34000)
    }
    const expired=this.deadline>0 && now>=this.deadline
    if (now>=this.thinkAt || expired) {
      if (this.phase==='claim') {
        let changed=false
        for (const s of people) {
          if (this.answers[s] || (!this.bots[s] && !expired)) continue
          const first=this.choices[s][0]
          const chance={win:1,kong:.95,pong:.67,chi:.24}[first.kind]
          this.answers[s]=this.bots[s] && Math.random()<chance ? first : {kind:'pass'}
          changed=true
        }
        if (changed) { this.resolve(now); dirty=true }
      } else if(this.players[this.turn].listen!=null){
        this.discard(this.turn,this.players[this.turn].hand.length-1,now)
        dirty=true
      } else if (this.bots[this.turn] || expired) {
        const s=this.turn
        if (this.bots[s] && this.options(s).length) this.choose(s,0,now)
        else this.discard(s,this.bots[s]?aiDiscard(this.players[s].hand):this.players[s].hand.length-1,now)
        dirty=true
      }
    }
    return dirty
  }
  view(me,now=Date.now()) {
    const mine=this.peeks.find(a=>a.seat===me && now>=a.start && now<a.start+PEEK_MS+SHOW_MS)
    const reveal=mine?.show && now>=mine.start+PEEK_MS ? mine : null
    const glimpse=mine && !reveal ? mine.hand.slice(0,Math.min(mine.seen,1+Math.floor((now-mine.start)/STEP_MS))) : null
    return {
      mode:this.mode,listen:this.players[me].listen,waits:this.waits(me),
      dice:this.dice,openUntil:this.openUntil,phase:this.openUntil?"opening":this.phase, dealer:this.dealer, turn:this.turn, round:this.round, left:this.wall.length,
      revision:this.revision, drawn:this.drawn, deadline:this.deadline, last:this.last,
      glimpse, options:this.options(me), result:this.result, ready:this.players[me].ready,
      event:this.event,hit:this.hit,
      peeks:this.peeks.map(({seat,target,start,show})=>({seat,target,start,show})),
      players:this.players.map((p,i)=>({
        listening:p.listen!=null,river:p.river, count:p.hand.length,
        melds:p.melds.map(m=>m.kind==='hidden' && i!==me && this.players[me].listen==null && !this.result ? {kind:'hidden',tiles:[-1,-1,-1,-1]} : m),
        hand:i===me || this.players[me].listen!=null || this.result || reveal?.target===i ? p.hand : undefined
      }))
    }
  }
}
