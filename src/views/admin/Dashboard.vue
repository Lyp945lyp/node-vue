<template>
  <div class="admin-layout">
    <!-- 侧边栏导航 -->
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
          <h1>仪表盘</h1>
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
        <!-- 数据概览卡片 -->
        <div class="dashboard-cards">
          <div class="card">
            <div class="card-icon card-icon-primary">
              <i class="icon-product"></i>
            </div>
            <div class="card-content">
              <p class="card-title">商品总数</p>
              <p class="card-value">{{ statistics.productCount }}</p>
              <p class="card-change" :class="{ positive: statistics.productChange > 0, negative: statistics.productChange < 0 }">
                {{ statistics.productChange > 0 ? '+' : '' }}{{ statistics.productChange }}%
                <span>较上月</span>
              </p>
            </div>
          </div>
          
          <div class="card">
            <div class="card-icon card-icon-secondary">
              <i class="icon-order"></i>
            </div>
            <div class="card-content">
              <p class="card-title">今日订单</p>
              <p class="card-value">{{ statistics.todayOrders }}</p>
              <p class="card-change" :class="{ positive: statistics.orderChange > 0, negative: statistics.orderChange < 0 }">
                {{ statistics.orderChange > 0 ? '+' : '' }}{{ statistics.orderChange }}%
                <span>较昨日</span>
              </p>
            </div>
          </div>
          
          <div class="card">
            <div class="card-icon card-icon-success">
              <i class="icon-revenue"></i>
            </div>
            <div class="card-content">
              <p class="card-title">今日销售额</p>
              <p class="card-value">¥{{ statistics.todayRevenue }}</p>
              <p class="card-change" :class="{ positive: statistics.revenueChange > 0, negative: statistics.revenueChange < 0 }">
                {{ statistics.revenueChange > 0 ? '+' : '' }}{{ statistics.revenueChange }}%
                <span>较昨日</span>
              </p>
            </div>
          </div>
          
          <div class="card">
            <div class="card-icon card-icon-warning">
              <i class="icon-user"></i>
            </div>
            <div class="card-content">
              <p class="card-title">新用户</p>
              <p class="card-value">{{ statistics.newUsers }}</p>
              <p class="card-change" :class="{ positive: statistics.userChange > 0, negative: statistics.userChange < 0 }">
                {{ statistics.userChange > 0 ? '+' : '' }}{{ statistics.userChange }}%
                <span>较昨日</span>
              </p>
            </div>
          </div>
        </div>
        
        <!-- 图表区域 -->
        <div class="charts-section">
          <div class="chart-container">
            <h3>销售趋势</h3>
            <div class="chart-placeholder">
              <p>销售数据图表将显示在这里</p>
            </div>
          </div>
          
          <div class="chart-container">
            <h3>热门商品</h3>
            <div class="chart-placeholder">
              <p>热门商品图表将显示在这里</p>
            </div>
          </div>
        </div>
        
        <!-- 最近订单 -->
        <div class="recent-orders">
          <div class="section-header">
            <h3>最近订单</h3>
            <router-link to="/admin/orders" class="view-all">查看全部</router-link>
          </div>
          
          <table class="orders-table">
            <thead>
              <tr>
                <th>订单号</th>
                <th>用户</th>
                <th>金额</th>
                <th>状态</th>
                <th>时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recentOrders" :key="order.id">
                <td>{{ order.orderNo }}</td>
                <td>{{ order.username }}</td>
                <td>¥{{ order.amount }}</td>
                <td>
                  <span class="status-badge" :class="`status-${order.status}`">
                    {{ getStatusText(order.status) }}
                  </span>
                </td>
                <td>{{ formatDate(order.createdAt) }}</td>
                <td>
                  <router-link :to="`/admin/orders/${order.id}`" class="view-btn">查看</router-link>
                </td>
              </tr>
              <tr v-if="recentOrders.length === 0">
                <td colspan="6" class="no-data">暂无订单数据</td>
              </tr>
            </tbody>
          </table>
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
const expandedSubmenu = ref('')
const sidebarCollapsed = ref(false)
const user = ref({})
const statistics = ref({
  productCount: 0,
  todayOrders: 0,
  todayRevenue: 0,
  newUsers: 0,
  productChange: 0,
  orderChange: 0,
  revenueChange: 0,
  userChange: 0
})
const recentOrders = ref([])
const loading = ref(false)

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

