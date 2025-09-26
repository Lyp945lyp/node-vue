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
          <h1>商品管理</h1>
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
              placeholder="搜索商品名称或ID"
              class="search-input"
              @keypress.enter="searchProducts"
            />
            <button class="search-btn" @click="searchProducts">搜索</button>
            
            <select v-model="categoryFilter" class="filter-select">
              <option value="">全部分类</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
            
            <select v-model="brandFilter" class="filter-select">
              <option value="">全部品牌</option>
              <option v-for="brand in brands" :key="brand.id" :value="brand.id">
                {{ brand.name }}
              </option>
            </select>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="1">上架</option>
              <option value="0">下架</option>
            </select>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="createProduct">
              <i class="icon-plus"></i> 添加商品
            </button>
            <button class="btn btn-secondary" @click="exportProducts">
              <i class="icon-export"></i> 导出
            </button>
            <button 
              class="btn btn-danger" 
              @click="deleteSelectedProducts"
              :disabled="selectedProducts.length === 0"
            >
              <i class="icon-delete"></i> 批量删除
            </button>
          </div>
        </div>
        
        <!-- 商品列表 -->
        <div class="product-list-container">
          <table class="product-table">
            <thead>
              <tr>
                <th width="50">
                  <input 
                    type="checkbox" 
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  />
                </th>
                <th width="80">ID</th>
                <th>商品信息</th>
                <th width="100">分类</th>
                <th width="100">品牌</th>
                <th width="100">价格</th>
                <th width="80">库存</th>
                <th width="80">销量</th>
                <th width="80">状态</th>
                <th width="120">创建时间</th>
                <th width="150">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in products" :key="product.id">
                <td>
                  <input 
                    type="checkbox" 
                    v-model="selectedProducts"
                    :value="product.id"
                  />
                </td>
                <td>{{ product.id }}</td>
                <td class="product-info">
                  <img :src="product.image || 'https://picsum.photos/id/26/60/60'" alt="商品图片" class="product-image">
                  <div class="product-details">
                    <p class="product-name">{{ product.name }}</p>
                    <p class="product-sku" v-if="product.skuInfo">{{ product.skuInfo }}</p>
                  </div>
                </td>
                <td>{{ getCategoryName(product.categoryId) }}</td>
                <td>{{ getBrandName(product.brandId) }}</td>
                <td class="price">¥{{ product.price }}</td>
                <td>{{ product.stock }}</td>
                <td>{{ product.sales }}</td>
                <td>
                  <span class="status-badge" :class="product.status ? 'status-active' : 'status-inactive'">
                    {{ product.status ? '上架' : '下架' }}
                  </span>
                </td>
                <td>{{ formatDate(product.createdAt) }}</td>
                <td>
                  <button class="action-btn btn-view" @click="viewProduct(product.id)">
                    查看
                  </button>
                  <button class="action-btn btn-edit" @click="editProduct(product.id)">
                    编辑
                  </button>
                  <button class="action-btn btn-delete" @click="deleteProduct(product.id)">
                    删除
                  </button>
                  <button 
                    class="action-btn btn-toggle-status" 
                    @click="toggleProductStatus(product.id, !product.status)"
                  >
                    {{ product.status ? '下架' : '上架' }}
                  </button>
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="11" class="loading">加载中...</td>
              </tr>
              <tr v-else-if="products.length === 0">
                <td colspan="11" class="no-data">暂无商品数据</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- 分页 -->
        <div class="pagination" v-if="!loading && products.length > 0">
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
const expandedSubmenu = ref('products') // 默认展开商品管理子菜单
const sidebarCollapsed = ref(false)
const user = ref({})
const products = ref([])
const categories = ref([])
const brands = ref([])
const loading = ref(false)
const selectedProducts = ref([])
const selectAll = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const categoryFilter = ref('')
const brandFilter = ref('')
const statusFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const totalCount = ref(0)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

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
    selectedProducts.value = products.value.map(product => product.id)
  } else {
    selectedProducts.value = []
  }
}

// 监听选中商品变化，更新全选状态
const updateSelectAll = () => {
  selectAll.value = products.value.length > 0 && selectedProducts.value.length === products.value.length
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

// 根据分类ID获取分类名称
const getCategoryName = (categoryId) => {
  const category = categories.value.find(cat => cat.id === categoryId)
  return category ? category.name : '未分类'
}

// 根据品牌ID获取品牌名称
const getBrandName = (brandId) => {
  const brand = brands.value.find(brand => brand.id === brandId)
  return brand ? brand.name : '无品牌'
}

// 加载商品列表
const loadProducts = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      categoryId: categoryFilter.value,
      brandId: brandFilter.value,
      status: statusFilter.value
    }
    
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.product.getAll(params)
    // products.value = response.data
    // totalCount.value = response.total
    
    // 模拟加载商品数据
    setTimeout(() => {
      products.value = generateMockProducts()
      totalCount.value = 128 // 模拟总记录数
      updateSelectAll()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载商品列表失败:', error)
    loading.value = false
  }
}

// 加载分类列表
const loadCategories = async () => {
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.category.getAll()
    // categories.value = response.data
    
    // 模拟加载分类数据
    categories.value = [
      { id: 1, name: '手机' },
      { id: 2, name: '电脑' },
      { id: 3, name: '家居' },
      { id: 4, name: '服装' },
      { id: 5, name: '美妆' }
    ]
  } catch (error) {
    console.error('加载分类列表失败:', error)
  }
}

