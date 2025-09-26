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
            <router-link to="/admin/promotions">
              <i class="icon-promotions"></i>
              <span>促销管理</span>
            </router-link>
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
          <h1>订单管理</h1>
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
              placeholder="搜索订单号、用户名或手机号"
              class="search-input"
              @keypress.enter="searchOrders"
            />
            <button class="search-btn" @click="searchOrders">搜索</button>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="pending_payment">待支付</option>
              <option value="pending_shipment">待发货</option>
              <option value="shipped">已发货</option>
              <option value="delivered">已送达</option>
              <option value="completed">已完成</option>
              <option value="cancelled">已取消</option>
            </select>
            
            <select v-model="paymentFilter" class="filter-select">
              <option value="">全部支付方式</option>
              <option value="wechat">微信支付</option>
              <option value="alipay">支付宝</option>
              <option value="credit_card">银行卡</option>
            </select>
            
            <div class="date-range">
              <input 
                type="date" 
                v-model="startDate" 
                class="date-input"
              />
              <span class="date-separator">至</span>
              <input 
                type="date" 
                v-model="endDate" 
                class="date-input"
              />
            </div>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="refreshOrders">
              <i class="icon-refresh"></i> 刷新
            </button>
            <button class="btn btn-secondary" @click="exportOrders">
              <i class="icon-export"></i> 导出订单
            </button>
            <button class="btn btn-danger" @click="batchCancelOrders" :disabled="selectedOrders.length === 0">
              <i class="icon-cancel"></i> 批量取消
            </button>
          </div>
        </div>
        
        <!-- 订单统计卡片 -->
        <div class="order-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalOrders }}</div>
            <div class="stat-label">总订单数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">¥{{ stats.totalRevenue }}</div>
            <div class="stat-label">总销售额</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.pendingShipment }}</div>
            <div class="stat-label">待发货</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.todayOrders }}</div>
            <div class="stat-label">今日订单</div>
          </div>
        </div>
        
        <!-- 订单列表 -->
        <div class="order-list-container">
          <table class="order-table">
            <thead>
              <tr>
                <th width="50">
                  <input 
                    type="checkbox" 
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  />
                </th>
                <th width="150">订单号</th>
                <th width="100">用户信息</th>
                <th width="100">订单金额</th>
                <th width="80">支付方式</th>
                <th width="80">订单状态</th>
                <th width="120">下单时间</th>
                <th width="120">支付时间</th>
                <th width="150">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order.id">
                <td>
                  <input 
                    type="checkbox" 
                    v-model="selectedOrders"
                    :value="order.id"
                  />
                </td>
                <td>{{ order.orderNo }}</td>
                <td>
                  <p class="username">{{ order.username }}</p>
                  <p class="phone">{{ order.phone }}</p>
                </td>
                <td class="price">¥{{ order.amount }}</td>
                <td>{{ getPaymentMethodText(order.paymentMethod) }}</td>
                <td>
                  <span class="status-badge" :class="`status-${order.status}`">
                    {{ getStatusText(order.status) }}
                  </span>
                </td>
                <td>{{ formatDate(order.createdAt) }}</td>
                <td>{{ order.paymentTime ? formatDate(order.paymentTime) : '-' }}</td>
                <td>
                  <button class="action-btn btn-view" @click="viewOrder(order.id)">
                    查看
                  </button>
                  <button 
                    class="action-btn btn-ship" 
                    @click="shipOrder(order.id)"
                    :disabled="order.status !== 'pending_shipment'"
                  >
                    发货
                  </button>
                  <button 
                    class="action-btn btn-cancel" 
                    @click="cancelOrder(order.id)"
                    :disabled="!canCancelOrder(order.status)"
                  >
                    取消
                  </button>
                  <button 
                    class="action-btn btn-refund" 
                    @click="refundOrder(order.id)"
                    :disabled="!canRefundOrder(order.status)"
                  >
                    退款
                  </button>
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="9" class="loading">加载中...</td>
              </tr>
              <tr v-else-if="orders.length === 0">
                <td colspan="9" class="no-data">暂无订单数据</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- 分页 -->
        <div class="pagination" v-if="!loading && orders.length > 0">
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
const expandedSubmenu = ref('orders') // 默认展开订单管理子菜单
const sidebarCollapsed = ref(false)
const user = ref({})
const orders = ref([])
const loading = ref(false)
const selectedOrders = ref([])
const selectAll = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')
const paymentFilter = ref('')
const startDate = ref('')
const endDate = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const totalCount = ref(0)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

