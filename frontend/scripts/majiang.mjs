import {modes} from '../public/games/majiang/rules.js'
import {createServer} from 'node:http'
import {randomInt,randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {WebSocketServer, WebSocket} from 'ws'
import {Game} from '../public/games/majiang/game.js'

const send=(ws,data)=>{ if (ws.readyState===WebSocket.OPEN) ws.send(JSON.stringify(data)) }
const fail=(ws,message)=>send(ws,{type:'error',message})
const clean=n=>typeof n==='string'?Array.from(n.trim().replace(/[<>\x00-\x1f\u202a-\u202e]/g,'')).slice(0,7).join(''):''
const names=['小青','桃子姐','胡老板','大壮']

export function attachRooms(server) {
  const wss=new WebSocketServer({noServer:true,maxPayload:2048})
  server.on('upgrade',(req,socket,head)=>{
    if(req.url!=='/majiang-ws')return
    try {
      if(new URL(req.headers.origin).host!==req.headers.host || wss.clients.size>=400)return socket.destroy()
    } catch {return socket.destroy()}
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req))
  })
  const rooms=new Map()
  function sync(room) {
    const now=Date.now()
    const members=room.seats.map((p,i)=>({name:p?.name||names[i],online:!!p?.ws,bot:room.bots[i],empty:!p && !room.game}))
    room.seats.forEach((p,me)=>{
      if (p?.ws) send(p.ws,{type:'state',mode:room.mode,code:room.id,token:p.token,host:room.host,me,members,now,
        music:room.music,game:room.game?.view(me,now)||null})
    })
  }
  function leave(ws,temporary=false) {
    const r=ws.room
    if (!r) return
    ws.room=null
    const s=ws.seat
    if (r.seats[s]?.ws!==ws) return
    if (temporary) {
      r.seats[s].ws=null
      r.seats[s].offline=Date.now()
    } else r.seats[s]=null
    r.bots[s]=true
    if (!r.seats.some(p=>p?.ws)) {
      if (!temporary) rooms.delete(r.id)
      else r.idle=Date.now()
      return
    }
    if (s===r.host) r.host=r.seats.findIndex(p=>p?.ws)
    sync(r)
  }
  function sit(ws,room,seat,name,prior=null) {
    leave(ws)
    ws.room=room
    ws.seat=seat
    room.idle=0
    room.seats[seat]={name:prior?.name||clean(name)||names[seat],ws,token:prior?.token||randomUUID()}
    room.bots[seat]=false
    if (!room.seats[room.host]?.ws) room.host=seat
    sync(room)
  }
  function start(r) {
    const round=(r.game?.round||0)+1
    r.game=new Game({mode:r.mode,bots:r.bots,round,intro:true})
  }
  function message(ws,m) {
    const r=ws.room
    if (m.type==='create'||m.type==='join') {
      if(r)return fail(ws,'请先退出当前房间')
      if(Date.now()-ws.lastEntry<800)return fail(ws,'请稍后再试')
      ws.lastEntry=Date.now()
    }
    if (m.type==='create') {
      if(rooms.size>=500)return fail(ws,'房间已满，请稍后再试')
      let id
      do {id=String(randomInt(100000,1000000))} while (rooms.has(id))
      const room={mode:Object.hasOwn(modes,m.mode)?m.mode:'guangdong',id,host:0,seats:Array(4).fill(null),bots:Array(4).fill(true),music:{i:0,t0:Date.now(),by:0}}
      rooms.set(id,room)
      sit(ws,room,0,m.name)
    } else if (m.type==='join') {
      const room=rooms.get(m.code)
      if (!room) return fail(ws,'没找到这个房间，请核对六位房间号')
      const back=room.seats.findIndex(p=>p && p.token===m.token && !p.ws)
      if (back!==-1) return sit(ws,room,back,m.name,room.seats[back])
      if (room.game && !room.game.result) return fail(ws,'牌局已开始，等下局再加入吧')
      const seat=room.seats.indexOf(null)
      if (seat<0) return fail(ws,'这桌坐满啦')
      sit(ws,room,seat,m.name)
    } else if (!r) return fail(ws,'请先加入牌桌')
    else if (m.type==='start') {
      if (r.host!==ws.seat || (r.game && !r.game.result)) return
      start(r)
      sync(r)
    } else if (m.type==='leave') leave(ws)
    else if (m.type==='music-track') {
      const i=m.i
      if (!Number.isInteger(i) || i<0 || i>31 || i===r.music.i) return
      const now=Date.now()
      if (now-r.music.t0<600) return fail(ws,'切歌太快了，请稍等')
      r.music={i,t0:now,by:ws.seat}
      sync(r)
    }
    else if (r.game) {
      const now=Date.now()
      const dirty=r.game.tick(now)
      if (r.game.act(ws.seat,m,now) || dirty) sync(r)
      else fail(ws,'现在不能这样操作')
    }
  }
  wss.on('connection',(ws,req)=>{
    ws.live=true
    ws.on('pong',()=>ws.live=true)
    let count=0,at=Date.now()
    ws.on('message',data=>{
      if (Date.now()-at>1000) {count=0;at=Date.now()}
      if (++count>35) return
      let m
      try {m=JSON.parse(data)} catch {return}
      if (m && typeof m.type==='string') message(ws,m)
    })
    ws.on('close',()=>leave(ws,true))
    ws.on('error',()=>ws.terminate())
  })
  const timer=setInterval(()=>{
    const now=Date.now()
    for (const r of rooms.values()) {
      if (r.idle) {
        if (now-r.idle>120000) rooms.delete(r.id)
        continue
      }
      let dirty=false
      r.seats.forEach((p,s)=>{
        if (p && !p.ws && now-p.offline>120000) {r.seats[s]=null;dirty=true}
      })
      if (r.game?.tick(now)||dirty) sync(r)
    }
  },25)
  const ping=setInterval(()=>{
    for (const ws of wss.clients) {
      if (!ws.live) {ws.terminate();continue}
      ws.live=false
      ws.ping()
    }
  },20000)
  server.on('close',()=>{ clearInterval(timer);clearInterval(ping); wss.close() })
}

if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const server=createServer((req,res)=>res.writeHead(404).end())
  attachRooms(server)
  server.listen(Number(process.env.PORT)||3096,'127.0.0.1')
}
