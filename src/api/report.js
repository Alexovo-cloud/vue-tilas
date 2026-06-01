import request from '@/utils/request'

//员工性别统计
export function countEmpGenderData() {
  return request({
    url: '/report/empGenderData',
    method: 'get',
  })
}

//员工职位统计
export function countEmpJobData() {
  return request({
    url: '/report/empJobData',
    method: 'get',
  })
}

//学员学历统计
export function countStuDegreeData() {
  return request({
    url: '/report/studentDegreeData',
    method: 'get',
  })
}

//班级人数统计
export function countStuNumData() {
  return request({
    url: '/report/studentCountData',
    method: 'get',
  })
}
