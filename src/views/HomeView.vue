
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { logout, getUserCount } from '../api/user'
import {
  getLostItemsPage,
  getFoundItemsPage,
  searchFoundItemsPage,
  deleteLostItem,
  searchLostItems,
  updateLostItem,
  addLostItem,
  getLostItemContact,
  uploadLostItemImage
} from '../api/lostItem'

import {
  getAllUsers,
  deleteUser,
  updateUserRole
} from '../api/user'

// 路由对象
const router = useRouter()

// 获取当前登录用户信息
const userInfo = JSON.parse(
  localStorage.getItem('userInfo') || '{}'
)

// 当前选中的菜单
const activeMenu = ref('首页')

// 菜单数据
const menuList = [
  '首页',
  '失物信息',
  '招领信息',
  '发布信息',
  '用户管理'
]

// 判断当前登录用户是否为管理员
const isAdmin = computed(() => {
  const userInfo = JSON.parse(
    localStorage.getItem('userInfo') || '{}'
  )

  return userInfo.role === 'ADMIN'
})

// 失物信息列表
const lostItemList = ref([])

// 招领信息列表
const foundItemList = ref([])

// ==============================
// 首页统计数据
// ==============================

// 失物信息总数
const lostCount = ref(0)

// 招领信息总数
const foundCount = ref(0)

// 用户总数
const userCount = ref(0)

// 统计数据加载状态
const statisticsLoading = ref(false)

// 查询首页统计数据
const loadStatistics = async () => {
  try {
    statisticsLoading.value = true

    const [lostResult, foundResult, userResult] = await Promise.all([
      getLostItemsPage(1, 1),
      getFoundItemsPage(1, 1),
      getUserCount()
    ])

    if (lostResult.code === 200) {
      lostCount.value = lostResult.data?.total ?? 0
    }

    if (foundResult.code === 200) {
      foundCount.value = foundResult.data?.total ?? 0
    }

    if (userResult.code === 200) {
      userCount.value = userResult.data ?? 0
    }
  } catch (error) {
    console.error('首页统计数据加载失败：', error)
    ElMessage.error(
      error.response?.data?.message || '首页统计数据加载失败'
    )
  } finally {
    statisticsLoading.value = false
  }
}

// ==============================
// 用户管理数据
// ==============================

// 用户列表
const userList = ref([])

// 用户列表加载状态
const userLoading = ref(false)

// 用户搜索关键词
const userSearchKeyword = ref('')

// 当前用户管理页码
const userPageNum = ref(1)

// 每页显示用户数量
const userPageSize = ref(5)

// 根据账号或昵称筛选用户
const filteredUsers = computed(() => {
  const keyword = userSearchKeyword.value.trim().toLowerCase()

  if (!keyword) {
    return userList.value
  }

  return userList.value.filter(user => {
    return (
      (user.username || '').toLowerCase().includes(keyword) ||
      (user.nickname || '').toLowerCase().includes(keyword)
    )
  })
})

// 当前页显示的用户
const paginatedUsers = computed(() => {
  const start = (userPageNum.value - 1) * userPageSize.value

  return filteredUsers.value.slice(
    start,
    start + userPageSize.value
  )
})

// 查询所有用户
const loadUsers = async () => {
  userLoading.value = true

  try {
    const result = await getAllUsers()

    if (result.code === 200) {
      userList.value = result.data || []
      ElMessage.success('用户查询成功')
    } else {
      ElMessage.error(result.message || '查询用户失败')
    }
  } catch (error) {
    console.error('查询用户失败：', error)
    ElMessage.error('查询用户失败，请检查登录状态或管理员权限')
  } finally {
    userLoading.value = false
  }
}

// 删除用户
const handleUserDelete = async (id) => {
  if (!window.confirm('确定要删除这个用户吗？删除后无法恢复！')) {
    return
  }

  try {
    const result = await deleteUser(id)

    if (result.code === 200) {
    ElMessage.success('用户删除成功')
    await loadUsers()
    await loadStatistics()
    } else {
      ElMessage.error(result.message || '删除用户失败')
    }
  } catch (error) {
    console.error('删除用户失败：', error)
    ElMessage.error('删除用户失败，请检查管理员权限')
  }
}


// 修改用户角色
const handleUserRoleChange = async (user, newRole) => {
  const roleName = newRole === 'ADMIN' ? '管理员' : '普通用户'

  const confirmed = window.confirm(
    `确定要将用户 ${user.username} 的角色修改为${roleName}吗？`
  )

  if (!confirmed) return

  try {
    const result = await updateUserRole(user.id, newRole)

    if (result.code === 200) {
      ElMessage.success('用户角色修改成功')

      // 更新当前页面中的用户角色
      userList.value = userList.value.map(item => {
        if (item.id === user.id) {
          return { ...item, role: newRole }
        }
        return item
      })
    } else {
      ElMessage.error(result.message || '修改用户角色失败')
    }
  } catch (error) {
    console.error('修改用户角色失败：', error)
    ElMessage.error('修改用户角色失败，请检查管理员权限')
  }
}

