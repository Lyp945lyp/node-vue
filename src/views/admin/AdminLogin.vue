<template>
  <div class="admin-login">
    <div class="login-container">
      <div class="login-header">
        <h2>商城管理后台</h2>
        <p>管理员登录入口</p>
      </div>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">用户名</label>
          <input 
            type="text" 
            id="username" 
            v-model="form.username" 
            placeholder="请输入管理员用户名" 
            required
            autocomplete="username"
          />
        </div>
        
        <div class="form-group">
          <label for="password">密码</label>
          <input 
            type="password" 
            id="password" 
            v-model="form.password" 
            placeholder="请输入管理员密码" 
            required
            autocomplete="current-password"
          />
        </div>
        
        <div class="form-group form-checkbox">
          <input type="checkbox" id="remember" v-model="form.remember" />
          <label for="remember">记住我</label>
          <a href="#" class="forgot-password" @click.prevent="handleForgotPassword">忘记密码？</a>
        </div>
        
        <button type="submit" class="login-btn" :disabled="isLoading">
          {{ isLoading ? '登录中...' : '登录' }}
        </button>
      </form>
      
      <div class="login-footer">
        <p>&copy; 2024 移动购物商城管理系统</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../../services/apiService'

const router = useRouter()

// 表单数据
const form = ref({
  username: '',
  password: '',
  remember: false
})

// 状态管理
const isLoading = ref(false)
const error = ref('')

// 处理登录
const handleLogin = async () => {
  isLoading.value = true
  error.value = ''
  
  try {
    // 使用管理员专用的登录服务
    const response = await apiService.admin.auth.login(form.value)
    
    // 存储登录信息
    if (response.token) {
      // 存储管理员token和标志
      localStorage.setItem('admin_token', response.token)
      localStorage.setItem('is_admin', 'true')
      localStorage.setItem('is_super_admin', response.user?.isSuperAdmin ? 'true' : 'false')
      
      // 如果需要记住用户，可以存储相关信息
      if (form.value.remember) {
        localStorage.setItem('rememberedAdmin', JSON.stringify({
          username: form.value.username
        }))
      } else {
        localStorage.removeItem('rememberedAdmin')
      }
      
      // 跳转到管理后台首页
      router.push('/admin/dashboard')
    }
  } catch (err) {
    // 清除可能的残留登录状态
    localStorage.removeItem('admin_token')
    localStorage.removeItem('is_admin')
    localStorage.removeItem('is_super_admin')
    
    error.value = err.message || '登录失败，请检查用户名和密码'
    console.error('登录错误:', err)
  } finally {
    isLoading.value = false
  }
}

// 处理忘记密码
const handleForgotPassword = () => {
  // 这里可以实现忘记密码的逻辑
  alert('请联系系统管理员重置密码')
}

// 加载记住的管理员信息
const loadRememberedAdmin = () => {
  const rememberedAdmin = localStorage.getItem('rememberedAdmin')
  if (rememberedAdmin) {
    try {
      const adminData = JSON.parse(rememberedAdmin)
      form.value.username = adminData.username || ''
      form.value.remember = true
    } catch (e) {
      console.error('解析记住的管理员信息失败:', e)
    }
  }
}

// 页面加载时执行
loadRememberedAdmin()
</script>

<style scoped>
.admin-login {
  min-height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 420px;
  overflow: hidden;
}

.login-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 30px 20px;
  text-align: center;
}

.login-header h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  font-weight: 600;
}

.login-header p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

.login-form {
  padding: 30px 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #2a5298;
  box-shadow: 0 0 0 3px rgba(42, 82, 152, 0.1);
}

.form-checkbox {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
}

.form-checkbox input {
  width: auto;
  margin-right: 8px;
}

.forgot-password {
  color: #2a5298;
  text-decoration: none;
  font-size: 14px;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(42, 82, 152, 0.3);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.login-footer {
  padding: 20px;
  text-align: center;
  border-top: 1px solid #e1e5e9;
}

.login-footer p {
  margin: 0;
  color: #666;
  font-size: 12px;
}

/* 错误提示样式 */
.error-message {
  color: #e74c3c;
  font-size: 14px;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #fee;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    margin: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  .login-header,
  .login-form {
    padding: 20px;
  }
  
  .login-header h2 {
    font-size: 20px;
  }
  
  .form-group input,
  .login-btn {
    font-size: 14px;
    padding: 10px 14px;
  }
}
</style>