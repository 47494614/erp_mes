import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api, captchaApi } from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  
  const isAuthenticated = computed(() => !!token.value)
  const permissions = computed(() => {
    // 从用户角色权限中提取权限标识
    if (user.value?.rolePermissions) {
      return user.value.rolePermissions.map(p => p.permission || p.path).filter(Boolean)
    }
    return []
  })
  
  // 设置请求头中的token
  const setAuthHeader = () => {
    if (token.value) {
      localStorage.setItem('token', token.value)
    } else {
      localStorage.removeItem('token')
    }
  }
  
  // 初始化设置
  setAuthHeader()
  
  // 获取验证码
  const getCaptcha = async () => {
    try {
      const response = await captchaApi.getCaptcha()
      return response.data.data || response.data;
    } catch (error) {
      console.error('Get captcha failed:', error)
      throw error
    }
  }



  // 登录（支持验证码）
  const login = async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials)
      token.value = response.data.token
      user.value = response.data.user
      
      localStorage.setItem('token', token.value)
      localStorage.setItem('user', JSON.stringify(user.value))
      
      setAuthHeader()
      
      // 登录成功后立即获取完整的用户信息
      await fetchUserProfile()
      
      return true
    } catch (error) {
      console.error('Login failed:', error)
      if (error.response) {
        switch (error.response.status) {
          case 400:
            console.error('Bad Request:', error.response.data?.message || '请求参数错误')
            break
          case 401:
            console.error('Unauthorized: 用户名、密码或验证码错误')
            break
          case 403:
            console.error('Forbidden: 用户已被禁用')
            break
          case 429:
            console.error('Too Many Requests: 登录失败次数过多，请稍后再试')
            break
          case 404:
            console.error('Not Found: API endpoint not found. Please check if the backend server is running and the API path is correct.')
            break
          default:
            console.error('Login error:', error.response.data?.message || '未知错误')
        }
      }
      if(error.response?.data?.message !==""){
        return error.response?.data?.message;
      }
      return false
    }
  }
  
  // 登出
  const logout = () => {
    token.value = ''
    user.value = null
    
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  
  // 更新用户信息
  const updateUser = async (userData) => {
    try {
      const response = await api.put('/auth/profile', userData)
      user.value = response.data
      localStorage.setItem('user', JSON.stringify(user.value))
      return true
    } catch (error) {
      console.error('Update user failed:', error)
      throw error
    }
  }
  
  // 获取用户信息
  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/auth/profile')
      // 合并后端返回的用户信息
      user.value = { ...user.value, ...response.data }
      localStorage.setItem('user', JSON.stringify(user.value))
      return user.value
    } catch (error) {
      console.error('Fetch user profile failed:', error)
      
      // 如果是开发环境且是管理员，使用模拟权限数据
      
      throw error
    }
  }
  
  return {
    token,
    user,
    isAuthenticated,
    permissions,
    login,
    logout,
    updateUser,
    fetchUserProfile,
    setAuthHeader,
    getCaptcha
  }
})