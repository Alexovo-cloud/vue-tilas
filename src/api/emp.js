import reuqest from '@/utils/request'

//员工列表查询
export function getEmpList(params) {
  return reuqest({
    url: '/emps',
    method: 'get',
    params,
  })
}

//删除员工
export function deleteEmpById(ids) {
  return reuqest({
    url: '/emps',
    method: 'delete',
    params: ids,
  })
}

//添加员工
export function addEmp(data) {
  return reuqest({
    url: '/emps',
    method: 'post',
    data,
  })
}

//根据Id查询员工信息
export function getEmpById(id) {
  return reuqest({
    url: `/emps/${id}`,
    method: 'get',
  })
}

//修改员工
export function update(data) {
  return reuqest({
    url: '/emps',
    method: 'put',
    data,
  })
}

//查询全部员工信息
export function getEmpInfo() {
  return reuqest({
    url: '/emps/list',
    method: 'get',
  })
}