// 加载品牌列表
const loadBrands = async () => {
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.brand.getAll()
    // brands.value = response.data
    
    // 模拟加载品牌数据
    brands.value = [
      { id: 1, name: '苹果' },
      { id: 2, name: '华为' },
      { id: 3, name: '小米' },
      { id: 4, name: '三星' },
      { id: 5, name: 'OPPO' }
    ]
  } catch (error) {
    console.error('加载品牌列表失败:', error)
  }
}

// 生成模拟商品数据
const generateMockProducts = () => {
  const mockProducts = []
  const startIndex = (currentPage.value - 1) * pageSize.value
  
  for (let i = 1; i <= pageSize.value; i++) {
    const id = startIndex + i
    if (id > 128) break // 模拟总共有128条数据
    
    mockProducts.push({
      id,
      name: `测试商品${id}`,
      image: `https://picsum.photos/id/${(id % 100) + 1}/60/60`,
      skuInfo: id % 2 === 0 ? '颜色: 黑色, 规格: 标准版' : '',
      categoryId: Math.floor(Math.random() * 5) + 1,
      brandId: Math.floor(Math.random() * 5) + 1,
      price: (Math.random() * 1000 + 100).toFixed(2),
      stock: Math.floor(Math.random() * 1000) + 100,
      sales: Math.floor(Math.random() * 5000),
      status: Math.random() > 0.2,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
    })
  }
  
  return mockProducts
}

// 搜索商品
const searchProducts = () => {
  currentPage.value = 1
  loadProducts()
}

// 切换商品状态
const toggleProductStatus = async (productId, status) => {
  try {
    // 在实际应用中，应该调用API更新商品状态
    // await apiService.product.update(productId, { status })
    
    // 模拟API调用
    setTimeout(() => {
      const product = products.value.find(p => p.id === productId)
      if (product) {
        product.status = status
      }
      alert(`商品${status ? '上架' : '下架'}成功`)
    }, 300)
  } catch (error) {
    console.error('更新商品状态失败:', error)
    alert('操作失败，请重试')
  }
}

// 删除单个商品
const deleteProduct = async (productId) => {
  if (!confirm('确定要删除这个商品吗？此操作不可撤销。')) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API删除商品
    // await apiService.product.delete(productId)
    
    // 模拟API调用
    setTimeout(() => {
      products.value = products.value.filter(p => p.id !== productId)
      selectedProducts.value = selectedProducts.value.filter(id => id !== productId)
      totalCount.value--
      updateSelectAll()
      alert('商品删除成功')
    }, 300)
  } catch (error) {
    console.error('删除商品失败:', error)
    alert('操作失败，请重试')
  }
}

// 批量删除商品
const deleteSelectedProducts = async () => {
  if (selectedProducts.value.length === 0) {
    alert('请先选择要删除的商品')
    return
  }
  
  if (!confirm(`确定要删除选中的 ${selectedProducts.value.length} 个商品吗？此操作不可撤销。`)) {
    return
  }
  
  try {
    // 在实际应用中，应该调用API批量删除商品
    // await apiService.product.batchDelete(selectedProducts.value)
    
    // 模拟API调用
    setTimeout(() => {
      products.value = products.value.filter(p => !selectedProducts.value.includes(p.id))
      totalCount.value -= selectedProducts.value.length
      selectedProducts.value = []
      selectAll.value = false
      alert('商品批量删除成功')
    }, 300)
  } catch (error) {
    console.error('批量删除商品失败:', error)
    alert('操作失败，请重试')
  }
}

// 查看商品详情
const viewProduct = (productId) => {
  router.push(`/admin/products/${productId}`)
}

// 编辑商品
const editProduct = (productId) => {
  router.push(`/admin/products/edit/${productId}`)
}

// 创建新商品
const createProduct = () => {
  router.push('/admin/products/create')
}

// 导出商品数据
const exportProducts = () => {
  alert('导出功能开发中...')
}

// 分页操作
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadProducts()
  }
}

// 更改每页显示数量
const changePageSize = () => {
  currentPage.value = 1
  loadProducts()
}

// 监听选中商品变化
const selectedProductsRef = ref(selectedProducts)
selectedProductsRef.value = selectedProducts

// 页面加载时执行
onMounted(() => {
  loadCategories()
  loadBrands()
  loadProducts()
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

/* 商品列表样式 */
.product-list-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
}

.product-table th,
.product-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.product-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #666;
  font-size: 14px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.product-table td {
  color: #333;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.product-details {
  flex: 1;
}

.product-name {
  margin: 0 0 4px 0;
  font-weight: 500;
  color: #2c3e50;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-sku {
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

.btn-delete {
  background: #e74c3c;
  color: white;
}

.btn-delete:hover {
  background: #c0392b;
}

.btn-toggle-status {
  background: #95a5a6;
  color: white;
}

.btn-toggle-status:hover {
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
  .product-list-container,
  .pagination {
    padding: 16px 12px;
  }
  
  .product-table th,
  .product-table td {
    padding: 8px;
    font-size: 12px;
  }
  
  .product-image {
    width: 40px;
    height: 40px;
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

.icon-plus::before {
  content: '+';
}

.icon-export::before {
  content: '📤';
}

.icon-delete::before {
  content: '🗑️';
}
</style>