// 加载仪表盘数据
const loadDashboardData = async () => {
  loading.value = true
  try {
    // 获取用户信息
    const userInfo = await apiService.auth.getCurrentUser()
    user.value = userInfo
    
    // 模拟加载统计数据
    // 在实际应用中，应该从API获取这些数据
    setTimeout(() => {
      statistics.value = {
        productCount: 856,
        todayOrders: 23,
        todayRevenue: 12580.50,
        newUsers: 48,
        productChange: 12.5,
        orderChange: -3.2,
        revenueChange: 8.7,
        userChange: 15.3
      }
      
      // 模拟最近订单数据
      recentOrders.value = [
        {
          id: 1,
          orderNo: '202405280001',
          username: '张三',
          amount: 258.00,
          status: 'pending_payment',
          createdAt: '2024-05-28T10:30:00'
        },
        {
          id: 2,
          orderNo: '202405280002',
          username: '李四',
          amount: 129.50,
          status: 'pending_shipment',
          createdAt: '2024-05-28T09:15:00'
        },
        {
          id: 3,
          orderNo: '202405280003',
          username: '王五',
          amount: 456.75,
          status: 'shipped',
          createdAt: '2024-05-28T08:45:00'
        },
        {
          id: 4,
          orderNo: '202405280004',
          username: '赵六',
          amount: 89.90,
          status: 'completed',
          createdAt: '2024-05-28T07:20:00'
        }
      ]
      
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载仪表盘数据失败:', error)
    loading.value = false
  }
}

// 页面加载时执行
onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式 */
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

/* 仪表盘卡片样式 */
.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 24px;
  color: white;
}

.card-icon-primary {
  background: #3498db;
}

.card-icon-secondary {
  background: #9b59b6;
}

.card-icon-success {
  background: #2ecc71;
}

.card-icon-warning {
  background: #f39c12;
}

.card-content {
  flex: 1;
}

.card-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.card-value {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
}

.card-change {
  margin: 0;
  font-size: 12px;
}

.card-change.positive {
  color: #2ecc71;
}

.card-change.negative {
  color: #e74c3c;
}

.card-change span {
  margin-left: 4px;
  color: #999;
}

/* 图表区域样式 */
.charts-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.chart-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.chart-container h3 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.chart-placeholder {
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9f9f9;
  border-radius: 4px;
  color: #999;
}

/* 最近订单样式 */
.recent-orders {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.view-all {
  color: #3498db;
  text-decoration: none;
  font-size: 14px;
}

.view-all:hover {
  text-decoration: underline;
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
}

.orders-table th,
.orders-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.orders-table th {
  font-weight: 600;
  color: #666;
  font-size: 14px;
}

.orders-table td {
  color: #333;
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

.status-cancelled {
  background: #e74c3c;
  color: white;
}

.status-completed {
  background: #1abc9c;
  color: white;
}

.view-btn {
  color: #3498db;
  text-decoration: none;
  font-size: 14px;
  padding: 4px 8px;
  border: 1px solid #3498db;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.view-btn:hover {
  background: #3498db;
  color: white;
}

.no-data {
  text-align: center;
  color: #999;
  padding: 40px !important;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .charts-section {
    grid-template-columns: 1fr;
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
  
  .dashboard-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .orders-table {
    display: block;
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .dashboard-cards {
    grid-template-columns: 1fr;
  }
  
  .content-wrapper {
    padding: 10px;
  }
}

/* 图标样式（使用简单的CSS图标代替字体图标） */
.icon-home::before {
  content: '🏠';
}

.icon-products::before {
  content: '🛍️';
}

.icon-product::before {
  content: '📦';
}

.icon-orders::before {
  content: '📋';
}

.icon-order::before {
  content: '🧾';
}

.icon-revenue::before {
  content: '💰';
}

.icon-users::before {
  content: '👥';
}

.icon-user::before {
  content: '👤';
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
</style>