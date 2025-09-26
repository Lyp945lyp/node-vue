<template>
  <div class="admin-layout">
    <!-- 侧边栏导航（复用Dashboard中的侧边栏结构） -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>商城管理</h2>
      </div>
      
      <nav class="sidebar-nav">
        <ul>
          <li class="nav-item" :class="{ active: currentRoute === '/admin/dashboard' }">
            <router-link to="/admin/dashboard">
              <i class="icon-home"></i>
              <span>仪表盘</span>
            </router-link>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/products') }">
            <a href="#" @click.prevent="toggleSubmenu('products')">
              <i class="icon-products"></i>
              <span>商品管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'products' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'products'">
              <li><router-link to="/admin/products">商品列表</router-link></li>
              <li><router-link to="/admin/products/create">添加商品</router-link></li>
              <li><router-link to="/admin/categories">分类管理</router-link></li>
              <li><router-link to="/admin/brands">品牌管理</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/orders') }">
            <a href="#" @click.prevent="toggleSubmenu('orders')">
              <i class="icon-orders"></i>
              <span>订单管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'orders' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'orders'">
              <li><router-link to="/admin/orders">订单列表</router-link></li>
              <li><router-link to="/admin/orders/statistics">订单统计</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/users') }">
            <a href="#" @click.prevent="toggleSubmenu('users')">
              <i class="icon-users"></i>
              <span>用户管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'users' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'users'">
              <li><router-link to="/admin/users">用户列表</router-link></li>
              <li><router-link to="/admin/admin-users">管理员列表</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/promotions') }">
            <a href="#" @click.prevent="toggleSubmenu('promotions')">
              <i class="icon-promotions"></i>
              <span>促销管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'promotions' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'promotions'">
              <li><router-link to="/admin/promotions">优惠券管理</router-link></li>
              <li><router-link to="/admin/promotions/activities">促销活动</router-link></li>
              <li><router-link to="/admin/promotions/discounts">折扣管理</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/settings') }">
            <router-link to="/admin/settings">
              <i class="icon-settings"></i>
              <span>系统设置</span>
            </router-link>
          </li>
        </ul>
      </nav>
      
      <div class="sidebar-footer">
        <button class="logout-btn" @click="handleLogout">
          <i class="icon-logout"></i>
          <span>退出登录</span>
        </button>
      </div>
    </aside>
    
    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 顶部导航栏 -->
      <header class="top-header">
        <div class="header-left">
          <button class="menu-toggle" @click="toggleSidebar">
            <i class="icon-menu"></i>
          </button>
        </div>
        
        <div class="header-center">
          <h1>促销管理</h1>
        </div>
        
        <div class="header-right">
          <div class="user-info">
            <div class="avatar">
              <img :src="user.avatar || 'https://picsum.photos/id/64/40/40'" alt="管理员头像">
            </div>
            <div class="user-details">
              <p class="username">{{ user.username || '管理员' }}</p>
              <p class="role">超级管理员</p>
            </div>
          </div>
        </div>
      </header>
      
      <!-- 内容主体 -->
      <div class="content-wrapper">
        <!-- 工具栏 -->
        <div class="toolbar">
          <div class="search-filter">
            <input 
              type="text" 
              v-model="searchKeyword" 
              placeholder="搜索优惠券名称或编号"
              class="search-input"
              @keypress.enter="searchPromotions"
            />
            <button class="search-btn" @click="searchPromotions">搜索</button>
            
            <select v-model="typeFilter" class="filter-select">
              <option value="">全部类型</option>
              <option value="discount">折扣券</option>
              <option value="cash">现金券</option>
              <option value="gift">礼品券</option>
            </select>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="active">生效中</option>
              <option value="pending">未开始</option>
              <option value="expired">已过期</option>
            </select>
            
            <select v-model="scopeFilter" class="filter-select">
              <option value="">全部范围</option>
              <option value="global">全场通用</option>
              <option value="category">指定分类</option>
              <option value="product">指定商品</option>
            </select>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="refreshPromotions">
              <i class="icon-refresh"></i> 刷新
            </button>
            <button class="btn btn-info" @click="createPromotion">
              <i class="icon-add"></i> 创建优惠券
            </button>
          </div>
        </div>
        
        <!-- 促销数据统计卡片 -->
        <div class="promo-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalPromotions }}</div>
            <div class="stat-label">优惠券总数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.activePromotions }}</div>
            <div class="stat-label">生效中</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">¥{{ stats.totalDiscountAmount }}</div>
            <div class="stat-label">总优惠金额</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.usedCount }}</div>
            <div class="stat-label">已使用数量</div>
          </div>
        </div>
        
        <!-- 促销列表 -->
        <div class="promotion-list-container">
          <table class="promotion-table">
            <thead>
              <tr>
                <th width="50">
                  <input 
                    type="checkbox" 
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  />
                </th>
                <th>优惠券名称</th>
                <th width="100">类型</th>
                <th width="100">面额/折扣</th>
                <th width="100">使用门槛</th>
                <th width="100">发放数量</th>
                <th width="100">已领数量</th>
                <th width="120">有效期</th>
                <th width="100">状态</th>
                <th width="150">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="promotion in promotions" :key="promotion.id">
                <td>
                  <input 
                    type="checkbox" 
                    v-model="selectedPromotions"
                    :value="promotion.id"
                  />
                </td>
                <td>
                  <div class="promo-name">
                    <span>{{ promotion.name }}</span>
                    <span class="promo-code">#{{ promotion.code }}</span>
                  </div>
                  <div class="promo-scope">
                    {{ getScopeText(promotion.scope) }}
                  </div>
                </td>
                <td>
                  <span class="type-badge" :class="`type-${promotion.type}`">
                    {{ getTypeText(promotion.type) }}
                  </span>
                </td>
                <td class="discount-value">
                  {{ promotion.type === 'discount' ? promotion.value + '折' : '¥' + promotion.value }}
                </td>
                <td>
                  {{ promotion.minOrderAmount > 0 ? '满¥' + promotion.minOrderAmount : '无门槛' }}
                </td>
                <td>{{ promotion.totalQuantity }}</td>
                <td>{{ promotion.issuedQuantity }}</td>
                <td>{{ formatDate(promotion.startDate) }} - {{ formatDate(promotion.endDate) }}</td>
                <td>
                  <span class="status-badge" :class="`status-${promotion.status}`">
                    {{ getStatusText(promotion.status) }}
                  </span>
                </td>
                <td>
                  <button class="action-btn btn-view" @click="viewPromotion(promotion.id)">
                    查看
                  </button>
                  <button 
                    class="action-btn btn-edit" 
                    @click="editPromotion(promotion.id)"
                    :disabled="promotion.status === 'expired'"
                  >
                    编辑
                  </button>
                  <button 
                    class="action-btn btn-disable" 
                    @click="togglePromotionStatus(promotion.id)"
                    :disabled="promotion.status === 'expired'"
                  >
                    {{ promotion.status === 'active' ? '停用' : '启用' }}
                  </button>
                  <button 
                    class="action-btn btn-delete" 
                    @click="deletePromotion(promotion.id)"
                  >
                    删除
                  </button>
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="10" class="loading">加载中...</td>
              </tr>
              <tr v-else-if="promotions.length === 0">
                <td colspan="10" class="no-data">暂无优惠券数据</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- 分页 -->
        <div class="pagination" v-if="!loading && promotions.length > 0">
          <div class="pagination-info">
            共 {{ totalCount }} 条记录，当前第 {{ currentPage }}/{{ totalPages }} 页
          </div>
          <div class="pagination-controls">
            <button 
              class="page-btn" 
              @click="goToPage(1)"
              :disabled="currentPage === 1"
            >
              首页
            </button>
            <button 
              class="page-btn" 
              @click="goToPage(currentPage - 1)"
              :disabled="currentPage === 1"
            >
              上一页
            </button>
            <button 
              v-for="page in pageNumbers" 
              :key="page"
              class="page-btn" 
              :class="{ active: page === currentPage }"
              @click="goToPage(page)"
            >
              {{ page }}
            </button>
            <button 
              class="page-btn" 
              @click="goToPage(currentPage + 1)"
              :disabled="currentPage === totalPages"
            >
              下一页
            </button>
            <button 
              class="page-btn" 
              @click="goToPage(totalPages)"
              :disabled="currentPage === totalPages"
            >
              末页
            </button>
            <div class="page-size">
              <label>每页显示：</label>
              <select v-model="pageSize" @change="changePageSize">
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../../services/apiService'

