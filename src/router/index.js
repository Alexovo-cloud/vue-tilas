import { createRouter, createWebHistory } from 'vue-router'
import { ROLES } from '@/stores/user'
import { ElMessage } from 'element-plus'
// 公共路由（白名单）
const publicRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/401',
    component: () => import('@/views/error/ErrorPage401.vue'),
    meta: { title: '无权限' },
  },
  {
    path: '/404',
    component: () => import('@/views/error/ErrorPage404.vue'),
    meta: { title: '页面不存在' },
  },
  {
    path: '/500',
    component: () => import('@/views/error/ErrorPage500.vue'),
    meta: { title: '服务器异常' },
  },
  {
    path: '/',
    redirect: '/login',
    meta: { hidden: true },
  },
]

// 私有路由（需要登录）
export const privateRoutes = [
  {
    path: '/',
    component: () => import('@/views/layout/index.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/index/index.vue'),
        meta: { title: '首页', icon: 'HomeFiled', requiresAuth: true },
        roles: [ROLES.ADMIN, ROLES.NORMAL, ROLES.STUDENT],
      },
      {
        path: '/role',
        name: 'Role',
        component: () => import('@/views/role/index.vue'),
        meta: {
          title: '角色管理',
          icon: 'Avatar',
          requiresAuth: true,
        },
        roles: [ROLES.ADMIN], // 仅ADMIN可访问
      },
      {
        path: '/depts',
        name: 'Depts',
        component: () => import('@/views/dept/index.vue'),
        meta: { title: '部门管理', icon: 'OfficeBuilding', requiresAuth: true },
        roles: [ROLES.ADMIN],
      },
      {
        path: '/emps',
        name: 'Emps',
        component: () => import('@/views/emp/index.vue'),
        meta: { title: '员工管理', icon: 'User', requiresAuth: true },
        roles: [ROLES.ADMIN],
      },
      {
        path: '/clazzs',
        name: 'Clazzs',
        component: () => import('@/views/clazz/index.vue'),
        meta: { title: '班级管理', icon: 'School', requiresAuth: true },
        roles: [ROLES.ADMIN, ROLES.NORMAL],
      },
      {
        path: '/students',
        name: 'Students',
        component: () => import('@/views/stu/index.vue'),
        meta: { title: '学员管理', icon: 'UserFiled', requiresAuth: true },
        roles: [ROLES.ADMIN, ROLES.NORMAL],
      },
      {
        path: '/report',
        name: 'Report',
        redirect: '/report/empGenderData', // 默认打开第一个子页面'员工性别统计'
        component: () => import('@/views/report/index.vue'), // index.vue作为父壳子
        meta: {
          title: '数据统计管理',
          icon: 'TrendCharts',
          roles: [ROLES.ADMIN, ROLES.NORMAL, ROLES.STUDENT],
        },
        children: [
          {
            path: 'empGenderData',
            name: 'EmpGenderData',
            component: () => import('@/views/report/empGenderData.vue'),
            meta: { title: '员工性别统计', icon: 'PieChart' },
          },
          {
            path: 'empJobData',
            name: 'EmpJobData',
            component: () => import('@/views/report/empJobData.vue'),
            meta: { title: '员工岗位统计', icon: 'BarChart' },
          },
          {
            path: 'studentDegreeData',
            name: 'StudentDegreeData',
            component: () => import('@/views/report/studentDegreeData.vue'),
            meta: { title: '学员学历统计', icon: 'PieChart' },
          },
          {
            path: 'studentCountData',
            name: 'StudentCountData',
            component: () => import('@/views/report/studentCountData.vue'),
            meta: { title: '学员人数统计', icon: 'BarChart' },
          },
        ],
      },

      // ========== 日志管理（独立一级） ==========
      // 日志管理（父路由）
      {
        path: '/log',
        name: 'Log',
        component: () => import('@/views/log/index.vue'), // 父壳不动
        meta: {
          title: '日志管理',
          icon: 'Document',
          requiresAuth: true,
          roles: [ROLES.ADMIN],
        },
        redirect: '/log/page', // 跳转地址不变
        children: [
          {
            path: 'page', // 地址 /log/page 不变
            name: 'LogPage',
            component: () => import('@/views/log/logPage.vue'),
            meta: { title: '日志分页查询' },
          },
        ],
      },
      {
        path: '/profile',
        component: () => import('@/views/Profile/index.vue'),
        meta: { title: '个人信息' },
      },
    ],
  },
]

// 通配404：必须放最后
const notFoundRoute = {
  path: '/:pathMatch(.*)*',
  redirect: '/404',
  meta: { hidden: true },
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...publicRoutes, ...privateRoutes, notFoundRoute],
})

// 全局守卫 - 真实权限版本
router.beforeEach(async (to, from, next) => {
  const { useUserStore } = await import('@/stores/user')
  const userStore = useUserStore()
  const token = userStore.token

  document.title = to.meta.title ? `${to.meta.title} - 智能学习系统` : '智能学习系统'

  // 已登录
  if (token) {
    if (to.path === '/login') {
      next('/dashboard')
    } else {
      if (!userStore.userInfo) {
        try {
          await userStore.getUserInfo()
        } catch {
          userStore.logout()
          ElMessage.warning('登录已过期')
          next('/login')
          return
        }
      }

      // 权限校验
      const hasRole = to.meta.roles?.includes(userStore.userInfo.roleCode)
      if (!to.meta.roles || hasRole) {
        next()
      } else {
        ElMessage.error('无权限访问')
        next('/401')
      }
    }
  } else {
    // 未登录
    const isPublic = publicRoutes.some((r) => r.path === to.path)
    if (isPublic) {
      next()
    } else {
      next('/login')
    }
  }
})

// ============ 开发环境：全程假登录、不做任何校验 ============
/* router.beforeEach(async (to, from, next) => {
  // ✅ 关键：只在函数内部调用 useUserStore，Pinia 已初始化好
  const { useUserStore } = await import('@/stores/user')
  const userStore = useUserStore()

  // 1. 给 Pinia 和 localStorage 都塞假 token（解决组件里取不到）
  userStore.token = 'fake-token-dev-2026'
  localStorage.setItem('token', 'fake-token-dev-2026')

  // 2. 登录页直接跳首页
  if (to.path === '/login') {
    next('/dashboard')
    return
  }

  // 3. 所有页面直接放行
  next()
})
 */
export default router
