
import request from './request'

// 查询所有失物信息
export function getLostItems() {
  return request({
    url: '/lost-items',
    method: 'get'
  })
}

// 分页查询失物信息
export function getLostItemsPage(pageNum, pageSize) {
  return request({
    url: '/lost-items/page-info',
    method: 'get',
    params: {
      pageNum: pageNum,
      pageSize: pageSize
    }
  })
}

// 根据 ID 删除失物信息
export function deleteLostItem(id) {
  return request({
    url: `/lost-items/${id}`,
    method: 'delete'
  })
}

// 根据物品名称搜索失物信息
export function searchLostItems(title) {
  return request({
    url: '/lost-items/search',
    method: 'get',
    params: {
      title: title
    }
  })
}

// 修改失物信息
export function updateLostItem(data) {
  return request({
    url: '/lost-items',
    method: 'put',
    data: data
  })
}

// 根据物品类型查询信息
export function getLostItemsByType(itemType) {
  return request({
    url: '/lost-items/type',
    method: 'get',
    params: {
      itemType: itemType
    }
  })
}

// 分页查询招领信息
export function getFoundItemsPage(pageNum, pageSize) {
  return request.get('/lost-items/page-type', {
    params: {
      itemType: 'FOUND',
      pageNum: pageNum,
      pageSize: pageSize
    }
  })
}

// 分页搜索招领信息
export function searchFoundItemsPage(title, pageNum, pageSize) {
  return request.get('/lost-items/search-page-type', {
    params: {
      title: title,
      itemType: 'FOUND',
      pageNum: pageNum,
      pageSize: pageSize
    }
  })
}


// 发布失物招领信息
export function addLostItem(data) {
  return request.post('/lost-items', data)
}

// 根据物品 ID 查询完整联系方式
export function getLostItemContact(id) {
  return request({
    url: `/lost-items/${id}/contact`,
    method: 'get'
  })
}


// 上传失物招领图片
export function uploadLostItemImage(file) {
  const formData = new FormData()

  // 将图片放入表单，字段名必须是 file
  formData.append('file', file)

  return request({
    url: '/lost-items/upload-image',
    method: 'post',
    data: formData
  })
}


