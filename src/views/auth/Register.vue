<template>
  <div class="register-container">
    <div class="register-form-wrapper">
      <div class="register-header">
        <h1>注册</h1>
        <p>创建新账号，开启购物之旅</p>
      </div>
      
      <form @submit.prevent="handleRegister" class="register-form">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            type="text"
            id="username"
            v-model="form.username"
            placeholder="请设置用户名（3-20个字符）"
            required
            :class="{ 'error': errors.username }"
          />
          <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
        </div>
        
        <div class="form-group">
          <label for="email">邮箱</label>
          <input
            type="email"
            id="email"
            v-model="form.email"
            placeholder="请输入邮箱地址"
            required
            :class="{ 'error': errors.email }"
          />
          <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
        </div>
        
        <div class="form-group">
          <label for="password">密码</label>
          <div class="password-input-wrapper">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="form.password"
              placeholder="请设置密码（至少6位字符）"
              required
              :class="{ 'error': errors.password }"
            />
            <button
              type="button"
              class="toggle-password"
              @click="togglePassword"
            >
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
          <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          <div class="password-strength" v-if="form.password">
            <div class="strength-indicators">
              <div :class="['indicator', getStrengthClass('weak')]"></div>
              <div :class="['indicator', getStrengthClass('medium')]"></div>
              <div :class="['indicator', getStrengthClass('strong')]"></div>
            </div>
            <span class="strength-text">{{ getStrengthText() }}</span>
          </div>
        </div>
        
        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <input
            type="password"
            id="confirmPassword"
            v-model="form.confirmPassword"
            placeholder="请再次输入密码"
            required
            :class="{ 'error': errors.confirmPassword }"
          />
          <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
        </div>
        
        <div class="form-group">
          <label for="phone">手机号（选填）</label>
          <input
            type="tel"
            id="phone"
            v-model="form.phone"
            placeholder="请输入手机号"
            :class="{ 'error': errors.phone }"
          />
          <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
        </div>
        
        <div class="form-group">
          <label for="verificationCode">验证码</label>
          <div class="verification-code-wrapper">
            <input
              type="text"
              id="verificationCode"
              v-model="form.verificationCode"
              placeholder="请输入验证码"
              required
              :class="{ 'error': errors.verificationCode }"
            />
            <button
              type="button"
              class="send-code-button"
              :disabled="sendingCode || countdown > 0"
              @click="sendVerificationCode"
            >
              {{ sendingCode ? '发送中...' : (countdown > 0 ? `${countdown}s后重发` : '获取验证码') }}
            </button>
          </div>
          <div v-if="errors.verificationCode" class="error-message">{{ errors.verificationCode }}</div>
        </div>
        
        <div class="form-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="form.agreeTerms" required />
            <span>
              我已阅读并同意<a href="#" class="terms-link">用户协议</a>和<a href="#" class="terms-link">隐私政策</a>
            </span>
          </label>
        </div>
        
        <button type="submit" class="register-button" :disabled="loading">
          {{ loading ? '注册中...' : '注册' }}
        </button>
        
        <div class="login-link">
          已有账号？<router-link to="/login">立即登录</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()

// 表单数据
const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  verificationCode: '',
  agreeTerms: false
})

// 错误信息
const errors = reactive({})

// 状态
const loading = ref(false)
const showPassword = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const registerError = ref('')

// 密码强度相关
const passwordStrength = ref('')
const strengthLabels = {
  weak: '弱',
  medium: '中',
  strong: '强'
}

// 切换密码显示状态
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

// 检查密码强度
const checkPasswordStrength = (password) => {
  let strength = 0
  
  // 长度检查
  if (password.length >= 6) strength++
  if (password.length >= 10) strength++
  
  // 包含数字
  if (/\d/.test(password)) strength++
  
  // 包含小写字母
  if (/[a-z]/.test(password)) strength++
  
  // 包含大写字母
  if (/[A-Z]/.test(password)) strength++
  
  // 包含特殊字符
  if (/[^A-Za-z0-9]/.test(password)) strength++
  
  if (strength <= 2) return 'weak'
  if (strength <= 4) return 'medium'
  return 'strong'
}

// 获取密码强度样式类
const getStrengthClass = (level) => {
  const currentStrength = passwordStrength.value
  if (currentStrength === 'weak' && level === 'weak') return 'active weak'
  if (currentStrength === 'medium') {
    if (level === 'weak' || level === 'medium') return 'active medium'
  }
  if (currentStrength === 'strong') {
    if (level === 'weak' || level === 'medium' || level === 'strong') return 'active strong'
  }
  return ''
}

// 获取密码强度文本
const getStrengthText = () => {
  return strengthLabels[passwordStrength.value] || ''
}

// 监听密码变化，更新强度
watch(() => form.password, (newPassword) => {
  if (newPassword) {
    passwordStrength.value = checkPasswordStrength(newPassword)
  } else {
    passwordStrength.value = ''
  }
})

