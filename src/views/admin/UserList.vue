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
          <h1>用户管理</h1>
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
              placeholder="搜索用户名、手机号或邮箱"
              class="search-input"
              @keypress.enter="searchUsers"
            />
            <button class="search-btn" @click="searchUsers">搜索</button>
            
            <select v-model="roleFilter" class="filter-select">
              <option value="">全部角色</option>
              <option value="user">普通用户</option>
              <option value="vip">VIP用户</option>
              <option value="member">会员用户</option>
            </select>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="active">活跃</option>
              <option value="inactive">禁用</option>
            </select>
            
            <div class="date-range">
              <input 
                type="date" 
                v-model="registerStartDate" 
                class="date-input"
                placeholder="注册开始日期"
              />
              <span class="date-separator">至</span>
              <input 
                type="date" 
                v-model="registerEndDate" 
                class="date-input"
                placeholder="注册结束日期"
              />
            </div>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="refreshUsers">
              <i class="icon-refresh"></i> 刷新
            </button>
            <button class="btn btn-secondary" @click="exportUsers">
              <i class="icon-export"></i> 导出用户
            </button>
            <button class="btn btn-danger" @click="batchDisableUsers" :disabled="selectedUsers.length === 0">
              <i class="icon-disable"></i> 批量禁用
            </button>
            <button class="btn btn-success" @click="batchEnableUsers" :disabled="selectedUsers.length === 0">
              <i class="icon-enable"></i> 批量启用
            </button>
            <button class="btn btn-info" @click="addUser">
              <i class="icon-add"></i> 添加用户
            </button>
          </div>
        </div>
        
        <!-- 用户统计卡片 -->
        <div class="user-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalUsers }}</div>
            <div class="stat-label">总用户数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.activeUsers }}</div>
            <div class="stat-label">活跃用户</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.vipUsers }}</div>
            <div class="stat-label">VIP用户</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.newUsersToday }}</div>
            <div class="stat-label">今日新增</div>
          </div>
        </div>
        
        <!-- 用户列表 -->
        <div class="user-list-container">
          <table class="user-table">
            <thead>
              <tr>
                <th width="50">
                  <input 
                    type="checkbox" 
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  />
                </th>
                <th width="80">用户头像</th>
                <th width="120">用户名</th>
                <th width="150">手机号</th>
                <th width="150">邮箱</th>
                <th width="100">用户角色</th>
                <th width="100">用户状态</th>
                <th width="120">注册时间</th>
                <th width="120">最后登录</th>
                <th width="150">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>
                  <input 
                    type="checkbox" 
                    v-model="selectedUsers"
                    :value="user.id"
                  />
                </td>
                <td>
                  <div class="user-avatar">
                    <img :src="user.avatar || 'https://picsum.photos/id/' + (user.id % 100) + '/50/50'" alt="用户头像">
                  </div>
                </td>
                <td>
                  <div class="username-display">
                    <span class="username">{{ user.username }}</span>
                    <span class="user-id">#{{ user.id }}</span>
                  </div>
                </td>
                <td>{{ user.phone || '-' }}</td>
                <td>{{ user.email || '-' }}</td>
                <td>
                  <span class="role-badge" :class="`role-${user.role}`">
                    {{ getRoleText(user.role) }}
                  </span>
                </td>
                <td>
                  <span class="status-badge" :class="`status-${user.status}`">
                    {{ user.status === 'active' ? '活跃' : '禁用' }}
                  </span>
                </td>
                <td>{{ formatDate(user.registeredAt) }}</td>
                <td>{{ formatDate(user.lastLoginAt) }}</td>
                <td>
                  <button class="action-btn btn-view" @click="viewUser(user.id)">
                    查看
                  </button>
                  <button class="action-btn btn-edit" @click="editUser(user.id)">
                    编辑
                  </button>
                  <button 
                    class="action-btn btn-disable" 
                    @click="toggleUserStatus(user.id)"
                  >
                    {{ user.status === 'active' ? '禁用' : '启用' }}
                  </button>
                  <button 
                    class="action-btn btn-delete" 
                    @click="deleteUser(user.id)"
                  >
                    删除
                  </button>
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="10" class="loading">加载中...</td>
              </tr>
              <tr v-else-if="users.length === 0">
                <td colspan="10" class="no-data">暂无用户数据</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- 分页 -->
        <div class="pagination" v-if="!loading && users.length > 0">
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
const expandedSubmenu = ref('users') // 默认展开用户管理子菜单
const sidebarCollapsed = ref(false)
const user = ref({})
const users = ref([])
const loading = ref(false)
const selectedUsers = ref([])
const selectAll = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const roleFilter = ref('')
const statusFilter = ref('')
const registerStartDate = ref('')
const registerEndDate = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const totalCount = ref(0)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

