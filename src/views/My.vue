<template>
  <div class="my-container">
    <!-- 顶部导航栏 -->
    <div class="my-header">
      <h1>个人中心</h1>
      <button class="settings-button" @click="navigateToSettings">
        <span class="settings-icon">⚙️</span>
      </button>
    </div>

    <!-- 用户信息卡片 -->
    <div class="user-card" @click="navigateToUserInfo">
      <div class="user-avatar">
        <img v-if="userInfo.avatar" :src="userInfo.avatar" alt="用户头像" />
        <div v-else class="default-avatar">
          <span>{{ getUserInitial() }}</span>
        </div>
      </div>
      
      <div class="user-info">
        <div class="user-name-row">
          <h2 class="user-name">{{ userInfo.name || '登录/注册' }}</h2>
          <span v-if="userInfo.is_vip" class="vip-badge">VIP</span>
        </div>
        <p class="user-id">ID: {{ userInfo.id || '未登录' }}</p>
      </div>
      
      <div class="arrow-icon">
        <span>→</span>
      </div>
    </div>

    <!-- 会员信息 (如果已登录) -->
    <div v-if="isLoggedIn" class="member-section">
      <div class="member-progress">
        <div class="progress-info">
          <span class="current-level">当前等级: {{ userInfo.member_level || '普通会员' }}</span>
          <span class="next-level">距离下一等级: {{ userInfo.points_needed_for_next_level || 0 }}积分</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: userInfo.member_progress + '%' }"></div>
        </div>
        <div class="member-stats">
          <div class="stat-item">
            <span class="stat-value">{{ userInfo.total_points || 0 }}</span>
            <span class="stat-label">积分</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ userInfo.coupons_count || 0 }}</span>
            <span class="stat-label">优惠券</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ userInfo.favorites_count || 0 }}</span>
            <span class="stat-label">收藏</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单状态卡片 -->
    <div class="orders-status-card">
      <div class="card-header">
        <h2>我的订单</h2>
        <button class="view-all-btn" @click="navigateToOrderList">
          全部订单 <span>→</span>
        </button>
      </div>
      
      <div class="order-status-items">
        <div class="status-item" @click="navigateToOrderList('pending_payment')">
          <div class="status-icon">
            <span class="icon-text">💰</span>
            <span v-if="orderStats.pending_payment > 0" class="badge">{{ orderStats.pending_payment }}</span>
          </div>
          <span class="status-text">待付款</span>
        </div>
        <div class="status-item" @click="navigateToOrderList('pending_delivery')">
          <div class="status-icon">
            <span class="icon-text">🚚</span>
            <span v-if="orderStats.pending_delivery > 0" class="badge">{{ orderStats.pending_delivery }}</span>
          </div>
          <span class="status-text">待发货</span>
        </div>
        <div class="status-item" @click="navigateToOrderList('pending_receipt')">
          <div class="status-icon">
            <span class="icon-text">📦</span>
            <span v-if="orderStats.pending_receipt > 0" class="badge">{{ orderStats.pending_receipt }}</span>
          </div>
          <span class="status-text">待收货</span>
        </div>
        <div class="status-item" @click="navigateToOrderList('pending_review')">
          <div class="status-icon">
            <span class="icon-text">⭐</span>
            <span v-if="orderStats.pending_review > 0" class="badge">{{ orderStats.pending_review }}</span>
          </div>
          <span class="status-text">待评价</span>
        </div>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-access">
      <div class="access-item" @click="navigateToCoupons">
        <div class="access-icon">
          <span>🎫</span>
        </div>
        <span class="access-text">优惠券</span>
      </div>
      <div class="access-item" @click="navigateToFavorites">
        <div class="access-icon">
          <span>❤</span>
        </div>
        <span class="access-text">我的收藏</span>
      </div>
      <div class="access-item" @click="navigateToAddress">
        <div class="access-icon">
          <span>🏠</span>
        </div>
        <span class="access-text">收货地址</span>
      </div>
      <div class="access-item" @click="navigateToCustomerService">
        <div class="access-icon">
          <span>💬</span>
        </div>
        <span class="access-text">客服中心</span>
      </div>
    </div>

    <!-- 功能列表 -->
    <div class="features-list">
      <div class="feature-section">
        <div class="feature-item" @click="navigateToPointsCenter">
          <span class="feature-icon">🎯</span>
          <span class="feature-text">积分中心</span>
          <span class="feature-arrow">→</span>
        </div>
        <div class="feature-item" @click="navigateToAfterSale">
          <span class="feature-icon">🔄</span>
          <span class="feature-text">退换货</span>
          <span class="feature-arrow">→</span>
        </div>
        <div class="feature-item" @click="navigateToGiftCards">
          <span class="feature-icon">💳</span>
          <span class="feature-text">礼品卡</span>
          <span class="feature-arrow">→</span>
        </div>
      </div>
      
      <div class="feature-section">
        <div class="feature-item" @click="navigateToFeedback">
          <span class="feature-icon">📝</span>
          <span class="feature-text">意见反馈</span>
          <span class="feature-arrow">→</span>
        </div>
        <div class="feature-item" @click="navigateToHelpCenter">
          <span class="feature-icon">❓</span>
          <span class="feature-text">帮助中心</span>
          <span class="feature-arrow">→</span>
        </div>
        <div class="feature-item" @click="navigateToAbout">
          <span class="feature-icon">ℹ️</span>
          <span class="feature-text">关于我们</span>
          <span class="feature-arrow">→</span>
        </div>
      </div>
    </div>

    <!-- 退出登录按钮 (如果已登录) -->
    <div v-if="isLoggedIn" class="logout-section">
      <button class="logout-btn" @click="handleLogout">
        退出登录
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../services/apiService.js'

