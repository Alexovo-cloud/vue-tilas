<template>
  <div class="dashboard-container">
    <!-- 背景动态几何装饰 -->
    <div class="bg-shapes">
      <div class="shape shape-1"></div>
      <div class="shape shape-2"></div>
      <div class="shape shape-3"></div>
      <div class="shape shape-4"></div>
      <div class="shape shape-5"></div>
      <div class="shape shape-6"></div>
    </div>

    <!-- 居中内容 -->
    <div class="welcome-content">
      <div class="icon-wrapper">
        <svg class="logo-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 外圈光环 -->
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="url(#ringGradient)"
            stroke-width="2"
            fill="none"
            opacity="0.6"
          />
          <!-- 主体圆角方形 -->
          <rect x="10" y="10" width="44" height="44" rx="14" fill="url(#mainGradient)" />
          <!-- 书页/知识符号 -->
          <path d="M22 20H42V24H22V20Z" fill="white" opacity="0.9" />
          <path d="M22 28H38V32H22V28Z" fill="white" opacity="0.7" />
          <path d="M22 36H35V40H22V36Z" fill="white" opacity="0.5" />
          <!-- 右侧点缀点 -->
          <circle cx="44" cy="34" r="2.5" fill="white" opacity="0.6" />
          <circle cx="48" cy="30" r="2" fill="white" opacity="0.4" />
          <!-- 渐变定义 -->
          <defs>
            <linearGradient id="mainGradient" x1="10" y1="10" x2="54" y2="54">
              <stop offset="0%" stop-color="#409eff" />
              <stop offset="100%" stop-color="#6366f1" />
            </linearGradient>
            <linearGradient id="ringGradient" x1="4" y1="4" x2="60" y2="60">
              <stop offset="0%" stop-color="#409eff" />
              <stop offset="100%" stop-color="#6366f1" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <h1 class="title">tilas 智能学习辅助系统</h1>
      <p class="desc">智慧教学，点亮未来</p>
      <div class="divider"></div>
    </div>
  </div>
</template>

<script setup>
// 首页静态展示，无需逻辑
</script>

<style scoped>
/* ==================== 容器：贴合主内容区，不越界 ==================== */
.dashboard-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background: linear-gradient(160deg, #f5f7fa 0%, #e8ecf1 40%, #eef0f5 100%);
}

/* ==================== 背景动态几何装饰 ==================== */
.bg-shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.1;
  filter: blur(2px);
}

.shape-1 {
  width: 400px;
  height: 400px;
  background: #409eff;
  top: -15%;
  right: -10%;
  animation: morph1 10s ease-in-out infinite;
}

.shape-2 {
  width: 300px;
  height: 300px;
  background: #6366f1;
  bottom: -12%;
  left: -8%;
  animation: morph2 12s ease-in-out infinite;
}

.shape-3 {
  width: 180px;
  height: 180px;
  background: #409eff;
  top: 40%;
  left: 10%;
  border-radius: 40% 60% 60% 40%;
  animation: morph3 8s ease-in-out infinite;
}

.shape-4 {
  width: 140px;
  height: 140px;
  background: #6366f1;
  top: 15%;
  right: 18%;
  border-radius: 60% 40% 30% 70%;
  animation: morph4 9s ease-in-out infinite;
}

.shape-5 {
  width: 100px;
  height: 100px;
  background: #409eff;
  bottom: 20%;
  right: 25%;
  border-radius: 50% 50% 50% 50%;
  animation: morph5 7s ease-in-out infinite;
}

.shape-6 {
  width: 60px;
  height: 60px;
  background: #6366f1;
  top: 55%;
  left: 45%;
  border-radius: 30% 70% 70% 30%;
  animation: morph1 6s ease-in-out infinite reverse;
}

/* 几何变形动画 */
@keyframes morph1 {
  0%,
  100% {
    transform: translate(0, 0) rotate(0deg) scale(1);
    border-radius: 50%;
  }
  33% {
    transform: translate(20px, -15px) rotate(3deg) scale(1.05);
    border-radius: 45% 55% 55% 45%;
  }
  66% {
    transform: translate(-10px, 10px) rotate(-2deg) scale(0.95);
    border-radius: 55% 45% 40% 60%;
  }
}

@keyframes morph2 {
  0%,
  100% {
    transform: translate(0, 0) rotate(0deg) scale(1);
    border-radius: 50%;
  }
  33% {
    transform: translate(-15px, -20px) rotate(-3deg) scale(1.1);
    border-radius: 55% 45% 60% 40%;
  }
  66% {
    transform: translate(10px, 15px) rotate(2deg) scale(0.9);
    border-radius: 40% 60% 45% 55%;
  }
}

@keyframes morph3 {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
    border-radius: 40% 60% 60% 40%;
  }
  50% {
    transform: translate(-25px, -10px) scale(1.15);
    border-radius: 60% 40% 40% 60%;
  }
}

@keyframes morph4 {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
    border-radius: 60% 40% 30% 70%;
  }
  50% {
    transform: translate(15px, 20px) scale(1.2);
    border-radius: 30% 70% 60% 40%;
  }
}

@keyframes morph5 {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
    opacity: 0.06;
  }
  50% {
    transform: translate(-20px, -15px) scale(1.3);
    opacity: 0.12;
  }
}

/* ==================== 居中内容 ==================== */
.welcome-content {
  position: relative;
  z-index: 1;
  text-align: center;
}

.icon-wrapper {
  margin-bottom: 36px;
}

/* 图标放大 */
.logo-icon {
  width: 160px;
  height: 160px;
  display: block;
  margin: 0 auto;
  animation: gentleFloat 4s ease-in-out infinite;
}

@keyframes gentleFloat {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.title {
  font-size: 32px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0 0 16px 0;
  letter-spacing: 2px;
}

.desc {
  font-size: 16px;
  color: #909399;
  margin: 0;
  letter-spacing: 6px;
}

.divider {
  width: 80px;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #6366f1);
  border-radius: 2px;
  margin: 32px auto 0;
  animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.6;
    transform: scaleX(1);
  }
  50% {
    opacity: 1;
    transform: scaleX(1.3);
  }
}
</style>
