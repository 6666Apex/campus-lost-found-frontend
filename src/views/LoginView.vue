
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, register } from '../api/user'

const router = useRouter()

// 当前显示登录还是注册
const isRegister = ref(false)

// 登录表单
const username = ref('')
const password = ref('')

// 注册表单
const registerUsername = ref('')
const registerPassword = ref('')
const confirmPassword = ref('')
const nickname = ref('')

// 按钮加载状态
const loading = ref(false)

// 登录方法
const handleLogin = async () => {
  if (!username.value.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }

  if (!password.value) {
    ElMessage.warning('请输入密码')
    return
  }

  try {
    loading.value = true

    const result = await login({
      username: username.value,
      password: password.value
    })

    if (result.code === 200) {
      const userInfo = result.data

      localStorage.setItem('token', userInfo.token)

      localStorage.setItem('userInfo', JSON.stringify({
        id: userInfo.id,
        username: userInfo.username,
        nickname: userInfo.nickname,
        role: userInfo.role
      }))

      ElMessage.success('登录成功')
      router.push('/')
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      '登录失败，请检查网络连接'

    ElMessage.error(message)
  } finally {
    loading.value = false
  }
}

// 注册方法
const handleRegister = async () => {
  if (!registerUsername.value.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }

  if (!registerPassword.value) {
    ElMessage.warning('请输入密码')
    return
  }

  if (!nickname.value.trim()) {
    ElMessage.warning('请输入昵称')
    return
  }

  if (registerPassword.value !== confirmPassword.value) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }

  try {
    loading.value = true

    const result = await register({
      username: registerUsername.value.trim(),
      password: registerPassword.value,
      nickname: nickname.value.trim()
    })

    if (result.code === 200) {
      ElMessage.success('注册成功，请登录')

      // 自动填入刚注册的用户名
      username.value = registerUsername.value.trim()

      // 清空注册密码
      password.value = ''
      registerPassword.value = ''
      confirmPassword.value = ''
      registerUsername.value = ''
      nickname.value = ''

      // 返回登录页面
      isRegister.value = false
    } else {
      ElMessage.error(result.message || '注册失败')
    }
  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      '注册失败，请检查网络连接'

    ElMessage.error(message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <el-card class="login-card" shadow="always">

      <h2>校园失物招领系统</h2>

      <p class="login-description">
        {{ isRegister ? '创建你的账号' : '欢迎登录' }}
      </p>

      <!-- 登录表单 -->
      <el-form v-if="!isRegister" label-position="top">

        <el-form-item label="用户名">
          <el-input
            v-model="username"
            placeholder="请输入用户名"
          />
        </el-form-item>

        <el-form-item label="密码">
          <el-input
            v-model="password"
            type="password"
            placeholder="请输入密码"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-button
          type="primary"
          class="login-button"
          :loading="loading"
          @click="handleLogin"
        >
          登 录
        </el-button>

        <div class="switch-form">
          还没有账号？
          <el-button link type="primary" @click="isRegister = true">
            立即注册
          </el-button>
        </div>

      </el-form>

      <!-- 注册表单 -->
      <el-form v-else label-position="top">

        <el-form-item label="用户名">
          <el-input
            v-model="registerUsername"
            placeholder="请设置用户名"
          />
        </el-form-item>

        <el-form-item label="昵称">
          <el-input
            v-model="nickname"
            placeholder="请输入昵称"
          />
        </el-form-item>

        <el-form-item label="密码">
          <el-input
            v-model="registerPassword"
            type="password"
            placeholder="请设置密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="确认密码">
          <el-input
            v-model="confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
            @keyup.enter="handleRegister"
          />
        </el-form-item>

        <el-button
          type="primary"
          class="login-button"
          :loading="loading"
          @click="handleRegister"
        >
          注 册
        </el-button>

        <div class="switch-form">
          已有账号？
          <el-button link type="primary" @click="isRegister = false">
            返回登录
          </el-button>
        </div>

      </el-form>

    </el-card>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
}

.login-card {
  width: 380px;
  padding: 20px;
}

.login-card h2 {
  text-align: center;
  color: #303133;
}

.login-description {
  text-align: center;
  color: #909399;
  margin-bottom: 30px;
}

.login-button {
  width: 100%;
  margin-top: 10px;
}

.switch-form {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 18px;
  color: #606266;
}
</style>
