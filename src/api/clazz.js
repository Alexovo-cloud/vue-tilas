import request from '@/utils/request'

//班级列表查询
export function getClazzList(params) {
  return request({
    url: '/clazzs',
    method: 'get',
    params,
  })
}

//删除班级
export function deleteClazz(id) {
  return request({
    url: `/clazzs/${id}`,
    method: 'delete',
  })
}

//添加班级
export function addClazz(data) {
  return request({
    url: '/clazzs',
    method: 'post',
    data,
  })
}

//根据ID查询班级信息
export function getClazzById(id) {
  return request({
    url: `/clazzs/${id}`,
    method: 'get',
  })
}

//修改班级
export function update(data) {
  return request({
    url: '/clazzs',
    method: 'put',
    data,
  })
}

//查询班级所有班级
export function getClazzInfo() {
  return request({
    url: '/clazzs/list',
    method: 'get',
  })
}