// 用户统计
const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  vipUsers: 0,
  newUsersToday: 0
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
    selectedUsers.value = users.value.map(user => user.id)
  } else {
    selectedUsers.value = []
  }
}

// 更新全选状态
const updateSelectAll = () => {
  selectAll.value = users.value.length > 0 && selectedUsers.value.length === users.value.length
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-' // 如果没有日期，返回'-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取角色文本
const getRoleText = (role) => {
  const roleMap = {
    user: '普通用户',
    vip: 'VIP用户',
    member: '会员用户',
    admin: '管理员'
  }
  return roleMap[role] || role
}

// 加载用户列表
const loadUsers = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      role: roleFilter.value,
      status: statusFilter.value,
      registerStartDate: registerStartDate.value,
      registerEndDate: registerEndDate.value
    }
    
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.user.getAll(params)
    // users.value = response.data
    // totalCount.value = response.total
    
    // 模拟加载用户数据
    setTimeout(() => {
      users.value = generateMockUsers()
      totalCount.value = 1056 // 模拟总记录数
      updateSelectAll()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载用户列表失败:', error)
    loading.value = false
  }
}

// 加载用户统计数据
const loadUserStats = async () => {
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.user.getStats()
    // stats.value = response
    
    // 模拟加载用户统计数据
    stats.value = {
      totalUsers: 1286,
      activeUsers: 954,
      vipUsers: 128,
      newUsersToday: 32
    }
  } catch (error) {
    console.error('加载用户统计失败:', error)
  }
}