// 招领信息搜索关键字
const foundSearchTitle = ref('')

// 是否正在搜索招领信息
const isSearchingFound = ref(false)

// 招领信息分页数据
const foundPageNum = ref(1)
const foundPageSize = ref(10)
const foundTotal = ref(0)

// 失物信息分页数据
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 失物信息搜索关键词
const searchTitle = ref('')

// 是否处于失物搜索状态
const isSearching = ref(false)

// 是否显示编辑弹窗
const editDialogVisible = ref(false)


// 编辑表单
const editForm = ref({
  id: null,
  title: '',
  description: '',
  itemType: '',
  location: '',
  contact: '',
  status: '',
  imageUrl: ''
})

// 编辑时选择的新图片
const editImageFile = ref(null)

// 编辑图片预览地址
const editImagePreviewUrl = ref('')

// 编辑图片文件选择框
const editImageInput = ref(null)


// ==============================
// 发布信息表单
// ==============================

const publishForm = ref({
  title: '',
  description: '',
  itemType: 'LOST',
  location: '',
  contact: '',
  imageUrl: ''
})

// 已选择的图片文件
const imageFile = ref(null)

// 图片预览地址
const imagePreviewUrl = ref('')

// 图片输入框
const imageInput = ref(null)

// 选择图片
const handleImageChange = (event) => {
  const file = event.target.files?.[0]

  if (!file) {
    return
  }

  // 限制图片格式
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ]

  if (!allowedTypes.includes(file.type)) {
    ElMessage.warning('只允许选择 JPG、PNG、GIF、WEBP 图片')
    event.target.value = ''
    return
  }

  // 限制图片大小为 5MB
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 5MB')
    event.target.value = ''
    return
  }

  // 释放之前的预览地址
  if (imagePreviewUrl.value) {
    URL.revokeObjectURL(imagePreviewUrl.value)
  }

  imageFile.value = file
  imagePreviewUrl.value = URL.createObjectURL(file)
}

