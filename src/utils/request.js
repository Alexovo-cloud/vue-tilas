import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

//创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 10 * 1000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8',
  },
})

//请求拦截器
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    //有token? 添加到请求头
    if (userStore.token) {
      config.headers['Authorization'] = `Bearer ${userStore.token}`
    }
    return config
  },

  (error) => {
    console.error('请求错误：', error)
    return Promise.reject(error)
  },
)

// 响应拦截器：统一处理所有接口错误
service.interceptors.response.use(
  (response) => {
    const res = response.data

    // ====================== 这里改成 200 就对了！======================
    if (res.code !== 200 && res.code !== 1) {
      ElMessage({
        message: res.msg || '请求失败',
        type: 'error',
        duration: 15 * 1000,
      })

      // 401：未登录 / token过期
      if (res.code === 401) {
        if (!window.isReloading) {
          window.isReloading = true
          ElMessageBox.confirm('登录状态已过期，请重新登录', '系统提示', {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning',
            showClose: false,
          })
            .then(() => {
              const userStore = useUserStore()
              userStore.logout()
              location.reload()
            })
            .catch(() => {
              window.isReloading = false
            })
        }
      }

      // 403 无权限
      else if (res.code === 403) {
        ElMessage.error('您没有权限访问')
      }

      // 500 服务器错误
      else if (res.code === 500) {
        ElMessage.error('服务器异常')
      }

      return Promise.reject(new Error(res.message || '请求失败'))
    } else {
      // 成功：直接返回数据
      return res
    }
  },

  // 网络错误
  (error) => {
    console.error('响应错误：', error)
    let message = '网络错误'

    if (error.message.includes('timeout')) message = '请求超时'
    else if (error.response?.status === 404) message = '接口不存在'
    else if (error.response?.status === 500) message = '服务器内部错误'

    ElMessage({ message, type: 'error' })
    return Promise.reject(error)
  },
)
export default service
