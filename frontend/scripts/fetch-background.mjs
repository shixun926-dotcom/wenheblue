/**
 * 下载《星月夜》（1889，公有领域）作为站点背景。
 *
 * 用法：npm run fetch:bg
 * 可用环境变量 STARRY_NIGHT_URL 覆盖来源地址。
 *
 * 图片来源：Wikimedia Commons — Van Gogh, The Starry Night (Google Art Project)
 * https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const url =
  process.env.STARRY_NIGHT_URL ||
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1920px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'

const here = dirname(fileURLToPath(import.meta.url))
const target = resolve(here, '../public/assets/background/starry-night.jpg')

await mkdir(dirname(target), { recursive: true })

console.log(`Downloading ${url}`)
const response = await fetch(url, {
  headers: { 'User-Agent': 'wenheblue-site/1.0 (background asset fetch)' },
  redirect: 'follow'
})

if (!response.ok) {
  console.error(`Download failed: HTTP ${response.status} ${response.statusText}`)
  process.exit(1)
}

const buffer = Buffer.from(await response.arrayBuffer())
await writeFile(target, buffer)
console.log(`Saved ${target} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`)
