
import request from './request'

// 用户登录
export function login(data) {
  return request({
    url: '/users/login',
    method: 'post',
    data
  })
}

// 用户注册
export function register(data) {
  return request({
    url: '/users/register',
    method: 'post',
    data
  })
}

// 用户退出登录
export function logout() {
  return request({
    url: '/users/logout',
    method: 'post'
  })
}

// 查询所有用户
export function getAllUsers() {
  return request({
    url: '/users',
    method: 'get'
  })
}

// 删除用户
export function deleteUser(id) {
  return request({
    url: `/users/${id}`,
    method: 'delete'
  })
}

// 修改用户角色
export function updateUserRole(id, role) {
  return request({
    url: `/users/${id}/role`,
    method: 'put',
    data: {
      role: role
    }
  })
}

// 查询系统用户总数
export function getUserCount() {
  return request({
    url: '/users/count',
    method: 'get'
  })
}