// 重置发布表单
const resetPublishForm = () => {
  publishForm.value = {
    title: '',
    description: '',
    itemType: 'LOST',
    location: '',
    contact: '',
    imageUrl: ''
  }

  // 清除已选择的图片
  imageFile.value = null

  // 释放图片预览地址
  if (imagePreviewUrl.value) {
    URL.revokeObjectURL(imagePreviewUrl.value)
    imagePreviewUrl.value = ''
  }

  // 清空文件选择框
  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

// 提交发布信息
const handlePublish = async () => {
  // 检查必填字段
  if (!publishForm.value.title.trim()) {
    ElMessage.warning('请输入物品名称')
    return
  }

  if (!publishForm.value.itemType) {
    ElMessage.warning('请选择信息类型')
    return
  }

  if (!publishForm.value.contact.trim()) {
    ElMessage.warning('请输入联系方式')
    return
  }

  try {
    // 图片地址，默认为空
    let imageUrl = ''

    // 如果选择了图片，先上传图片
    if (imageFile.value) {
      const uploadResult = await uploadLostItemImage(imageFile.value)

      if (uploadResult.code !== 200) {
        ElMessage.error(uploadResult.message || '图片上传失败')
        return
      }

      // 获取后端返回的图片地址
      imageUrl = uploadResult.data
    }

    // 整理提交数据
    const data = {
      title: publishForm.value.title.trim(),
      description: publishForm.value.description.trim(),
      itemType: publishForm.value.itemType,
      location: publishForm.value.location.trim(),
      contact: publishForm.value.contact.trim(),
      imageUrl: imageUrl
    }

    // 调用后端新增接口
    const result = await addLostItem(data)

    if (result.code === 200) {
      ElMessage.success('发布成功')

      resetPublishForm()

      await loadStatistics()
    } else {
      ElMessage.error(result.message || '发布失败')
    }
  } catch (error) {
    console.error('发布信息失败：', error)

    ElMessage.error(
      error.response?.data?.message || '发布失败，请检查服务器或登录状态'
    )
  }
}

// ==============================
// 查看完整联系方式
// ==============================

// 查看发布者的完整联系方式
const handleViewContact = async (row) => {
  // 第一次确认：提醒用户注意隐私
  const confirmed = window.confirm(
    '查看后将显示发布者的完整联系方式，请确认仅用于联系失主或拾获者，不要公开传播。是否继续？'
  )

  // 用户点击取消，不再执行
  if (!confirmed) {
    return
  }

  try {
    // 根据物品 ID 请求后端获取完整联系方式
    const result = await getLostItemContact(row.id)

    if (result.code === 200) {
      // 第二次展示：显示完整联系方式
      window.alert(
        `物品名称：${row.title}\n完整联系方式：${result.data}`
      )
    } else {
      ElMessage.error(
        result.message || '获取完整联系方式失败'
      )
    }
  } catch (error) {
    console.error('获取完整联系方式失败：', error)

    ElMessage.error(
      error.response?.data?.message || '获取联系方式失败，请检查登录状态'
    )
  }
}

// ==============================
// 失物信息和招领信息原有功能
// ==============================

// 查询分页失物信息
const loadLostItems = async () => {
  try {
    const result = await getLostItemsPage(
      pageNum.value,
      pageSize.value
    )

    if (result.code === 200) {
      lostItemList.value = result.data.records || []
      total.value = result.data.total || 0
    } else {
      ElMessage.error(result.message || '查询失物信息失败')
    }
  } catch (error) {
    console.error('查询失物信息失败：', error)
    ElMessage.error('查询失物信息失败，请检查后端服务')
  }
}

// 分页查询招领信息
const loadFoundItems = async () => {
  try {
    const result = isSearchingFound.value
      ? await searchFoundItemsPage(
          foundSearchTitle.value,
          foundPageNum.value,
          foundPageSize.value
        )
      : await getFoundItemsPage(
          foundPageNum.value,
          foundPageSize.value
        )

    if (result.code === 200) {
      foundItemList.value = result.data.records || []
      foundTotal.value = result.data.total || 0
    } else {
      ElMessage.error(result.message || '招领信息查询失败')
    }
  } catch (error) {
    console.error('招领信息查询失败：', error)
    ElMessage.error('招领信息查询失败')
  }
}

// 搜索招领信息
const handleFoundSearch = () => {
  if (!foundSearchTitle.value.trim()) {
    ElMessage.warning('请输入物品名称')
    return
  }

  foundPageNum.value = 1
  isSearchingFound.value = true
  loadFoundItems()
}

// 清空招领搜索
const handleFoundResetSearch = () => {
  foundSearchTitle.value = ''
  foundPageNum.value = 1
  isSearchingFound.value = false
  loadFoundItems()
}

// 切换招领信息页码
const handleFoundPageChange = (page) => {
  foundPageNum.value = page
  loadFoundItems()
}

// 修改招领信息每页显示数量
const handleFoundSizeChange = (size) => {
  foundPageSize.value = size
  foundPageNum.value = 1
  loadFoundItems()
}

// 切换失物信息页码
const handlePageChange = (newPage) => {
  pageNum.value = newPage
  loadLostItems()
}

// 修改失物信息每页显示数量
const handleSizeChange = (newSize) => {
  pageSize.value = newSize
  pageNum.value = 1
  loadLostItems()
}

// 根据物品名称搜索失物信息
const handleSearch = async () => {
  const title = searchTitle.value.trim()

  if (!title) {
    ElMessage.warning('请输入物品名称')
    return
  }

  try {
    const result = await searchLostItems(title)

    if (result.code === 200) {
      lostItemList.value = result.data || []
      total.value = lostItemList.value.length
      isSearching.value = true

      ElMessage.success(`搜索完成，共找到 ${total.value} 条记录`)
    } else {
      ElMessage.error(result.message || '搜索失败')
    }
  } catch (error) {
    console.error('搜索失物信息失败：', error)
    ElMessage.error('搜索失败，请检查后端服务')
  }
}

// 清空失物搜索
const handleResetSearch = () => {
  searchTitle.value = ''
  isSearching.value = false
  pageNum.value = 1
  loadLostItems()
}

// 删除失物信息
const handleDelete = async (id) => {
  try {
    const result = await deleteLostItem(id)

    if (result.code === 200) {
      ElMessage.success('删除成功')

      if (isSearching.value) {
        await handleSearch()
      } else {
        if (lostItemList.value.length === 1 && pageNum.value > 1) {
          pageNum.value--
        }

        await loadLostItems()
      }

      // 删除成功并刷新列表后，更新首页统计数据
      await loadStatistics()

    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失物信息失败：', error)
    ElMessage.error('删除失败，请检查权限或服务器')
  }
}

// 删除招领信息
const handleFoundDelete = async (id) => {
  try {
    const result = await deleteLostItem(id)

    if (result.code === 200) {
      ElMessage.success('删除成功')

      if (foundItemList.value.length === 1 && foundPageNum.value > 1) {
        foundPageNum.value--
      }

      await loadFoundItems()

      // 删除成功并刷新列表后，更新首页统计数据
      await loadStatistics()

    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    console.error('删除招领信息失败：', error)
    ElMessage.error('删除招领信息失败，请检查权限或服务器')
  }
}


// 打开编辑弹窗
const handleEdit = (row) => {
  // 清理上一次编辑留下的预览
  if (editImagePreviewUrl.value) {
    URL.revokeObjectURL(editImagePreviewUrl.value)
  }

  // 填充原有物品信息
  editForm.value = {
    id: row.id,
    title: row.title,
    description: row.description,
    itemType: row.itemType,
    location: row.location,
    contact: '',
    status: row.status,
    imageUrl: row.imageUrl || ''
  }

  // 清空新选择的图片
  editImageFile.value = null

  // 默认显示原图片
  editImagePreviewUrl.value = row.imageUrl
    ? `http://localhost:8080${row.imageUrl}`
    : ''

  editDialogVisible.value = true
}


// 选择编辑时的新图片
const handleEditImageChange = (event) => {
  const file = event.target.files?.[0]

  if (!file) {
    return
  }

  // 限制图片格式
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ]

  if (!allowedTypes.includes(file.type)) {
    ElMessage.warning('只允许选择 JPG、PNG、GIF、WEBP 图片')
    event.target.value = ''
    return
  }

  // 限制图片大小为 5MB
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 5MB')
    event.target.value = ''
    return
  }

  // 释放之前的预览地址
  if (
    editImagePreviewUrl.value &&
    editImageFile.value
  ) {
    URL.revokeObjectURL(editImagePreviewUrl.value)
  }

  editImageFile.value = file
  editImagePreviewUrl.value = URL.createObjectURL(file)
}



// 保存修改
const handleUpdate = async () => {
  try {
    if (
      !editForm.value.title.trim() ||
      !editForm.value.description.trim() ||
      !editForm.value.itemType ||
      !editForm.value.location.trim() ||
      !editForm.value.contact.trim() ||
      !editForm.value.status.trim()
    ) {
      ElMessage.warning('请完整填写所有信息')
      return
    }

    // 如果选择了新图片，先上传图片
    if (editImageFile.value) {
      const uploadResult = await uploadLostItemImage(
        editImageFile.value
      )

      if (uploadResult.code !== 200) {
        ElMessage.error(
          uploadResult.message || '图片上传失败'
        )
        return
      }

      // 更新图片地址
      editForm.value.imageUrl = uploadResult.data
    }

    // 保存修改
    const result = await updateLostItem(editForm.value)

    if (result.code === 200) {
      ElMessage.success('修改成功')

      // 关闭弹窗
      editDialogVisible.value = false

      // 清理图片预览
      if (
        editImagePreviewUrl.value &&
        editImageFile.value
      ) {
        URL.revokeObjectURL(editImagePreviewUrl.value)
      }

      editImageFile.value = null
      editImagePreviewUrl.value = ''

      if (editImageInput.value) {
        editImageInput.value.value = ''
      }

      // 刷新列表
      if (activeMenu.value === '招领信息') {
        await loadFoundItems()
      } else {
        if (isSearching.value) {
          await handleSearch()
        } else {
          await loadLostItems()
        }
      }
    } else {
      ElMessage.error(result.message || '修改失败')
    }
  } catch (error) {
    console.error('修改失败：', error)
    ElMessage.error('修改失败，请检查权限或服务器')
  }
}


// 点击菜单时切换当前菜单
const handleMenuSelect = (menu) => {
  activeMenu.value = menu

  if (menu === '失物信息') {
    loadLostItems()
  }

  if (menu === '招领信息') {
    loadFoundItems()
  }

  // 点击用户管理时，查询所有用户
  if (menu === '用户管理') {
    loadUsers()
  }
}

// 退出登录
const handleLogout = async () => {
  try {
    const result = await logout()

    if (result.code === 200) {
      ElMessage.success('退出登录成功')
    } else {
      ElMessage.warning(result.message || '退出登录')
    }
  } catch (error) {
    ElMessage.warning('服务器退出登录请求失败，已清除本地登录状态')
  } finally {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.replace('/login')
  }
}

// 页面加载时，自动查询首页统计数据
loadStatistics()
</script>


<template>
  <el-container class="main-container">

    
<!-- 左侧菜单 -->
<el-aside width="220px" class="sidebar">
  <div class="system-logo">
    <div class="logo-icon">失</div>
    <div>
      <h2>校园失物招领</h2>
      <p>Campus Lost & Found</p>
    </div>
  </div>

  <el-menu
    :default-active="activeMenu"
    class="sidebar-menu"
    @select="handleMenuSelect"
  >
    <el-menu-item
      v-for="menu in menuList"
      :key="menu"
      :index="menu"
      v-show="menu !== '用户管理' || isAdmin"
    >
      {{ menu }}
    </el-menu-item>
  </el-menu>

  <div class="sidebar-footer">
    校园失物招领管理系统
  </div>
</el-aside>


    <!-- 右侧主体区域 -->
    <el-container>

      <!-- 顶部导航 -->
      <el-header class="top-header">
        <div class="breadcrumb">
          校园管理系统 / {{ activeMenu }}
        </div>

        <div class="user-info">
          <el-avatar>管</el-avatar>
          <span>{{ userInfo.nickname || userInfo.username }}</span>

          <el-button
            type="danger"
            plain
            size="small"
            @click="handleLogout"
          >
            退出登录
          </el-button>
        </div>
      </el-header>

      <!-- 页面内容 -->
      <el-main class="main-content">

        <!-- 首页内容 -->
        <div v-if="activeMenu === '首页'">

          <div class="welcome-section">
            <h1>首页</h1>
            <p>欢迎使用校园失物招领管理系统</p>
          </div>

          <!-- 数据统计卡片 -->
          <el-row :gutter="20" class="statistics">

            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-title">失物信息</div>
                <div class="stat-number">
                  {{ statisticsLoading ? '加载中...' : lostCount }}
                </div>
                <div class="stat-description">
                  校园丢失物品信息
                </div>
              </el-card>
            </el-col>

            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-title">招领信息</div>
                <div class="stat-number">
                  {{ statisticsLoading ? '加载中...' : foundCount }}
                </div>
                <div class="stat-description">
                  校园拾获物品信息
                </div>
              </el-card>
            </el-col>

            <el-col :span="8">
              <el-card shadow="hover">
                <div class="stat-title">用户数量</div>
                <div class="stat-number">
                  {{ statisticsLoading ? '加载中...' : userCount }}
                </div>
                <div class="stat-description">
                  系统注册用户
                </div>
              </el-card>
            </el-col>

          </el-row>

          <!-- 欢迎卡片 -->
          <el-card class="welcome-card" shadow="never">
            <h2>欢迎来到校园失物招领系统</h2>

            <p>
              在这里，你可以发布失物信息、查看招领信息，
              帮助校园里的每一件遗失物品找到主人。
            </p>

            <el-tag type="success">系统运行正常</el-tag>
          </el-card>

        </div>

        <!-- 失物信息列表 -->
        <div v-if="activeMenu === '失物信息'">

          <div class="welcome-section">
            <h1>失物信息管理</h1>
            <p>查看校园内发布的失物信息</p>
          </div>

          <el-card shadow="never">

            <!-- 搜索区域 -->
            <div style="display: flex; gap: 10px; margin-bottom: 20px; width: 450px;">
              <el-input
                v-model="searchTitle"
                placeholder="请输入物品名称"
                clearable
                @keyup.enter="handleSearch"
              />

              <el-button type="primary" @click="handleSearch">
                搜索
              </el-button>

              <el-button @click="handleResetSearch">
                清空
              </el-button>
            </div>

            <!-- 失物信息表格 -->
            <el-table
              :data="lostItemList"
              border
              stripe
              style="width: 100%"
            >

              <el-table-column
                prop="id"
                label="编号"
                width="80"
              />

              <el-table-column
                prop="title"
                label="物品名称"
                min-width="120"
              />


                <!-- 物品图片 -->
                <el-table-column
                  label="物品图片"
                  width="130"
                  align="center"
                >
                  <template #default="scope">
                    <el-image
                      v-if="scope.row.imageUrl"
                      :src="`http://localhost:8080${scope.row.imageUrl}`"
                      :preview-src-list="[
                        `http://localhost:8080${scope.row.imageUrl}`
                      ]"
                      preview-teleported
                      fit="contain"
                      style="width: 70px; height: 70px;"
                    />

                    <span v-else style="color: #909399;">
                      暂无图片
                    </span>
                  </template>
                </el-table-column>


              <el-table-column
                prop="description"
                label="物品描述"
                min-width="180"
              />

              <el-table-column
                prop="location"
                label="丢失地点"
                min-width="120"
              />

              <el-table-column
                label="联系方式"
                min-width="180"
              >
                <template #default="scope">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span>{{ scope.row.contact }}</span>

                    <el-button
                      type="primary"
                      link
                      size="small"
                      @click="handleViewContact(scope.row)"
                    >
                      查看完整联系方式
                    </el-button>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="状态" width="120">
                <template #default="scope">
                  <el-tag
                    v-if="scope.row.status === 'OPEN'"
                    type="success"
                  >
                    进行中
                  </el-tag>

                  <el-tag v-else type="info">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>

              <el-table-column
                prop="createTime"
                label="发布时间"
                min-width="180"
              />

              <!-- 操作列 -->
              <el-table-column
                label="操作"
                width="180"
                fixed="right"
              >
                <template #default="scope">

                  <el-button
                    type="primary"
                    size="small"
                    plain
                    @click="handleEdit(scope.row)"
                  >
                    编辑
                  </el-button>

                  <el-popconfirm
                    title="确定要删除这条失物信息吗？"
                    confirm-button-text="确定"
                    cancel-button-text="取消"
                    @confirm="handleDelete(scope.row.id)"
                  >
                    <template #reference>
                      <el-button
                        type="danger"
                        size="small"
                        plain
                      >
                        删除
                      </el-button>
                    </template>
                  </el-popconfirm>

                </template>
              </el-table-column>

            </el-table>

            <!-- 失物信息分页：搜索时隐藏 -->
            <el-pagination
              v-if="!isSearching"
              v-model:current-page="pageNum"
              v-model:page-size="pageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
              style="margin-top: 20px; justify-content: flex-end"
            />

            <!-- 暂无失物信息 -->
            <div
              v-if="lostItemList.length === 0"
              style="text-align: center; color: #909399; padding: 20px"
            >
              暂无失物信息
            </div>

          </el-card>

        </div>

        <!-- 招领信息列表 -->
        <div v-if="activeMenu === '招领信息'">

          <div class="welcome-section">
            <h1>招领信息管理</h1>
            <p>查看校园内发布的招领信息</p>
          </div>

          <!-- 招领信息搜索区域 -->
          <div style="display: flex; gap: 10px; margin-bottom: 20px; width: 450px;">
            <el-input
              v-model="foundSearchTitle"
              placeholder="请输入招领物品名称"
              clearable
              @keyup.enter="handleFoundSearch"
            />

            <el-button type="primary" @click="handleFoundSearch">
              搜索
            </el-button>

            <el-button @click="handleFoundResetSearch">
              清空
            </el-button>
          </div>

          <el-card shadow="never">

            <!-- 招领信息表格 -->
            <el-table
              :data="foundItemList"
              border
              stripe
              style="width: 100%"
            >

              <el-table-column
                prop="id"
                label="编号"
                width="80"
              />

              <el-table-column
                prop="title"
                label="物品名称"
                min-width="120"
              />


                <!-- 物品图片 -->
                <el-table-column
                  label="物品图片"
                  width="130"
                  align="center"
                >
                  <template #default="scope">
                    <el-image
                      v-if="scope.row.imageUrl"
                      :src="`http://localhost:8080${scope.row.imageUrl}`"
                      :preview-src-list="[
                        `http://localhost:8080${scope.row.imageUrl}`
                      ]"
                      preview-teleported
                      fit="contain"
                      style="width: 70px; height: 70px;"
                    />

                    <span v-else style="color: #909399;">
                      暂无图片
                    </span>
                  </template>
                </el-table-column>



              <el-table-column
                prop="description"
                label="物品描述"
                min-width="180"
              />

              <el-table-column
                prop="location"
                label="拾获地点"
                min-width="120"
              />

              <el-table-column
                label="联系方式"
                min-width="180"
              >
                <template #default="scope">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span>{{ scope.row.contact }}</span>

                    <el-button
                      type="primary"
                      link
                      size="small"
                      @click="handleViewContact(scope.row)"
                    >
                      查看完整联系方式
                    </el-button>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="状态" width="120">
                <template #default="scope">
                  <el-tag
                    v-if="scope.row.status === 'OPEN'"
                    type="success"
                  >
                    进行中
                  </el-tag>

                  <el-tag v-else type="info">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>

              <el-table-column
                prop="createTime"
                label="发布时间"
                min-width="180"
              />

              <!-- 操作列 -->
              <el-table-column
                label="操作"
                width="180"
                fixed="right"
              >
                <template #default="scope">

                  <el-button
                    type="primary"
                    size="small"
                    plain
                    @click="handleEdit(scope.row)"
                  >
                    编辑
                  </el-button>

                  <el-popconfirm
                    title="确定要删除这条招领信息吗？"
                    confirm-button-text="确定"
                    cancel-button-text="取消"
                    @confirm="handleFoundDelete(scope.row.id)"
                  >
                    <template #reference>
                      <el-button
                        type="danger"
                        size="small"
                        plain
                      >
                        删除
                      </el-button>
                    </template>
                  </el-popconfirm>

                </template>
              </el-table-column>

            </el-table>

            <!-- 暂无招领信息 -->
            <el-empty
              v-if="foundItemList.length === 0"
              description="暂无招领信息"
            />

            <!-- 招领信息分页 -->
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="foundPageNum"
                v-model:page-size="foundPageSize"
                :page-sizes="[5, 10, 20, 50]"
                :total="foundTotal"
                layout="total, sizes, prev, pager, next, jumper"
                @current-change="handleFoundPageChange"
                @size-change="handleFoundSizeChange"
              />
            </div>

          </el-card>

        </div>

        <!-- 编辑弹窗：放在两个列表页面之外 -->
        <el-dialog
          v-model="editDialogVisible"
          :title="editForm.itemType === 'FOUND' ? '编辑招领信息' : '编辑失物信息'"
          width="600px"
          destroy-on-close
        >

          <el-form
            :model="editForm"
            label-width="100px"
          >

            <el-form-item label="物品名称">
              <el-input
                v-model="editForm.title"
                placeholder="请输入物品名称"
              />
            </el-form-item>

            <el-form-item label="物品描述">
              <el-input
                v-model="editForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入物品描述"
              />
            </el-form-item>

            <el-form-item label="物品类型">
              <el-select
                v-model="editForm.itemType"
                placeholder="请选择物品类型"
                style="width: 100%"
              >
                <el-option label="失物" value="LOST" />
                <el-option label="招领" value="FOUND" />
              </el-select>
            </el-form-item>

            <el-form-item label="地点">
              <el-input
                v-model="editForm.location"
                placeholder="请输入地点"
              />
            </el-form-item>


            <!-- 编辑物品图片 -->
            <el-form-item label="物品图片">
              <div>
                <input
                  ref="editImageInput"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  @change="handleEditImageChange"
                />

                <div
                  v-if="editImagePreviewUrl"
                  style="margin-top: 15px;"
                >
                  <p style="margin-bottom: 8px; color: #606266;">
                    当前图片预览：
                  </p>

                  <el-image
                    :src="editImagePreviewUrl"
                    :preview-src-list="[editImagePreviewUrl]"
                    preview-teleported
                    fit="contain"
                    style="
                      width: 180px;
                      height: 180px;
                      border: 1px solid #dcdfe6;
                      border-radius: 6px;
                    "
                  />
                </div>

                <p style="color: #909399; font-size: 12px; margin-top: 8px;">
                  选择新图片即可替换原图片，不选择则保留原图片。
                  支持 JPG、PNG、GIF、WEBP，最大 5MB。
                </p>
              </div>
            </el-form-item>


            <el-form-item label="联系方式">
              <el-input
                v-model="editForm.contact"
                placeholder="请重新填写完整联系方式"
              />
            </el-form-item>

            <el-form-item label="信息状态">
              <el-input
                v-model="editForm.status"
                placeholder="请输入信息状态"
              />
            </el-form-item>

          </el-form>

          <template #footer>
            <el-button @click="editDialogVisible = false">
              取消
            </el-button>

            <el-button
              type="primary"
              @click="handleUpdate"
            >
              保存修改
            </el-button>
          </template>

        </el-dialog>

        
        <!-- 发布信息页面 -->
        <div v-if="activeMenu === '发布信息'" class="publish-section">
          <h2>发布失物招领信息</h2>
          <p class="page-description">请填写物品信息，提交后即可发布。</p>

          <el-card shadow="never" class="publish-card">
            <el-form
              :model="publishForm"
              label-width="110px"
              class="publish-form"
            >
              <el-form-item label="物品名称" required>
                <el-input
                  v-model="publishForm.title"
                  placeholder="请输入物品名称"
                  maxlength="100"
                  show-word-limit
                />
              </el-form-item>

              <el-form-item label="信息类型" required>
                <el-radio-group v-model="publishForm.itemType">
                  <el-radio value="LOST">失物信息</el-radio>
                  <el-radio value="FOUND">招领信息</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="物品描述">
                <el-input
                  v-model="publishForm.description"
                  type="textarea"
                  :rows="4"
                  placeholder="请描述物品特征、颜色等信息"
                  maxlength="100"
                  show-word-limit
                />
              </el-form-item>

              <el-form-item label="丢失/拾取地点">
                <el-input
                  v-model="publishForm.location"
                  placeholder="请输入地点"
                  maxlength="100"
                />
              </el-form-item>

                <!-- 物品图片 -->
          <el-form-item label="物品图片">
            <div>
              <input
                ref="imageInput"
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                @change="handleImageChange"
              />

          <div
            v-if="imagePreviewUrl"
            style="margin-top: 15px;"
          >
            <p style="margin-bottom: 8px; color: #606266;">
              图片预览：
            </p>

            <img
              :src="imagePreviewUrl"
              alt="物品图片预览"
              style="
                width: 180px;
                height: 180px;
                object-fit: contain;
                border: 1px solid #dcdfe6;
                border-radius: 6px;
              "
            />
          </div>

    <p style="color: #909399; font-size: 12px; margin-top: 8px;">
      支持 JPG、PNG、GIF、WEBP 格式，大小不能超过 5MB
    </p>
  </div>
