// node scripts/import-music.mjs <directory containing BVxxxxxxxxxx.mp4 or <slug>.mkv etc.>
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const input = process.argv[2]
if (!input || !existsSync(input)) throw Error('请指定授权视频目录')
const config = new URL('../content/music.json', import.meta.url)
const data = JSON.parse(readFileSync(config, 'utf8'))
const output = fileURLToPath(new URL('../public/music/', import.meta.url))
let count = 0
for (const track of data.tracks) {
  const id = track.platform?.url.match(/BV\w+/)?.[0]
  if (!id || !/^[a-z0-9-]+$/.test(track.slug)) continue
  const file = [id, track.slug].flatMap(name =>
    ['mp4','mkv','mov','webm','flv','m4a'].map(ext => join(input, name + '.' + ext))
  ).find(existsSync)
  if (!file) continue
  mkdirSync(output, {recursive:true})
  const name = track.slug + '.m4a'
  const dest = join(output, name)
  if (existsSync(dest)) throw Error('已存在，未覆盖 ' + dest)
  const temp = dest + '.part'
  execFileSync('ffmpeg', ['-nostdin','-n','-v','error','-xerror','-i',file,'-map','0:a:0',
    '-vn','-c:a','aac','-b:a','256k','-movflags','+faststart','-f','ipod',temp], {stdio:'inherit'})
  renameSync(temp,dest)
  track.src = '/music/' + name
  delete track.note
  writeFileSync(config, JSON.stringify(data,null,2)+'\n')
  console.log(track.title.zh, track.src)
  count++
}
console.log('已导入',count,'首')
