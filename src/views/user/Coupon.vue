<template>
  <div class="coupon-container">
    <!-- 顶部导航栏 -->
    <div class="coupon-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>我的优惠券</h1>
      <div class="header-right"></div>
    </div>

    <!-- 标签切换 -->
    <div class="coupon-tabs">
      <div 
        v-for="tab in tabs" 
        :key="tab.key"
        class="tab-item"
        :class="{ active: currentTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        {{ tab.name }}
        <span v-if="tab.count > 0" class="tab-count">{{ tab.count }}</span>
      </div>
    </div>

    <!-- 优惠券列表 -->
    <div class="coupon-list">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">{{ error }}</p>
        <button class="retry-btn" @click="loadCoupons">重试</button>
      </div>

      <!-- 优惠券内容 -->
      <div v-else class="coupon-content">
        <!-- 空状态 -->
        <div v-if="currentCoupons.length === 0" class="empty-state">
          <div class="empty-icon">🎟️</div>
          <p class="empty-text">{{ getEmptyText() }}</p>
          <p class="empty-hint">{{ getEmptyHint() }}</p>
          <button 
            v-if="currentTab !== 'expired'" 
            class="go-shopping-btn" 
            @click="goShopping"
          >
            去购物
          </button>
        </div>

        <!-- 优惠券列表 -->
        <div v-else class="coupon-items">
          <div 
            v-for="coupon in currentCoupons" 
            :key="coupon.id"
            class="coupon-item"
            :class="{ 
              'unusable': coupon.status === 'expired' || coupon.status === 'used',
              'near-expire': isNearExpire(coupon)
            }"
          >
            <!-- 优惠券左侧（金额） -->
            <div class="coupon-left">
              <!-- 金额/折扣 -->
              <div class="coupon-amount">
                <span v-if="coupon.type === 'discount'" class="amount-symbol">{{ coupon.discount * 10 }}折</span>
                <div v-else class="amount-container">
                  <span class="amount-yuan">¥</span>
                  <span class="amount-value">{{ coupon.value }}</span>
                </div>
              </div>
              
              <!-- 使用条件 -->
              <div class="coupon-condition">
                {{ coupon.min_spend > 0 ? `满${coupon.min_spend}元可用` : '无门槛' }}
              </div>
            </div>
            
            <!-- 优惠券右侧（信息） -->
            <div class="coupon-right">
              <!-- 优惠券标题 -->
              <div class="coupon-title" :title="coupon.name">
                {{ coupon.name }}
              </div>
              
              <!-- 适用范围 -->
              <div class="coupon-scope" :title="coupon.scope_name">
                {{ coupon.scope_name || '全店通用' }}
              </div>
              
              <!-- 使用时间 -->
              <div class="coupon-time">
                {{ formatDate(coupon.start_time) }} - {{ formatDate(coupon.end_time) }}
              </div>
              
              <!-- 使用按钮 -->
              <button 
                v-if="coupon.status === 'available'"
                class="coupon-use-btn"
                @click="useCoupon(coupon)"
              >
                去使用
              </button>
              
              <!-- 状态标签 -->
              <div v-else class="coupon-status">
                {{ getStatusText(coupon.status) }}
              </div>
            </div>
            
            <!-- 过期提示 -->
            <div v-if="isNearExpire(coupon)" class="near-expire-tip">
              即将过期
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()

// 优惠券数据
const allCoupons = ref([])
const loading = ref(false)
const error = ref('')

// 标签页
const currentTab = ref('available')
const tabs = ref([
  { key: 'available', name: '可用', count: 0 },
  { key: 'used', name: '已使用', count: 0 },
  { key: 'expired', name: '已过期', count: 0 }
])

// 初始化
onMounted(() => {
  loadCoupons()
})

// 加载优惠券列表
const loadCoupons = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await apiService.coupon.getUserCoupons()
    
    if (response.success) {
      allCoupons.value = response.data
    } else {
      // 使用模拟数据
      allCoupons.value = generateMockCoupons()
    }
    
    // 更新标签计数
    updateTabCounts()
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    // 使用模拟数据
    allCoupons.value = generateMockCoupons()
    updateTabCounts()
  } finally {
    loading.value = false
  }
}