</el-form-item>

      <el-form-item label="联系方式" required>
        <el-input
          v-model="publishForm.contact"
          placeholder="请输入联系电话或其他联系方式"
          maxlength="100"
        />
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          @click="handlePublish"
        >
          提交发布
        </el-button>

        <el-button @click="resetPublishForm">
          重置表单
        </el-button>
      </el-form-item>
    </el-form>
  </el-card>
</div>



<!-- 用户管理页面 -->
<div v-if="activeMenu === '用户管理'">

  <!-- 页面标题 -->
  <div class="welcome-section">
    <h1>用户管理</h1>
    <p>查看和管理系统注册用户</p>
  </div>

  <el-card shadow="never">

    <!-- 用户数量和刷新按钮 -->
    <div style="margin-bottom: 20px; display: flex; align-items: center;">

      <span>当前用户总数：</span>

      <el-tag type="success">
        {{ userList.length }} 人
      </el-tag>

      <el-button
        type="primary"
        plain
        style="margin-left: 20px;"
        :loading="userLoading"
        @click="loadUsers"
      >
        刷新列表
      </el-button>

    </div>

    <!-- 用户搜索区域 -->
    <div
      style="
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
        align-items: center;
      "
    >

      <el-input
        v-model="userSearchKeyword"
        placeholder="请输入用户账号或昵称搜索"
        clearable
        style="width: 300px;"
        @clear="userPageNum = 1"
        @input="userPageNum = 1"
        @keyup.enter="userPageNum = 1"
      />

      <el-button
        type="primary"
        @click="userPageNum = 1"
      >
        搜索
      </el-button>

    </div>

    <!-- 用户列表表格 -->
    <el-table
      :data="paginatedUsers"
      border
      stripe
      style="width: 100%"
      v-loading="userLoading"
    >

      <!-- 用户编号 -->
      <el-table-column
        prop="id"
        label="用户编号"
        width="100"
      />

      <!-- 登录账号 -->
      <el-table-column
        prop="username"
        label="登录账号"
        min-width="150"
      />

      <!-- 用户昵称 -->
      <el-table-column
        prop="nickname"
        label="用户昵称"
        min-width="150"
      />

      <!-- 用户角色 -->
      <el-table-column
        label="用户角色"
        min-width="150"
      >
        <template #default="scope">

          <el-tag
            v-if="scope.row.role === 'ADMIN'"
            type="danger"
          >
            管理员
          </el-tag>

          <el-tag
            v-else
            type="success"
          >
            普通用户
          </el-tag>

        </template>
      </el-table-column>

      <!-- 注册时间 -->
      <el-table-column
        prop="createTime"
        label="注册时间"
        min-width="180"
      />

      <!-- 操作 -->
      <el-table-column
        label="操作"
        width="220"
        fixed="right"
      >
        <template #default="scope">

          <el-button
            type="primary"
            size="small"
            plain
            :disabled="Number(userInfo.id) === Number(scope.row.id)"
            @click="handleUserRoleChange(
              scope.row,
              scope.row.role === 'ADMIN' ? 'USER' : 'ADMIN'
            )"
          >
            {{ scope.row.role === 'ADMIN' ? '设为普通用户' : '设为管理员' }}
          </el-button>

          <el-button
            type="danger"
            size="small"
            plain
            :disabled="Number(userInfo.id) === Number(scope.row.id)"
            @click="handleUserDelete(scope.row.id)"
          >
            删除
          </el-button>

        </template>
      </el-table-column>

    </el-table>

    <!-- 用户管理分页 -->
    <div
      style="
        display: flex;
        justify-content: flex-end;
        margin-top: 20px;
      "
    >

      <el-pagination
        v-model:current-page="userPageNum"
        v-model:page-size="userPageSize"
        :page-sizes="[5, 10, 20, 50]"
        :total="filteredUsers.length"
        layout="total, sizes, prev, pager, next, jumper"
        background
      />

    </div>

    <!-- 空数据提示 -->
    <el-empty
      v-if="filteredUsers.length === 0 && !userLoading"
      :description="userList.length === 0 ? '暂无用户数据' : '没有找到匹配的用户'"
    />

  </el-card>