// 生成模拟用户数据
const generateMockUsers = () => {
  const mockUsers = []
  const startIndex = (currentPage.value - 1) * pageSize.value
  const roles = ['user', 'vip', 'member']
  const statuses = ['active', 'inactive']
  
  for (let i = 1; i <= pageSize.value; i++) {
    const id = startIndex + i
    if (id > 1056) break // 模拟总共有1056条数据
    
    const role = roles[Math.floor(Math.random() * roles.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const isPhoneProvided = Math.random() > 0.3
    const isEmailProvided = Math.random() > 0.4
    
    mockUsers.push({
      id,
      username: `user${String(id).padStart(4, '0')}`,
      avatar: Math.random() > 0.2 ? `https://picsum.photos/id/${id % 100}/50/50` : '',
      phone: isPhoneProvided ? `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}` : '',
      email: isEmailProvided ? `user${id}@example.com` : '',
      role,
      status,
      registeredAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      lastLoginAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
    })
  }
  
  return mockUsers
}

// 搜索用户
const searchUsers = () => {
  currentPage.value = 1
  loadUsers()
}

// 刷新用户列表
const refreshUsers = () => {
  loadUsers()
  loadUserStats()
}

// 查看用户详情
const viewUser = (userId) => {
  router.push(`/admin/users/${userId}`)
}

// 编辑用户
const editUser = (userId) => {
  router.push(`/admin/users/${userId}/edit`)
}

// 切换用户状态（禁用/启用）
const toggleUserStatus = async (userId) => {
  const user = users.value.find(u => u.id === userId)
  if (!user) return
  
  const newStatus = user.status === 'active' ? 'inactive' : 'active'
  const actionText = newStatus === 'active' ? '启用' : '禁用'
  
  if (!confirm(`确定要${actionText}该用户吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API更新用户状态
    // await apiService.user.updateStatus(userId, { status: newStatus })
    
    // 模拟API调用
    setTimeout(() => {
      user.status = newStatus
      alert(`用户${actionText}成功`)
    }, 300)
  } catch (error) {
    console.error(`用户${actionText}失败:`, error)
    alert(`操作失败，请重试`)
  }
}

// 删除用户
const deleteUser = async (userId) => {
  if (!confirm('确定要删除该用户吗？此操作不可恢复！')) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API删除用户
    // await apiService.user.delete(userId)
    
    // 模拟API调用
    setTimeout(() => {
      const index = users.value.findIndex(u => u.id === userId)
      if (index > -1) {
        users.value.splice(index, 1)
        totalCount.value--
      }
      alert('用户删除成功')
    }, 300)
  } catch (error) {
    console.error('删除用户失败:', error)
    alert('操作失败，请重试')
  }
}

// 批量禁用用户
const batchDisableUsers = async () => {
  if (selectedUsers.value.length === 0) {
    alert('请先选择要禁用的用户')
    return
  }
  
  const activeUsers = users.value.filter(user => 
    selectedUsers.value.includes(user.id) && user.status === 'active'
  )
  
  if (activeUsers.length === 0) {
    alert('所选用户中没有可禁用的用户')
    return
  }
  
  if (!confirm(`确定要禁用选中的 ${activeUsers.length} 个用户吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API批量禁用用户
    // await apiService.user.batchUpdateStatus(selectedUsers.value, { status: 'inactive' })
    
    // 模拟API调用
    setTimeout(() => {
      users.value.forEach(user => {
        if (activeUsers.some(u => u.id === user.id)) {
          user.status = 'inactive'
        }
      })
      selectedUsers.value = []
      selectAll.value = false
      alert('用户批量禁用成功')
    }, 300)
  } catch (error) {
    console.error('批量禁用用户失败:', error)
    alert('操作失败，请重试')
  }
}

// 批量启用用户
const batchEnableUsers = async () => {
  if (selectedUsers.value.length === 0) {
    alert('请先选择要启用的用户')
    return
  }
  
  const inactiveUsers = users.value.filter(user => 
    selectedUsers.value.includes(user.id) && user.status === 'inactive'
  )
  
  if (inactiveUsers.length === 0) {
    alert('所选用户中没有可启用的用户')
    return
  }
  
  if (!confirm(`确定要启用选中的 ${inactiveUsers.length} 个用户吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API批量启用用户
    // await apiService.user.batchUpdateStatus(selectedUsers.value, { status: 'active' })
    
    // 模拟API调用
    setTimeout(() => {
      users.value.forEach(user => {
        if (inactiveUsers.some(u => u.id === user.id)) {
          user.status = 'active'
        }
      })
      selectedUsers.value = []
      selectAll.value = false
      alert('用户批量启用成功')
    }, 300)
  } catch (error) {
    console.error('批量启用用户失败:', error)
    alert('操作失败，请重试')
  }
}

// 导出用户数据
const exportUsers = () => {
  alert('导出功能开发中...')
}

// 添加用户
const addUser = () => {
  router.push('/admin/users/create')
}

// 分页操作
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadUsers()
  }
}

// 更改每页显示数量
const changePageSize = () => {
  currentPage.value = 1
  loadUsers()
}

// 页面加载时执行
onMounted(() => {
  loadUsers()
  loadUserStats()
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

.btn-success {
  background: #2ecc71;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #27ae60;
}

.btn-success:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.btn-info {
  background: #1abc9c;
  color: white;
}

.btn-info:hover {
  background: #16a085;
}

/* 用户统计卡片样式 */
.user-stats {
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

/* 用户列表样式 */
.user-list-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.user-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #666;
  font-size: 14px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.user-table td {
  color: #333;
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.username-display {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username-display .username {
  font-weight: 600;
}

.username-display .user-id {
  font-size: 12px;
  color: #999;
}

.role-badge,
.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.role-user {
  background: #3498db;
  color: white;
}

.role-vip {
  background: #f39c12;
  color: white;
}

.role-member {
  background: #9b59b6;
  color: white;
}

.role-admin {
  background: #e74c3c;
  color: white;
}

.status-active {
  background: #2ecc71;
  color: white;
}

.status-inactive {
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

.btn-edit {
  background: #f39c12;
  color: white;
}

.btn-edit:hover {
  background: #e67e22;
}

.btn-disable {
  background: #e74c3c;
  color: white;
}

.btn-disable:hover {
  background: #c0392b;
}

.btn-delete {
  background: #95a5a6;
  color: white;
}

.btn-delete:hover {
  background: #7f8c8d;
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
  
  .user-stats {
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
  .user-list-container,
  .pagination {
    padding: 16px 12px;
  }
  
  .user-stats {
    grid-template-columns: 1fr;
  }
  
  .user-table th,
  .user-table td {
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

.icon-disable::before {
  content: '🔒';
}

.icon-enable::before {
  content: '🔓';
}

.icon-add::before {
  content: '➕';
}
</style>