const router = useRouter()

// 用户信息
const userInfo = ref({
  id: '',
  name: '',
  avatar: '',
  is_vip: false,
  member_level: '普通会员',
  member_progress: 0,
  points_needed_for_next_level: 0,
  total_points: 0,
  coupons_count: 0,
  favorites_count: 0
})

// 订单状态统计
const orderStats = ref({
  pending_payment: 0,
  pending_delivery: 0,
  pending_receipt: 0,
  pending_review: 0
})

// 是否已登录
const isLoggedIn = computed(() => !!userInfo.value.id)

// 初始化
onMounted(() => {
  loadUserInfo()
  loadOrderStats()
})

// 加载用户信息
const loadUserInfo = async () => {
  try {
    const response = await apiService.user.getUserInfo()
    if (response.success) {
      userInfo.value = response.data
    } else {
      // 使用模拟数据
      userInfo.value = generateMockUserInfo()
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
    // 使用模拟数据
    userInfo.value = generateMockUserInfo()
  }
}

// 生成模拟用户信息
const generateMockUserInfo = () => {
  return {
    id: '10086',
    name: '示例用户',
    avatar: '',
    is_vip: true,
    member_level: '白金会员',
    member_progress: 75,
    points_needed_for_next_level: 250,
    total_points: 750,
    coupons_count: 3,
    favorites_count: 8
  }
}

// 加载订单状态统计
const loadOrderStats = async () => {
  try {
    const response = await apiService.order.getOrderStats()
    if (response.success) {
      orderStats.value = response.data
    } else {
      // 使用模拟数据
      orderStats.value = {
        pending_payment: 1,
        pending_delivery: 2,
        pending_receipt: 0,
        pending_review: 3
      }
    }
  } catch (error) {
    console.error('获取订单统计失败:', error)
    // 使用模拟数据
    orderStats.value = {
      pending_payment: 1,
      pending_delivery: 2,
      pending_receipt: 0,
      pending_review: 3
    }
  }
}

// 获取用户姓氏首字母
const getUserInitial = () => {
  if (!userInfo.value.name) return '游客'
  return userInfo.value.name.charAt(0)
}

// 导航到用户信息页面
const navigateToUserInfo = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/profile')
  }
}

// 导航到订单列表
const navigateToOrderList = (status = '') => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
    return
  }
  
  if (status) {
    router.push({ path: '/order/list', query: { status } })
  } else {
    router.push('/order/list')
  }
}

// 导航到优惠券页面
const navigateToCoupons = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/coupons')
  }
}

// 导航到我的收藏
const navigateToFavorites = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/favorites')
  }
}

// 导航到收货地址
const navigateToAddress = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/address')
  }
}

// 导航到客服中心
const navigateToCustomerService = () => {
  router.push('/customer-service')
}

// 导航到积分中心
const navigateToPointsCenter = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/points')
  }
}

// 导航到售后服务
const navigateToAfterSale = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/after-sale')
  }
}

// 导航到礼品卡
const navigateToGiftCards = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/gift-cards')
  }
}

// 导航到意见反馈
const navigateToFeedback = () => {
  router.push('/feedback')
}

// 导航到帮助中心
const navigateToHelpCenter = () => {
  router.push('/help-center')
}

