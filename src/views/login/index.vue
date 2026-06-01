<template>
  <div class="login-container">
    <!-- 几何多边形背景 -->
    <div class="geometry-bg">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color: #e8ecf1; stop-opacity: 1" />
            <stop offset="100%" style="stop-color: #f8f9fb; stop-opacity: 1" />
          </linearGradient>
          <linearGradient id="grad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color: #dfe4ea; stop-opacity: 1" />
            <stop offset="100%" style="stop-color: #f0f2f5; stop-opacity: 1" />
          </linearGradient>
        </defs>

        <!-- 左侧三角形组 -->
        <polygon points="0,0 150,0 0,200" fill="#e2e7ed" opacity="0.6" />
        <polygon points="150,0 300,0 100,200 0,200" fill="#e8ecf1" opacity="0.5" />
        <polygon points="0,200 100,200 0,350" fill="#dde3ea" opacity="0.55" />
        <polygon points="0,350 0,500 120,350 100,200" fill="#e5e9ef" opacity="0.5" />
        <polygon points="0,500 0,650 150,500 120,350" fill="#dfe5ec" opacity="0.45" />

        <!-- 中间偏左三角组 -->
        <polygon points="300,0 450,0 250,150 100,200" fill="#e4e8ee" opacity="0.5" />
        <polygon points="100,200 250,150 200,300" fill="#dce2e9" opacity="0.55" />
        <polygon points="250,150 450,0 400,200 200,300" fill="#e7ebf1" opacity="0.5" />
        <polygon points="200,300 400,200 350,350" fill="#e0e6ed" opacity="0.5" />

        <!-- 右侧三角组 -->
        <polygon points="450,0 600,0 500,150 400,200" fill="#e6eaf0" opacity="0.5" />
        <polygon points="400,200 500,150 550,300 350,350" fill="#dee4eb" opacity="0.5" />
        <polygon points="500,150 600,0 700,0 650,150 550,300" fill="#e3e9ef" opacity="0.45" />
        <polygon points="550,300 650,150 700,250 600,400" fill="#dfe5ec" opacity="0.5" />

        <!-- 底部三角组 -->
        <polygon points="120,350 200,300 350,350 300,500 150,500" fill="#e1e7ee" opacity="0.5" />
        <polygon points="300,500 350,350 600,400 550,550" fill="#dde4eb" opacity="0.5" />
        <polygon points="150,500 300,500 250,650 100,650" fill="#e4eaf1" opacity="0.45" />
        <polygon points="300,500 550,550 500,700 250,650" fill="#e0e6ed" opacity="0.45" />
        <polygon points="550,550 600,400 750,450 700,600" fill="#e2e8ef" opacity="0.5" />
        <polygon points="600,400 700,250 800,350 750,450" fill="#dde3ea" opacity="0.5" />
        <polygon points="700,250 700,0 850,0 800,350" fill="#e5ebf2" opacity="0.4" />

        <!-- 右下角三角组 -->
        <polygon points="800,350 850,0 1000,0 950,200 900,400" fill="#e3e9f0" opacity="0.4" />
        <polygon points="900,400 950,200 1050,300 950,500" fill="#dee4eb" opacity="0.45" />
        <polygon points="750,450 800,350 900,400 850,550 700,600" fill="#e1e7ee" opacity="0.45" />
        <polygon points="700,600 850,550 800,700 650,700" fill="#dfe5ec" opacity="0.4" />
        <polygon points="850,550 950,500 900,650 800,700" fill="#e4eaf1" opacity="0.4" />
        <polygon points="950,500 1050,300 1100,450 1000,600 900,650" fill="#e0e6ed" opacity="0.4" />

        <!-- 最底部填充 -->
        <polygon points="0,650 150,500 250,650 200,800 0,800" fill="#dce3ea" opacity="0.4" />
        <polygon points="250,650 500,700 450,800 200,800" fill="#e2e8ef" opacity="0.4" />
        <polygon points="500,700 650,700 700,800 450,800" fill="#dde4eb" opacity="0.4" />
        <polygon points="650,700 800,700 850,800 700,800" fill="#e3e9f0" opacity="0.4" />
        <polygon
          points="800,700 900,650 1000,600 1100,700 950,800 850,800"
          fill="#dfe5ec"
          opacity="0.4"
        />

        <!-- 顶部填充 -->
        <polygon points="700,0 850,0 800,150 650,150" fill="#e1e7ee" opacity="0.35" />
        <polygon points="850,0 1000,0 950,100 800,150" fill="#dde4eb" opacity="0.35" />
        <polygon points="1000,0 1150,0 1100,150 1050,300" fill="#e4eaf1" opacity="0.3" />
      </svg>
    </div>

    <!-- 登录卡片 -->
    <div class="login-box">
      <div class="login-header">
        <div class="logo-wrapper">
          <el-icon :size="36" class="logo-icon">
            <Monitor />
          </el-icon>
        </div>
        <h1 class="title">TILAS 智能学习辅助系统</h1>
        <p class="subtitle">TILAS Intelligent Learning Assistant System</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" :prefix-icon="User" />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <div class="button-group">
            <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
              {{ loading ? '登录中...' : '登 录' }}
            </el-button>
            <el-button class="reset-btn" @click="handleReset"> 重 置 </el-button>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Monitor } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
})

const handleLogin = async () => {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }

  loading.value = true
  try {
    //console.log('🔵 发送登录请求:', loginForm)

    const success = await userStore.login(loginForm)

    //console.log('✅ login 返回:', success)
    //console.log('✅ token:', localStorage.getItem('token'))

    if (success) {
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } else {
      ElMessage.error('用户名或密码错误')
    }
  } catch {
    //console.error('🔥 网络异常', err)
    ElMessage.error('网络异常，请重试')
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  loginForm.username = ''
  loginForm.password = ''
  loginFormRef.value?.resetFields()
}
</script>

<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f5f7fa;
}

.geometry-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.geometry-bg svg {
  width: 100%;
  height: 100%;
}

.login-box {
  width: 380px;
  background: #fff;
  border-radius: 16px;
  padding: 30px 30px 40px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 10;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.login-header {
  text-align: center;
  margin-bottom: 24px;
}

.logo-wrapper {
  width: 60px;
  height: 60px;
  margin: 0 auto 12px;
  background: #f0f2f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-icon {
  color: #409eff;
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 6px 0;
}

.subtitle {
  font-size: 11px;
  color: #9ca3af;
  margin: 0;
}

.login-form {
  width: 100%;
  text-align: center; /* 让这个元素内部的「文本 + 行内元素 + 行内块元素」水平居中。 */
}

.login-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

/* 输入框缩小，不撑满 */
.login-form :deep(.el-input) {
  width: 100%;
  max-width: 320px;
  margin: 0 auto;
  display: block;
}

.login-form :deep(.el-input__wrapper) {
  height: 36px;
  border-radius: 6px;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2) inset;
}

.button-group {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 0 15px; /* 按钮左右留距离 */
}

.login-btn {
  width: 140px;
  height: 36px;
  font-size: 14px;
  border-radius: 6px;
  background-color: #409eff;
  border: none;
}

.reset-btn {
  width: 140px;
  height: 36px;
  font-size: 14px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  color: #6b7280;
}

.reset-btn:hover {
  border-color: #409eff;
  color: #409eff;
}
</style>