// 生成模拟优惠券数据
const generateMockCoupons = () => {
  return [
    {
      id: '1',
      name: '新人专享优惠券',
      type: 'cash',
      value: 50,
      discount: 0,
      min_spend: 200,
      start_time: '2023-11-01T00:00:00',
      end_time: '2023-11-30T23:59:59',
      status: 'available',
      scope_type: 'all',
      scope_name: '全店通用'
    },
    {
      id: '2',
      name: '限时秒杀专用券',
      type: 'cash',
      value: 30,
      discount: 0,
      min_spend: 150,
      start_time: '2023-11-15T00:00:00',
      end_time: '2023-11-20T23:59:59',
      status: 'available',
      scope_type: 'category',
      scope_id: '101',
      scope_name: '秒杀专区'
    },
    {
      id: '3',
      name: '全场8.5折优惠券',
      type: 'discount',
      value: 0,
      discount: 0.85,
      min_spend: 300,
      start_time: '2023-11-18T00:00:00',
      end_time: '2023-11-25T23:59:59',
      status: 'available',
      scope_type: 'all',
      scope_name: '全店通用'
    },
    {
      id: '4',
      name: '无门槛现金券',
      type: 'cash',
      value: 10,
      discount: 0,
      min_spend: 0,
      start_time: '2023-10-01T00:00:00',
      end_time: '2023-10-31T23:59:59',
      status: 'expired',
      scope_type: 'all',
      scope_name: '全店通用'
    },
    {
      id: '5',
      name: '服装类7折优惠券',
      type: 'discount',
      value: 0,
      discount: 0.7,
      min_spend: 200,
      start_time: '2023-10-15T00:00:00',
      end_time: '2023-10-25T23:59:59',
      status: 'used',
      scope_type: 'category',
      scope_id: '102',
      scope_name: '服装鞋帽'
    },
    {
      id: '6',
      name: '电子产品满减券',
      type: 'cash',
      value: 100,
      discount: 0,
      min_spend: 1000,
      start_time: '2023-11-10T00:00:00',
      end_time: '2023-11-20T23:59:59',
      status: 'available',
      scope_type: 'category',
      scope_id: '103',
      scope_name: '电子产品'
    }
  ]
}

// 更新标签计数
const updateTabCounts = () => {
  tabs.value.forEach(tab => {
    if (tab.key === 'available') {
      tab.count = allCoupons.value.filter(coupon => coupon.status === 'available').length
    } else if (tab.key === 'used') {
      tab.count = allCoupons.value.filter(coupon => coupon.status === 'used').length
    } else if (tab.key === 'expired') {
      tab.count = allCoupons.value.filter(coupon => coupon.status === 'expired').length
    }
  })
}

// 获取当前标签页的优惠券
const currentCoupons = computed(() => {
  if (currentTab.value === 'available') {
    return allCoupons.value.filter(coupon => coupon.status === 'available')
  } else if (currentTab.value === 'used') {
    return allCoupons.value.filter(coupon => coupon.status === 'used')
  } else if (currentTab.value === 'expired') {
    return allCoupons.value.filter(coupon => coupon.status === 'expired')
  }
  return []
})

// 切换标签页
const switchTab = (tabKey) => {
  currentTab.value = tabKey
}

// 判断是否即将过期（3天内）
const isNearExpire = (coupon) => {
  if (coupon.status !== 'available') return false
  
  const now = new Date()
  const endTime = new Date(coupon.end_time)
  const diffDays = (endTime - now) / (1000 * 60 * 60 * 24)
  
  return diffDays <= 3 && diffDays > 0
}

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 'used':
      return '已使用'
    case 'expired':
      return '已过期'
    default:
      return ''
  }
}

// 获取空状态文本
const getEmptyText = () => {
  switch (currentTab.value) {
    case 'available':
      return '暂无可用优惠券'
    case 'used':
      return '暂无已使用的优惠券'
    case 'expired':
      return '暂无已过期的优惠券'
    default:
      return '暂无优惠券'
  }
}

