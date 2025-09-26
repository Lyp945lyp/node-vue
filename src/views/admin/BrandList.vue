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
              <li><router-link to="/admin/brands" class="active">品牌管理</router-link></li>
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
          <h1>品牌管理</h1>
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
              placeholder="搜索品牌名称或描述"
              class="search-input"
              @keypress.enter="searchBrands"
            />
            <button class="search-btn" @click="searchBrands">搜索</button>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="active">启用</option>
              <option value="inactive">禁用</option>
            </select>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="refreshBrands">
              <i class="icon-refresh"></i> 刷新
            </button>
            <button class="btn btn-info" @click="createBrand">
              <i class="icon-add"></i> 添加品牌
            </button>
            <button class="btn btn-danger" @click="batchDeleteBrands" :disabled="selectedBrands.length === 0">
              <i class="icon-delete"></i> 批量删除
            </button>
          </div>
        </div>
        
        <!-- 品牌统计卡片 -->
        <div class="brand-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalBrands }}</div>
            <div class="stat-label">品牌总数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.activeBrands }}</div>
            <div class="stat-label">启用品牌</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.newBrands }}</div>
            <div class="stat-label">新增品牌</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalProducts }}</div>
            <div class="stat-label">关联商品</div>
          </div>
        </div>
        
        <!-- 品牌列表 -->
        <div class="brand-list-container">
          <div class="brand-grid">
            <div v-if="loading" class="grid-loading">加载中...</div>
            <div v-else-if="brands.length === 0" class="grid-empty">暂无品牌数据</div>
            <div v-else>
              <!-- 品牌卡片 -->
              <div 
                v-for="brand in filteredBrands" 
                :key="brand.id" 
                class="brand-card"
                :class="{ selected: selectedBrands.includes(brand.id) }"
              >
                <div class="card-header">
                  <input 
                    type="checkbox" 
                    v-model="selectedBrands"
                    :value="brand.id"
                    class="brand-checkbox"
                  />
                  <button class="card-menu-btn" @click.stop="toggleCardMenu(brand.id)">
                    <i class="icon-menu"></i>
                  </button>
                </div>
                
                <div class="brand-logo">
                  <img 
                    :src="brand.logo || 'https://picsum.photos/id/' + (brand.id % 100) + '/200/200'" 
                    alt="{{ brand.name }}"
                    @error="handleLogoError($event, brand.id)"
                  >
                </div>
                
                <div class="brand-info">
                  <h3 class="brand-name">{{ brand.name }}</h3>
                  <p class="brand-desc">{{ brand.description || '暂无描述' }}</p>
                  <div class="brand-meta">
                    <span class="meta-item">
                      <i class="icon-product"></i>
                      {{ brand.productCount || 0 }} 商品
                    </span>
                    <span class="meta-item">
                      <i class="icon-date"></i>
                      {{ formatDate(brand.createdAt) }}
                    </span>
                  </div>
                </div>
                
                <div class="brand-status">
                  <span class="status-badge" :class="`status-${brand.status}`">
                    {{ brand.status === 'active' ? '启用' : '禁用' }}
                  </span>
                </div>
                
                <div class="brand-actions">
                  <button class="action-btn btn-view" @click="viewBrand(brand.id)">
                    查看
                  </button>
                  <button class="action-btn btn-edit" @click="editBrand(brand)">
                    编辑
                  </button>
                  <button 
                    class="action-btn btn-status"
                    @click="toggleBrandStatus(brand.id, brand.status)"
                  >
                    {{ brand.status === 'active' ? '禁用' : '启用' }}
                  </button>
                  <button class="action-btn btn-delete" @click="deleteBrand(brand)">
                    删除
                  </button>
                </div>
                
                <!-- 卡片菜单 -->
                <div 
                  v-if="cardMenuId === brand.id" 
                  class="card-menu"
                  @click.stop
                >
                  <ul>
                    <li @click="viewBrand(brand.id)">查看详情</li>
                    <li @click="editBrand(brand)">编辑品牌</li>
                    <li @click="toggleBrandStatus(brand.id, brand.status)">
                      {{ brand.status === 'active' ? '禁用' : '启用' }}
                    </li>
                    <li class="delete-option" @click="deleteBrand(brand)">删除</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <div class="pagination" v-if="!loading && brands.length > 0">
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
                <option value="12">12</option>
                <option value="24">24</option>
                <option value="48">48</option>
                <option value="96">96</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../../services/apiService'

const router = useRouter()
const route = useRoute()

