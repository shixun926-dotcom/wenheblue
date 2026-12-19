import MarkdownIt from 'markdown-it'

export function eligible(n: {id:string, topic:string}) {
  return !/软件工程|计算机网络|区块链/.test(n.topic + '/' + n.id)
}

export type Memory = { day:number, due:number, level:number, index?:number }
export function rate(old: Memory | undefined, day:number, score:number): Memory {
  const level = score < 2 ? score : Math.min(6, Math.max(2,
    (old?.level ?? 1) + (old && old.due > day ? 0 : 1)))
  return {day, level, due:day + [1,1,1,3,7,15,30][level]}
}

export function routeFor(ids:string[], records:Record<string,Memory>, day:number) {
  const pool = [...ids]
  for(let i=pool.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[pool[i],pool[j]] = [pool[j],pool[i]]
  }
  const due = pool.filter(id => records[id]?.due <= day).sort((a,b)=>records[a].due-records[b].due)
  const fresh = pool.filter(id => !records[id])
  const weak = due.find(id=>records[id].level<2)
  const recall = due.find(id=>records[id].level>=2)
  return [...new Set([weak, recall, fresh[0], ...due, ...fresh].filter((id): id is string=>!!id))]
}

const md = new MarkdownIt()
export function excerpts(raw:string) {
  if (/^\s*\* /.test(raw)) raw=raw.replace(/^    /gm,'')
  const tokens = md.parse(raw.replace(/^---\r?\n[\s\S]*?\n---\r?\n/,''), {})
  const cards: {heading:string, body:string}[] = []
  let heading = ''
  let row:string[] = []
  let headers:string[] = []
  const navigation = /^(?:(?:本章|章节|文章|本节|全篇)?目录|导航|索引|contents|table of contents|toc)[：:]?$/i
  for(const [i,t] of tokens.entries()) {
    if(t.type==='fence' && t.info.trim()==='sql' && heading && t.content.length<320) cards.push({heading,body:t.content.trim()})
    if(t.type==='table_open') headers=[]
    if(t.type==='tr_open') row=[]
    if(t.type==='tr_close' && row.length) {
      const body=row.map((cell,j)=>headers[j] ? headers[j]+'：'+cell : cell).join(' · ')
      if(body.length>=10) cards.push({heading,body})
    }
    if(t.type!=='inline') continue
    const body=(t.children??[]).map(c=>c.type==='text'||c.type==='code_inline'?c.content:' ').join('').replace(/\s+/g,' ').trim()
    const prev=tokens[i-1]?.type
    if(prev==='heading_open') heading=body
    if(prev==='th_open') headers.push(body)
    if(prev==='paragraph_open' && (navigation.test(body) || !t.content.replace(/!?\[[^\]]*\]\([^)]*\)/g,'').trim())) continue
    if(prev==='td_open') row.push(body)
    if(prev==='paragraph_open' && body.length>=14 && !body.startsWith('![')) cards.push({heading,body})
  }
  return cards.filter(c=> !navigation.test(c.heading)
    && !/软件工程|计算机网络|区块链|\[\[|\]\]|返回目录|回到顶部|\[toc\]/i.test(c.heading+c.body))
}

