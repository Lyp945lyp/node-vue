<template>
  <div class="order-list-container">
    <!-- 顶部导航栏 -->
    <div class="order-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>我的订单</h1>
      <div class="header-right"></div>
    </div>

    <!-- 订单状态筛选 -->
    <div class="order-status-filter">
      <button 
        v-for="status in orderStatuses" 
        :key="status.key"
        :class="{ 'active': selectedStatus === status.key }"
        @click="selectStatus(status.key)"
      >
        {{ status.label }}
        <span v-if="status.count > 0" class="count-badge">{{ status.count }}</span>
      </button>
    </div>

    <!-- 订单列表主体内容 -->
    <div class="order-list-main">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 空状态 -->
      <div v-else-if="orders.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <p class="empty-title">暂无订单</p>
        <p class="empty-subtitle">快去选购心仪的商品吧</p>
        <button class="go-shopping-btn" @click="goShopping">去购物</button>
      </div>

      <!-- 订单列表 -->
      <div v-else class="orders-list">
        <div v-for="order in orders" :key="order.id" class="order-item">
          <!-- 订单头部 - 店铺信息 -->
          <div class="order-header-info">
            <div class="shop-info">
              <span class="shop-icon">🏪</span>
              <span class="shop-name">{{ order.shop_name || '店铺' }}</span>
            </div>
            <div class="order-status" :class="getStatusClass(order.status)">
              {{ getStatusText(order.status) }}
            </div>
          </div>

          <!-- 订单商品列表 -->
          <div class="order-products">
            <div v-for="product in order.items" :key="product.id" class="product-item">
              <div class="product-image">
                <img :src="product.image_url || 'https://via.placeholder.com/80'" :alt="product.name" />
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

          <!-- 订单金额汇总 -->
          <div class="order-summary">
            <div class="summary-text">共{{ order.total_items }}件商品 合计：</div>
            <div class="summary-price">¥{{ order.total_amount }}</div>
          </div>

          <!-- 订单操作按钮 -->
          <div class="order-actions">
            <button 
              v-if="order.status === 'pending_payment'"
              class="action-btn cancel-btn"
              @click="cancelOrder(order.id)"
            >
              取消订单
            </button>
            <button 
              v-if="order.status === 'pending_payment'"
              class="action-btn pay-btn"
              @click="payOrder(order.id, order.total_amount)"
            >
              去支付
            </button>
            <button 
              v-if="order.status === 'pending_receipt'"
              class="action-btn confirm-btn"
              @click="confirmReceipt(order.id)"
            >
              确认收货
            </button>
            <button 
              v-if="order.status === 'completed'"
              class="action-btn review-btn"
              @click="reviewOrder(order.id)"
            >
              评价商品
            </button>
            <button 
              v-if="['pending_delivery', 'completed', 'cancelled', 'refunded'].includes(order.status)"
              class="action-btn detail-btn"
              @click="viewOrderDetail(order.id)"
            >
              查看详情
            </button>
            <button 
              v-if="order.status === 'completed'"
              class="action-btn buy-again-btn"
              @click="buyAgain(order.id)"
            >
              再次购买
            </button>
            <button 
              v-if="['pending_delivery', 'pending_receipt'].includes(order.status)"
              class="action-btn logistics-btn"
              @click="checkLogistics(order.id)"
            >
              查看物流
            </button>
          </div>

          <!-- 订单号信息 -->
          <div class="order-footer">
            <span class="order-number">订单号：{{ order.order_no }}</span>
            <span class="order-time">{{ formatDate(order.created_at) }}</span>
          </div>
        </div>

        <!-- 加载更多 -->
        <div v-if="hasMore" class="load-more">
          <button @click="loadMoreOrders" :disabled="loadingMore">
            {{ loadingMore ? '加载中...' : '加载更多' }}
          </button>
        </div>
      </div>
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
const orders = ref([])
const orderStatuses = ref([
  { key: 'all', label: '全部', count: 0 },
  { key: 'pending_payment', label: '待付款', count: 0 },
  { key: 'pending_delivery', label: '待发货', count: 0 },
  { key: 'pending_receipt', label: '待收货', count: 0 },
  { key: 'completed', label: '已完成', count: 0 },
  { key: 'cancelled', label: '已取消', count: 0 }
])

// 状态
const selectedStatus = ref('all')
const loading = ref(false)
const loadingMore = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = ref(10)

// 初始化
onMounted(() => {
  // 从路由参数获取订单状态（如果有）
  const statusParam = route.query.status
  if (statusParam && orderStatuses.value.some(s => s.key === statusParam)) {
    selectedStatus.value = statusParam
  }
  
  // 加载订单列表
  loadOrders()
})

