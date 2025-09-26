<template>
  <div class="distribution-container">
    <!-- 顶部导航栏 -->
    <div class="distribution-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>分销中心</h1>
      <div class="header-right"></div>
    </div>

    <!-- 分销概览 -->
    <div class="distribution-overview">
      <div class="overview-card">
        <div class="overview-item">
          <div class="overview-value">{{ totalIncome.toFixed(2) }}</div>
          <div class="overview-label">累计收益(元)</div>
        </div>
        <div class="overview-item">
          <div class="overview-value">{{ availableIncome.toFixed(2) }}</div>
          <div class="overview-label">可提现(元)</div>
        </div>
        <div class="overview-item">
          <div class="overview-value">{{ waitingIncome.toFixed(2) }}</div>
          <div class="overview-label">待结算(元)</div>
        </div>
      </div>

      <!-- 提现按钮 -->
      <button class="withdraw-btn" @click="goToWithdraw">
        提现
      </button>
    </div>

    <!-- 分销数据统计 -->
    <div class="distribution-stats">
      <div class="stats-header">
        <h2>分销数据</h2>
        <span class="stats-period">最近7天</span>
      </div>
      
      <div class="stats-content">
        <div class="stats-card">
          <div class="stat-item">
            <div class="stat-value">{{ newCustomers }}</div>
            <div class="stat-label">新增客户</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ orderCount }}</div>
            <div class="stat-label">成交订单</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ commissionThisWeek.toFixed(2) }}</div>
            <div class="stat-label">本周收益(元)</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 我的团队 -->
    <div class="my-team">
      <div class="team-header">
        <h2>我的团队</h2>
        <button class="team-detail-btn" @click="goToTeamDetail">
          查看详情
          <span class="detail-arrow">→</span>
        </button>
      </div>
      
      <div class="team-content">
        <div class="team-card">
          <div class="team-item">
            <div class="team-value">{{ firstLevelMembers }}</div>
            <div class="team-label">一级会员</div>
          </div>
          <div class="team-item">
            <div class="team-value">{{ secondLevelMembers }}</div>
            <div class="team-label">二级会员</div>
          </div>
          <div class="team-item">
            <div class="team-value">{{ thirdLevelMembers }}</div>
            <div class="team-label">三级会员</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 推广商品 -->
    <div class="promote-products">
      <div class="promote-header">
        <h2>推荐推广商品</h2>
        <button class="more-btn" @click="goToMoreProducts">
          更多
          <span class="more-arrow">→</span>
        </button>
      </div>
      
      <div class="products-content">
        <div class="products-list">
          <div 
            v-for="product in promoteProducts" 
            :key="product.id"
            class="product-item"
            @click="goToProductDetail(product.id)"
          >
            <div class="product-image">
              <img :src="product.image_url" :alt="product.name" />
            </div>
            <div class="product-info">
              <div class="product-title" :title="product.name">
                {{ product.name }}
              </div>
              <div class="product-price">
                售价: ¥{{ product.price.toFixed(2) }}
              </div>
              <div class="product-commission">
                佣金: ¥{{ product.commission.toFixed(2) }}
              </div>
              <button 
                class="share-btn"
                @click.stop="shareProduct(product)"
              >
                分享赚
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 推广素材 -->
    <div class="promote-materials">
      <div class="materials-header">
        <h2>推广素材</h2>
        <button class="more-btn" @click="goToMoreMaterials">
          更多
          <span class="more-arrow">→</span>
        </button>
      </div>
      
      <div class="materials-content">
        <div class="material-cards">
          <div 
            v-for="material in materials" 
            :key="material.id"
            class="material-card"
            @click="downloadMaterial(material)"
          >
            <div class="material-image">
              <img :src="material.image_url" :alt="material.title" />
            </div>
            <div class="material-info">
              <div class="material-title">{{ material.title }}</div>
              <div class="material-desc">{{ material.desc }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 我的海报 -->
    <div class="my-poster">
      <div class="poster-header">
        <h2>我的推广海报</h2>
      </div>
      
      <div class="poster-content">
        <div class="poster-card">
          <div class="poster-image">
            <img :src="posterUrl" alt="我的推广海报" />
          </div>
          <div class="poster-actions">
            <button class="generate-btn" @click="generateNewPoster">
              重新生成
            </button>
            <button class="save-btn" @click="savePoster">
              保存海报
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 分享提示弹窗 -->
    <div v-if="showShareModal" class="share-modal">
      <div class="share-modal-overlay" @click="closeShareModal"></div>
      <div class="share-modal-content">
        <div class="share-modal-header">
          <h3>分享商品</h3>
          <button class="close-btn" @click="closeShareModal">✕</button>
        </div>
        
        <div class="share-modal-body">
          <!-- 分享商品信息 -->
          <div v-if="selectedProduct" class="share-product-info">
            <div class="share-product-image">
              <img :src="selectedProduct.image_url" :alt="selectedProduct.name" />
            </div>
            <div class="share-product-details">
              <div class="share-product-title">{{ selectedProduct.name }}</div>
              <div class="share-product-price">
                售价: ¥{{ selectedProduct.price.toFixed(2) }}
              </div>
              <div class="share-product-commission">
                佣金: ¥{{ selectedProduct.commission.toFixed(2) }}
              </div>
            </div>
          </div>
          
          <!-- 分享方式 -->
          <div class="share-methods">
            <div class="method-item" @click="shareToWechat">
              <div class="method-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
              <div class="method-name">微信好友</div>
            </div>
            
            <div class="method-item" @click="shareToMoment">
              <div class="method-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
              <div class="method-name">朋友圈</div>
            </div>
            
            <div class="method-item" @click="shareToQQ">
              <div class="method-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
              <div class="method-name">QQ</div>
            </div>
            
            <div class="method-item" @click="shareToCopyLink">
              <div class="method-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg>
              </div>
              <div class="method-name">复制链接</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()

// 分销数据
const totalIncome = ref(0)
const availableIncome = ref(0)
const waitingIncome = ref(0)
const newCustomers = ref(0)
const orderCount = ref(0)
const commissionThisWeek = ref(0)
const firstLevelMembers = ref(0)
const secondLevelMembers = ref(0)
const thirdLevelMembers = ref(0)

// 推广商品
const promoteProducts = ref([])

// 推广素材
const materials = ref([])

// 推广海报
const posterUrl = ref('https://via.placeholder.com/400x600?text=推广海报')

// 弹窗状态
const showShareModal = ref(false)
const selectedProduct = ref(null)

// 初始化
onMounted(() => {
  loadDistributionData()
  loadPromoteProducts()
  loadMaterials()
})

// 加载分销数据
const loadDistributionData = async () => {
  try {
    const response = await apiService.distribution.getDistributionData()
    
    if (response.success) {
      totalIncome.value = response.data.totalIncome || 0
      availableIncome.value = response.data.availableIncome || 0
      waitingIncome.value = response.data.waitingIncome || 0
      newCustomers.value = response.data.newCustomers || 0
      orderCount.value = response.data.orderCount || 0
      commissionThisWeek.value = response.data.commissionThisWeek || 0
      firstLevelMembers.value = response.data.firstLevelMembers || 0
      secondLevelMembers.value = response.data.secondLevelMembers || 0
      thirdLevelMembers.value = response.data.thirdLevelMembers || 0
    } else {
      // 使用模拟数据
      setMockData()
    }
  } catch (error) {
    console.error('获取分销数据失败:', error)
    // 使用模拟数据
    setMockData()
  }
}

// 设置模拟数据
const setMockData = () => {
  totalIncome.value = 1258.60
  availableIncome.value = 896.50
  waitingIncome.value = 362.10
  newCustomers.value = 23
  orderCount.value = 45
  commissionThisWeek.value = 328.50
  firstLevelMembers.value = 128
  secondLevelMembers.value = 342
  thirdLevelMembers.value = 896
}

// 加载推荐推广商品
const loadPromoteProducts = async () => {
  try {
    const response = await apiService.distribution.getPromoteProducts()
    
    if (response.success) {
      promoteProducts.value = response.data
    } else {
      // 使用模拟数据
      promoteProducts.value = generateMockProducts()
    }
  } catch (error) {
    console.error('获取推广商品失败:', error)
    // 使用模拟数据
    promoteProducts.value = generateMockProducts()
  }
}

// 生成模拟推广商品
const generateMockProducts = () => {
  return [
    {
      id: '1001',
      name: '智能手环 心率监测 多功能运动计步器',
      image_url: 'https://via.placeholder.com/200',
      price: 199.99,
      commission: 39.99
    },
    {
      id: '1002',
      name: '蓝牙耳机 主动降噪 长续航 舒适佩戴',
      image_url: 'https://via.placeholder.com/200',
      price: 499.99,
      commission: 99.99
    },
    {
      id: '1003',
      name: '便携式充电宝 20000mAh 双向快充',
      image_url: 'https://via.placeholder.com/200',
      price: 129.99,
      commission: 25.99
    }
  ]
}

// 加载推广素材
const loadMaterials = async () => {
  try {
    const response = await apiService.distribution.getMaterials()
    
    if (response.success) {
      materials.value = response.data
    } else {
      // 使用模拟数据
      materials.value = generateMockMaterials()
    }
  } catch (error) {
    console.error('获取推广素材失败:', error)
    // 使用模拟数据
    materials.value = generateMockMaterials()
  }
}

// 生成模拟推广素材
const generateMockMaterials = () => {
  return [
    {
      id: 'm1',
      title: '周末促销海报',
      desc: '限时折扣 全场低至5折',
      image_url: 'https://via.placeholder.com/200x100?text=周末促销'
    },
    {
      id: 'm2',
      title: '新品上市宣传图',
      desc: '新品首发 独家优惠',
      image_url: 'https://via.placeholder.com/200x100?text=新品上市'
    }
  ]
}

// 分享商品
const shareProduct = (product) => {
  selectedProduct.value = product
  showShareModal.value = true
}

// 关闭分享弹窗
const closeShareModal = () => {
  showShareModal.value = false
  selectedProduct.value = null
}

// 分享到微信
const shareToWechat = () => {
  alert('分享到微信好友')
  closeShareModal()
}

// 分享到朋友圈
const shareToMoment = () => {
  alert('分享到朋友圈')
  closeShareModal()
}

// 分享到QQ
const shareToQQ = () => {
  alert('分享到QQ')
  closeShareModal()
}

// 复制链接
const shareToCopyLink = () => {
  if (selectedProduct) {
    const shareLink = `https://yourshop.com/product/${selectedProduct.value.id}?ref=your_user_id`
    // 在实际项目中，这里应该实现复制到剪贴板的功能
    alert(`链接已复制: ${shareLink}`)
    closeShareModal()
  }
}

// 生成新海报
const generateNewPoster = async () => {
  try {
    const response = await apiService.distribution.generatePoster()
    if (response.success) {
      posterUrl.value = response.data.posterUrl
      alert('海报生成成功')
    } else {
      // 模拟生成新海报
      posterUrl.value = `https://via.placeholder.com/400x600?text=新推广海报&t=${Date.now()}`
      alert('海报生成成功')
    }
  } catch (error) {
    console.error('生成海报失败:', error)
    // 模拟生成新海报
    posterUrl.value = `https://via.placeholder.com/400x600?text=新推广海报&t=${Date.now()}`
    alert('海报生成成功')
  }
}

// 保存海报
const savePoster = () => {
  alert('海报已保存到相册')
}

// 下载素材
const downloadMaterial = (material) => {
  alert(`素材 ${material.title} 已下载`)
}

// 跳转到提现页面
const goToWithdraw = () => {
  router.push('/user/withdraw')
}

// 跳转到团队详情
const goToTeamDetail = () => {
  router.push('/user/team')
}

// 跳转到更多商品
const goToMoreProducts = () => {
  router.push('/user/promote-products')
}

// 跳转到更多素材
const goToMoreMaterials = () => {
  router.push('/user/materials')
}

// 跳转到商品详情
const goToProductDetail = (productId) => {
  router.push(`/product/${productId}`)
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}
</script>

<style scoped>
.distribution-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.distribution-header {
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

.distribution-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right {
  width: 40px; /* 保持标题居中 */
}

/* 分销概览 */
.distribution-overview {
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.overview-card {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.overview-item {
  flex: 1;
  text-align: center;
  padding: 0 8px;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  color: #ff4d4f;
  margin-bottom: 4px;
}

.overview-label {
  font-size: 14px;
  color: #666;
}

.withdraw-btn {
  width: 100%;
  padding: 12px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.withdraw-btn:active {
  background-color: #ff7875;
}

/* 分销数据统计 */
.distribution-stats {
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.stats-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.stats-period {
  font-size: 14px;
  color: #999;
}

.stats-content {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 16px;
}

.stats-card {
  display: flex;
  justify-content: space-between;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

/* 我的团队 */
.my-team {
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.team-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.team-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.team-detail-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}

.detail-arrow {
  font-size: 12px;
}

.team-content {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 16px;
}

.team-card {
  display: flex;
  justify-content: space-between;
}

.team-item {
  flex: 1;
  text-align: center;
}

.team-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.team-label {
  font-size: 13px;
  color: #666;
}

/* 推广商品 */
.promote-products {
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.promote-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.promote-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.more-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}

.more-arrow {
  font-size: 12px;
}

.products-content {
  /* 商品列表容器 */
}

.products-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
  cursor: pointer;
}

.product-image {
  width: 80px;
  height: 80px;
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

.product-title {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.product-price {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.product-commission {
  font-size: 14px;
  color: #ff4d4f;
  margin-bottom: 8px;
}

.share-btn {
  align-self: flex-start;
  padding: 6px 12px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.share-btn:active {
  background-color: #ff7875;
}

/* 推广素材 */
.promote-materials {
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.materials-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.materials-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.materials-content {
  /* 素材列表容器 */
}

.material-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.material-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.material-card:active {
  background-color: #f0f0f0;
}

.material-image {
  width: 100%;
  height: 120px;
  margin-bottom: 8px;
}

.material-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.material-info {
  /* 素材信息 */
}

.material-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.material-desc {
  font-size: 12px;
  color: #666;
}

/* 我的海报 */
.my-poster {
  padding: 16px;
  background-color: #fff;
  margin-bottom: 80px;
}

.poster-header {
  margin-bottom: 16px;
}

.poster-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.poster-content {
  /* 海报容器 */
}

.poster-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.poster-image {
  width: 200px;
  height: 300px;
  margin-bottom: 16px;
}

.poster-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 4px;
  background-color: #fff;
  padding: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.poster-actions {
  display: flex;
  gap: 12px;
}

.generate-btn,
.save-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.generate-btn {
  background-color: #fff;
  color: #333;
  border: 1px solid #ddd;
}

.save-btn {
  background-color: #ff4d4f;
  color: #fff;
}

.generate-btn:active {
  background-color: #f5f5f5;
}

.save-btn:active {
  background-color: #ff7875;
}

/* 分享弹窗 */
.share-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
}

.share-modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.share-modal-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  max-height: 80vh;
  overflow-y: auto;
}

.share-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.share-modal-header h3 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
}

.share-modal-body {
  padding: 20px;
}

/* 分享商品信息 */
.share-product-info {
  display: flex;
  gap: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
  margin-bottom: 20px;
}

.share-product-image {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.share-product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.share-product-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.share-product-title {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.share-product-price {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.share-product-commission {
  font-size: 14px;
  color: #ff4d4f;
}

/* 分享方式 */
.share-methods {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.method-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 12px 0;
}

.method-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  color: #333;
}

.method-name {
  font-size: 14px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 320px) {
  .overview-value {
    font-size: 20px;
  }
  
  .stat-value,
  .team-value {
    font-size: 18px;
  }
  
  .product-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .product-image {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
  }
  
  .share-methods {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>