// 订单统计
const stats = ref({
  totalOrders: 0,
  totalRevenue: 0,
  pendingShipment: 0,
  todayOrders: 0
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
    selectedOrders.value = orders.value.map(order => order.id)
  } else {
    selectedOrders.value = []
  }
}

// 更新全选状态
const updateSelectAll = () => {
  selectAll.value = orders.value.length > 0 && selectedOrders.value.length === orders.value.length
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取订单状态文本
const getStatusText = (status) => {
  const statusMap = {
    pending_payment: '待支付',
    pending_shipment: '待发货',
    shipped: '已发货',
    delivered: '已送达',
    cancelled: '已取消',
    completed: '已完成'
  }
  return statusMap[status] || status
}

// 获取支付方式文本
const getPaymentMethodText = (method) => {
  const methodMap = {
    wechat: '微信支付',
    alipay: '支付宝',
    credit_card: '银行卡'
  }
  return methodMap[method] || method
}

// 检查订单是否可以取消
const canCancelOrder = (status) => {
  return ['pending_payment', 'pending_shipment'].includes(status)
}

// 检查订单是否可以退款
const canRefundOrder = (status) => {
  return ['shipped', 'delivered', 'completed'].includes(status)
}

// 加载订单列表
const loadOrders = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      status: statusFilter.value,
      paymentMethod: paymentFilter.value,
      startDate: startDate.value,
      endDate: endDate.value
    }
    
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.order.getAll(params)
    // orders.value = response.data
    // totalCount.value = response.total
    
    // 模拟加载订单数据
    setTimeout(() => {
      orders.value = generateMockOrders()
      totalCount.value = 156 // 模拟总记录数
      updateSelectAll()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载订单列表失败:', error)
    loading.value = false
  }
}

// 加载订单统计数据
const loadOrderStats = async () => {
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.order.getStatusCount()
    // stats.value = response
    
    // 模拟加载订单统计数据
    stats.value = {
      totalOrders: 1256,
      totalRevenue: 158642.50,
      pendingShipment: 23,
      todayOrders: 48
    }
  } catch (error) {
    console.error('加载订单统计失败:', error)
  }
}

// 生成模拟订单数据
const generateMockOrders = () => {
  const mockOrders = []
  const startIndex = (currentPage.value - 1) * pageSize.value
  const statuses = ['pending_payment', 'pending_shipment', 'shipped', 'delivered', 'completed', 'cancelled']
  const paymentMethods = ['wechat', 'alipay', 'credit_card']
  
  for (let i = 1; i <= pageSize.value; i++) {
    const id = startIndex + i
    if (id > 156) break // 模拟总共有156条数据
    
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)]
    const isPaid = ['pending_payment', 'cancelled'].indexOf(status) === -1
    
    mockOrders.push({
      id,
      orderNo: `202405${String(id).padStart(4, '0')}`,
      username: `用户${Math.floor(Math.random() * 1000) + 1}`,
      phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
      amount: (Math.random() * 1000 + 50).toFixed(2),
      paymentMethod,
      status,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      paymentTime: isPaid ? new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString() : null
    })
  }
  
  return mockOrders
}

// 搜索订单
const searchOrders = () => {
  currentPage.value = 1
  loadOrders()
}

// 刷新订单列表
const refreshOrders = () => {
  loadOrders()
  loadOrderStats()
}

// 查看订单详情
const viewOrder = (orderId) => {
  router.push(`/admin/orders/${orderId}`)
}

// 发货订单
const shipOrder = async (orderId) => {
  const trackingNumber = prompt('请输入物流单号：')
  if (!trackingNumber) return
  
  try {
    // 在实际应用中，应该调用API发货订单
    // await apiService.order.ship(orderId, { trackingNumber })
    
    // 模拟API调用
    setTimeout(() => {
      const order = orders.value.find(o => o.id === orderId)
      if (order) {
        order.status = 'shipped'
      }
      alert('订单发货成功')
    }, 300)
  } catch (error) {
    console.error('订单发货失败:', error)
    alert('操作失败，请重试')
  }
}