// 发送验证码
const sendVerificationCode = async () => {
  // 简单验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!form.email || !emailRegex.test(form.email)) {
    errors.email = '请输入有效的邮箱地址'
    return
  }
  
  sendingCode.value = true
  
  try {
    // 在实际项目中，这里会调用API发送验证码
    // await apiService.auth.sendVerificationCode(form.email)
    
    // 模拟发送成功
    setTimeout(() => {
      sendingCode.value = false
      // 开始倒计时
      startCountdown()
      console.log('验证码已发送到邮箱:', form.email)
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
    registerError.value = '发送验证码失败，请稍后重试'
    sendingCode.value = false
  }
}

// 开始倒计时
const startCountdown = () => {
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 表单验证
const validateForm = () => {
  let isValid = true
  errors.username = ''
  errors.email = ''
  errors.password = ''
  errors.confirmPassword = ''
  errors.phone = ''
  errors.verificationCode = ''
  
  // 用户名验证
  if (!form.username.trim()) {
    errors.username = '请输入用户名'
    isValid = false
  } else if (form.username.length < 3 || form.username.length > 20) {
    errors.username = '用户名长度应在3-20个字符之间'
    isValid = false
  }
  
  // 邮箱验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!form.email) {
    errors.email = '请输入邮箱地址'
    isValid = false
  } else if (!emailRegex.test(form.email)) {
    errors.email = '请输入有效的邮箱地址'
    isValid = false
  }
  
  // 密码验证
  if (!form.password) {
    errors.password = '请设置密码'
    isValid = false
  } else if (form.password.length < 6) {
    errors.password = '密码长度不能少于6位'
    isValid = false
  }
  
  // 确认密码验证
  if (!form.confirmPassword) {
    errors.confirmPassword = '请确认密码'
    isValid = false
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = '两次输入的密码不一致'
    isValid = false
  }
  
  // 手机号验证（如果填写）
  const phoneRegex = /^1[3-9]\d{9}$/
  if (form.phone && !phoneRegex.test(form.phone)) {
    errors.phone = '请输入有效的手机号码'
    isValid = false
  }
  
  // 验证码验证
  if (!form.verificationCode) {
    errors.verificationCode = '请输入验证码'
    isValid = false
  } else if (form.verificationCode.length !== 6 || !/^\d+$/.test(form.verificationCode)) {
    errors.verificationCode = '请输入6位数字验证码'
    isValid = false
  }
  
  // 用户协议验证
  if (!form.agreeTerms) {
    registerError.value = '请阅读并同意用户协议和隐私政策'
    isValid = false
  }
  
  return isValid
}

// 处理注册
const handleRegister = async () => {
  if (!validateForm()) {
    return
  }
  
  loading.value = true
  registerError.value = ''
  
  try {
    const response = await apiService.auth.register({
      username: form.username,
      email: form.email,
      password: form.password,
      phone: form.phone,
      verificationCode: form.verificationCode
    })
    
    if (response.success) {
      // 注册成功后自动登录或跳转到登录页
      router.push('/login')
    } else {
      registerError.value = response.message || '注册失败，请稍后重试'
    }
  } catch (error) {
    console.error('注册错误:', error)
    registerError.value = '注册失败，请检查网络连接或稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-form-wrapper {
  width: 100%;
  max-width: 400px;
  background-color: #fff;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.register-header p {
  font-size: 14px;
  color: #999;
}

.register-form {
  width: 100%;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #42b883;
}

.form-group input.error {
  border-color: #ff4d4f;
}

.password-input-wrapper,
.verification-code-wrapper {
  position: relative;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-code-button {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  background-color: #42b883;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.send-code-button:hover:not(:disabled) {
  background-color: #38a169;
}

.send-code-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.error-message {
  font-size: 12px;
  color: #ff4d4f;
  margin-top: 4px;
}

.password-strength {
  margin-top: 8px;
}

.strength-indicators {
  display: flex;
  gap: 4px;
  margin-bottom: 4px;
}

.indicator {
  flex: 1;
  height: 4px;
  background-color: #ddd;
  border-radius: 2px;
  transition: all 0.3s;
}

.indicator.active.weak {
  background-color: #ff4d4f;
}

.indicator.active.medium {
  background-color: #faad14;
}

.indicator.active.strong {
  background-color: #52c41a;
}

.strength-text {
  font-size: 12px;
  color: #999;
}

.form-options {
  margin-bottom: 24px;
}

.checkbox-label {
  display: flex;
  align-items: flex-start;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.checkbox-label input {
  margin-right: 8px;
  width: auto;
  margin-top: 2px;
}

.terms-link {
  color: #42b883;
  text-decoration: none;
}

.terms-link:hover {
  text-decoration: underline;
}

.register-button {
  width: 100%;
  padding: 14px;
  background-color: #42b883;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
}

.register-button:hover:not(:disabled) {
  background-color: #38a169;
}

.register-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.login-link a {
  color: #42b883;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>