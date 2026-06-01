import { defineStore } from 'pinia'

import { login, getUserInfo, logout } from '@/api/user'

//角色常量
export const ROLES = {
  ADMIN: 'admin',
  NORMAL: 'normal',
  STUDENT: 'student',
}
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: null,
  }),

  actions: {
    //登录
    async login(loginForm) {
      try {
        const res = await login(loginForm)
        this.token = res.data.token
        //把token存储在本地
        localStorage.setItem('token', res.data.token)
        // 获取用户信息
        await this.getUserInfo()

        return true
      } catch (error) {
        console.error('登录失败:', error)
        return false
      }
    },

    //获取用户信息
    async getUserInfo() {
      try {
        const res = await getUserInfo()
        this.userInfo = res.data
        return true
      } catch {
        return false
      }
    },

    //登出
    async logout() {
      try {
        await logout()
      } finally {
        //清空本地存储
        this.token = ''
        this.userInfo = null
        this.permissions = []
        localStorage.removeItem('token')
      }
    },
  },

  //权限判断
  getters: {
    //当前登录用户的角色
    currentRole: (state) => state.userInfo?.role || '',
    /* //权限菜单
    permissionMenuList: (state) => {
      if (!state.userInfo) return []

      //递归
      const filterRoutes = (routes) => {
        return routes.filter((route) => {
          if (route.children?.length) {
            route.children = filterRoutes(route.children)
          }

          //没有配置roles
          if (!route.meta?.roles) return true

          //配置了roles
          return route.meta.roles.includes(state.userInfo.role)
        })
      }

      //
      return filterRoutes(privateRoutes[0].children)
    }, */

    //权限菜单测试样例
    // 权限菜单 —— 测试样例
    permissionMenuList: () => {
      return [
        {
          path: '/dashboard',
          name: 'Dashboard',
          meta: {
            title: '首页',
            icon: 'Promotion', // Element Plus 里的纸飞机图标
          },
        },
        {
          path: '/class',
          name: 'Class',
          meta: {
            title: '班级学员管理',
            icon: 'Grid', // 方块图标
          },
          children: [
            {
              path: '/clazzs',
              name: 'Clazzs',
              meta: {
                title: '班级管理',
                icon: 'House', // 房子图标
              },
            },
            {
              path: '/students',
              name: 'Students',
              meta: {
                title: '学员管理',
                icon: 'User', // 用户图标
              },
            },
          ],
        },
        {
          path: '/system',
          name: 'System',
          meta: {
            title: '系统信息管理',
            icon: 'Setting', // 齿轮图标
          },
          children: [
            {
              path: '/depts',
              name: 'Depts',
              meta: {
                title: '部门管理',
                icon: 'Operation', // 环形图标
              },
            },
            {
              path: '/emps',
              name: 'Emps',
              meta: {
                title: '员工管理',
                icon: 'User', // 用户图标
              },
            },
            {
              path: '/role',
              name: 'Role',
              meta: {
                title: '角色管理',
                icon: 'Avatar', // 角色图标
              },
            },
          ],
        },
        {
          path: '/report',
          name: 'Report',
          meta: {
            title: '数据统计管理',
            icon: 'TrendCharts',
          },
          children: [
            {
              path: '/report/empGenderData',
              name: 'EmpGenderData',
              meta: {
                title: '员工性别统计',
                icon: 'PieChart',
              },
            },
            {
              path: '/report/empJobData',
              name: 'EmpJobData',
              meta: {
                title: '员工职位统计',
                icon: 'BarChart',
              },
            },
            {
              path: '/report/studentDegreeData',
              name: 'StudentDegreeData',
              meta: {
                title: '学员学历统计',
                icon: 'PieChart',
              },
            },
            {
              path: '/report/studentCountData',
              name: 'StudentCountData',
              meta: {
                title: '班级人数统计',
                icon: 'BarChart',
              },
            },
          ],
        },
        {
          path: '/log',
          name: 'Log',
          meta: {
            title: '日志管理',
            icon: 'Document',
          },
          children: [
            {
              path: '/log/page',
              name: 'LogPage',
              meta: {
                title: '日志分页查询',
              },
            },
          ],
        },
      ]
    },

    //
    hasPermission: (state) => {
      return (allowRoles) => {
        if (!state.userInfo) return false
        return allowRoles.includes(state.userInfo.roleCode)
      }
    },
  },
})