const router = useRouter()
const route = useRoute()

// 状态管理
const currentRoute = computed(() => route.fullPath)
const expandedSubmenu = ref('promotions') // 默认展开促销管理子菜单
const sidebarCollapsed = ref(false)
const user = ref({})
const promotions = ref([])
const loading = ref(false)
const selectedPromotions = ref([])
const selectAll = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const scopeFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const totalCount = ref(0)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

// 促销统计
const stats = ref({
  totalPromotions: 0,
  activePromotions: 0,
  totalDiscountAmount: 0,
  usedCount: 0
})

// 计算分页按钮
const pageNumbers = computed(() => {
  const pages = []
  const maxVisiblePages = 5
  let startPage = Math.max(1, currentPage.value - Math.floor(maxVisiblePages / 2))
  let endPage = Math.min(totalPages.value, startPage + maxVisiblePages - 1)
  
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1)
  }
  
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }
  
  return pages
})

// 切换子菜单
const toggleSubmenu = (menu) => {
  expandedSubmenu.value = expandedSubmenu.value === menu ? '' : menu
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 处理退出登录
const handleLogout = async () => {
  try {
    // 使用管理员专用的登出服务
    await apiService.admin.auth.logout()
    // 清除管理员相关的localStorage项
    localStorage.removeItem('admin_token')
    localStorage.removeItem('is_admin')
    localStorage.removeItem('is_super_admin')
    router.push('/admin/login')
  } catch (error) {
    console.error('退出登录失败:', error)
    // 无论如何都清除管理员状态
    localStorage.removeItem('admin_token')
    localStorage.removeItem('is_admin')
    localStorage.removeItem('is_super_admin')
    router.push('/admin/login')
  }
}

// 切换全选
const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedPromotions.value = promotions.value.map(promo => promo.id)
  } else {
    selectedPromotions.value = []
  }
}