// 状态管理
const currentRoute = computed(() => route.fullPath)
const expandedSubmenu = ref('products') // 默认展开商品管理子菜单
const sidebarCollapsed = ref(false)
const user = ref({})
const brands = ref([])
const loading = ref(false)
const selectedBrands = ref([])
const searchKeyword = ref('')
const statusFilter = ref('')
const cardMenuId = ref(null)

// 分页
const currentPage = ref(1)
const pageSize = ref(12)
const totalCount = ref(0)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

// 品牌统计
const stats = ref({
  totalBrands: 0,
  activeBrands: 0,
  newBrands: 0,
  totalProducts: 0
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

// 过滤后的品牌列表
const filteredBrands = computed(() => {
  let result = [...brands.value]
  
  // 按名称和描述搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(brand => 
      brand.name.toLowerCase().includes(keyword) ||
      (brand.description && brand.description.toLowerCase().includes(keyword))
    )
  }
  
  // 按状态过滤
  if (statusFilter.value) {
    result = result.filter(brand => brand.status === statusFilter.value)
  }
  
  // 按创建日期倒序排序
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  // 分页
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  result = result.slice(startIndex, endIndex)
  
  return result
})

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

// 切换卡片菜单
const toggleCardMenu = (brandId) => {
  if (cardMenuId.value === brandId) {
    cardMenuId.value = null
  } else {
    cardMenuId.value = brandId
  }
}

