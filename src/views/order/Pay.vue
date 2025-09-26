<template>
  <div class="pay-container">
    <!-- 顶部导航栏 -->
    <div class="pay-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>订单支付</h1>
      <div class="header-right"></div>
    </div>

    <!-- 支付主体内容 -->
    <div class="pay-main">
      <!-- 订单金额 -->
      <div class="amount-section">
        <div class="amount-label">订单金额</div>
        <div class="amount-value">¥{{ orderAmount.toFixed(2) }}</div>
        <div class="order-info">订单编号：{{ orderId }}</div>
      </div>

      <!-- 支付方式选择 -->
      <div class="payment-methods-section">
        <div class="section-header">
          <h2>选择支付方式</h2>
        </div>
        
        <div class="payment-methods-list">
          <div 
            v-for="method in paymentMethods" 
            :key="method.id" 
            class="payment-method-item" 
            :class="{ 'selected': selectedPaymentMethod === method.id }"
            @click="selectPaymentMethod(method.id)"
          >
            <div class="payment-method-icon">
              {{ getPaymentMethodIcon(method.id) }}
            </div>
            <div class="payment-method-info">
              <div class="payment-method-name">{{ method.name }}</div>
              <div v-if="method.description" class="payment-method-description">{{ method.description }}</div>
            </div>
            <div class="payment-method-select">
              <div v-if="selectedPaymentMethod === method.id" class="selected-icon">✓</div>
              <div v-else class="unselected-icon"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 支付倒计时 -->
      <div class="countdown-section" v-if="showCountdown">
        <div class="countdown-label">支付剩余时间</div>
        <div class="countdown-timer">
          {{ formatCountdown(countdownTime) }}
        </div>
        <div class="countdown-tip">请在倒计时结束前完成支付，否则订单将自动取消</div>
      </div>

      <!-- 支付提示 -->
      <div class="payment-tips">
        <div class="tip-item">
          <span class="tip-icon">🛡️</span>
          <span class="tip-text">支付信息已加密，请放心支付</span>
        </div>
        <div class="tip-item">
          <span class="tip-icon">📱</span>
          <span class="tip-text">支付完成后可在我的订单中查看订单状态</span>
        </div>
      </div>
    </div>

    <!-- 底部支付按钮 -->
    <div class="bottom-pay-bar">
      <div class="pay-amount">
        实付款：¥<span class="amount-value">{{ orderAmount.toFixed(2) }}</span>
      </div>
      
      <button class="pay-button" @click="submitPayment" :disabled="loading">
        {{ loading ? '处理中...' : '确认支付' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()
const route = useRoute()

// 订单数据
const orderId = ref(route.query.orderId || '')
const orderAmount = ref(parseFloat(route.query.amount) || 0)

// 支付方式
const paymentMethods = ref([
  { id: 1, name: '微信支付', description: '使用微信扫码或微信支付' },
  { id: 2, name: '支付宝', description: '使用支付宝扫码或支付宝支付' },
  { id: 3, name: '银行卡支付', description: '支持储蓄卡/信用卡' },
  { id: 4, name: '余额支付', description: '使用账户余额支付' }
])

// 状态
const selectedPaymentMethod = ref(1) // 默认选择微信支付
const loading = ref(false)
const error = ref('')

// 倒计时相关
const showCountdown = ref(true)
const countdownTime = ref(15 * 60) // 15分钟倒计时
const countdownInterval = ref(null)

// 初始化
onMounted(() => {
  // 验证订单ID和金额是否有效
  if (!orderId.value || orderAmount.value <= 0) {
    alert('订单信息无效，请重新选择订单')
    router.push('/order/list')
    return
  }
  
  // 检查订单状态
  checkOrderStatus()
  
  // 启动倒计时
  startCountdown()
})

// 清理定时器
onUnmounted(() => {
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value)
  }
})

