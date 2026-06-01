import request from '@/utils/request'

// 1. 获取所有角色列表
export function getRoleList() {
  return request({
    url: '/role/list',
    method: 'get',
  })
}

// 2. 分配角色
export function assignRole(data) {
  return request({
    url: '/role/assign',
    method: 'post',
    data,
  })
}

// 3. 查询用户角色&权限
export function getUserRole(userType, userId) {
  return request({
    url: '/role/user',
    method: 'get',
    params: { userType, userId },
  })
}
