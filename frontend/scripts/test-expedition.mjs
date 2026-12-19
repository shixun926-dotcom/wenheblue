import assert from 'node:assert/strict'
import fs from 'node:fs'
import {eligible,excerpts} from '../src/lib/expedition.ts'
const notes=JSON.parse(fs.readFileSync('content/knowledge-manifest.json')).nodes.filter(eligible)
assert.deepEqual(excerpts('## 目录\n- [[#2.5 验证与常见错误]]\n## 二、前端部署\n- [[#2.5 验证与常见错误]]\n- [点击查看这一节的详细部署说明](#deploy)'),[])
let count=0
for(const n of notes){
 const cards=excerpts(fs.readFileSync('content/knowledge/'+n.id+'.md','utf8'))
 assert.ok(cards.length,n.id)
 for(const c of cards) assert.doesNotMatch(c.body,/\[\[|\]\]/)
 count+=cards.length
}
console.log(notes.length,count)
