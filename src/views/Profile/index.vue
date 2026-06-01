<template>
  <div class="profile-page">
    <el-card class="profile-card" shadow="hover">
      <!-- 头像区域 -->
      <div class="profile-header">
        <div
          class="avatar-wrapper"
          @mouseenter="showUpload = true"
          @mouseleave="showUpload = false"
        >
          <el-avatar :size="100" :src="userInfo?.avatar" class="avatar">
            {{ userInfo?.name?.[0] || '用' }}
          </el-avatar>
          <div
            v-show="showUpload || uploading"
            class="avatar-upload-overlay"
            @click="handleAvatarClick"
          >
            <el-icon :size="24" class="upload-icon">
              <Upload v-if="!uploading" />
              <Loading v-else />
            </el-icon>
            <span class="upload-text">{{ uploading ? '上传中...' : '更换头像' }}</span>
          </div>
        </div>
        <div class="user-basic-info">
          <h2 class="username">{{ userInfo?.name || '用户' }}</h2>
          <p class="user-role">
            <el-tag
              :type="userInfo?.role === 'admin' ? 'danger' : 'success'"
              effect="dark"
              size="small"
            >
              {{ userInfo?.roleName || '普通用户' }}
            </el-tag>
          </p>
        </div>
      </div>

      <!-- 分割线 -->
      <el-divider />

      <!-- 信息展示区域 -->
      <el-descriptions
        :column="1"
        border
        class="profile-content"
        :label-style="{ fontWeight: 'bold', background: '#fafafa' }"
      >
        <el-descriptions-item label="用户名" label-width="100px">
          <span class="info-value">{{ userInfo?.name || '暂无数据' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="账号" label-width="100px">
          <span class="info-value">{{ userInfo?.username || '暂无数据' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="角色" label-width="100px">
          <el-tag :type="userInfo?.role === 'admin' ? 'danger' : 'success'" effect="plain">
            {{ userInfo?.roleName || '普通用户' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" label-width="100px">
          <el-icon class="time-icon"><Clock /></el-icon>
          <span class="info-value">{{ userInfo?.createTime || '暂无数据' }}</span>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 编辑按钮（可选） -->
      <div class="profile-footer">
        <el-button type="primary" plain @click="handleEdit">
          <el-icon><Edit /></el-icon>
          编辑资料
        </el-button>
      </div>
    </el-card>

    <!-- 隐藏的文件上传input -->
    <input
      ref="fileInputRef"
      type="file"
      accept="image/jpeg,image/png,image/gif,image/webp"
      style="display: none"
      @change="handleFileChange"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload, Loading, Clock, Edit } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import service from '@/utils/request'

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo || {})

// 上传相关状态
const fileInputRef = ref(null)
const showUpload = ref(false)
const uploading = ref(false)

// 触发文件选择
const handleAvatarClick = () => {
  if (uploading.value) return
  fileInputRef.value?.click()
}

// 处理文件上传
const handleFileChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  // 文件类型校验
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.warning('只支持 JPG、PNG、GIF、WebP 格式的图片')
    return
  }

  // 文件大小校验（限制2MB）
  const maxSize = 2 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.warning('图片大小不能超过 2MB')
    return
  }

  // 预览图片（可选，用于即时反馈）
  const reader = new FileReader()
  reader.onload = (e) => {
    // 可以在这里设置临时预览
    if (userStore.userInfo) {
      userStore.userInfo.avatar = e.target.result
    }
  }
  reader.readAsDataURL(file)

  // 上传到服务器
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)

    const res = await service.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    if (res.data?.code === 1) {
      // 更新头像URL
      if (userStore.userInfo) {
        await userStore.getUserInfo() // 重新获取用户信息
      }
      ElMessage.success('头像更新成功')
    } else {
      throw new Error(res.data?.message || '上传失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '头像上传失败，请稍后重试')
    // 上传失败时恢复原头像
    if (userStore.userInfo) {
      // 重新获取用户信息以恢复头像
      await userStore.getUserInfo()
    }
  } finally {
    uploading.value = false
    // 清空input，允许重复选择同一文件
    event.target.value = ''
  }
}

// 编辑资料
const handleEdit = () => {
  ElMessage.info('编辑功能开发中...')
}
</script>

<style scoped>
.profile-page {
  min-height: calc(100vh - 120px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 30px 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.profile-card {
  width: 560px;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  margin-top: 40px;
}

.profile-card:hover {
  transform: translateY(-2px);
}

/* 头像区域 */
.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 10px 0;
}

.avatar-wrapper {
  position: relative;
  cursor: pointer;
  border-radius: 50%;
}

.avatar {
  border: 3px solid #e8eaed;
  transition: all 0.3s ease;
}

.avatar-wrapper:hover .avatar {
  border-color: #409eff;
  transform: scale(1.05);
}

/* 上传蒙层 */
.avatar-upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.3s ease;
  backdrop-filter: blur(2px);
}

.upload-icon {
  margin-bottom: 4px;
  animation: fadeInUp 0.3s ease;
}

.upload-text {
  font-size: 12px;
  animation: fadeInUp 0.3s ease 0.1s both;
}

/* 用户基本信息 */
.user-basic-info {
  flex: 1;
}

.username {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 8px 0;
  line-height: 1.2;
}

.user-role {
  margin: 0;
}

/* 信息区域 */
.profile-content {
  margin-top: 10px;
}

.profile-content :deep(.el-descriptions__label) {
  font-weight: 600;
}

.info-value {
  color: #4b5563;
  font-size: 14px;
}

.time-icon {
  margin-right: 4px;
  vertical-align: middle;
  color: #9ca3af;
}

/* 底部按钮 */
.profile-footer {
  margin-top: 24px;
  text-align: center;
}

.profile-footer .el-button {
  padding: 10px 28px;
  font-size: 14px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.profile-footer .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.35);
}

/* 分割线 */
.el-divider {
  margin: 20px 0;
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式 */
@media (max-width: 640px) {
  .profile-page {
    padding: 15px;
  }

  .profile-card {
    width: 100%;
    margin-top: 20px;
  }

  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .user-basic-info {
    text-align: center;
  }

  .username {
    font-size: 20px;
  }
}
</style>
