
import axios from 'axios'

// 创建 Axios 实例
const request = axios.create({
  // Spring Boot 后端地址
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',

  // 请求超时时间：10 秒
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从浏览器本地存储中读取 Token
    const token = localStorage.getItem('token')

    // 如果存在 Token，就放进请求头
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // 如果请求数据是 FormData，不要设置 JSON 请求头
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    } else {
      // 普通 JSON 请求使用 application/json
      config.headers['Content-Type'] = 'application/json'
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 返回后端响应的数据
    return response.data
  },
  (error) => {
    // 请求失败时，把错误继续交给调用者处理
    return Promise.reject(error)
  }
)

export default request
