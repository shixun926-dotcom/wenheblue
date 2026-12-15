import {surface,gradient,circle,box,glyph} from './tiles.js'
import {winds} from './rules.js'
const PI=Math.PI
function poly(g,ps,c,stroke=0) {
  g.beginPath()
  ps.forEach(([x,y],i)=>i ? g.lineTo(x,y) : g.moveTo(x,y))
  if (stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}
  else {g.fillStyle=c;g.fill()}
}
function oval(g,x,y,w,h,c) {
  g.beginPath()
  g.ellipse(x,y,w,h,0,0,2*PI)
  g.fillStyle=c
  g.fill()
}
function radiant(g,x,y,r,...colors) {
  const v=g.createRadialGradient(x,y,0,x,y,r)
  colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
  return v
}
let seed=321
function rnd() { seed=(seed*16807)%2147483647;return seed/2147483647 }
function lantern(g,x,y,s) {
  g.save()
  g.translate(x,y);g.scale(s,s)
  box(g,-2,-340,4,296,0,'#542032')
  circle(g,0,0,151,radiant(g,0,0,151,'#ffba47ac','#fc541949','#ff391000'))
  box(g,-3,49,6,50,0,'#ffb028')
  box(g,-7,74,14,38,5,'#b9291c')
  box(g,-8,72,16,8,3,'#ffaf27')
  circle(g,0,64,6,'#ff8313')
  for (const t of [-1,1]) {
    box(g,-25,50*t-6,50,12,3,'#732522')
    box(g,-22,50*t-3,44,5,1,'#ffb636')
  }
  const grad=radiant(g,0,5,60,'#ffb938','#ff631c','#df2220','#851226')
  oval(g,0,0,46,52,grad)
  for (let i=-3;i<=3;i++) {
    g.beginPath()
    g.moveTo(i*7, -46)
    g.bezierCurveTo(16*i,-20,16*i,20,i*7,46)
    g.strokeStyle='#c8211f7c';g.lineWidth=1.8;g.stroke()
  }
  for(const a of [-1,1]) {
    poly(g,[[-29,a*40],[0,a*42],[29,a*40]],'#ffd260',2)
    poly(g,[[-33,a*36],[0,a*38],[33,a*36]],'#ffb43b',1.3)
  }
  g.restore()
}
function house(g,x,y,s,dark,levels) {
  g.save()
  g.translate(x,y);g.scale(s,s)
  for (let i=0;i<levels;i++) {
    const w=70-i*8
    box(g,-w*.78,-42,w*1.56,i?52:225,0,dark)
    for(let row=0;row<2;row++) for (let j=-4;j<5;j++) {
      const glow=rnd()
      const xx=j*w*.158-3
      if (glow>.13) box(g,xx,row*14-27,6,10,1,glow>.75?'#ffce76':'#f68e54a0')
    }
    g.fillStyle=dark
    g.beginPath();g.moveTo(-w-20,-55)
    g.quadraticCurveTo(-w,-38,-w*.6,-53);g.lineTo(0,-82)
    g.lineTo(w*.6,-53);g.quadraticCurveTo(w,-38,w+20,-55)
    g.quadraticCurveTo(w+8,-32,w*.7,-31);g.lineTo(-w*.7,-31)
    g.quadraticCurveTo(-w-8,-32,-w-20,-55);g.fill()
    poly(g,[[-w-15,-52],[-w,-45],[-w*.75,-45],[0,-80],[w*.75,-45],[w,-45],[w+15,-52]],'#829bca',2)
    if(i===levels-1) box(g,-1.5,-98,3,24,0,dark)
    g.translate(0,-46)
  }
  g.restore()
}
function room(g) {
  seed=44
  box(g,0,0,1600,900,0,gradient(g,0,0,0,420,'#162356','#47539b','#bb7d94','#ffb16c'))
  for (let i=0;i<115;i++) circle(g,1600*rnd(),rnd()*240,rnd()*1.5,'#ffe8cfa8')
  circle(g,548,106,143,radiant(g,548,106,143,'#fff0c485','#fbe1c528','#dae7ff00'))
  circle(g,548,106,47,gradient(g,548,59,548,153,'#fffce1','#ffda99'))
  for(let i=0;i<23;i++) {
    const x=rnd()*1600,y=78+rnd()*155
    const c=i%2?'#ecc0cb32':'#d9cdff25'
    oval(g,x,y,97,3,c)
    oval(g,x+12,y-4,49,4,c)
  }
  for (let i=0;i<2;i++) {
    const ps=[[0,500]]
    for (let x=0;x<=1600;x+=20) ps.push([x,182+54*i+Math.sin(x*.016+i*12)*33+Math.cos(x*.033)*13+rnd()*13])
    poly(g,[...ps,[1600,500]],i?'#504778':'#69629a')
  }
  for(let i=0;i<26;i++) house(g,i*70,265+rnd()*72,.38+rnd()*.36,'#383567',1)
  house(g,1087,275,.84,'#32294e',4)
  house(g,435,283,.64,'#32294e',3)
  for(let i=0;i<15;i++) house(g,i*120+20,334+rnd()*53,.7+rnd()*.45,'#24223e',1)
  for(let k=0;k<2;k++) {
    g.save()
    if(k) {g.translate(1600,0);g.scale(-1,1)}
    const wood=gradient(g,0,0,0,605,'#210f25','#98321a','#4e1716','#200f21')
    box(g,0,0,237,655,0,wood)
    for(let x=0;x<230;x+=48) {
      for (let y=5;y<380;y+=98){
        box(g,x+3,y,38,90,3,gradient(g,x+3,y,x+35,y+83,'#5d1c22','#d76b30','#923522'))
        box(g,x+9,y+7,26,76,0,'#421625',4)
        box(g,x+17,y+24,10,43,0,'#421625',4)
      }
    }
    for(const x of [0,215,365]) {
      const w=x===365?37:60
      box(g,x,0,w,680,0,gradient(g,x,0,x+w,0,'#220e1c','#4a1921','#6c211b','#a24323','#38131b'))
      for(const y of [68,76,344,419,427]) box(g,x,y,w,5,0,'#cf6d2a')
    }
    box(g,0,322,653,397,0,wood)
    box(g,0,320,653,13,4,'#ae4e29')
    for (let x=4;x<430;x+=59) {
      box(g,x,349,50,217,2,'#381520')
      box(g,x+7,364,36,184,0,'#6c2822',5)
    }
    poly(g,[[0,0],[660,0],[0,122]],'#160e26')
    for(let i=0;i<8;i++) poly(g,[[i*75,-4],[i*75+29,-4],[i*75+5,105-i*14],[i*75-26,110-i*14]],'#4d1b24')
    poly(g,[[0,118],[660,-5]],'#2d0e20',28)
    poly(g,[[0,133],[670,0]],'#be5025',5)
    poly(g,[[0,118],[660,-5]],'#642123',9)
    for(let i=0;i<9;i++){
      const x=372+i*55,y=46+Math.sin(i*.29)*74
      if (i) poly(g,[[x-55,46+Math.sin((i-1)*.29)*74],[x,y]],'#25132b',2.6)
      if (k || i!==3) {
        circle(g,x,y+9,29,radiant(g,x,y+9,29,'#ffcb78b0','#fc882500'))
        box(g,x-6,y+1,12,16,5,'#fb8c3a')
        box(g,x-4,y+2,8,13,4,'#ffda75')
      }
    }
    lantern(g,325,120,1.12)
    lantern(g,27,226,1.48)
    lantern(g,429,197,.34)
    lantern(g,642,221,.24)
    g.restore()
  }
  // Out-of-focus paper lanterns and light motes frame the table.
  for(let i=0;i<105;i++){
    const x=rnd()*1600,y=rnd()*490,r=rnd()*5+2
    circle(g,x,y,r*2,radiant(g,x,y,r*2,'#ffd97978','#ffe07000'))
    circle(g,x,y,r*.38,'#fff0a498')
  }
  box(g,0,0,1600,700,0,radiant(g,800,230,850,'#26183200','#28133305','#1d08204f'))
}
function table(g) {
  g.lineJoin='round'
  function deck(x,y,col,l=0) {
    const w=800-x
    g.beginPath()
    g.moveTo(x+41,y)
    g.lineTo(800+w-41,y)
    g.quadraticCurveTo(800+w-7,y,800+w+12,y+22)
    g.lineTo(800+w+(930-y)*.99,930)
    g.lineTo(x-(930-y)*.99,930)
    g.lineTo(x-12,y+22)
    g.quadraticCurveTo(x+7,y,x+41,y);g.closePath()
    if(l){g.strokeStyle=col;g.lineWidth=l;g.stroke()}
    else{g.fillStyle=col;g.fill()}
  }
  deck(319,350,'#2b0d14')
  deck(325,328,'#963d17')
  deck(325,319,gradient(g,0,315,0,676,'#ffba52','#aa4818','#ed9543','#621c0d'))
  deck(333,323,gradient(g,0,306,0,728,'#913319','#d06324','#963418','#662113'))
  deck(342,329,'#ffba61',2)
  deck(357,335,'#4d1612',4)
  deck(366,337,'#f9b957',5)
  deck(374,341,'#3f160e')
  deck(381,347,radiant(g,800,545,748,'#199c78','#0b876b','#086050','#033a35'))
  g.save();g.clip()
  const grain=surface(160,160)
  for(let i=0;i<12000;i++) {
    grain.fillStyle=i%2?'#ffed9b15':'#011d321d'
    grain.fillRect(rnd()*160,rnd()*160,1,1)
  }
  box(g,0,340,1600,565,0,g.createPattern(grain.canvas,'repeat'))
  box(g,0,340,1600,80,0,gradient(g,0,340,0,413,'#001d1caa','#001d1c00'))
  deck(404,358,'#eacd704d',2)
  deck(411,361,'#c3da8b36',1.2)
  g.save(); g.translate(800,532);g.scale(1,.56)
  for(const r of [190,200,274,286]) circle(g,0,0,r,'#ffd07725',2)
  for(let i=0;i<16;i++){
    g.rotate(PI/8)
    g.beginPath()
    g.moveTo(0,167);g.bezierCurveTo(-8,202,-68,231,0,266)
    g.bezierCurveTo(68,231,8,202,0,167)
    g.strokeStyle='#ffe6931c';g.lineWidth=3;g.stroke()
    poly(g,[[0,232],[8,243],[0,255],[-8,243]],'#ffe69324')
  }
  g.restore()
  for(let i=0;i<2;i++){
    g.save()
    if(i) {g.translate(1600,0);g.scale(-1,1)}
    g.translate(416,367)
    g.transform(1,0,-.65,.68,0,0)
    for(let x=0;x<=96;x+=48) {
      const motif=[[0,0],[0,24],[35,24],[35,8],[12,8],[12,16],[23,16]]
      poly(g,motif.map(([a,b])=>[a+x,b]),'#e8cf6960',3)
      if(x)poly(g,motif.map(([a,b])=>[b,a+x]),'#e8cf6960',3)
    }
    g.restore()
  }
  box(g,0,685,1600,215,0,gradient(g,0,685,0,900,'#001b2200','#0019216e','#00131cdf'))
  g.restore()
  for(const flipped of [false,true]) {
    g.save()
    if(flipped) {g.translate(1600,0);g.scale(-1,1)}
    poly(g,[[284,376],[330,325],[351,320],[411,320],[389,346],[344,394]],gradient(g,310,332,388,384,'#9a3f16','#ffdb7b','#bc722c','#f0a337'))
    poly(g,[[294,375],[338,330],[396,327],[382,343],[344,384],[294,375]],'#8c411c',2)
    for(const [x,y] of [[351,340],[321,369]]) {
      oval(g,x,y,7.5,4.8,'#743212')
      oval(g,x,y-1.5,6,4,'#ffdf76')
    }
    g.restore()
  }
}
export function backdrop(canvas) {
  const g=canvas.getContext('2d')
  canvas.width=2400;canvas.height=1350
  g.scale(1.5,1.5)
  const sky=surface(1600,900)
  room(sky)
  g.filter='blur(2px)'
  g.drawImage(sky.canvas,-4,-4,1608,908)
  g.filter='none'
  table(g)
}
export function compass(canvas,active,wind,left) {
  const g=canvas.getContext('2d')
  canvas.width=480;canvas.height=320
  g.scale(2,2)
  g.translate(120,79)
  g.scale(1,.73)
  const gold=gradient(g,-88,-88,88,88,'#a55921','#ffe597','#c98040','#ffd881','#713617')
  g.shadowColor='#00160eac';g.shadowBlur=26;g.shadowOffsetY=15
  box(g,-89,-85,178,178,30,'#032a29')
  g.shadowColor='transparent'
  box(g,-89,-89,178,178,30,gold)
  box(g,-85,-85,170,170,27,'#172729')
  box(g,-80,-80,160,160,24,'#705737',2)
  circle(g,0,0,57,gold)
  circle(g,0,0,54,'#072024')
  circle(g,0,0,49,'#183633',2)
  for(let i=0;i<4;i++) {
    const hot=i===active
    if(hot){g.shadowColor='#ffb510';g.shadowBlur=20}
    box(g,-44,81,88,7,4,hot?'#ffdf4a':'#563f2c')
    g.shadowColor='transparent'
    circle(g,-65,65,5,'#b28954')
    circle(g,-65,64,2.2,'#fff0aa')
    glyph(g,winds[(wind+i)%4],0,68,23,hot?'#ffe159':'#edcb7a',1.3)
    g.rotate(-PI/2)
  }
  g.scale(1,1.16)
  glyph(g,'余牌',0,-19,15,'#efcf95',.5)
  g.font='900 40px "Arial"'
  g.shadowBlur=16;g.shadowColor='#ffb922a3'
  g.fillStyle='#ffe588'
  g.fillText(left,0,10)
}
