
import { createApp } from 'vue'

// 引入 Vue Router
import router from './router'

// 引入 Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 引入全局样式
import './style.css'

// 引入根组件
import App from './App.vue'

// 创建 Vue 应用
const app = createApp(App)

// 注册 Element Plus
app.use(ElementPlus)

// 注册 Vue Router
app.use(router)

// 启动 Vue 应用
app.mount('#app')
