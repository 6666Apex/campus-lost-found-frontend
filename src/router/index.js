
import { createRouter, createWebHistory } from 'vue-router'

// 路由配置
const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue')
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局路由守卫
router.beforeEach((to, from, next) => {

  // 检查浏览器中是否存在 Token
  const token = localStorage.getItem('token')

  // 需要登录，但没有 Token
  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  // 已经登录，却访问登录页
  if (to.path === '/login' && token) {
    next('/')
    return
  }

  // 允许正常访问
  next()
})

export default router
