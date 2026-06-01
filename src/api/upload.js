import request from '@/utils/request'

//文件上传
export function upload(file) {
  const formData = new FormData()
  formData.append('file', file)

  return request({
    url: '/upload',
    method: 'post',
    data: formData,
  })
}
