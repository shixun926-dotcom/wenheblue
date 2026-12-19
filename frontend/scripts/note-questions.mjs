import fs from 'node:fs'
import assert from 'node:assert/strict'

// Stable keys keep saved mistakes attached to the same concept across edits.
const path='src/lib/noteQuestions.json'
const bank=JSON.parse(fs.readFileSync(path,'utf8'))
const seen=new Set()
const stems=new Set()
for(const line of fs.readFileSync('scripts/study-questions.txt','utf8').split(/\r?\n/)){
 if(!line.trim())continue
 const [key,...row]=line.split('|')
 const [id,stem,answer,b,c,why]=row
 assert(row.length===6 && row.every(v=>v.trim()===v),line)
 assert(fs.existsSync('content/knowledge/'+id+'.md'),id)
 assert(key && !seen.has(key) && !stems.has(stem),key)
 assert(stem.endsWith('？') && why.endsWith('。') && why.length>=18,line)
 assert(new Set([answer,b,c]).size===3 && [answer,b,c].every(Boolean),line)
 assert(!/____|对应的「|补全笔记|\*\*|\[\[|·|\x60/.test(line),line)
 seen.add(key)
 stems.add(stem)
 const idx=bank.findIndex(q=>q?.[6]===key)
 bank[idx<0?bank.length:idx]=[...row,key]
}
assert(seen.size>0)
for(let i=0;i<bank.length;i++)if(!seen.has(bank[i]?.[6]))bank[i]=null
fs.writeFileSync(path,JSON.stringify(bank,null,1))
console.log(seen.size,'study questions')