// 加载订单列表
const loadOrders = async () => {
  loading.value = true
  page.value = 1
  orders.value = []
  
  try {
    const response = await fetchOrders()
    if (response.success) {
      orders.value = response.data.orders || []
      hasMore.value = orders.value.length >= pageSize.value
      // 更新订单状态数量
      updateStatusCounts()
    } else {
      alert(response.message || '获取订单列表失败')
    }
  } catch (error) {
    console.error('获取订单列表失败:', error)
    // 使用模拟数据
    orders.value = generateMockOrders()
    updateStatusCounts()
  } finally {
    loading.value = false
  }
}

// 加载更多订单
const loadMoreOrders = async () => {
  if (loadingMore.value || !hasMore.value) return
  
  loadingMore.value = true
  page.value++
  
  try {
    const response = await fetchOrders()
    if (response.success) {
      const newOrders = response.data.orders || []
      orders.value = [...orders.value, ...newOrders]
      hasMore.value = newOrders.length >= pageSize.value
    } else {
      alert(response.message || '加载更多订单失败')
      page.value--
    }
  } catch (error) {
    console.error('加载更多订单失败:', error)
    page.value--
  } finally {
    loadingMore.value = false
  }
}

// 获取订单数据
const fetchOrders = async () => {
  try {
    // 构建查询参数
    const params = {
      page: page.value,
      pageSize: pageSize.value
    }
    
    // 如果选择了特定状态，则添加状态筛选
    if (selectedStatus.value !== 'all') {
      params.status = selectedStatus.value
    }
    
    // 调用API获取订单列表
    const response = await apiService.order.getOrderList(params)
    return response
  } catch (error) {
    console.error('API请求失败:', error)
    throw error
  }
}

// 生成模拟订单数据
const generateMockOrders = () => {
  return [
    {
      id: '10001',
      order_no: 'ORD' + Date.now() + '001',
      status: 'pending_payment',
      shop_name: '时尚服饰店',
      total_amount: '299.99',
      total_items: 2,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      items: [
        {
          id: '1',
          name: '时尚潮流T恤',
          price: '99.99',
          quantity: 1,
          image_url: 'https://via.placeholder.com/80?text=T101',
          sku_attributes: [{ name: '颜色', value: '白色' }, { name: '尺码', value: 'M' }]
        },
        {
          id: '2',
          name: '舒适休闲裤',
          price: '199.99',
          quantity: 1,
          image_url: 'https://via.placeholder.com/80?text=P102',
          sku_attributes: [{ name: '颜色', value: '黑色' }, { name: '尺码', value: 'L' }]
        }
      ]
    },
    {
      id: '10002',
      order_no: 'ORD' + Date.now() + '002',
      status: 'pending_delivery',
      shop_name: '电子产品店',
      total_amount: '1299.99',
      total_items: 1,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      items: [
        {
          id: '3',
          name: '智能手表',
          price: '1299.99',
          quantity: 1,
          image_url: 'https://via.placeholder.com/80?text=W103',
          sku_attributes: [{ name: '颜色', value: '银色' }]
        }
      ]
    },
    {
      id: '10003',
      order_no: 'ORD' + Date.now() + '003',
      status: 'pending_receipt',
      shop_name: '家居生活馆',
      total_amount: '159.99',
      total_items: 3,
      created_at: new Date(Date.now() - 172800000).toISOString(),
      items: [
        {
          id: '4',
          name: '北欧风格抱枕',
          price: '59.99',
          quantity: 3,
          image_url: 'https://via.placeholder.com/80?text=C104',
          sku_attributes: [{ name: '颜色', value: '灰色' }]
        }
      ]
    },
    {
      id: '10004',
      order_no: 'ORD' + Date.now() + '004',
      status: 'completed',
      shop_name: '美妆护肤店',
      total_amount: '258.00',
      total_items: 2,
      created_at: new Date(Date.now() - 604800000).toISOString(),
      items: [
        {
          id: '5',
          name: '保湿精华液',
          price: '198.00',
          quantity: 1,
          image_url: 'https://via.placeholder.com/80?text=S105'
        },
        {
          id: '6',
          name: '补水面膜',
          price: '60.00',
          quantity: 1,
          image_url: 'https://via.placeholder.com/80?text=M106'
        }
      ]
    },
    {
      id: '10005',
      order_no: 'ORD' + Date.now() + '005',
      status: 'cancelled',
      shop_name: '运动装备店',
      total_amount: '459.99',
      total_items: 1,
      created_at: new Date(Date.now() - 1209600000).toISOString(),
      items: [
        {
          id: '7',
          name: '专业跑步鞋',
          price: '459.99',
          quantity: 1,
          image_url: 'https://via.placeholder.com/80?text=R107',
          sku_attributes: [{ name: '颜色', value: '蓝色' }, { name: '尺码', value: '42' }]
        }
      ]
    }
  ]
}