// 导航到关于我们
const navigateToAbout = () => {
  router.push('/about')
}

// 导航到设置
const navigateToSettings = () => {
  if (!isLoggedIn.value) {
    router.push('/auth/login')
  } else {
    router.push('/user/settings')
  }
}

// 处理退出登录
const handleLogout = async () => {
  if (confirm('确定要退出登录吗？')) {
    try {
      const response = await apiService.auth.logout()
      if (response.success) {
        // 清除用户信息
        userInfo.value = {
          id: '',
          name: '',
          avatar: '',
          is_vip: false,
          member_level: '普通会员',
          member_progress: 0,
          points_needed_for_next_level: 0,
          total_points: 0,
          coupons_count: 0,
          favorites_count: 0
        }
        
        // 清除订单统计
        orderStats.value = {
          pending_payment: 0,
          pending_delivery: 0,
          pending_receipt: 0,
          pending_review: 0
        }
        
        // 跳转到首页
        router.push('/')
      } else {
        alert(response.message || '退出登录失败')
      }
    } catch (error) {
      console.error('退出登录失败:', error)
      // 即使接口失败，也清除本地用户信息
      userInfo.value = {
        id: '',
        name: '',
        avatar: '',
        is_vip: false,
        member_level: '普通会员',
        member_progress: 0,
        points_needed_for_next_level: 0,
        total_points: 0,
        coupons_count: 0,
        favorites_count: 0
      }
      
      orderStats.value = {
        pending_payment: 0,
        pending_delivery: 0,
        pending_receipt: 0,
        pending_review: 0
      }
      
      router.push('/')
    }
  }
}
</script>

<style scoped>
.my-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20px;
}

/* 顶部导航栏 */
.my-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
}

.my-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.settings-button {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  color: #666;
}

/* 用户信息卡片 */
.user-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background-color: #fff;
  margin-bottom: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-card:active {
  background-color: #f9f9f9;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 16px;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  background-color: #ff4d4f;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 24px;
  font-weight: bold;
}

.user-info {
  flex: 1;
}

.user-name-row {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.user-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-right: 8px;
}

.vip-badge {
  padding: 2px 6px;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
}

.user-id {
  font-size: 14px;
  color: #999;
}

.arrow-icon {
  color: #ddd;
  font-size: 16px;
}

/* 会员信息 */
.member-section {
  background-color: #fff;
  margin-bottom: 12px;
  padding: 20px;
}

.member-progress {
  text-align: center;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.current-level,
.next-level {
  font-size: 14px;
  color: #666;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 16px;
}

.progress-fill {
  height: 100%;
  background-color: #ff4d4f;
  transition: width 0.3s ease;
}

.member-stats {
  display: flex;
  justify-content: space-around;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

/* 订单状态卡片 */
.orders-status-card {
  background-color: #fff;
  margin-bottom: 12px;
  padding: 16px 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.view-all-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #999;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.view-all-btn span:last-child {
  margin-left: 4px;
}

.order-status-items {
  display: flex;
  justify-content: space-around;
  padding-top: 16px;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 12px 0;
}

.status-icon {
  position: relative;
  margin-bottom: 8px;
}

.icon-text {
  font-size: 24px;
}

.badge {
  position: absolute;
  top: -8px;
  right: -8px;
  min-width: 16px;
  height: 16px;
  padding: 0 6px;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 12px;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.status-text {
  font-size: 14px;
  color: #666;
}

/* 快捷入口 */
.quick-access {
  display: flex;
  justify-content: space-around;
  background-color: #fff;
  margin-bottom: 12px;
  padding: 24px 0;
}

.access-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.access-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #f5f5f5;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  font-size: 24px;
}

.access-text {
  font-size: 14px;
  color: #333;
}

/* 功能列表 */
.features-list {
  background-color: #fff;
  margin-bottom: 12px;
}

.feature-section {
  border-bottom: 1px solid #f0f0f0;
}

.feature-section:last-child {
  border-bottom: none;
}

.feature-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.feature-item:active {
  background-color: #f9f9f9;
}

.feature-icon {
  font-size: 20px;
  margin-right: 16px;
  width: 24px;
  text-align: center;
}

.feature-text {
  flex: 1;
  font-size: 16px;
  color: #333;
}

.feature-arrow {
  color: #ddd;
  font-size: 16px;
}

/* 退出登录 */
.logout-section {
  padding: 0 20px;
}

.logout-btn {
  width: 100%;
  padding: 12px;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:active {
  background-color: #f5f5f5;
  transform: scale(0.98);
}
</style>