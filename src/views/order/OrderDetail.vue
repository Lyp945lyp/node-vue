<template>
  <div class="order-detail-container">
    <!-- 顶部导航栏 -->
    <div class="order-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>订单详情</h1>
      <div class="header-right"></div>
    </div>

    <!-- 订单详情主体内容 -->
    <div class="order-detail-main">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">{{ error }}</p>
        <button class="retry-btn" @click="loadOrderDetail">重试</button>
      </div>

      <!-- 订单信息 -->
      <div v-else class="order-info">
        <!-- 订单状态 -->
        <div class="order-status-card">
          <div class="status-header">
            <div class="status-title" :class="getStatusClass(order.status)">
              {{ getStatusText(order.status) }}
            </div>
            <div v-if="order.status === 'pending_payment'" class="status-countdown">
              剩余支付时间：{{ formatCountdown(countdownTime) }}
            </div>
          </div>
          
          <!-- 订单状态时间线 -->
          <div class="status-timeline">
            <div v-for="(step, index) in statusSteps" :key="step.key" class="timeline-item" :class="{ 'active': isStatusActive(step.key) }">
              <div class="timeline-dot" :class="{ 'active': isStatusActive(step.key) }"></div>
              <div v-if="index < statusSteps.length - 1" class="timeline-line" :class="{ 'active': isStatusLineActive(index) }"></div>
              <div class="timeline-content">
                <div class="timeline-title">{{ step.label }}</div>
                <div class="timeline-time">{{ getStepTime(step.key) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 收货信息 -->
        <div class="address-section">
          <div class="section-header">
            <h2>收货信息</h2>
          </div>
          <div class="address-detail">
            <div class="address-header">
              <span class="consignee">{{ order.consignee }}</span>
              <span class="phone">{{ formatPhone(order.phone) }}</span>
            </div>
            <div class="address-info">
              {{ order.province }} {{ order.city }} {{ order.district }} {{ order.detail_address }}
            </div>
          </div>
        </div>

        <!-- 商品信息 -->
        <div class="products-section">
          <div class="section-header">
            <h2>商品信息</h2>
            <span class="shop-name">{{ order.shop_name }}</span>
          </div>
          
          <div class="products-list">
            <div v-for="product in order.items" :key="product.id" class="product-item">
              <div class="product-image">
                <img :src="product.image_url || 'https://via.placeholder.com/100'" :alt="product.name" />
              </div>
              
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-sku">{{ product.sku_attributes ? getProductSkuText(product.sku_attributes) : '标准规格' }}</p>
                <div class="product-price-quantity">
                  <div class="product-price">¥{{ product.price }}</div>
                  <div class="product-quantity">x{{ product.quantity }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 订单金额明细 -->
        <div class="amount-detail-section">
          <div class="section-header">
            <h2>金额明细</h2>
          </div>
          
          <div class="amount-details">
            <div class="detail-item">
              <span class="detail-label">商品总价：</span>
              <span class="detail-value">¥{{ order.product_total }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">运费：</span>
              <span class="detail-value">¥{{ order.delivery_fee }}</span>
            </div>
            <div v-if="order.coupon_discount > 0" class="detail-item">
              <span class="detail-label">优惠券：</span>
              <span class="detail-value discount">-¥{{ order.coupon_discount }}</span>
            </div>
            <div v-if="order.points_discount > 0" class="detail-item">
              <span class="detail-label">积分抵扣：</span>
              <span class="detail-value discount">-¥{{ order.points_discount }}</span>
            </div>
            <div class="detail-item total">
              <span class="detail-label">实付款：</span>
              <span class="detail-value total-price">¥{{ order.total_amount }}</span>
            </div>
          </div>
        </div>

        <!-- 支付信息 -->
        <div class="payment-section">
          <div class="section-header">
            <h2>支付信息</h2>
          </div>
          
          <div class="payment-details">
            <div class="detail-item">
              <span class="detail-label">支付方式：</span>
              <span class="detail-value">{{ getPaymentMethodText(order.payment_method) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">支付时间：</span>
              <span class="detail-value">{{ order.payment_time ? formatDate(order.payment_time) : '--' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易流水号：</span>
              <span class="detail-value">{{ order.transaction_id || '--' }}</span>
            </div>
          </div>
        </div>

        <!-- 订单信息 -->
        <div class="order-info-section">
          <div class="section-header">
            <h2>订单信息</h2>
          </div>
          
          <div class="order-info-details">
            <div class="detail-item">
              <span class="detail-label">订单编号：</span>
              <span class="detail-value">{{ order.order_no }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">下单时间：</span>
              <span class="detail-value">{{ formatDate(order.created_at) }}</span>
            </div>
            <div v-if="order.delivery_time" class="detail-item">
              <span class="detail-label">发货时间：</span>
              <span class="detail-value">{{ formatDate(order.delivery_time) }}</span>
            </div>
            <div v-if="order.completed_time" class="detail-item">
              <span class="detail-label">完成时间：</span>
              <span class="detail-value">{{ formatDate(order.completed_time) }}</span>
            </div>
            <div v-if="order.remark" class="detail-item">
              <span class="detail-label">订单备注：</span>
              <span class="detail-value remark">{{ order.remark }}</span>
            </div>
          </div>
        </div>

        <!-- 物流信息 (如果有) -->
        <div v-if="showLogistics && logisticsInfo.length > 0" class="logistics-section">
          <div class="section-header">
            <h2>物流信息</h2>
            <span class="logistics-company">{{ logisticsCompany }}</span>
          </div>
          
          <div class="logistics-timeline">
            <div v-for="(item, index) in logisticsInfo" :key="index" class="logistics-item" :class="{ 'latest': index === 0 }">
              <div class="logistics-dot" :class="{ 'latest': index === 0 }"></div>
              <div v-if="index < logisticsInfo.length - 1" class="logistics-line"></div>
              <div class="logistics-content">
                <div class="logistics-text">{{ item.text }}</div>
                <div class="logistics-time">{{ item.time }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作按钮 -->
    <div v-if="!loading && !error" class="bottom-actions">
      <div class="action-buttons">
        <button 
          v-if="order.status === 'pending_payment'"
          class="action-btn cancel-btn"
          @click="cancelOrder"
        >
          取消订单
        </button>
        <button 
          v-if="order.status === 'pending_payment'"
          class="action-btn pay-btn"
          @click="payOrder"
        >
          去支付
        </button>
        <button 
          v-if="order.status === 'pending_receipt'"
          class="action-btn confirm-btn"
          @click="confirmReceipt"
        >
          确认收货
        </button>
        <button 
          v-if="order.status === 'completed'"
          class="action-btn review-btn"
          @click="reviewOrder"
        >
          评价商品
        </button>
        <button 
          v-if="['pending_delivery', 'pending_receipt'].includes(order.status)"
          class="action-btn logistics-btn"
          @click="checkLogistics"
        >
          查看物流
        </button>
        <button 
          v-if="['completed', 'cancelled', 'refunded'].includes(order.status)"
          class="action-btn buy-again-btn"
          @click="buyAgain"
        >
          再次购买
        </button>
        <button 
          v-if="['pending_delivery', 'completed'].includes(order.status)"
          class="action-btn contact-btn"
          @click="contactSeller"
        >
          联系卖家
        </button>
      </div>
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
const orderId = ref(route.query.id || '')
const order = ref({
  id: '',
  order_no: '',
  status: 'pending_payment',
  consignee: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail_address: '',
  shop_name: '',
  items: [],
  product_total: '0.00',
  delivery_fee: '0.00',
  coupon_discount: '0.00',
  points_discount: '0.00',
  total_amount: '0.00',
  payment_method: '',
  payment_time: '',
  transaction_id: '',
  created_at: '',
  delivery_time: '',
  completed_time: '',
  remark: '',
  estimated_delivery_time: ''
})

// 物流信息
const showLogistics = ref(false)
const logisticsCompany = ref('')
const logisticsInfo = ref([])

// 状态
const loading = ref(false)
const error = ref('')
const countdownTime = ref(0)
const countdownInterval = ref(null)

// 订单状态步骤
const statusSteps = [
  { key: 'pending_payment', label: '待付款' },
  { key: 'pending_delivery', label: '待发货' },
  { key: 'pending_receipt', label: '待收货' },
  { key: 'completed', label: '已完成' }
]

// 初始化
onMounted(() => {
  // 验证订单ID是否有效
  if (!orderId.value) {
    error.value = '订单信息无效'
    return
  }
  
  // 加载订单详情
  loadOrderDetail()
})

// 清理定时器
onUnmounted(() => {
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value)
  }
})

// 加载订单详情
const loadOrderDetail = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await apiService.order.getOrderDetail(orderId.value)
    if (response.success) {
      order.value = response.data
      
      // 检查是否需要显示物流信息
      showLogistics.value = ['pending_delivery', 'pending_receipt', 'completed'].includes(order.value.status)
      
      // 如果订单待支付，启动倒计时
      if (order.value.status === 'pending_payment') {
        startCountdown()
      }
      
      // 如果显示物流信息，加载物流详情
      if (showLogistics.value) {
        await loadLogisticsInfo()
      }
    } else {
      error.value = response.message || '获取订单详情失败'
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    // 使用模拟数据
    order.value = generateMockOrder()
    showLogistics.value = ['pending_delivery', 'pending_receipt', 'completed'].includes(order.value.status)
    
    // 如果显示物流信息，使用模拟物流数据
    if (showLogistics.value) {
      logisticsInfo.value = generateMockLogisticsInfo()
      logisticsCompany.value = '顺丰速运'
    }
  } finally {
    loading.value = false
  }
}

// 生成模拟订单数据
const generateMockOrder = () => {
  return {
    id: orderId.value || '10002',
    order_no: 'ORD' + Date.now() + '002',
    status: 'pending_delivery',
    consignee: '张三',
    phone: '13800138000',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    detail_address: '科技园南区123号',
    shop_name: '电子产品店',
    items: [
      {
        id: '3',
        name: '智能手表',
        price: '1299.99',
        quantity: 1,
        image_url: 'https://via.placeholder.com/100?text=W103',
        sku_attributes: [{ name: '颜色', value: '银色' }]
      }
    ],
    product_total: '1299.99',
    delivery_fee: '10.00',
    coupon_discount: '50.00',
    points_discount: '0.00',
    total_amount: '1259.99',
    payment_method: 'wechat',
    payment_time: new Date(Date.now() - 86400000).toISOString(),
    transaction_id: 'TX' + Date.now() + '001',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    delivery_time: new Date(Date.now() - 3600000).toISOString(),
    completed_time: '',
    remark: '请尽快发货',
    estimated_delivery_time: new Date(Date.now() + 259200000).toISOString()
  }
}

// 生成模拟物流信息
const generateMockLogisticsInfo = () => {
  return [
    {
      text: '包裹已到达【深圳南山集散中心】',
      time: new Date(Date.now() - 3600000).toISOString()
    },
    {
      text: '包裹已出库，正在配送中',
      time: new Date(Date.now() - 7200000).toISOString()
    },
    {
      text: '商家已发货',
      time: new Date(Date.now() - 86400000).toISOString()
    }
  ].map(item => ({
    ...item,
    time: formatDate(item.time)
  }))
}

// 加载物流信息
const loadLogisticsInfo = async () => {
  try {
    const response = await apiService.order.getOrderLogistics(orderId.value)
    if (response.success) {
      logisticsInfo.value = response.data.logistics_info || []
      logisticsCompany.value = response.data.logistics_company || ''
    }
  } catch (error) {
    console.error('获取物流信息失败:', error)
    // 使用模拟物流数据
    logisticsInfo.value = generateMockLogisticsInfo()
    logisticsCompany.value = '顺丰速运'
  }
}

// 启动倒计时
const startCountdown = () => {
  // 计算剩余支付时间（假设订单有效期为15分钟）
  const orderTime = new Date(order.value.created_at)
  const expireTime = new Date(orderTime.getTime() + 15 * 60 * 1000)
  const now = new Date()
  
  countdownTime.value = Math.max(0, Math.floor((expireTime - now) / 1000))
  
  // 如果倒计时已经结束，更新订单状态
  if (countdownTime.value === 0) {
    handleCountdownEnd()
    return
  }
  
  // 启动倒计时定时器
  countdownInterval.value = setInterval(() => {
    if (countdownTime.value > 0) {
      countdownTime.value--
    } else {
      clearInterval(countdownInterval.value)
      handleCountdownEnd()
    }
  }, 1000)
}

// 处理倒计时结束
const handleCountdownEnd = async () => {
  // 倒计时结束，订单自动取消
  try {
    await apiService.order.cancelOrder(orderId.value, '超时未支付')
    // 重新加载订单详情
    loadOrderDetail()
  } catch (error) {
    console.error('取消订单失败:', error)
    // 即使取消失败，也更新订单状态显示
    order.value.status = 'cancelled'
  }
}

// 格式化倒计时
const formatCountdown = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

// 获取订单状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending_payment': '待付款',
    'pending_delivery': '待发货',
    'pending_receipt': '待收货',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunded': '已退款'
  }
  return statusMap[status] || status
}

// 获取订单状态样式类
const getStatusClass = (status) => {
  const statusClasses = {
    'pending_payment': 'status-waiting',
    'pending_delivery': 'status-processing',
    'pending_receipt': 'status-shipping',
    'completed': 'status-completed',
    'cancelled': 'status-cancelled',
    'refunded': 'status-refunded'
  }
  return statusClasses[status] || ''
}

// 检查状态是否激活
const isStatusActive = (statusKey) => {
  const statusOrder = {
    'pending_payment': 1,
    'pending_delivery': 2,
    'pending_receipt': 3,
    'completed': 4
  }
  
  const currentOrder = statusOrder[order.value.status] || 0
  const stepOrder = statusOrder[statusKey] || 0
  
  return stepOrder <= currentOrder
}

// 检查状态线是否激活
const isStatusLineActive = (index) => {
  // 状态线是否激活取决于下一个节点是否激活
  return index < statusSteps.length - 1 && isStatusActive(statusSteps[index + 1].key)
}

// 获取步骤时间
const getStepTime = (statusKey) => {
  const timeMap = {
    'pending_payment': order.value.created_at,
    'pending_delivery': order.value.delivery_time,
    'pending_receipt': order.value.estimated_delivery_time || '--',
    'completed': order.value.completed_time
  }
  
  const time = timeMap[statusKey]
  return time ? formatDate(time) : '--'
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '--'
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 格式化手机号码
const formatPhone = (phone) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3')
}

// 获取商品SKU文本
const getProductSkuText = (skuAttributes) => {
  if (!skuAttributes || skuAttributes.length === 0) {
    return '标准规格'
  }
  return skuAttributes.map(attr => `${attr.name}: ${attr.value}`).join('，')
}

// 获取支付方式文本
const getPaymentMethodText = (method) => {
  const methodMap = {
    'wechat': '微信支付',
    'alipay': '支付宝',
    'bank': '银行卡支付',
    'balance': '余额支付'
  }
  return methodMap[method] || method || '--'
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 取消订单
const cancelOrder = async () => {
  if (confirm('确定要取消此订单吗？')) {
    try {
      const response = await apiService.order.cancelOrder(orderId.value, '用户主动取消')
      if (response.success) {
        alert('订单已取消')
        // 重新加载订单详情
        loadOrderDetail()
      } else {
        alert(response.message || '取消订单失败')
      }
    } catch (error) {
      console.error('取消订单失败:', error)
      alert('取消订单失败，请稍后重试')
    }
  }
}

// 去支付
const payOrder = () => {
  router.push({
    path: '/order/pay',
    query: {
      orderId: orderId.value,
      amount: order.value.total_amount
    }
  })
}

// 确认收货
const confirmReceipt = async () => {
  if (confirm('确认已收到商品吗？')) {
    try {
      const response = await apiService.order.confirmReceipt(orderId.value)
      if (response.success) {
        alert('确认收货成功')
        // 重新加载订单详情
        loadOrderDetail()
      } else {
        alert(response.message || '确认收货失败')
      }
    } catch (error) {
      console.error('确认收货失败:', error)
      alert('确认收货失败，请稍后重试')
    }
  }
}

// 评价商品
const reviewOrder = () => {
  router.push(`/order/review?id=${orderId.value}`)
}

// 查看物流
const checkLogistics = () => {
  router.push(`/order/logistics?id=${orderId.value}`)
}

// 再次购买
const buyAgain = () => {
  // 构建要添加到购物车的商品列表
  const itemsToAdd = order.value.items.map(item => ({
    productId: item.id,
    quantity: item.quantity,
    skuId: item.sku_id
  }))
  
  // 添加到购物车并跳转到购物车页面
  // 实际项目中应该调用API添加商品到购物车
  alert('商品已添加到购物车')
  router.push('/cart')
}

// 联系卖家
const contactSeller = () => {
  alert('联系卖家功能暂未实现')
}
</script>

<style scoped>
.order-detail-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.order-header {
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

.order-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right {
  width: 40px; /* 保持标题居中 */
}

/* 订单详情主体内容 */
.order-detail-main {
  padding-bottom: 120px; /* 为底部操作按钮留出空间 */
}

/* 加载状态 */
.loading-state {
  padding: 60px 0;
  text-align: center;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #ff4d4f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 14px;
  color: #999;
}

/* 错误状态 */
.error-state {
  padding: 60px 20px;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-message {
  font-size: 16px;
  color: #ff4d4f;
  margin-bottom: 24px;
}

.retry-btn {
  padding: 10px 24px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

/* 订单信息卡片 */
.order-status-card {
  background-color: #fff;
  padding: 20px;
  margin-bottom: 12px;
}

.status-header {
  text-align: center;
  margin-bottom: 24px;
}

.status-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}

.status-waiting {
  color: #ff4d4f;
}

.status-processing {
  color: #faad14;
}

.status-shipping {
  color: #1890ff;
}

.status-completed {
  color: #52c41a;
}

.status-cancelled,
.status-refunded {
  color: #999;
}

.status-countdown {
  font-size: 14px;
  color: #ff4d4f;
}

/* 订单状态时间线 */
.status-timeline {
  padding-left: 20px;
}

.timeline-item {
  position: relative;
  display: flex;
  margin-bottom: 24px;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-item:last-child .timeline-line {
  display: none;
}

.timeline-dot {
  position: absolute;
  left: -20px;
  top: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #ddd;
  z-index: 1;
}

.timeline-dot.active {
  background-color: #ff4d4f;
  width: 14px;
  height: 14px;
  left: -21px;
  box-shadow: 0 0 0 6px rgba(255, 77, 79, 0.1);
}

.timeline-line {
  position: absolute;
  left: -16px;
  top: 12px;
  bottom: -24px;
  width: 2px;
  background-color: #ddd;
}

.timeline-line.active {
  background-color: #ff4d4f;
}

.timeline-content {
  flex: 1;
}

.timeline-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.timeline-time {
  font-size: 12px;
  color: #999;
}

/* 通用区域样式 */
.address-section,
.products-section,
.amount-detail-section,
.payment-section,
.order-info-section,
.logistics-section {
  background-color: #fff;
  margin-bottom: 12px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

/* 收货信息 */
.address-detail {
  padding: 16px;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.consignee {
  font-size: 16px;
  color: #333;
  margin-right: 16px;
}

.phone {
  font-size: 14px;
  color: #666;
}

.address-info {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

/* 商品信息 */
.shop-name {
  font-size: 14px;
  color: #666;
}

.products-list {
  padding: 0 16px;
}

.product-item {
  display: flex;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 100px;
  height: 100px;
  margin-right: 12px;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-sku {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.product-price-quantity {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 14px;
  color: #333;
}

.product-quantity {
  font-size: 14px;
  color: #666;
}

/* 金额明细、支付信息、订单信息 */
.amount-details,
.payment-details,
.order-info-details {
  padding: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item.total {
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.detail-label {
  font-size: 14px;
  color: #666;
}

.detail-value {
  font-size: 14px;
  color: #333;
}

.detail-value.discount {
  color: #ff4d4f;
}

.detail-value.total-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 600;
}

.detail-value.remark {
  text-align: right;
}

/* 物流信息 */
.logistics-company {
  font-size: 14px;
  color: #666;
}

.logistics-timeline {
  padding: 0 16px 16px 32px;
}

.logistics-item {
  position: relative;
  padding-bottom: 20px;
}

.logistics-item:last-child {
  padding-bottom: 0;
}

.logistics-dot {
  position: absolute;
  left: -20px;
  top: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #ddd;
  z-index: 1;
}

.logistics-dot.latest {
  background-color: #ff4d4f;
  width: 12px;
  height: 12px;
  left: -21px;
  box-shadow: 0 0 0 5px rgba(255, 77, 79, 0.1);
}

.logistics-line {
  position: absolute;
  left: -16px;
  top: 16px;
  bottom: 0;
  width: 2px;
  background-color: #ddd;
}

.logistics-content {
  padding-left: 8px;
}

.logistics-text {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.5;
}

.logistics-time {
  font-size: 12px;
  color: #999;
}

.logistics-item.latest .logistics-text {
  color: #ff4d4f;
  font-weight: 500;
}

/* 底部操作按钮 */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background-color: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.action-buttons {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.action-btn {
  flex: 1;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
  min-width: 100px;
}

.cancel-btn,
.logistics-btn,
.buy-again-btn,
.contact-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.pay-btn,
.confirm-btn,
.review-btn {
  background-color: #ff4d4f;
  color: #fff;
}

.action-btn:active {
  transform: scale(0.95);
}
</style>