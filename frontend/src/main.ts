import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/tokens.css'
import './styles/backdrop.css'
import './styles/base.css'
import './styles/markdown.css'
import { applyTheme, getMode, watchSystemTheme } from './lib/theme'

// 首屏配色由 index.html 的内联脚本先行决定，这里接续系统偏好变化
applyTheme(getMode())
watchSystemTheme()

createApp(App).use(router).mount('#app')
