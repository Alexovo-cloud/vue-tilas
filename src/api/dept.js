import request from '@/utils/request'

//部门列表查询
export function getDeptList() {
  return request({
    url: '/depts',
    method: 'get',
  })
}

//删除部门
export function deleteDept(id) {
  return request({
    url: '/depts',
    method: 'delete',
    params: { id },
  })
}

//添加部门
export function addDeptByName(name) {
  return request({
    url: '/depts',
    method: 'post',
    data: name,
  })
}

//根据ID查询部门
export function getEmpById(id) {
  return request({
    url: `/depts/${id}`,
    method: 'get',
  })
}

//修改部门
export function update(data) {
  return request({
    url: '/depts',
    method: 'put',
    data,
  })
}