// 点击其他地方关闭卡片菜单
const handleClickOutside = (event) => {
  if (!event.target.closest('.brand-card') && cardMenuId.value) {
    cardMenuId.value = null
  }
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

// 处理品牌Logo加载错误
const handleLogoError = (event, brandId) => {
  // 使用默认图片
  event.target.src = 'https://picsum.photos/id/' + (brandId % 100) + '/200/200'
}

// 加载品牌列表
const loadBrands = async () => {
  loading.value = true
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.brand.getAll()
    // brands.value = response.data
    // totalCount.value = response.total
    
    // 模拟加载品牌数据
    setTimeout(() => {
      brands.value = generateMockBrands()
      totalCount.value = brands.value.length
      loadBrandStats()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载品牌列表失败:', error)
    loading.value = false
  }
}

// 加载品牌统计
const loadBrandStats = () => {
  // 计算新增品牌（假设7天内为新增）
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  
  stats.value = {
    totalBrands: brands.value.length,
    activeBrands: brands.value.filter(brand => brand.status === 'active').length,
    newBrands: brands.value.filter(brand => new Date(brand.createdAt) >= sevenDaysAgo).length,
    totalProducts: brands.value.reduce((sum, brand) => sum + (brand.productCount || 0), 0)
  }
}

// 生成模拟品牌数据
const generateMockBrands = () => {
  const mockBrands = [
    {
      id: 1,
      name: 'Apple',
      logo: 'https://picsum.photos/id/1/200/200',
      description: '苹果公司，美国跨国科技公司',
      status: 'active',
      productCount: 50,
      createdAt: '2023-01-15T08:30:00Z'
    },
    {
      id: 2,
      name: 'Samsung',
      logo: 'https://picsum.photos/id/2/200/200',
      description: '三星电子，韩国电子产品制造商',
      status: 'active',
      productCount: 45,
      createdAt: '2023-02-10T10:15:00Z'
    },
    {
      id: 3,
      name: 'Xiaomi',
      logo: 'https://picsum.photos/id/3/200/200',
      description: '小米科技，中国电子产品公司',
      status: 'active',
      productCount: 60,
      createdAt: '2023-03-05T14:20:00Z'
    },
    {
      id: 4,
      name: 'Huawei',
      logo: 'https://picsum.photos/id/4/200/200',
      description: '华为技术有限公司，中国科技巨头',
      status: 'active',
      productCount: 55,
      createdAt: '2023-04-20T09:45:00Z'
    },
    {
      id: 5,
      name: 'OPPO',
      logo: 'https://picsum.photos/id/5/200/200',
      description: 'OPPO，中国智能手机制造商',
      status: 'active',
      productCount: 40,
      createdAt: '2023-05-15T11:30:00Z'
    },
    {
      id: 6,
      name: 'Vivo',
      logo: 'https://picsum.photos/id/6/200/200',
      description: 'vivo，专注于智能手机领域的手机品牌',
      status: 'active',
      productCount: 38,
      createdAt: '2023-06-10T16:25:00Z'
    },
    {
      id: 7,
      name: 'Sony',
      logo: 'https://picsum.photos/id/7/200/200',
      description: '索尼公司，日本跨国综合企业',
      status: 'active',
      productCount: 42,
      createdAt: '2023-07-18T13:10:00Z'
    },
    {
      id: 8,
      name: 'Dell',
      logo: 'https://picsum.photos/id/8/200/200',
      description: '戴尔科技集团，美国跨国科技公司',
      status: 'active',
      productCount: 35,
      createdAt: '2023-08-05T08:50:00Z'
    },
    {
      id: 9,
      name: 'HP',
      logo: 'https://picsum.photos/id/9/200/200',
      description: '惠普公司，美国信息科技公司',
      status: 'active',
      productCount: 32,
      createdAt: '2023-09-12T15:35:00Z'
    },
    {
      id: 10,
      name: 'Lenovo',
      logo: 'https://picsum.photos/id/10/200/200',
      description: '联想集团，中国电脑制造商',
      status: 'active',
      productCount: 37,
      createdAt: '2023-10-08T11:20:00Z'
    },
    {
      id: 11,
      name: 'Asus',
      logo: 'https://picsum.photos/id/11/200/200',
      description: '华硕电脑股份有限公司，台湾电脑品牌',
      status: 'active',
      productCount: 30,
      createdAt: '2023-11-20T09:15:00Z'
    },
    {
      id: 12,
      name: 'Google',
      logo: 'https://picsum.photos/id/12/200/200',
      description: '谷歌公司，美国跨国科技公司',
      status: 'active',
      productCount: 25,
      createdAt: '2023-12-15T14:45:00Z'
    },
    {
      id: 13,
      name: 'Microsoft',
      logo: 'https://picsum.photos/id/13/200/200',
      description: '微软公司，美国跨国科技公司',
      status: 'active',
      productCount: 33,
      createdAt: '2024-01-10T10:30:00Z'
    },
    {
      id: 14,
      name: 'LG',
      logo: 'https://picsum.photos/id/14/200/200',
      description: 'LG电子，韩国消费电子和家电公司',
      status: 'inactive',
      productCount: 28,
      createdAt: '2024-02-05T16:20:00Z'
    },
    {
      id: 15,
      name: 'Nintendo',
      logo: 'https://picsum.photos/id/15/200/200',
      description: '任天堂公司，日本电子游戏公司',
      status: 'active',
      productCount: 22,
      createdAt: '2024-03-18T13:50:00Z'
    }
  ]
  
  return mockBrands
}

// 搜索品牌
const searchBrands = () => {
  currentPage.value = 1
}

// 刷新品牌列表
const refreshBrands = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  loadBrands()
}

// 查看品牌详情
const viewBrand = (brandId) => {
  router.push(`/admin/brands/${brandId}`)
}

// 编辑品牌
const editBrand = (brand) => {
  router.push(`/admin/brands/${brand.id}/edit`)
}

// 切换品牌状态
const toggleBrandStatus = async (brandId, currentStatus) => {
  const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
  const actionText = newStatus === 'active' ? '启用' : '禁用'
  
  if (!confirm(`确定要${actionText}该品牌吗？`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API更新品牌状态
    // await apiService.brand.updateStatus(brandId, { status: newStatus })
    
    // 模拟API调用
    setTimeout(() => {
      const brand = brands.value.find(b => b.id === brandId)
      if (brand) {
        brand.status = newStatus
      }
      loadBrandStats()
      alert(`品牌${actionText}成功`)
    }, 300)
  } catch (error) {
    console.error(`品牌${actionText}失败:`, error)
    alert(`操作失败，请重试`)
  }
}

// 删除品牌
const deleteBrand = async (brand) => {
  // 检查是否有商品
  if (brand.productCount && brand.productCount > 0) {
    if (!confirm('该品牌下有商品，删除后商品将无品牌归属，确定要删除吗？')) {
      return
    }
  } else {
    if (!confirm('确定要删除该品牌吗？删除后将无法恢复！')) {
      return
    }
  }
  
  try {
    // 在实际应用中，应该调用API删除品牌
    // await apiService.brand.delete(brand.id)
    
    // 模拟API调用
    setTimeout(() => {
      const index = brands.value.findIndex(b => b.id === brand.id)
      if (index > -1) {
        brands.value.splice(index, 1)
      }
      
      // 从选中列表中移除
      const selectedIndex = selectedBrands.value.indexOf(brand.id)
      if (selectedIndex > -1) {
        selectedBrands.value.splice(selectedIndex, 1)
      }
      
      loadBrandStats()
      alert('品牌删除成功')
    }, 300)
  } catch (error) {
    console.error('删除品牌失败:', error)
    alert('操作失败，请重试')
  }
}

// 批量删除品牌
const batchDeleteBrands = async () => {
  if (selectedBrands.value.length === 0) {
    alert('请选择要删除的品牌')
    return
  }
  
  // 检查选中的品牌中是否有商品
  const brandsWithProducts = brands.value.filter(brand => 
    selectedBrands.value.includes(brand.id) && brand.productCount && brand.productCount > 0
  )
  
  let confirmMessage = `确定要删除选中的 ${selectedBrands.value.length} 个品牌吗？`
  if (brandsWithProducts.length > 0) {
    confirmMessage += '\n注意：部分品牌下有商品，删除后商品将无品牌归属。'
  }
  confirmMessage += '\n删除后将无法恢复！'
  
  if (!confirm(confirmMessage)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API批量删除品牌
    // await apiService.brand.batchDelete(selectedBrands.value)
    
    // 模拟API调用
    setTimeout(() => {
      // 从品牌列表中移除选中的品牌
      brands.value = brands.value.filter(brand => !selectedBrands.value.includes(brand.id))
      
      // 清空选中列表
      selectedBrands.value = []
      
      loadBrandStats()
      alert('品牌批量删除成功')
    }, 500)
  } catch (error) {
    console.error('批量删除品牌失败:', error)
    alert('操作失败，请重试')
  }
}

// 创建品牌
const createBrand = () => {
  router.push('/admin/brands/create')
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
  loadBrands()
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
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

/* 品牌统计卡片样式 */
.brand-stats {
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

/* 品牌列表样式 */
.brand-list-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.grid-loading,
.grid-empty {
  grid-column: 1 / -1;
  text-align: center;
  color: #999;
  padding: 60px 20px;
}

/* 品牌卡片样式 */
.brand-card {
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  background: white;
  position: relative;
}

.brand-card:hover {
  border-color: #3498db;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.brand-card.selected {
  border-color: #e74c3c;
  background: #fdf2f2;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e5e9;
}

.brand-checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.card-menu-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  color: #666;
  transition: all 0.3s ease;
}

.card-menu-btn:hover {
  background: #e1e5e9;
  color: #2c3e50;
}

.brand-logo {
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  padding: 20px;
}

.brand-logo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.brand-info {
  padding: 16px;
}

.brand-name {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 8px 0;
  text-align: center;
}

.brand-desc {
  font-size: 14px;
  color: #666;
  margin: 0 0 12px 0;
  line-height: 1.5;
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.brand-meta {
  display: flex;
  justify-content: space-around;
  font-size: 12px;
  color: #999;
  padding-top: 12px;
  border-top: 1px solid #e1e5e9;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.brand-status {
  position: absolute;
  top: 40px;
  right: 12px;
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

.brand-actions {
  display: flex;
  justify-content: space-around;
  padding: 12px 16px;
  background: #f8f9fa;
  border-top: 1px solid #e1e5e9;
  gap: 8px;
  flex-wrap: wrap;
}

.action-btn {
  flex: 1;
  min-width: 60px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
  text-align: center;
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

.btn-status {
  background: #9b59b6;
  color: white;
}

.btn-status:hover {
  background: #8e44ad;
}

.btn-delete {
  background: #e74c3c;
  color: white;
}

.btn-delete:hover {
  background: #c0392b;
}

/* 卡片菜单样式 */
.card-menu {
  position: absolute;
  top: 36px;
  right: 12px;
  background: white;
  border: 1px solid #e1e5e9;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;
  min-width: 120px;
}

.card-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.card-menu li {
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #2c3e50;
  transition: background-color 0.3s ease;
}

.card-menu li:hover {
  background: #f8f9fa;
}

.card-menu .delete-option {
  color: #e74c3c;
}

.card-menu .delete-option:hover {
  background: #fdf2f2;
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
  
  .brand-stats {
    grid-template-columns: 1fr 1fr;
  }
  
  .brand-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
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
  .brand-list-container,
  .pagination {
    padding: 16px 12px;
  }
  
  .brand-stats {
    grid-template-columns: 1fr;
  }
  
  .brand-grid {
    grid-template-columns: 1fr;
  }
  
  .brand-actions {
    flex-direction: column;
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

.icon-product::before {
  content: '📦';
}

.icon-date::before {
  content: '📅';
}
</style>