/**
 * 把动效实验室同步到本站的 public/ui-lab。
 *
 * 实验室是独立仓库（GitHub: shixun926-dotcom/motion-lab），
 * 本站只保留一份静态副本，避免在 Vue 工程里再维护一套实现。
 *
 * 用法：
 *   node scripts/sync-ui-lab.mjs
 *   UI_LAB_SRC=/path/to/motion-lab node scripts/sync-ui-lab.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DEST = path.resolve(HERE, '../public/ui-lab')
const SRC = path.resolve(process.env.UI_LAB_SRC || 'D:/WorkDemo/motion-lab')

if (!fs.existsSync(path.join(SRC, 'index.html'))) {
  console.error(`找不到实验室源目录：${SRC}\n可用 UI_LAB_SRC 环境变量指定。`)
  process.exit(1)
}

// 优先用源仓库的构建产物（会先跑一次校验），没有就地复制
let root = path.join(SRC, 'dist')
if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.log('未发现 dist/，先执行一次构建…')
  execFileSync(process.execPath, [path.join(SRC, 'scripts/build.mjs')], { stdio: 'inherit' })
}
if (!fs.existsSync(path.join(root, 'index.html'))) root = SRC

fs.rmSync(DEST, { recursive: true, force: true })
fs.mkdirSync(DEST, { recursive: true })
for (const item of ['index.html', 'src', 'demos']) {
  fs.cpSync(path.join(root, item), path.join(DEST, item), { recursive: true })
}

const size = (p) =>
  fs.statSync(p).isDirectory()
    ? fs.readdirSync(p).reduce((n, f) => n + size(path.join(p, f)), 0)
    : fs.statSync(p).size
console.log(`已同步 → public/ui-lab  (${(size(DEST) / 1024 / 1024).toFixed(2)} MB)`)