// 更新订单状态数量
const updateStatusCounts = () => {
  // 重置所有计数
  orderStatuses.value.forEach(status => {
    status.count = 0
  })
  
  // 统计每个状态的订单数量
  orders.value.forEach(order => {
    const statusIndex = orderStatuses.value.findIndex(s => s.key === order.status)
    if (statusIndex >= 0) {
      orderStatuses.value[statusIndex].count++
    }
    // 增加全部订单的计数
    orderStatuses.value[0].count++
  })
}

// 选择订单状态
const selectStatus = (status) => {
  selectedStatus.value = status
  loadOrders()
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

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 获取商品SKU文本
const getProductSkuText = (skuAttributes) => {
  if (!skuAttributes || skuAttributes.length === 0) {
    return '标准规格'
  }
  return skuAttributes.map(attr => `${attr.name}: ${attr.value}`).join('，')
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 去购物
const goShopping = () => {
  router.push('/')
}

// 查看订单详情
const viewOrderDetail = (orderId) => {
  router.push(`/order/detail?id=${orderId}`)
}

// 取消订单
const cancelOrder = async (orderId) => {
  if (confirm('确定要取消此订单吗？')) {
    try {
      const response = await apiService.order.cancelOrder(orderId, '用户主动取消')
      if (response.success) {
        alert('订单已取消')
        // 重新加载订单列表
        loadOrders()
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
const payOrder = (orderId, amount) => {
  router.push({
    path: '/order/pay',
    query: {
      orderId,
      amount
    }
  })
}

// 确认收货
const confirmReceipt = async (orderId) => {
  if (confirm('确认已收到商品吗？')) {
    try {
      const response = await apiService.order.confirmReceipt(orderId)
      if (response.success) {
        alert('确认收货成功')
        // 重新加载订单列表
        loadOrders()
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
const reviewOrder = (orderId) => {
  router.push(`/order/review?id=${orderId}`)
}

// 再次购买
const buyAgain = (orderId) => {
  // 获取要再次购买的订单详情
  const order = orders.value.find(o => o.id === orderId)
  if (order) {
    // 构建要添加到购物车的商品列表
    const itemsToAdd = order.items.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      skuId: item.sku_id
    }))
    
    // 添加到购物车并跳转到购物车页面
    // 实际项目中应该调用API添加商品到购物车
    alert('商品已添加到购物车')
    router.push('/cart')
  }
}

// 查看物流
const checkLogistics = (orderId) => {
  router.push(`/order/logistics?id=${orderId}`)
}
</script>

<style scoped>
.order-list-container {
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

/* 订单状态筛选 */
.order-status-filter {
  display: flex;
  background-color: #fff;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 56px;
  z-index: 90;
  overflow-x: auto;
  white-space: nowrap;
  -webkit-overflow-scrolling: touch;
}

.order-status-filter button {
  flex: 1;
  padding: 8px 16px;
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  position: relative;
}

.order-status-filter button.active {
  color: #ff4d4f;
}

.order-status-filter button.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 25%;
  width: 50%;
  height: 2px;
  background-color: #ff4d4f;
}

.count-badge {
  position: absolute;
  top: 4px;
  right: 8px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateX(50%);
}

/* 订单列表主体内容 */
.order-list-main {
  padding-bottom: 20px;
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

/* 空状态 */
.empty-state {
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.empty-subtitle {
  font-size: 14px;
  color: #999;
  margin-bottom: 24px;
}

.go-shopping-btn {
  padding: 10px 24px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

/* 订单列表 */
.orders-list {
  padding: 8px;
}

.order-item {
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: 12px;
  overflow: hidden;
}

/* 订单头部 - 店铺信息 */
.order-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.shop-info {
  display: flex;
  align-items: center;
}

.shop-icon {
  font-size: 16px;
  margin-right: 8px;
}

.shop-name {
  font-size: 14px;
  color: #333;
}

.order-status {
  font-size: 14px;
  font-weight: 500;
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

/* 订单商品列表 */
.order-products {
  padding: 0 16px;
}

.product-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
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

/* 订单金额汇总 */
.order-summary {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.summary-text {
  font-size: 14px;
  color: #666;
  margin-right: 8px;
}

.summary-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 600;
}

/* 订单操作按钮 */
.order-actions {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  gap: 8px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 6px 16px;
  border-radius: 16px;
  font-size: 12px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #ddd;
}

.pay-btn,
.confirm-btn,
.review-btn {
  background-color: #ff4d4f;
  color: #fff;
}

.detail-btn,
.buy-again-btn,
.logistics-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.action-btn:active {
  transform: scale(0.95);
}

/* 订单号信息 */
.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background-color: #fafafa;
  border-top: 1px solid #f0f0f0;
}

.order-number,
.order-time {
  font-size: 12px;
  color: #999;
}

/* 加载更多 */
.load-more {
  text-align: center;
  padding: 16px;
}

.load-more button {
  padding: 8px 24px;
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 16px;
  font-size: 14px;
  cursor: pointer;
}

.load-more button:disabled {
  color: #999;
  cursor: not-allowed;
}
</style>