// 检查订单状态
const checkOrderStatus = async () => {
  try {
    const response = await apiService.order.getOrderDetail(orderId.value)
    if (response.success) {
      const order = response.data
      // 验证订单金额是否匹配
      if (Math.abs(parseFloat(order.total_amount) - orderAmount.value) > 0.01) {
        alert('订单金额不匹配，请重新确认订单')
        router.push('/order/list')
      }
      // 检查订单状态是否为待支付
      if (order.status !== 'pending_payment') {
        alert(`订单当前状态：${getStatusText(order.status)}，无法进行支付`)
        router.push('/order/detail?id=' + orderId.value)
      }
    } else {
      alert(response.message || '获取订单信息失败')
      router.push('/order/list')
    }
  } catch (error) {
    console.error('获取订单信息失败:', error)
    alert('获取订单信息失败，请稍后重试')
  }
}

// 启动倒计时
const startCountdown = () => {
  countdownInterval.value = setInterval(() => {
    if (countdownTime.value > 0) {
      countdownTime.value--
    } else {
      // 倒计时结束
      clearInterval(countdownInterval.value)
      handleCountdownEnd()
    }
  }, 1000)
}

// 处理倒计时结束
const handleCountdownEnd = async () => {
  try {
    // 这里可以调用API取消订单
    await apiService.order.cancelOrder(orderId.value, '超时未支付')
    alert('支付超时，订单已取消')
    router.push('/order/list')
  } catch (error) {
    console.error('取消订单失败:', error)
    alert('支付超时，订单已取消')
    router.push('/order/list')
  }
}

// 格式化倒计时
const formatCountdown = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

// 获取支付方式图标
const getPaymentMethodIcon = (methodId) => {
  const icons = {
    1: '💬', // 微信支付
    2: '📱', // 支付宝
    3: '💳', // 银行卡
    4: '💰'  // 余额
  }
  return icons[methodId] || '💳'
}

// 获取订单状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending_payment': '待支付',
    'pending_delivery': '待发货',
    'pending_receipt': '待收货',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunded': '已退款'
  }
  return statusMap[status] || status
}

