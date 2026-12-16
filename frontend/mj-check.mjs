import puppeteer from 'puppeteer-core'
import {preview} from 'vite'
const server=process.argv[2]?null:await preview({preview:{host:'127.0.0.1',port:4187}})
const browser=await puppeteer.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',pipe:true,args:['--enable-unsafe-swiftshader']})
try{
const errors=[]
const [a,b]=await Promise.all([0,1].map(async()=>{
 const p=await (await browser.createBrowserContext()).newPage()
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 await p.setViewport({width:1280,height:720})
 await p.goto((process.argv[2]||'http://127.0.0.1:4187')+'/games/majiang/index.html')
 await p.waitForSelector('#online:enabled')
 return p
}))
const click=(p,t)=>p.evaluate(t=>[...document.querySelectorAll('#content button')].find(x=>x.textContent.includes(t)).click(),t)
await a.click('#online')
await click(a,'创建')
console.log(await a.$$eval('.modeCard',x=>x.map(b=>b.firstChild.textContent)))
await click(a,'泗县')
await a.waitForSelector('#code')
const code=await a.$eval('#code',x=>x.textContent)
await b.click('#online')
await b.type('[aria-label="房间号"]',code)
await click(b,'加入')
await a.waitForFunction(()=>document.querySelector('#title').textContent.includes('2/4'))
await b.waitForFunction(()=>document.querySelector('#content').textContent.includes('泗县'))
await click(a,'补位')
for(const p of [a,b]){
 await p.waitForSelector('#dice .die')
 console.log(await p.$eval('#roll',x=>x.textContent))
}
await a.waitForSelector('#opening[hidden]')
await b.click('#room')
await click(b,'退出')
await b.waitForNavigation({timeout:5000}).catch(()=>{})
await b.waitForSelector('#solo:enabled')
await b.click('#solo')
await click(b,'四川')
await b.waitForSelector('#dice .die')
await b.waitForSelector('#opening[hidden]')
console.log('solo',await b.$$eval('#hand button',x=>x.length))
if(errors.length)throw errors[0]
}finally{await browser.close();server?.httpServer.close()}
