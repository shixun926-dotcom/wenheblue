import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://wenheblue.cn'

function parse(file) {
  const raw = readFileSync(file, 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)
  const data = {}
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
      if (!pair) continue
      let value = pair[2].trim().replace(/^["'](.*)["']$/, '$1')
      if (value.startsWith('[')) {
        value = value.slice(1, -1).split(',').map((v) => v.trim()).filter(Boolean)
      }
      data[pair[1]] = value
    }
  }
  return data
}

function collect(dir) {
  const full = join(root, 'content', dir)
  if (!existsSync(full)) return []
  return readdirSync(full)
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const data = parse(join(full, name))
      return { ...data, slug: data.slug || name.replace(/\.md$/, ''), lang: dir.split('/')[0] }
    })
}

const posts = [...collect('zh/posts'), ...collect('en/posts')]
  .filter((post) => post.draft !== 'true')
  .sort((a, b) => (a.date < b.date ? 1 : -1))
const projects = [...collect('zh/projects'), ...collect('en/projects')]

const esc = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const zhPosts = posts.filter((post) => post.lang === 'zh')
const lastBuild = zhPosts[0]?.date ? new Date(`${zhPosts[0].date}T08:00:00+08:00`) : new Date()

const items = zhPosts
  .map((post) => {
    const link = `${SITE}/zh/posts/${post.slug}`
    const date = new Date(`${post.date}T08:00:00+08:00`).toUTCString()
    return `    <item>
      <title>${esc(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${date}</pubDate>
      <description>${esc(post.summary)}</description>
    </item>`
  })
  .join('\n')

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>文和 · wenheblue.cn</title>
    <link>${SITE}/zh</link>
    <description>写代码，也写字。后端工程师的公开笔记本。</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`

const staticPaths = ['/zh', '/en', '/zh/posts', '/en/posts', '/zh/projects', '/en/projects', '/zh/archive', '/en/archive', '/zh/about', '/en/about', '/zh/contact', '/en/contact', '/zh/guestbook', '/en/guestbook', '/zh/resources', '/en/resources']
const postPaths = posts.map((post) => `/${post.lang}/posts/${post.slug}`)
const projectPaths = projects.map((project) => `/${project.lang}/projects/${project.slug}`)
const urls = [...new Set([...staticPaths, ...postPaths, ...projectPaths])]
  .map((path) => `  <url><loc>${SITE}${path}</loc></url>`)
  .join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`

writeFileSync(join(root, 'public', 'feed.xml'), feed, 'utf8')
writeFileSync(join(root, 'public', 'sitemap.xml'), sitemap, 'utf8')
console.log(`[feed] ${zhPosts.length} posts, ${urls.split('\n').length} urls`)
