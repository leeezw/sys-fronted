import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  timeout: 10000,
})

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error) => {
    const { response } = error
    const message = response?.data?.message ?? response?.statusText ?? error.message ?? '请求失败'

    if (response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      try {
        const { useUserStore } = await import('../stores/user')
        useUserStore().clearUser()
      } catch {
        // Pinia 可能未挂载
      }
    }

    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default request
