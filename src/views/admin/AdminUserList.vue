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
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/products') || currentRoute.startsWith('/admin/categories') || currentRoute.startsWith('/admin/brands') }">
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
              <li><router-link to="/admin/admin-users" class="active">管理员列表</router-link></li>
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
          <h1>管理员列表</h1>
        </div>
        
        <div class="header-right">
          <div class="user-info">
            <div class="avatar">
              <img :src="currentAdmin.avatar || 'https://picsum.photos/id/64/40/40'" alt="管理员头像">
            </div>
            <div class="user-details">
              <p class="username">{{ currentAdmin.username || '管理员' }}</p>
              <p class="role">{{ currentAdmin.role || '超级管理员' }}</p>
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
              placeholder="搜索用户名或邮箱"
              class="search-input"
              @keypress.enter="searchAdmins"
            />
            <button class="search-btn" @click="searchAdmins">搜索</button>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="active">启用</option>
              <option value="inactive">禁用</option>
            </select>
            
            <select v-model="roleFilter" class="filter-select">
              <option value="">全部角色</option>
              <option value="superadmin">超级管理员</option>
              <option value="admin">管理员</option>
              <option value="editor">编辑</option>
              <option value="viewer">查看者</option>
            </select>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="refreshAdmins">
              <i class="icon-refresh"></i> 刷新
            </button>
            <button class="btn btn-info" @click="createAdmin">
              <i class="icon-add"></i> 添加管理员
            </button>
            <button class="btn btn-danger" @click="batchDeleteAdmins" :disabled="selectedAdmins.length === 0">
              <i class="icon-delete"></i> 批量删除
            </button>
            <button class="btn btn-warning" @click="showResetPasswordDialog" :disabled="selectedAdmins.length !== 1">
              <i class="icon-reset"></i> 重置密码
            </button>
          </div>
        </div>
        
        <!-- 管理员统计卡片 -->
        <div class="admin-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalAdmins }}</div>
            <div class="stat-label">管理员总数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.activeAdmins }}</div>
            <div class="stat-label">活跃管理员</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.newAdmins }}</div>
            <div class="stat-label">新增管理员</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.lastLogin }}</div>
            <div class="stat-label">最后登录</div>
          </div>
        </div>
        
        <!-- 管理员列表表格 -->
        <div class="admin-table-container">
          <div v-if="loading" class="table-loading">加载中...</div>
          <div v-else-if="admins.length === 0" class="table-empty">暂无管理员数据</div>
          <div v-else>
            <table class="admin-table">
              <thead>
                <tr>
                  <th width="60">
                    <input 
                      type="checkbox" 
                      v-model="selectAll" 
                      class="select-all-checkbox"
                    />
                  </th>
                  <th width="80">ID</th>
                  <th width="100">头像</th>
                  <th width="150">用户名</th>
                  <th>邮箱</th>
                  <th width="120">角色</th>
                  <th width="120">状态</th>
                  <th width="160">创建时间</th>
                  <th width="160">最后登录</th>
                  <th width="180">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="admin in filteredAdmins" 
                  :key="admin.id"
                  :class="{ selected: selectedAdmins.includes(admin.id) }"
                >
                  <td>
                    <input 
                      type="checkbox" 
                      v-model="selectedAdmins"
                      :value="admin.id"
                      class="admin-checkbox"
                      :disabled="admin.id === currentAdmin.id || admin.role === 'superadmin'"
                    />
                  </td>
                  <td>{{ admin.id }}</td>
                  <td>
                    <img 
                      :src="admin.avatar || 'https://picsum.photos/id/' + (admin.id % 100) + '/40/40'" 
                      alt="{{ admin.username }}"
                      class="admin-avatar"
                    >
                  </td>
                  <td>{{ admin.username }}</td>
                  <td>{{ admin.email }}</td>
                  <td>
                    <span class="role-badge" :class="`role-${admin.role}`">
                      {{ getRoleName(admin.role) }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" :class="`status-${admin.status}`">
                      {{ admin.status === 'active' ? '启用' : '禁用' }}
                    </span>
                  </td>
                  <td>{{ formatDate(admin.createdAt) }}</td>
                  <td>{{ formatDateTime(admin.lastLogin) }}</td>
                  <td>
                    <div class="action-buttons-small">
                      <button 
                        class="btn btn-view-small" 
                        @click="viewAdmin(admin.id)"
                        :disabled="!canView(admin)"
                      >
                        查看
                      </button>
                      <button 
                        class="btn btn-edit-small" 
                        @click="editAdmin(admin)"
                        :disabled="!canEdit(admin)"
                      >
                        编辑
                      </button>
                      <button 
                        class="btn btn-status-small"
                        @click="toggleAdminStatus(admin.id, admin.status)"
                        :disabled="!canChangeStatus(admin)"
                      >
                        {{ admin.status === 'active' ? '禁用' : '启用' }}
                      </button>
                      <button 
                        class="btn btn-delete-small" 
                        @click="deleteAdmin(admin)"
                        :disabled="!canDelete(admin)"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- 分页 -->
        <div class="pagination" v-if="!loading && admins.length > 0">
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
    
    <!-- 重置密码对话框 -->
    <div v-if="showResetPassword" class="modal-overlay" @click.self="closeResetPasswordDialog">
      <div class="modal">
        <div class="modal-header">
          <h2>重置密码</h2>
          <button class="close-btn" @click="closeResetPasswordDialog">&times;</button>
        </div>
        <div class="modal-body">
          <p>确定要重置管理员 <strong>{{ resetPasswordAdmin?.username }}</strong> 的密码吗？</p>
          <p>重置后，新密码将为：<strong>{{ tempPassword }}</strong></p>
          <p>请确保在重置后立即告知用户新密码，并督促其修改密码。</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeResetPasswordDialog">取消</button>
          <button class="btn btn-primary" @click="confirmResetPassword">确认重置</button>
        </div>
      </div>
    </div>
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
const currentAdmin = ref({
  id: 1, // 当前登录管理员ID，通常从会话中获取
  username: 'admin',
  role: 'superadmin',
  avatar: 'https://picsum.photos/id/64/40/40'
})
const admins = ref([])
const loading = ref(false)
const selectedAdmins = ref([])
const searchKeyword = ref('')
const statusFilter = ref('')
const roleFilter = ref('')
const showResetPassword = ref(false)
const resetPasswordAdmin = ref(null)
const tempPassword = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const totalCount = ref(0)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

// 管理员统计
const stats = ref({
  totalAdmins: 0,
  activeAdmins: 0,
  newAdmins: 0,
  lastLogin: '-'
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

// 全选功能
const selectAll = computed({
  get() {
    return selectedAdmins.value.length > 0 && 
           selectedAdmins.value.length === getFilteredAdminsWithoutCurrent().length
  },
  set(value) {
    if (value) {
      selectedAdmins.value = getFilteredAdminsWithoutCurrent().map(admin => admin.id)
    } else {
      selectedAdmins.value = []
    }
  }
})

// 获取过滤后的管理员列表（不包含当前登录管理员）
const getFilteredAdminsWithoutCurrent = () => {
  return admins.value.filter(admin => 
    admin.id !== currentAdmin.value.id && admin.role !== 'superadmin' && 
    (statusFilter.value === '' || admin.status === statusFilter.value) &&
    (roleFilter.value === '' || admin.role === roleFilter.value) &&
    (searchKeyword.value === '' || 
     admin.username.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
     admin.email.toLowerCase().includes(searchKeyword.value.toLowerCase()))
  )
}

// 过滤后的管理员列表
const filteredAdmins = computed(() => {
  let result = [...admins.value]
  
  // 按用户名和邮箱搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(admin => 
      admin.username.toLowerCase().includes(keyword) ||
      admin.email.toLowerCase().includes(keyword)
    )
  }
  
  // 按状态过滤
  if (statusFilter.value) {
    result = result.filter(admin => admin.status === statusFilter.value)
  }
  
  // 按角色过滤
  if (roleFilter.value) {
    result = result.filter(admin => admin.role === roleFilter.value)
  }
  
  // 按创建日期倒序排序
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  // 分页
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  result = result.slice(startIndex, endIndex)
  
  return result
})

// 权限检查函数
const canView = (admin) => {
  return true // 默认所有管理员都可以查看
}

const canEdit = (admin) => {
  // 超级管理员可以编辑所有非超级管理员
  // 其他管理员不能编辑超级管理员和自己
  if (currentAdmin.value.role === 'superadmin') {
    return admin.role !== 'superadmin'
  }
  return admin.id !== currentAdmin.value.id && admin.role !== 'superadmin'
}

const canChangeStatus = (admin) => {
  // 超级管理员可以更改所有非超级管理员的状态
  // 其他管理员不能更改超级管理员和自己的状态
  if (currentAdmin.value.role === 'superadmin') {
    return admin.role !== 'superadmin'
  }
  return admin.id !== currentAdmin.value.id && admin.role !== 'superadmin'
}

const canDelete = (admin) => {
  // 超级管理员可以删除所有非超级管理员
  // 其他管理员不能删除任何管理员
  if (currentAdmin.value.role === 'superadmin') {
    return admin.role !== 'superadmin' && admin.id !== currentAdmin.value.id
  }
  return false
}

// 工具函数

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

// 获取角色名称
const getRoleName = (role) => {
  const roleMap = {
    'superadmin': '超级管理员',
    'admin': '管理员',
    'editor': '编辑',
    'viewer': '查看者'
  }
  return roleMap[role] || role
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

// 格式化日期时间
const formatDateTime = (dateString) => {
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

// 生成临时密码
const generateTempPassword = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()'
  let password = ''
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// 加载管理员列表
const loadAdmins = async () => {
  loading.value = true
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.admin.getAll()
    // admins.value = response.data
    // totalCount.value = response.total
    
    // 模拟加载管理员数据
    setTimeout(() => {
      admins.value = generateMockAdmins()
      totalCount.value = admins.value.length
      loadAdminStats()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载管理员列表失败:', error)
    loading.value = false
  }
}

// 加载管理员统计
const loadAdminStats = () => {
  // 计算新增管理员（假设7天内为新增）
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  
  // 计算最后登录时间
  const activeAdmins = admins.value.filter(admin => admin.status === 'active' && admin.lastLogin)
  activeAdmins.sort((a, b) => new Date(b.lastLogin) - new Date(a.lastLogin))
  const lastLogin = activeAdmins.length > 0 ? formatDateTime(activeAdmins[0].lastLogin) : '-'
  
  stats.value = {
    totalAdmins: admins.value.length,
    activeAdmins: admins.value.filter(admin => admin.status === 'active').length,
    newAdmins: admins.value.filter(admin => new Date(admin.createdAt) >= sevenDaysAgo).length,
    lastLogin: lastLogin
  }
}

// 生成模拟管理员数据
const generateMockAdmins = () => {
  const mockAdmins = [
    {
      id: 1,
      username: 'admin',
      email: 'admin@example.com',
      role: 'superadmin',
      status: 'active',
      avatar: 'https://picsum.photos/id/64/40/40',
      createdAt: '2023-01-10T08:00:00Z',
      lastLogin: '2024-03-10T15:30:00Z'
    },
    {
      id: 2,
      username: 'johndoe',
      email: 'john@example.com',
      role: 'admin',
      status: 'active',
      avatar: 'https://picsum.photos/id/177/40/40',
      createdAt: '2023-02-15T10:30:00Z',
      lastLogin: '2024-03-09T14:20:00Z'
    },
    {
      id: 3,
      username: 'janesmith',
      email: 'jane@example.com',
      role: 'admin',
      status: 'active',
      avatar: 'https://picsum.photos/id/237/40/40',
      createdAt: '2023-03-20T14:15:00Z',
      lastLogin: '2024-03-08T09:10:00Z'
    },
    {
      id: 4,
      username: 'michael',
      email: 'michael@example.com',
      role: 'editor',
      status: 'active',
      avatar: 'https://picsum.photos/id/216/40/40',
      createdAt: '2023-04-12T16:45:00Z',
      lastLogin: '2024-03-07T11:55:00Z'
    },
    {
      id: 5,
      username: 'sarah',
      email: 'sarah@example.com',
      role: 'editor',
      status: 'active',
      avatar: 'https://picsum.photos/id/239/40/40',
      createdAt: '2023-05-08T09:20:00Z',
      lastLogin: '2024-03-06T15:30:00Z'
    },
    {
      id: 6,
      username: 'robert',
      email: 'robert@example.com',
      role: 'viewer',
      status: 'active',
      avatar: 'https://picsum.photos/id/180/40/40',
      createdAt: '2023-06-15T11:30:00Z',
      lastLogin: '2024-03-05T13:15:00Z'
    },
    {
      id: 7,
      username: 'emily',
      email: 'emily@example.com',
      role: 'viewer',
      status: 'inactive',
      avatar: 'https://picsum.photos/id/184/40/40',
      createdAt: '2023-07-20T14:50:00Z',
      lastLogin: '2024-02-20T10:20:00Z'
    },
    {
      id: 8,
      username: 'david',
      email: 'david@example.com',
      role: 'editor',
      status: 'active',
      avatar: 'https://picsum.photos/id/228/40/40',
      createdAt: '2023-08-12T09:15:00Z',
      lastLogin: '2024-03-04T16:40:00Z'
    },
    {
      id: 9,
      username: 'linda',
      email: 'linda@example.com',
      role: 'admin',
      status: 'inactive',
      avatar: 'https://picsum.photos/id/235/40/40',
      createdAt: '2023-09-05T11:45:00Z',
      lastLogin: '2024-02-15T09:30:00Z'
    },
    {
      id: 10,
      username: 'richard',
      email: 'richard@example.com',
      role: 'viewer',
      status: 'active',
      avatar: 'https://picsum.photos/id/240/40/40',
      createdAt: '2023-10-18T15:20:00Z',
      lastLogin: '2024-03-03T14:10:00Z'
    },
    {
      id: 11,
      username: 'susan',
      email: 'susan@example.com',
      role: 'editor',
      status: 'active',
      avatar: 'https://picsum.photos/id/245/40/40',
      createdAt: '2023-11-22T10:30:00Z',
      lastLogin: '2024-03-02T11:25:00Z'
    },
    {
      id: 12,
      username: 'thomas',
      email: 'thomas@example.com',
      role: 'admin',
      status: 'active',
      avatar: 'https://picsum.photos/id/247/40/40',
      createdAt: '2023-12-10T14:45:00Z',
      lastLogin: '2024-03-01T15:40:00Z'
    }
  ]
  
  return mockAdmins
}

// 搜索管理员
const searchAdmins = () => {
  currentPage.value = 1
}

// 刷新管理员列表
const refreshAdmins = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  roleFilter.value = ''
  currentPage.value = 1
  loadAdmins()
}

// 查看管理员详情
const viewAdmin = (adminId) => {
  router.push(`/admin/admin-users/${adminId}`)
}

// 编辑管理员
const editAdmin = (admin) => {
  router.push(`/admin/admin-users/${admin.id}/edit`)
}

// 切换管理员状态
const toggleAdminStatus = async (adminId, currentStatus) => {
  const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
  const actionText = newStatus === 'active' ? '启用' : '禁用'
  
  if (!confirm(`确定要${actionText}该管理员吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API更新管理员状态
    // await apiService.admin.updateStatus(adminId, { status: newStatus })
    
    // 模拟API调用
    setTimeout(() => {
      const admin = admins.value.find(a => a.id === adminId)
      if (admin) {
        admin.status = newStatus
      }
      loadAdminStats()
      alert(`管理员${actionText}成功`)
    }, 300)
  } catch (error) {
    console.error(`管理员${actionText}失败:`, error)
    alert(`操作失败，请重试`)
  }
}

// 删除管理员
const deleteAdmin = async (admin) => {
  if (!canDelete(admin)) {
    alert('您没有权限执行此操作')
    return
  }
  
  if (!confirm('确定要删除该管理员吗？删除后将无法恢复！')) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API删除管理员
    // await apiService.admin.delete(admin.id)
    
    // 模拟API调用
    setTimeout(() => {
      const index = admins.value.findIndex(a => a.id === admin.id)
      if (index > -1) {
        admins.value.splice(index, 1)
      }
      
      // 从选中列表中移除
      const selectedIndex = selectedAdmins.value.indexOf(admin.id)
      if (selectedIndex > -1) {
        selectedAdmins.value.splice(selectedIndex, 1)
      }
      
      loadAdminStats()
      alert('管理员删除成功')
    }, 300)
  } catch (error) {
    console.error('删除管理员失败:', error)
    alert('操作失败，请重试')
  }
}

// 批量删除管理员
const batchDeleteAdmins = async () => {
  if (selectedAdmins.value.length === 0) {
    alert('请选择要删除的管理员')
    return
  }
  
  if (!confirm(`确定要删除选中的 ${selectedAdmins.value.length} 个管理员吗？删除后将无法恢复！`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API批量删除管理员
    // await apiService.admin.batchDelete(selectedAdmins.value)
    
    // 模拟API调用
    setTimeout(() => {
      // 从管理员列表中移除选中的管理员
      admins.value = admins.value.filter(admin => !selectedAdmins.value.includes(admin.id))
      
      // 清空选中列表
      selectedAdmins.value = []
      
      loadAdminStats()
      alert('管理员批量删除成功')
    }, 500)
  } catch (error) {
    console.error('批量删除管理员失败:', error)
    alert('操作失败，请重试')
  }
}

// 创建管理员
const createAdmin = () => {
  router.push('/admin/admin-users/create')
}

// 显示重置密码对话框
const showResetPasswordDialog = () => {
  if (selectedAdmins.value.length !== 1) {
    alert('请选择一个管理员进行密码重置')
    return
  }
  
  const admin = admins.value.find(a => a.id === selectedAdmins.value[0])
  if (admin) {
    resetPasswordAdmin.value = admin
    tempPassword.value = generateTempPassword()
    showResetPassword.value = true
  }
}

// 关闭重置密码对话框
const closeResetPasswordDialog = () => {
  showResetPassword.value = false
  resetPasswordAdmin.value = null
  tempPassword.value = ''
}

// 确认重置密码
const confirmResetPassword = async () => {
  if (!resetPasswordAdmin.value) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API重置管理员密码
    // await apiService.admin.resetPassword(resetPasswordAdmin.value.id, { password: tempPassword.value })
    
    // 模拟API调用
    setTimeout(() => {
      alert('密码重置成功')
      closeResetPasswordDialog()
    }, 300)
  } catch (error) {
    console.error('重置密码失败:', error)
    alert('操作失败，请重试')
  }
}

// 分页操作
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

// 更改每页显示数量
const changePageSize = () => {
  currentPage.value = 1
}

// 生命周期钩子
onMounted(() => {
  loadAdmins()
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

.submenu li router-link.active {
  border-left-color: #2ecc71;
  background: rgba(52, 152, 219, 0.2);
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

.btn-primary:disabled {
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

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-warning:hover:not(:disabled) {
  background: #e67e22;
}

.btn-warning:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover {
  background: #7f8c8d;
}

/* 管理员统计卡片样式 */
.admin-stats {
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

/* 管理员列表表格样式 */
.admin-table-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.table-loading,
.table-empty {
  text-align: center;
  color: #999;
  padding: 60px 20px;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
}

.admin-table th,
.admin-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.admin-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
  position: sticky;
  top: 0;
  z-index: 10;
}

.admin-table tr:hover {
  background: #f8f9fa;
}

.admin-table tr.selected {
  background: #f0f8ff;
}

.select-all-checkbox,
.admin-checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.admin-checkbox:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.admin-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.role-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.role-superadmin {
  background: #e74c3c;
  color: white;
}

.role-admin {
  background: #3498db;
  color: white;
}

.role-editor {
  background: #f39c12;
  color: white;
}

.role-viewer {
  background: #95a5a6;
  color: white;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background: #2ecc71;
  color: white;
}

.status-inactive {
  background: #e74c3c;
  color: white;
}

.action-buttons-small {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.btn-view-small,
.btn-edit-small,
.btn-status-small,
.btn-delete-small {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.btn-view-small {
  background: #3498db;
  color: white;
}

.btn-view-small:hover:not(:disabled) {
  background: #2980b9;
}

.btn-edit-small {
  background: #f39c12;
  color: white;
}

.btn-edit-small:hover:not(:disabled) {
  background: #e67e22;
}

.btn-status-small {
  background: #9b59b6;
  color: white;
}

.btn-status-small:hover:not(:disabled) {
  background: #8e44ad;
}

.btn-delete-small {
  background: #e74c3c;
  color: white;
}

.btn-delete-small:hover:not(:disabled) {
  background: #c0392b;
}

.btn-view-small:disabled,
.btn-edit-small:disabled,
.btn-status-small:disabled,
.btn-delete-small:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-top: 20px;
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

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e1e5e9;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.close-btn:hover {
  background: #f8f9fa;
  color: #2c3e50;
}

.modal-body {
  padding: 20px;
}

.modal-body p {
  margin: 0 0 12px 0;
  line-height: 1.5;
  color: #333;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #e1e5e9;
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
  
  .admin-stats {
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
  
  .action-buttons-small {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .content-wrapper {
    padding: 10px;
  }
  
  .toolbar,
  .admin-table-container,
  .pagination {
    padding: 16px 12px;
  }
  
  .admin-stats {
    grid-template-columns: 1fr;
  }
  
  .modal {
    width: 95%;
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

.icon-delete::before {
  content: '🗑️';
}

.icon-reset::before {
  content: '🔑';
}
</style>