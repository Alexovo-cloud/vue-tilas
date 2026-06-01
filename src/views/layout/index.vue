<template>
  <!-- 关键：使用 layout-container 类名，而不是内联样式 -->
  <div class="layout-container">
    <!-- 顶部导航栏 -->
    <div class="layout-header">
      <div class="header-left">
        <img src="@/assets/images/log.png" alt="logo" class="logo" />
        <h1 class="title">tilas 智能学习辅助系统</h1>
      </div>
      <div class="header-right">
        <!-- 用户名变成下拉菜单 -->
        <el-dropdown @command="handleDropdown">
          <span class="username">
            <el-icon><UserIcon /></el-icon>
            {{ userStore.userInfo?.name || '管理员' }}
            <el-icon class="arrow"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人信息</el-dropdown-item>
              <el-dropdown-item command="password">修改密码</el-dropdown-item>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 侧边栏 + 主内容 -->
    <div class="layout-body">
      <!-- 左侧菜单 -->
      <div class="layout-aside">
        <el-menu
          router
          :default-active="$route.path"
          class="layout-menu"
          background-color="#2f4050"
          text-color="#fff"
          active-text-color="#ffd04b"
        >
          <template v-for="menu in userStore.permissionMenuList" :key="menu.path">
            <el-sub-menu v-if="menu.children && menu.children.length" :index="menu.path">
              <template #title>
                <el-icon>
                  <component :is="menu.meta.icon" />
                </el-icon>
                <span>{{ menu.meta.title }}</span>
              </template>
              <el-menu-item v-for="child in menu.children" :key="child.path" :index="child.path">
                {{ child.meta.title }}
              </el-menu-item>
            </el-sub-menu>

            <el-menu-item v-else :index="menu.path">
              <el-icon>
                <component :is="menu.meta.icon" />
              </el-icon>
              <span>{{ menu.meta.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </div>

      <!-- 右侧主内容区 -->
      <div class="layout-main">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { User as UserIcon } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const router = useRouter()

// 下拉菜单统一处理
const handleDropdown = async (command) => {
  if (command === 'profile') {
    // 去个人信息
    router.push('/profile')
  } else if (command === 'password') {
    ElMessage.info('修改密码开发中')
  } else if (command === 'logout') {
    try {
      // 显示确认对话框
      await ElMessageBox.confirm(
        '确定要退出登录吗？', // 提示内容
        '退出确认', // 弹窗标题
        {
          confirmButtonText: '确定', // 确认按钮文字
          cancelButtonText: '取消', // 取消按钮文字
          type: 'warning', // 弹窗类型（warning/info/error/success）
          center: true, // 内容居中显示
        },
      )

      // 2. 单独处理退出逻辑，给logout加await，确保它执行完成
      try {
        // 必须加await！确保先清除token、用户信息，再跳转
        await userStore.logout()
        ElMessage.success('退出成功')
        // 3. 执行跳转，给router.push也加await，确保跳转完成
        await router.push('/login')
      } catch (logoutErr) {
        console.error('退出登录失败', logoutErr)
        ElMessage.error('退出失败，请重试')
      }
    } catch {
      // 只有用户点“取消”或关闭弹窗时，才会进入这里
      ElMessage.info('已取消退出')
    }
  }
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: #f5f7fa;
}

/* 全屏容器 */
.layout-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  overflow: hidden;
}

/* 头部 */
.layout-header {
  display: flex;
  align-items: center;
  background-color: #f0f2f5;
  padding: 0 20px;
  height: 60px;
  flex-shrink: 0;
  border-bottom: 1px solid #ebeef5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 36px;
  height: 36px;
}

.title {
  font-size: 22px;
  color: #303133;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}

.username {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #303133;
}

/* 主体 */
.layout-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 侧边栏 */
.layout-aside {
  width: 220px;
  flex-shrink: 0;
  overflow: hidden;
  background-color: #2f4050; /* 深灰底色 */
}

.layout-menu {
  height: 100%;
  border-right: none;
}

/* 主内容区 */
.layout-main {
  background-color: #f5f7fa;
  padding: 20px;
  flex: 1;
  overflow-y: auto;
}

/* ===== 关键：覆盖 el-menu 样式 ===== */
:deep(.el-menu) {
  background-color: #2f4050 !important;
  border-right: none !important;
}

/* 普通菜单项：浅灰字 */
:deep(.el-menu-item),
:deep(.el-submenu__title) {
  color: #bfcbd9 !important;
}

/* 选中项：绿色背景 + 白色字 */
:deep(.el-menu-item.is-active) {
  background-color: #1ab394 !important;
  color: #ffffff !important;
}

/* hover：半透明黑底 + 白色字 */
:deep(.el-menu-item:hover),
:deep(.el-submenu__title:hover) {
  background-color: rgba(0, 0, 0, 0.2) !important;
  color: #ffffff !important;
}
</style>