// 更新全选状态
const updateSelectAll = () => {
  selectAll.value = promotions.value.length > 0 && selectedPromotions.value.length === promotions.value.length
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-' // 如果没有日期，返回'-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 获取类型文本
const getTypeText = (type) => {
  const typeMap = {
    discount: '折扣券',
    cash: '现金券',
    gift: '礼品券'
  }
  return typeMap[type] || type
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    active: '生效中',
    pending: '未开始',
    expired: '已过期'
  }
  return statusMap[status] || status
}

// 获取使用范围文本
const getScopeText = (scope) => {
  switch (scope) {
    case 'global':
      return '全场通用'
    case 'category':
      return '指定分类'
    case 'product':
      return '指定商品'
    default:
      return '未知范围'
  }
}

// 加载促销列表
const loadPromotions = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      type: typeFilter.value,
      status: statusFilter.value,
      scope: scopeFilter.value
    }
    
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.promotion.getAll(params)
    // promotions.value = response.data
    // totalCount.value = response.total
    
    // 模拟加载促销数据
    setTimeout(() => {
      promotions.value = generateMockPromotions()
      totalCount.value = 56 // 模拟总记录数
      updateSelectAll()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载促销列表失败:', error)
    loading.value = false
  }
}

// 加载促销统计数据
const loadPromotionStats = async () => {
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.promotion.getStats()
    // stats.value = response
    
    // 模拟加载促销统计数据
    stats.value = {
      totalPromotions: 56,
      activePromotions: 32,
      totalDiscountAmount: 15620.00,
      usedCount: 892
    }
  } catch (error) {
    console.error('加载促销统计失败:', error)
  }
}

