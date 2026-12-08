import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.MOBILE_AUDIT_BASE || 'http://localhost:4173'
const OUT = path.resolve(process.cwd(), '.tmp/mobile-audit')
const EDGE = process.env.MOBILE_AUDIT_EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true })

const routes = [
  ['home', '/'],
  ['posts', '/zh/posts'],
  ['projects', '/zh/projects'],
  ['games', '/zh/games'],
  ['music', '/zh/music'],
  ['galaxy', '/zh/galaxy'],
  ['archive', '/zh/archive'],
  ['guestbook', '/zh/guestbook'],
  ['about', '/zh/about'],
  ['contact', '/zh/contact'],
  ['resources', '/zh/resources'],
  ['search', '/zh/search']
]

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: 'new',
  args: ['--no-sandbox', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required']
})
const report = { generatedAt: new Date().toISOString(), base: BASE, pages: [] }
let currentErrors = []

const p = await browser.newPage()
p.on('pageerror', (e) => currentErrors.push(String(e).slice(0, 200)))

async function audit(name, route, size) {
  currentErrors = []
  try {
    await p.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 30000 })
  } catch (e) {
    currentErrors.push('NAV: ' + String(e).slice(0, 120))
  }
  await new Promise((r) => setTimeout(r, 1200))

  const info = await p.evaluate(() => {
    const vis = (el) => {
      const s = getComputedStyle(el)
      if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return false
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    }
    const label = (el) =>
      (el.tagName || '').toLowerCase() +
      (el.id ? '#' + el.id : '') +
      (typeof el.className === 'string' && el.className
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '') +
      ' "' + (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26) + '"'

    const de = document.documentElement
    const vw = window.innerWidth
    const offenders = []
    for (const el of document.querySelectorAll('body *')) {
      if (!vis(el)) continue
      const s = getComputedStyle(el)
      if (s.position === 'fixed' || s.position === 'absolute') continue
      const r = el.getBoundingClientRect()
      if (r.right > vw + 2 || r.left < -2) {
        offenders.push({ el: label(el), left: Math.round(r.left), right: Math.round(r.right) })
      }
    }

    const tiny = []
    for (const el of document.querySelectorAll('p,li,span,time,a,dd,dt,button,small,em,strong,div')) {
      if (!vis(el) || !el.textContent?.trim() || !el.childNodes.length) continue
      const direct = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2)
      if (!direct) continue
      const fs = parseFloat(getComputedStyle(el).fontSize)
      if (fs < 12) tiny.push({ el: label(el), px: fs })
    }

    // 视觉尺寸不等于可点尺寸：::before/::after 的负 inset 会把命中区撑大，
    // 需按伪元素外扩后的矩形判定，否则会把已经达标的按钮误报成小目标。
    const hitBox = (el) => {
      const r = el.getBoundingClientRect()
      let left = r.left
      let top = r.top
      let right = r.right
      let bottom = r.bottom
      for (const pseudo of ['::before', '::after']) {
        const s = getComputedStyle(el, pseudo)
        if (s.content === 'none' || s.display === 'none' || s.position !== 'absolute') continue
        const num = (v) => (v === 'auto' || v === '' ? 0 : parseFloat(v) || 0)
        // left/top 是正向偏移；right/bottom 是从右/下边缘向内量，负值才表示外扩
        left = Math.min(left, r.left + num(s.left))
        top = Math.min(top, r.top + num(s.top))
        right = Math.max(right, r.right - num(s.right))
        bottom = Math.max(bottom, r.bottom - num(s.bottom))
      }
      return { w: right - left, h: bottom - top }
    }
    const targets = []
    for (const el of document.querySelectorAll('a,button,[role="button"],input,select,textarea')) {
      if (!vis(el)) continue
      const box = hitBox(el)
      if (box.h < 40 || box.w < 40) {
        targets.push({ el: label(el), w: Math.round(box.w), h: Math.round(box.h) })
      }
    }

    const imgs = [...document.querySelectorAll('img')]
    const res = performance.getEntriesByType('resource')
    return {
      title: document.title.slice(0, 40),
      overflow: de.scrollWidth - de.clientWidth,
      offenderCount: offenders.length,
      offenders: offenders.slice(0, 12),
      tinyCount: tiny.length,
      tiny: tiny.slice(0, 12),
      targetCount: targets.length,
      targets: targets.slice(0, 12),
      imgCount: imgs.length,
      brokenCount: imgs.filter((i) => i.complete && i.naturalWidth === 0).length,
      resourceKB: Math.round(res.reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
      resourceCount: res.length,
      bodyScrollHeight: de.scrollHeight
    }
  })
  info.errors = currentErrors.slice()
  await p.screenshot({ path: path.join(OUT, 'shots', `${size}-${name}.png`) })
  if (['home', 'posts', 'guestbook', 'about'].includes(name) && size === '390') {
    await p.screenshot({ path: path.join(OUT, 'shots', `390-${name}-full.png`), fullPage: true })
  }
  report.pages.push({ size, name, route, ...info })
  console.log(size, name, 'overflow=' + info.overflow, 'tiny=' + info.tinyCount,
    'targets=' + info.targetCount, 'kb=' + info.resourceKB, 'errors=' + info.errors.length)
}

try {
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  for (const [name, route] of routes) await audit(name, route, '390')

  for (const [list, detail] of [['/zh/posts', 'post'], ['/zh/projects', 'project'], ['/zh/games', 'game']]) {
    await p.goto(BASE + list, { waitUntil: 'networkidle2' })
    const href = await p.evaluate(() =>
      [...document.querySelectorAll('a[href]')]
        .find((x) => /\/zh\/(posts|projects|games)\/[^/]+/.test(x.getAttribute('href')))
        ?.getAttribute('href')
    )
    if (href) await audit(detail + '-detail', href, '390')
  }

  for (const [w, h, tag] of [[360, 780, '360'], [414, 896, '414']]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    for (const [name, route] of [['home', '/'], ['posts', '/zh/posts'], ['guestbook', '/zh/guestbook']]) {
      await audit(name, route, tag)
    }
  }

  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle2' })
  if (await p.$('.burger')) {
    await p.click('.burger')
    await new Promise((r) => setTimeout(r, 700))
    await p.screenshot({ path: path.join(OUT, 'shots', '390-drawer.png') })
  }
  await p.goto(BASE + '/', { waitUntil: 'networkidle2' })
  await p.keyboard.press('/')
  await new Promise((r) => setTimeout(r, 700))
  await p.screenshot({ path: path.join(OUT, 'shots', '390-search.png') })
} finally {
  await browser.close()
}

fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
console.log('DONE', report.pages.length, 'records →', OUT)
