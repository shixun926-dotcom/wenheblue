import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/tokens.css'
import './styles/backdrop.css'
import './styles/base.css'
import './styles/markdown.css'
import { applyTheme, getMode } from './lib/theme'
import { auth } from './lib/auth'

// 首屏配色由 index.html 的内联脚本先行决定，这里接续应用主题状态
applyTheme(getMode())

// 并行校验本地会话：不阻塞首屏渲染，登录态就绪后头部与评论区自动更新
void auth.init()

createApp(App).use(router).mount('#app')
