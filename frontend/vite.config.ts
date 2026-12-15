import { attachRooms } from './scripts/majiang.mjs'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * 知识库编辑保存通道（仅 dev）：
 * POST /__kb/save { id, content }
 * 1. id 必须存在于 knowledge-manifest.json（天然防路径穿越）
 * 2. 写回 Obsidian 源文件（权威副本）
 * 3. 同步覆盖 content/knowledge/<id>.md，raw glob 变化触发 HMR 重载
 */
function knowledgeSavePlugin(): Plugin {
  return {
    name: 'kb-save',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'POST' || !req.url?.startsWith('/__kb/save')) return next()
        const chunks: Buffer[] = []
        req.on('data', (chunk: Buffer) => chunks.push(chunk))
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { id?: string; content?: string }
            const id = String(body.id || '')
            const content = String(body.content ?? '')
            const manifestPath = fileURLToPath(new URL('./content/knowledge-manifest.json', import.meta.url))
            const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
              nodes: { id: string; sourcePath: string }[]
            }
            const node = manifest.nodes.find((n) => n.id === id)
            if (!node) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.end(JSON.stringify({ error: `未知知识点：${id}` }))
              return
            }
            writeFileSync(node.sourcePath, content)
            writeFileSync(join(fileURLToPath(new URL('./content/knowledge', import.meta.url)), `${id}.md`), content)
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ ok: true }))
          } catch (e) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }))
          }
        })
      })
    }
  }
}

/**
 * 静态托管通常把未知路径交给 404.html：
 * 把构建后的 index.html 复制一份为 404.html，Vue Router 的深链接
 * （如 /zh/guestbook）就能落到同一个 SPA 入口，而不是 File not found。
 */
function spaFallbackPlugin(): Plugin {
  return {
    name: 'spa-fallback',
    apply: 'build',
    closeBundle() {
      const entry = fileURLToPath(new URL('./dist/index.html', import.meta.url))
      const fallback = fileURLToPath(new URL('./dist/404.html', import.meta.url))
      if (existsSync(entry)) writeFileSync(fallback, readFileSync(entry))
    }
  }
}

export default defineConfig({
  plugins: [vue(), {
    name: "majiang-rooms",
    configureServer({httpServer}) { if(httpServer) attachRooms(httpServer) },
    configurePreviewServer({httpServer}) { attachRooms(httpServer) }
  }, knowledgeSavePlugin(), spaFallbackPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true
      },
      // 气决的联机通道：游戏页同源连 /ws/qiduel，dev 下需要一并转发
      '/ws': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        ws: true
      }
    }
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true
      },
      '/ws': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        ws: true
      }
    }
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 900
  }
})
