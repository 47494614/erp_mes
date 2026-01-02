<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo-container">
        <img src="../assets/sl_logo.jpg" width="400px" alt="Logo" class="logo">
        <h1>摩夫数字化系统</h1>
      </div>
      
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="el-icon-user" />
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" prefix-icon="el-icon-lock" show-password />
        </el-form-item>
        
        <el-form-item label="验证码" prop="captcha">
          <ImageCaptcha 
            ref="imageCaptchaRef"
            @success="onCaptchaSuccess"
            @fail="onCaptchaFail"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleLogin" class="login-button">登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive,onMounted,onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { ElMessage } from 'element-plus'
import ImageCaptcha from '../components/ImageCaptcha.vue'

const router = useRouter()
const authStore = useAuthStore()
const loginFormRef = ref(null)
const imageCaptchaRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const captchaData = ref(null)

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

// 自定义验证码验证规则
const validateCaptcha = () => {
  const captcha = imageCaptchaRef.value?.getCaptchaData()
  if (!captcha || !captcha.code) {
    ElMessage.warning('请输入验证码')
    // 刷新验证码
    if (imageCaptchaRef.value) {
      imageCaptchaRef.value.refreshCaptcha()
    }
    return false
  }
  return true
}

// 验证码验证成功回调
const onCaptchaSuccess = (data) => {
  captchaData.value = data
  // 自动尝试登录
  //performLogin()
}

// 验证码验证失败回调
const onCaptchaFail = (message) => {
  captchaData.value = null
  ElMessage.error(message || '验证码验证失败，请重新输入')
}

// 执行登录
const performLogin = async () => {
  // 获取验证码数据
  const captcha = imageCaptchaRef.value?.getCaptchaData()
  if (!captcha || !captcha.code) {
    ElMessage.warning('请输入验证码')
    // 刷新验证码
    if (imageCaptchaRef.value) {
      imageCaptchaRef.value.refreshCaptcha()
    }
    return
  }

  loading.value = true
  try {
    // 将验证码数据直接添加到登录表单中
    const loginData = {
      ...loginForm,
      captchaId: captcha.captchaId,
      captchaCode: captcha.code
    }
    
    const success = await authStore.login(loginData)
    
      if (typeof success === 'boolean' && success) {
        ElMessage.success('登录成功')
        // 清空验证码数据
        captchaData.value = null
        router.push('/')
      } else {
        ElMessage.error('登录失败：'+success)
        // 登录失败时刷新验证码
        if (imageCaptchaRef.value) {
          imageCaptchaRef.value.refreshCaptcha()
          // 清空验证码数据
          captchaData.value = null
        }
      }
  } catch (error) {
    let shouldRefreshCaptcha = true
    
    if (error.response) {
      switch (error.response.status) {
        case 400:
          ElMessage.error(error.response.data?.message || '请求参数错误')
          shouldRefreshCaptcha = true // 参数错误需要刷新验证码
          break
        case 401:
          ElMessage.error('用户名、密码或验证码错误，请重新输入')
          shouldRefreshCaptcha = true // 认证失败需要刷新验证码
          break
        case 403:
          ElMessage.error('该用户已被禁用，请联系管理员')
          shouldRefreshCaptcha = false // 用户禁用不需要刷新验证码
          break
        case 429:
          const remainingTime = error.response.data?.remainingTime || 15
          ElMessage.error(`登录失败次数过多，请${remainingTime}分钟后再试`)
          shouldRefreshCaptcha = false // 被锁定期间不需要刷新验证码
          break
        case 404:
          ElMessage.error('登录服务未找到：后端服务可能未启动或API路径不正确')
          shouldRefreshCaptcha = false // 服务问题不需要刷新验证码
          break
        default:
          const errorMsg = error.response.data?.message || '未知错误'
          ElMessage.error(`登录失败：${errorMsg}`)
          shouldRefreshCaptcha = true // 其他错误建议刷新验证码
      }
    } else if (error.request) {
      ElMessage.error('无法连接到服务器，请检查网络连接')
      shouldRefreshCaptcha = false // 网络问题不需要刷新验证码
    } else {
      const errorMsg = error.message || '登录请求发送失败'
      ElMessage.error(errorMsg)
      shouldRefreshCaptcha = true // 其他情况建议刷新验证码
    }
    
    console.error('Login error:', error)
    
    // 根据错误类型决定是否刷新验证码
    if (shouldRefreshCaptcha && imageCaptchaRef.value) {
      imageCaptchaRef.value.refreshCaptcha()
      // 清空验证码数据
      captchaData.value = null
    }
  } finally {
    loading.value = false
  }
}

const handleLogin = async () => {
  if (!loginFormRef.value) return false;
  const valiateResult = await loginFormRef.value.validate();
  if (!valiateResult) return false;
  
  // 验证验证码
  //if (!validateCaptcha()) return false;
  
  // 执行登录
  await performLogin()
  return false
  /*await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      try {
        const success = await authStore.login(loginForm)
        
        if (success) {
          ElMessage.success('登录成功')
          router.push('/')
        } else {
          ElMessage.error('登录失败：请确认用户名密码是否正确，以及后端服务是否正常运行')
        }
      } catch (error) {
        if (error.response) {
          switch (error.response.status) {
            case 404:
              ElMessage.error('登录服务未找到：后端服务可能未启动或API路径不正确')
              break
            case 401:
              ElMessage.error('用户名或密码错误')
              break
            default:
              ElMessage.error(`登录失败：${error.response.data?.message || '未知错误'}`)
          }
        } else if (error.request) {
          ElMessage.error('无法连接到服务器，请检查网络连接')
        } else {
          ElMessage.error('登录请求发送失败')
        }
        console.error('Login error:', error)
      } finally {
        loading.value = false
      }
    }
  }) */
}
onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown);
  console.log('Login mounted')
});
onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
  console.log('Login onUnmounted')
});
const handleGlobalKeydown = (event) => {
  if (event.key === 'Enter') {
    event.preventDefault(); // 阻止默认行为，例如防止页面刷新
    console.log('Login handleLogin')
    handleLogin();
  }
};
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, 
    #667eea 0%,
    #764ba2 25%,
    #6b8dd6 50%,
    #4facfe 75%,
    #00f2fe 100%
  );
  background-size: 400% 400%;
  animation: gradientBG 15s ease infinite;
  position: relative;
  overflow: hidden;
}

@keyframes gradientBG {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.login-container::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  background: 
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
  z-index: 1;
}

.login-card {
  width: 400px;
  padding: 40px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  z-index: 2;
  transition: transform 0.3s ease;
}

.login-card:hover {
  transform: translateY(-5px);
}

.logo-container {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  width: 90px;
  height:90px;
  margin-bottom: 16px;
  filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.5));
}

h1 {
  font-size: 24px;
  color: #fff;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

:deep(.el-form-item__label) {
  color: #fff !important;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
  border: none !important;
}

:deep(.el-input__inner) {
  color: #fff !important;
}

:deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.6) !important;
}

:deep(.el-input__prefix) {
  color: rgba(255, 255, 255, 0.6) !important;
}

.login-button {
  width: 100%;
  margin-top: 10px;
  background: rgba(255, 255, 255, 0.9) !important;
  border: none !important;
  color: #333 !important;
  font-weight: 600;
  transition: all 0.3s ease;
}

.login-button:hover {
  background: #fff !important;
  transform: translateY(-2px);
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-card {
    width: 90%;
    padding: 30px;
  }
}
</style>