import request from '@/utils/request'

//日志列表查询
export function getLogList(params) {
  return request({
    url: '/log/page',
    method: 'get',
    params,
  })
}