// 选择支付方式
const selectPaymentMethod = (methodId) => {
  selectedPaymentMethod.value = methodId
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 提交支付
const submitPayment = async () => {
  if (loading.value) return
  
  loading.value = true
  
  try {
    // 构建支付请求数据
    const paymentData = {
      order_id: orderId.value,
      payment_method_id: selectedPaymentMethod.value,
      amount: orderAmount.value
    }
    
    // 调用支付API
    const response = await apiService.order.createPayment(paymentData)
    
    if (response.success) {
      // 根据支付方式处理不同的支付流程
      switch (selectedPaymentMethod.value) {
        case 1: // 微信支付
          handleWechatPayment(response.data)
          break
        case 2: // 支付宝
          handleAlipayPayment(response.data)
          break
        case 3: // 银行卡支付
          handleBankPayment(response.data)
          break
        case 4: // 余额支付
          handleBalancePayment(response.data)
          break
        default:
          throw new Error('不支持的支付方式')
      }
    } else {
      throw new Error(response.message || '创建支付失败')
    }
  } catch (error) {
    console.error('支付失败:', error)
    alert(error.message || '支付处理失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 处理微信支付
const handleWechatPayment = async (paymentData) => {
  // 实际项目中，这里应该调用微信支付SDK或显示支付二维码
  console.log('微信支付数据:', paymentData)
  
  // 模拟支付成功
  setTimeout(() => {
    handlePaymentResult(true)
  }, 2000)
}

// 处理支付宝
const handleAlipayPayment = async (paymentData) => {
  // 实际项目中，这里应该调用支付宝SDK或显示支付二维码
  console.log('支付宝数据:', paymentData)
  
  // 模拟支付成功
  setTimeout(() => {
    handlePaymentResult(true)
  }, 2000)
}

// 处理银行卡支付
const handleBankPayment = async (paymentData) => {
  // 实际项目中，这里应该跳转到银行卡支付页面
  console.log('银行卡支付数据:', paymentData)
  
  // 模拟支付成功
  setTimeout(() => {
    handlePaymentResult(true)
  }, 2000)
}

// 处理余额支付
const handleBalancePayment = async (paymentData) => {
  try {
    // 实际项目中，这里应该调用余额支付确认API
    console.log('余额支付数据:', paymentData)
    
    // 模拟支付成功
    setTimeout(() => {
      handlePaymentResult(true)
    }, 2000)
  } catch (error) {
    console.error('余额支付失败:', error)
    alert(error.message || '余额支付失败，请检查账户余额')
  }
}

// 处理支付结果
const handlePaymentResult = async (success) => {
  if (success) {
    // 支付成功后，查询订单状态并更新
    try {
      await apiService.order.updateOrderStatus(orderId.value, 'paid')
      
      // 跳转到支付成功页面
      router.push({
        path: '/order/pay-success',
        query: {
          orderId: orderId.value,
          amount: orderAmount.value
        }
      })
    } catch (error) {
      console.error('更新订单状态失败:', error)
      // 即使更新失败，也跳转到支付成功页面，让用户查看实际订单状态
      router.push({
        path: '/order/pay-success',
        query: {
          orderId: orderId.value,
          amount: orderAmount.value
        }
      })
    }
  } else {
    // 支付失败
    alert('支付失败，请稍后重试')
  }
}
</script>

<style scoped>
.pay-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.pay-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-button {
  background: none;
  border: none;
  font-size: 18px;
  color: #333;
  cursor: pointer;
  padding: 8px;
}

.back-icon {
  font-weight: bold;
}

.pay-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right {
  width: 40px; /* 保持标题居中 */
}

/* 支付主体内容 */
.pay-main {
  padding-bottom: 100px; /* 为底部支付按钮留出空间 */
}

/* 订单金额 */
.amount-section {
  background-color: #fff;
  padding: 30px 16px;
  text-align: center;
  margin-bottom: 12px;
}

.amount-label {
  font-size: 16px;
  color: #666;
  margin-bottom: 12px;
}

.amount-value {
  font-size: 32px;
  color: #ff4d4f;
  font-weight: 600;
  margin-bottom: 12px;
}

.order-info {
  font-size: 12px;
  color: #999;
}

/* 支付方式选择 */
.payment-methods-section {
  background-color: #fff;
  margin-bottom: 12px;
}

.section-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.payment-methods-list {
  padding: 0;
}

.payment-method-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.payment-method-item:last-child {
  border-bottom: none;
}

.payment-method-item:hover {
  background-color: #f9f9f9;
}

.payment-method-item.selected {
  background-color: #fff2f0;
}

.payment-method-icon {
  font-size: 24px;
  margin-right: 16px;
}

.payment-method-info {
  flex: 1;
}

.payment-method-name {
  font-size: 16px;
  color: #333;
  margin-bottom: 4px;
}

.payment-method-description {
  font-size: 12px;
  color: #999;
}

.payment-method-select {
  display: flex;
  align-items: center;
  justify-content: center;
}

.selected-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #ff4d4f;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.unselected-icon {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid #ddd;
}

/* 支付倒计时 */
.countdown-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
  text-align: center;
}

.countdown-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.countdown-timer {
  font-size: 24px;
  color: #ff4d4f;
  font-weight: 600;
  margin-bottom: 8px;
}

.countdown-tip {
  font-size: 12px;
  color: #999;
}

/* 支付提示 */
.payment-tips {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
}

.tip-item:last-child {
  margin-bottom: 0;
}

.tip-icon {
  font-size: 16px;
  margin-right: 8px;
  margin-top: 2px;
}

.tip-text {
  font-size: 12px;
  color: #666;
  flex: 1;
}

/* 底部支付按钮 */
.bottom-pay-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.pay-amount {
  font-size: 16px;
  color: #333;
}

.pay-amount .amount-value {
  font-size: 20px;
  color: #ff4d4f;
  font-weight: 600;
}

.pay-button {
  padding: 12px 32px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.pay-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>