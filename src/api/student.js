import request from '@/utils/request'

//学员列表查询
export function getStuList(params) {
  return request({
    url: '/students',
    method: 'get',
    params,
  })
}

//删除学员
export function deleteStu(ids) {
  return request({
    url: `/students/${ids}`,
    method: 'delete',
  })
}

//添加学员
export function addStu(data) {
  return request({
    url: '/students',
    method: 'post',
    data,
  })
}

//根据ID查询学员信息
export function getStuById(id) {
  return request({
    url: `/students/${id}`,
    method: 'get',
  })
}

//修改学员
export function update(data) {
  return request({
    url: '/students',
    method: 'put',
    data,
  })
}

//违纪处理
export function updateViolation(id, score) {
  return request({
    url: `/students/violation/${id}/${score}`,
    method: 'put',
  })
}
