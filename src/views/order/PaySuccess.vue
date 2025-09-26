<template>
  <div class="pay-success-container">
    <!-- 顶部导航栏 -->
    <div class="pay-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>支付结果</h1>
      <div class="header-right"></div>
    </div>

    <!-- 支付成功主体内容 -->
    <div class="pay-success-main">
      <!-- 成功图标和提示 -->
      <div class="success-icon-container">
        <div class="success-icon">✓</div>
        <div class="success-title">支付成功</div>
        <div class="success-subtitle">您的订单已支付成功，我们将尽快为您发货</div>
      </div>

      <!-- 订单信息 -->
      <div class="order-info-section">
        <div class="info-item">
          <span class="info-label">订单编号：</span>
          <span class="info-value">{{ orderId }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">支付金额：</span>
          <span class="info-value amount">¥{{ orderAmount.toFixed(2) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">支付时间：</span>
          <span class="info-value">{{ paymentTime }}</span>
        </div>
      </div>

      <!-- 订单状态 -->
      <div class="order-status-section">
        <div class="status-header">
          <span class="status-title">订单状态</span>
          <span class="status-value">待发货</span>
        </div>
        <div class="status-timeline">
          <div class="timeline-item active">
            <div class="timeline-dot active"></div>
            <div class="timeline-line"></div>
            <div class="timeline-content">
              <div class="timeline-title">订单已支付</div>
              <div class="timeline-time">{{ paymentTime }}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-line"></div>
            <div class="timeline-content">
              <div class="timeline-title">商品已发货</div>
              <div class="timeline-time">--</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <div class="timeline-title">订单已完成</div>
              <div class="timeline-time">--</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 推荐商品 -->
      <div class="recommended-section">
        <div class="section-header">
          <h2>为您推荐</h2>
          <button class="more-btn" @click="viewMoreRecommendations">
            查看更多 <span class="arrow-icon">→</span>
          </button>
        </div>
        
        <div class="recommended-products" v-if="recommendedProducts.length > 0">
          <div v-for="product in recommendedProducts" :key="product.id" class="product-item">
            <div class="product-image">
              <img :src="product.image_url || 'https://via.placeholder.com/120'" :alt="product.name" />
            </div>
            <div class="product-name">{{ product.name }}</div>
            <div class="product-price">¥{{ product.price }}</div>
          </div>
        </div>
        
        <div v-else class="no-recommendations">
          <p>暂无推荐商品</p>
        </div>
      </div>
    </div>

    <!-- 底部操作按钮 -->
    <div class="bottom-actions">
      <button class="view-order-btn" @click="viewOrderDetail">
        查看订单
      </button>
      <button class="continue-shopping-btn" @click="continueShopping">
        继续购物
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()
const route = useRoute()

// 订单数据
const orderId = ref(route.query.orderId || '')
const orderAmount = ref(parseFloat(route.query.amount) || 0)
const paymentTime = ref('')

// 推荐商品
const recommendedProducts = ref([])

// 加载状态
const loading = ref(false)

// 初始化
onMounted(() => {
  // 设置当前支付时间
  paymentTime.value = formatCurrentTime()
  
  // 验证订单ID是否有效
  if (!orderId.value) {
    alert('订单信息无效')
    router.push('/')
    return
  }
  
  // 获取订单详情（可选）
  // fetchOrderDetail()
  
  // 获取推荐商品
  fetchRecommendedProducts()
})

// 格式化当前时间
const formatCurrentTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 获取订单详情
const fetchOrderDetail = async () => {
  try {
    const response = await apiService.order.getOrderDetail(orderId.value)
    if (response.success) {
      const order = response.data
      // 更新订单信息
      orderAmount.value = parseFloat(order.total_amount)
      // 格式化支付时间
      if (order.payment_time) {
        paymentTime.value = formatDate(order.payment_time)
      }
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    // 失败不影响页面显示
  }
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 获取推荐商品
const fetchRecommendedProducts = async () => {
  try {
    const response = await apiService.product.getRecommendedProducts(4)
    if (response.success) {
      recommendedProducts.value = response.data
    }
  } catch (error) {
    console.error('获取推荐商品失败:', error)
    // 模拟推荐商品数据
    recommendedProducts.value = generateMockRecommendations()
  }
}

// 生成模拟推荐商品数据
const generateMockRecommendations = () => {
  return [
    {
      id: 101,
      name: '时尚潮流T恤',
      price: 99.99,
      image_url: 'https://via.placeholder.com/120?text=T101'
    },
    {
      id: 102,
      name: '舒适休闲裤',
      price: 159.99,
      image_url: 'https://via.placeholder.com/120?text=P102'
    },
    {
      id: 103,
      name: '经典运动鞋',
      price: 299.99,
      image_url: 'https://via.placeholder.com/120?text=S103'
    },
    {
      id: 104,
      name: '简约背包',
      price: 129.99,
      image_url: 'https://via.placeholder.com/120?text=B104'
    }
  ]
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 查看订单详情
const viewOrderDetail = () => {
  router.push(`/order/detail?id=${orderId.value}`)
}

// 继续购物
const continueShopping = () => {
  router.push('/')
}

// 查看更多推荐
const viewMoreRecommendations = () => {
  router.push('/products')
}
</script>

<style scoped>
.pay-success-container {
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

/* 支付成功主体内容 */
.pay-success-main {
  padding-bottom: 120px; /* 为底部操作按钮留出空间 */
}

/* 成功图标和提示 */
.success-icon-container {
  text-align: center;
  padding: 40px 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.success-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #f6ffed;
  color: #52c41a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: bold;
  margin: 0 auto 20px;
}

.success-title {
  font-size: 24px;
  color: #333;
  font-weight: 600;
  margin-bottom: 12px;
}

.success-subtitle {
  font-size: 14px;
  color: #666;
}

/* 订单信息 */
.order-info-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 14px;
  color: #666;
}

.info-value {
  font-size: 14px;
  color: #333;
}

.info-value.amount {
  font-size: 18px;
  color: #ff4d4f;
  font-weight: 600;
}

/* 订单状态 */
.order-status-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.status-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.status-value {
  font-size: 14px;
  color: #ff4d4f;
}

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

.timeline-item.active .timeline-title {
  color: #ff4d4f;
  font-weight: 500;
}

/* 推荐商品 */
.recommended-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.more-btn {
  background: none;
  border: none;
  color: #999;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.arrow-icon {
  font-size: 12px;
  margin-left: 4px;
}

.recommended-products {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.product-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.product-image {
  width: 100%;
  aspect-ratio: 1;
  margin-bottom: 8px;
  overflow: hidden;
  border-radius: 4px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-name {
  font-size: 12px;
  color: #333;
  text-align: center;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
  height: 32px;
}

.product-price {
  font-size: 14px;
  color: #ff4d4f;
  font-weight: 500;
}

.no-recommendations {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 14px;
}

/* 底部操作按钮 */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  padding: 16px;
  background-color: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
  gap: 12px;
}

.view-order-btn,
.continue-shopping-btn {
  flex: 1;
  padding: 12px 24px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

.view-order-btn {
  background-color: #ff4d4f;
  color: #fff;
}

.continue-shopping-btn {
  background-color: #fff;
  color: #ff4d4f;
  border: 1px solid #ff4d4f;
}
</style>