// 获取空状态提示
const getEmptyHint = () => {
  switch (currentTab.value) {
    case 'available':
      return '快去参与活动领取优惠券吧'
    case 'used':
      return '您使用的优惠券将显示在这里'
    case 'expired':
      return '过期的优惠券将显示在这里'
    default:
      return ''
  }
}

// 使用优惠券
const useCoupon = (coupon) => {
  if (coupon.scope_type === 'category' && coupon.scope_id) {
    // 跳转到对应分类页面
    router.push(`/category/${coupon.scope_id}`)
  } else {
    // 跳转到首页
    router.push('/')
  }
}

// 去购物
const goShopping = () => {
  router.push('/')
}

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}
</script>

<style scoped>
.coupon-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.coupon-header {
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

.coupon-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right {
  width: 40px; /* 保持标题居中 */
}

/* 标签切换 */
.coupon-tabs {
  display: flex;
  background-color: #fff;
  margin-bottom: 12px;
  position: sticky;
  top: 57px;
  z-index: 90;
}

.tab-item {
  flex: 1;
  padding: 14px 0;
  text-align: center;
  font-size: 15px;
  color: #666;
  position: relative;
  cursor: pointer;
  transition: color 0.2s;
}

.tab-item:active {
  background-color: #f5f5f5;
}

.tab-item.active {
  color: #ff4d4f;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background-color: #ff4d4f;
}

.tab-count {
  display: inline-block;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 4px;
  min-width: 16px;
  text-align: center;
}

/* 优惠券列表 */
.coupon-list {
  padding: 0 12px 20px;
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

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.empty-hint {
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

/* 优惠券列表 */
.coupon-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coupon-item {
  display: flex;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 8px;
  padding: 8px 8px 8px 0;
  position: relative;
  overflow: hidden;
}

.coupon-item.unusable {
  background: linear-gradient(135deg, #999 0%, #ccc 100%);
}

.coupon-item.near-expire {
  background: linear-gradient(135deg, #ff9800 0%, #ffc107 100%);
}

/* 优惠券左侧（金额） */
.coupon-left {
  background-color: #fff;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: 100px;
  position: relative;
}

/* 左侧半圆装饰 */
.coupon-left::after {
  content: '';
  position: absolute;
  right: -8px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  background-color: #f5f5f5;
  border-radius: 50%;
  z-index: 1;
}

.coupon-amount {
  margin-bottom: 4px;
}

.amount-symbol {
  font-size: 22px;
  font-weight: bold;
  color: #ff4d4f;
}

.amount-container {
  display: flex;
  align-items: flex-start;
}

.amount-yuan {
  font-size: 14px;
  font-weight: bold;
  color: #ff4d4f;
  margin-top: 2px;
}

.amount-value {
  font-size: 28px;
  font-weight: bold;
  color: #ff4d4f;
}

.coupon-condition {
  font-size: 12px;
  color: #666;
}

/* 优惠券右侧（信息） */
.coupon-right {
  flex: 1;
  color: #fff;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}

/* 右侧半圆装饰 */
.coupon-right::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  background-color: #f5f5f5;
  border-radius: 50%;
  z-index: 1;
}

.coupon-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coupon-scope {
  font-size: 13px;
  opacity: 0.9;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coupon-time {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 8px;
}

.coupon-use-btn {
  align-self: flex-end;
  padding: 4px 12px;
  background-color: #fff;
  color: #ff4d4f;
  border: none;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.coupon-use-btn:active {
  transform: scale(0.95);
}

.coupon-status {
  align-self: flex-end;
  padding: 4px 12px;
  background-color: rgba(255, 255, 255, 0.3);
  color: #fff;
  border-radius: 12px;
  font-size: 12px;
}

/* 即将过期提示 */
.near-expire-tip {
  position: absolute;
  top: 8px;
  right: 8px;
  background-color: rgba(255, 255, 255, 0.9);
  color: #ff9800;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

/* 已使用/已过期优惠券样式 */
.coupon-item.unusable .amount-symbol,
.coupon-item.unusable .amount-yuan,
.coupon-item.unusable .amount-value {
  color: #999;
}

.coupon-item.unusable .coupon-condition {
  color: #999;
}
</style>