// 生成模拟促销数据
const generateMockPromotions = () => {
  const mockPromotions = []
  const startIndex = (currentPage.value - 1) * pageSize.value
  const types = ['discount', 'cash', 'gift']
  const statuses = ['active', 'pending', 'expired']
  const scopes = ['global', 'category', 'product']
  
  for (let i = 1; i <= pageSize.value; i++) {
    const id = startIndex + i
    if (id > 56) break // 模拟总共有56条数据
    
    const type = types[Math.floor(Math.random() * types.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const scope = scopes[Math.floor(Math.random() * scopes.length)]
    
    // 根据类型生成不同的值
    let value = ''
    if (type === 'discount') {
      value = (Math.floor(Math.random() * 5) + 5).toString() // 5-9折
    } else {
      value = (Math.floor(Math.random() * 100) + 10).toString() // 10-100元
    }
    
    // 生成使用门槛
    const hasThreshold = Math.random() > 0.3
    const minOrderAmount = hasThreshold ? Math.floor(Math.random() * 500) + 100 : 0
    
    // 生成数量信息
    const totalQuantity = Math.floor(Math.random() * 1000) + 100
    const issuedQuantity = Math.floor(Math.random() * totalQuantity)
    
    // 生成日期信息
    const now = new Date()
    const startDate = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000)
    const endDate = new Date(startDate.getTime() + (Math.floor(Math.random() * 30) + 7) * 24 * 60 * 60 * 1000)
    
    mockPromotions.push({
      id,
      name: getPromotionName(type, value),
      code: generatePromotionCode(),
      type,
      value,
      minOrderAmount,
      totalQuantity,
      issuedQuantity,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      status,
      scope
    })
  }
  
  return mockPromotions
}

// 生成促销名称
const getPromotionName = (type, value) => {
  const prefixes = ['限时', '新人专享', '会员福利', '节日特惠', '周末促销']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  
  if (type === 'discount') {
    return `${prefix}${value}折券`
  } else {
    return `${prefix}¥${value}优惠券`
  }
}

// 生成促销码
const generatePromotionCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// 搜索促销
const searchPromotions = () => {
  currentPage.value = 1
  loadPromotions()
}

// 刷新促销列表
const refreshPromotions = () => {
  loadPromotions()
  loadPromotionStats()
}

// 查看促销详情
const viewPromotion = (promotionId) => {
  router.push(`/admin/promotions/${promotionId}`)
}

// 编辑促销
const editPromotion = (promotionId) => {
  router.push(`/admin/promotions/${promotionId}/edit`)
}

// 切换促销状态（启用/停用）
const togglePromotionStatus = async (promotionId) => {
  const promotion = promotions.value.find(p => p.id === promotionId)
  if (!promotion) return
  
  if (promotion.status === 'expired') {
    alert('已过期的优惠券无法更改状态')
    return
  }
  
  const newStatus = promotion.status === 'active' ? 'pending' : 'active'
  const actionText = newStatus === 'active' ? '启用' : '停用'
  
  if (!confirm(`确定要${actionText}该优惠券吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API更新促销状态
    // await apiService.promotion.updateStatus(promotionId, { status: newStatus })
    
    // 模拟API调用
    setTimeout(() => {
      promotion.status = newStatus
      alert(`优惠券${actionText}成功`)
    }, 300)
  } catch (error) {
    console.error(`优惠券${actionText}失败:`, error)
    alert(`操作失败，请重试`)
  }
}

// 删除促销
const deletePromotion = async (promotionId) => {
  if (!confirm('确定要删除该优惠券吗？删除后将无法恢复！')) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API删除促销
    // await apiService.promotion.delete(promotionId)
    
    // 模拟API调用
    setTimeout(() => {
      const index = promotions.value.findIndex(p => p.id === promotionId)
      if (index > -1) {
        promotions.value.splice(index, 1)
        totalCount.value--
      }
      alert('优惠券删除成功')
    }, 300)
  } catch (error) {
    console.error('删除优惠券失败:', error)
    alert('操作失败，请重试')
  }
}

// 创建促销
const createPromotion = () => {
  router.push('/admin/promotions/create')
}

// 分页操作
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadPromotions()
  }
}

// 更改每页显示数量
const changePageSize = () => {
  currentPage.value = 1
  loadPromotions()
}

// 页面加载时执行
onMounted(() => {
  loadPromotions()
  loadPromotionStats()
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式（复用Dashboard中的样式） */
.sidebar {
  width: 240px;
  background: #2c3e50;
  color: white;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow-y: auto;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  padding: 20px;
  background: #34495e;
  border-bottom: 1px solid #4a5f7a;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  position: relative;
}

.nav-item a,
.nav-item router-link {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  color: #ecf0f1;
  text-decoration: none;
  transition: background-color 0.3s ease;
}

.nav-item a:hover,
.nav-item router-link:hover {
  background: #34495e;
}

.nav-item.active a,
.nav-item.active router-link {
  background: #3498db;
  border-left: 4px solid #2980b9;
}

.nav-item i {
  margin-right: 12px;
  font-size: 16px;
}

.nav-item .icon-arrow {
  margin-left: auto;
  transition: transform 0.3s ease;
}

.nav-item .icon-arrow.expanded {
  transform: rotate(90deg);
}

.submenu {
  list-style: none;
  padding: 0;
  margin: 0;
  background: #34495e;
}

.submenu li a,
.submenu li router-link {
  padding-left: 50px;
  font-size: 14px;
  border-left: 3px solid transparent;
}

.submenu li a:hover,
.submenu li router-link:hover {
  border-left-color: #3498db;
}

.sidebar-footer {
  margin-top: auto;
  padding: 20px;
  border-top: 1px solid #4a5f7a;
}

.logout-btn {
  width: 100%;
  padding: 12px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease;
}

.logout-btn:hover {
  background: #c0392b;
}

.logout-btn i {
  margin-right: 8px;
}

/* 主内容区域样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f7fa;
}

.top-header {
  height: 60px;
  background: white;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.menu-toggle {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #333;
}

.header-center h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details p {
  margin: 0;
  line-height: 1.2;
}

.username {
  font-weight: 600;
  color: #2c3e50;
}

.role {
  font-size: 12px;
  color: #666;
}

.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 工具栏样式 */
.toolbar {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.search-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 200px;
  padding: 10px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.search-btn {
  padding: 10px 20px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.search-btn:hover {
  background: #2980b9;
}

.filter-select {
  padding: 10px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  transition: border-color 0.3s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-info {
  background: #1abc9c;
  color: white;
}

.btn-info:hover {
  background: #16a085;
}

/* 促销统计卡片样式 */
.promo-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #3498db;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

/* 促销列表样式 */
.promotion-list-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.promotion-table {
  width: 100%;
  border-collapse: collapse;
}

.promotion-table th,
.promotion-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.promotion-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #666;
  font-size: 14px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.promotion-table td {
  color: #333;
}

.promo-name {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.promo-name span:first-child {
  font-weight: 600;
}

.promo-code {
  font-size: 12px;
  color: #999;
}

.promo-scope {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.type-badge,
.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.type-discount {
  background: #3498db;
  color: white;
}

.type-cash {
  background: #e74c3c;
  color: white;
}

.type-gift {
  background: #9b59b6;
  color: white;
}

.status-active {
  background: #2ecc71;
  color: white;
}

.status-pending {
  background: #f39c12;
  color: white;
}

.status-expired {
  background: #95a5a6;
  color: white;
}

.discount-value {
  font-weight: 600;
  color: #e74c3c;
}

.action-btn {
  padding: 4px 12px;
  margin-right: 6px;
  margin-bottom: 6px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.btn-view {
  background: #3498db;
  color: white;
}

.btn-view:hover {
  background: #2980b9;
}

.btn-edit {
  background: #f39c12;
  color: white;
}

.btn-edit:hover:not(:disabled) {
  background: #e67e22;
}

.btn-disable {
  background: #e74c3c;
  color: white;
}

.btn-disable:hover:not(:disabled) {
  background: #c0392b;
}

.btn-delete {
  background: #95a5a6;
  color: white;
}

.btn-delete:hover {
  background: #7f8c8d;
}

.btn-edit:disabled,
.btn-disable:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.loading,
.no-data {
  text-align: center;
  color: #999;
  padding: 40px !important;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.pagination-info {
  color: #666;
  font-size: 14px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  padding: 8px 12px;
  border: 1px solid #e1e5e9;
  background: white;
  color: #333;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #3498db;
  color: #3498db;
}

.page-btn.active {
  background: #3498db;
  border-color: #3498db;
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-size {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 16px;
}

.page-size label {
  color: #666;
  font-size: 14px;
}

.page-size select {
  padding: 6px 12px;
  border: 1px solid #e1e5e9;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .search-filter,
  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input {
    min-width: auto;
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
    transform: translateX(-100%);
  }
  
  .sidebar.open {
    transform: translateX(0);
  }
  
  .promo-stats {
    grid-template-columns: 1fr 1fr;
  }
  
  .pagination {
    flex-direction: column;
    gap: 16px;
  }
  
  .pagination-controls {
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .content-wrapper {
    padding: 10px;
  }
  
  .toolbar,
  .promotion-list-container,
  .pagination {
    padding: 16px 12px;
  }
  
  .promo-stats {
    grid-template-columns: 1fr;
  }
  
  .promotion-table th,
  .promotion-table td {
    padding: 8px;
    font-size: 12px;
  }
  
  .action-btn {
    padding: 2px 8px;
    font-size: 11px;
  }
}

/* 图标样式 */
.icon-home::before {
  content: '🏠';
}

.icon-products::before {
  content: '🛍️';
}

.icon-orders::before {
  content: '📋';
}

.icon-users::before {
  content: '👥';
}

.icon-promotions::before {
  content: '🎁';
}

.icon-settings::before {
  content: '⚙️';
}

.icon-logout::before {
  content: '🚪';
}

.icon-menu::before {
  content: '☰';
}

.icon-arrow::before {
  content: '▶';
}

.icon-refresh::before {
  content: '🔄';
}

.icon-add::before {
  content: '➕';
}
</style>