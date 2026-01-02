<template>
  <div class="image-captcha">
    <div class="captcha-input-container">
      <div class="captcha-image" @click="refreshCaptcha">
        <img 
          v-if="captchaData.image" 
          :src="captchaData.image" 
          alt="验证码"
          @load="onImageLoad"
          @error="onImageError"
        />
        <div v-else class="loading">加载中...</div>
      </div>
      <el-input
        v-model="inputCode"
        placeholder="请输入验证码"
        maxlength="4"
        :prefix-icon="Key"
        @keyup.enter="onEnter"
        clearable
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Refresh, Key } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../stores/auth'

const emit = defineEmits(['success', 'fail'])
const authStore = useAuthStore()

// 状态
const loading = ref(false)
const inputCode = ref('')
const captchaData = reactive({
  id: '',
  image: ''
})

// 获取验证码
const getCaptcha = async () => {
  loading.value = true
  try {
    const result = await authStore.getCaptcha()
    
    captchaData.id = result.id
    captchaData.image = result.image
    inputCode.value = ''
  } catch (error) {
    console.error('获取验证码失败:', error)
    ElMessage.error('获取验证码失败')
  } finally {
    loading.value = false
  }
}

// 刷新验证码
const refreshCaptcha = () => {
  // 清空输入框
  inputCode.value = ''
  // 重新获取验证码
  getCaptcha()
}

// 获取验证码数据（用于和登录一起提交）
const getCaptchaData = () => {
  if (!captchaData.id || !inputCode.value.trim()) {
    return null
  }
  
  const code = inputCode.value.trim()
  
  // 前端格式验证
  if (code.length !== 4) {
    ElMessage.warning('验证码必须是4位')
    return null
  }
  
  if (!/^[A-Z0-9]+$/.test(code.toUpperCase())) {
    ElMessage.warning('验证码格式不正确')
    return null
  }
  
  return {
    captchaId: captchaData.id,
    code: code
  }
}

// 验证验证码（不直接调用API，返回数据供登录使用）
const verifyCaptcha = async () => {
  if (!inputCode.value.trim()) {
    ElMessage.warning('请输入验证码')
    return false
  }

  const data = getCaptchaData()
  if (!data) {
    ElMessage.warning('验证码数据不完整')
    return false
  }

  emit('success', data)
  return true
}

// 回车处理
const onEnter = () => {
  //verifyCaptcha()
}

// 图片加载成功
const onImageLoad = () => {
  // console.log('验证码图片加载成功')
}

// 图片加载失败
const onImageError = () => {
  console.error('验证码图片加载失败')
  ElMessage.error('验证码图片加载失败')
}

// 暴露方法给父组件
defineExpose({
  verifyCaptcha,
  refreshCaptcha,
  getCaptcha,
  getCaptchaData
})

onMounted(() => {
  getCaptcha()
})
</script>

<style scoped>
.image-captcha {
  width: 100%;
}

.captcha-input-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.captcha-image {
  width: 100px;
  height: 40px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.captcha-image:hover {
  border-color: #409eff;
  box-shadow: 0 0 5px rgba(64, 158, 255, 0.2);
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.loading {
  color: #909399;
  font-size: 12px;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
}

:deep(.el-input__inner) {
  color: #fff !important;
  background: transparent !important;
}

:deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.6) !important;
}

:deep(.el-input__prefix) {
  color: rgba(255, 255, 255, 0.6) !important;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .captcha-image {
    width: 80px;
    height: 35px;
  }
}
</style>