</div>

      </el-main>

    </el-container>

  </el-container>
</template>

<style scoped>
.main-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.sidebar {
  background-color: #ffffff;
  border-right: 1px solid #e8e8e8;
  position: relative;
  min-height: 100vh;
}

.system-logo {
  height: 80px;
  display: flex;
  align-items: center;
  padding: 0 18px;
  gap: 12px;
  border-bottom: 1px solid #eeeeee;
}

.logo-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background-color: #409eff;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 22px;
  font-weight: bold;
}

.system-logo h2 {
  font-size: 15px;
  margin: 0;
  color: #303133;
}

.system-logo p {
  font-size: 10px;
  color: #999999;
  margin: 5px 0 0;
}

.sidebar-menu {
  border-right: none;
  padding-top: 15px;
}

.sidebar-footer {
  position: absolute;
  bottom: 20px;
  width: 100%;
  text-align: center;
  color: #999999;
  font-size: 11px;
}

.top-header {
  background-color: white;
  border-bottom: 1px solid #eeeeee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.breadcrumb {
  color: #606266;
  font-size: 14px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #606266;
  font-size: 14px;
}

.main-content {
  padding: 30px;
}

.welcome-section {
  margin-bottom: 25px;
}

.welcome-section h1 {
  font-size: 25px;
  color: #303133;
  margin: 0 0 10px;
}

.welcome-section p {
  color: #909399;
  font-size: 14px;
}

.statistics {
  margin-bottom: 25px;
}

.stat-title {
  color: #606266;
  font-size: 14px;
}

.stat-number {
  font-size: 30px;
  font-weight: bold;
  color: #409eff;
  margin: 15px 0;
}

.stat-description {
  color: #999999;
  font-size: 12px;
}

.welcome-card {
  margin-top: 20px;
  padding: 15px;
}

.welcome-card h2 {
  font-size: 19px;
  color: #303133;
}

.welcome-card p {
  color: #606266;
  line-height: 1.8;
  font-size: 14px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .sidebar {
    width: 150px !important;
  }

  .system-logo {
    padding: 0 8px;
  }

  .system-logo h2 {
    font-size: 12px;
  }

  .main-content {
    padding: 15px;
  }

  .statistics .el-col {
    max-width: 100%;
    flex: 0 0 100%;
    margin-bottom: 12px;
  }
}
</style>