// 取消订单
const cancelOrder = async (orderId) => {
  if (!confirm('确定要取消这个订单吗？')) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API取消订单
    // await apiService.order.cancel(orderId)
    
    // 模拟API调用
    setTimeout(() => {
      const order = orders.value.find(o => o.id === orderId)
      if (order) {
        order.status = 'cancelled'
      }
      alert('订单取消成功')
    }, 300)
  } catch (error) {
    console.error('订单取消失败:', error)
    alert('操作失败，请重试')
  }
}

// 退款订单
const refundOrder = async (orderId) => {
  const refundAmount = prompt('请输入退款金额：')
  if (!refundAmount || isNaN(refundAmount) || refundAmount <= 0) {
    alert('请输入有效的退款金额')
    return
  }
  
  if (!confirm(`确定要为订单退款 ${refundAmount} 元吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API退款订单
    // await apiService.order.refund(orderId, { amount: refundAmount })
    
    // 模拟API调用
    setTimeout(() => {
      alert('订单退款申请已提交，请等待财务审核')
    }, 300)
  } catch (error) {
    console.error('订单退款失败:', error)
    alert('操作失败，请重试')
  }
}

// 批量取消订单
const batchCancelOrders = async () => {
  if (selectedOrders.value.length === 0) {
    alert('请先选择要取消的订单')
    return
  }
  
  const cancelableOrders = orders.value.filter(order => 
    selectedOrders.value.includes(order.id) && canCancelOrder(order.status)
  )
  
  if (cancelableOrders.length === 0) {
    alert('所选订单中没有可取消的订单')
    return
  }
  
  if (!confirm(`确定要取消选中的 ${cancelableOrders.length} 个订单吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API批量取消订单
    // await apiService.order.batchCancel(selectedOrders.value)
    
    // 模拟API调用
    setTimeout(() => {
      orders.value.forEach(order => {
        if (cancelableOrders.some(o => o.id === order.id)) {
          order.status = 'cancelled'
        }
      })
      selectedOrders.value = []
      selectAll.value = false
      alert('订单批量取消成功')
    }, 300)
  } catch (error) {
    console.error('批量取消订单失败:', error)
    alert('操作失败，请重试')
  }
}

// 导出订单数据
const exportOrders = () => {
  alert('导出功能开发中...')
}

// 分页操作
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadOrders()
  }
}

// 更改每页显示数量
const changePageSize = () => {
  currentPage.value = 1
  loadOrders()
}

// 页面加载时执行
onMounted(() => {
  loadOrders()
  loadOrderStats()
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

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input {
  padding: 10px 12px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.date-input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.date-separator {
  color: #666;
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

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover {
  background: #7f8c8d;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #c0392b;
}

.btn-danger:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

/* 订单统计卡片样式 */
.order-stats {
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

/* 订单列表样式 */
.order-list-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.order-table {
  width: 100%;
  border-collapse: collapse;
}

.order-table th,
.order-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.order-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #666;
  font-size: 14px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.order-table td {
  color: #333;
}

.order-table .username {
  margin: 0 0 4px 0;
  font-weight: 500;
}

.order-table .phone {
  margin: 0;
  font-size: 12px;
  color: #666;
}

.price {
  font-weight: 600;
  color: #e74c3c;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-pending_payment {
  background: #f1c40f;
  color: white;
}

.status-pending_shipment {
  background: #3498db;
  color: white;
}

.status-shipped {
  background: #9b59b6;
  color: white;
}

.status-delivered {
  background: #2ecc71;
  color: white;
}

.status-completed {
  background: #1abc9c;
  color: white;
}

.status-cancelled {
  background: #e74c3c;
  color: white;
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

.btn-ship {
  background: #2ecc71;
  color: white;
}

.btn-ship:hover:not(:disabled) {
  background: #27ae60;
}

.btn-cancel {
  background: #e74c3c;
  color: white;
}

.btn-cancel:hover:not(:disabled) {
  background: #c0392b;
}

.btn-refund {
  background: #f39c12;
  color: white;
}

.btn-refund:hover:not(:disabled) {
  background: #e67e22;
}

.btn-ship:disabled,
.btn-cancel:disabled,
.btn-refund:disabled {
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
  
  .date-range {
    flex-direction: column;
    align-items: stretch;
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
  
  .order-stats {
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
  .order-list-container,
  .pagination {
    padding: 16px 12px;
  }
  
  .order-stats {
    grid-template-columns: 1fr;
  }
  
  .order-table th,
  .order-table td {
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

.icon-export::before {
  content: '📤';
}

.icon-cancel::before {
  content: '❌';
}
</style>