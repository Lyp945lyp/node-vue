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
              <li><router-link to="/admin/categories" class="active">分类管理</router-link></li>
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
          <h1>分类管理</h1>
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
              placeholder="搜索分类名称"
              class="search-input"
              @keypress.enter="searchCategories"
            />
            <button class="search-btn" @click="searchCategories">搜索</button>
            
            <select v-model="statusFilter" class="filter-select">
              <option value="">全部状态</option>
              <option value="active">启用</option>
              <option value="inactive">禁用</option>
            </select>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="refreshCategories">
              <i class="icon-refresh"></i> 刷新
            </button>
            <button class="btn btn-info" @click="createCategory">
              <i class="icon-add"></i> 添加分类
            </button>
          </div>
        </div>
        
        <!-- 分类统计卡片 -->
        <div class="category-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalCategories }}</div>
            <div class="stat-label">分类总数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.activeCategories }}</div>
            <div class="stat-label">启用分类</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.topLevelCategories }}</div>
            <div class="stat-label">一级分类</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalProducts }}</div>
            <div class="stat-label">关联商品</div>
          </div>
        </div>
        
        <!-- 分类管理主区域 -->
        <div class="category-management">
          <!-- 分类树视图 -->
          <div class="category-tree">
            <div class="tree-header">
              <h3>分类树</h3>
              <div class="tree-controls">
                <button class="btn btn-sm btn-primary" @click="expandAll">展开全部</button>
                <button class="btn btn-sm btn-default" @click="collapseAll">收起全部</button>
              </div>
            </div>
            
            <div class="tree-content">
              <div v-if="loading" class="tree-loading">加载中...</div>
              <div v-else-if="categories.length === 0" class="tree-empty">暂无分类数据</div>
              <div v-else class="category-nodes">
                <!-- 递归渲染分类树 -->
                <template v-for="category in filteredCategories" :key="category.id">
                  <CategoryNode 
                    :category="category" 
                    :categories="categories" 
                    :selected-category="selectedCategory"
                    @select="selectCategory"
                    @toggle="toggleCategory"
                    @edit="editCategory"
                    @delete="deleteCategory"
                    @move="moveCategory"
                    @add-child="addChildCategory"
                  />
                </template>
              </div>
            </div>
          </div>
          
          <!-- 分类详情 -->
          <div class="category-detail">
            <div class="detail-header">
              <h3>{{ selectedCategory ? '分类详情' : '请选择分类' }}</h3>
            </div>
            
            <div class="detail-content">
              <div v-if="!selectedCategory" class="select-prompt">
                <p>请在左侧选择一个分类查看或编辑详细信息</p>
              </div>
              <div v-else-if="loadingDetail" class="detail-loading">加载中...</div>
              <div v-else class="detail-form">
                <div class="form-group">
                  <label for="category-name">分类名称</label>
                  <input 
                    id="category-name" 
                    type="text" 
                    v-model="formData.name" 
                    class="form-input"
                  />
                </div>
                
                <div class="form-group">
                  <label for="category-parent">上级分类</label>
                  <select 
                    id="category-parent" 
                    v-model="formData.parentId" 
                    class="form-select"
                  >
                    <option value="0">无 (一级分类)</option>
                    <option 
                      v-for="category in parentCategories" 
                      :key="category.id"
                      :value="category.id"
                      :disabled="category.id === selectedCategory.id || isDescendant(category.id, selectedCategory.id)"
                    >
                      {{ getCategoryPath(category) }}
                    </option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label for="category-icon">分类图标</label>
                  <div class="icon-uploader">
                    <div class="icon-preview" v-if="formData.icon">
                      <img :src="formData.icon" alt="分类图标">
                    </div>
                    <div class="icon-placeholder" v-else>
                      <i class="icon-upload"></i>
                      <p>点击上传图标</p>
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      class="icon-file-input"
                      @change="handleIconUpload"
                    />
                  </div>
                </div>
                
                <div class="form-group">
                  <label for="category-image">分类图片</label>
                  <div class="image-uploader">
                    <div class="image-preview" v-if="formData.image">
                      <img :src="formData.image" alt="分类图片">
                    </div>
                    <div class="image-placeholder" v-else>
                      <i class="icon-upload"></i>
                      <p>点击上传图片</p>
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      class="image-file-input"
                      @change="handleImageUpload"
                    />
                  </div>
                </div>
                
                <div class="form-group">
                  <label for="category-sort">排序</label>
                  <input 
                    id="category-sort" 
                    type="number" 
                    v-model="formData.sortOrder" 
                    class="form-input"
                  />
                </div>
                
                <div class="form-group">
                  <label for="category-status">状态</label>
                  <select 
                    id="category-status" 
                    v-model="formData.status" 
                    class="form-select"
                  >
                    <option value="active">启用</option>
                    <option value="inactive">禁用</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label for="category-description">描述</label>
                  <textarea 
                    id="category-description" 
                    v-model="formData.description" 
                    class="form-textarea"
                    rows="4"
                  ></textarea>
                </div>
                
                <div class="form-actions">
                  <button class="btn btn-success" @click="saveCategory">保存</button>
                  <button class="btn btn-default" @click="cancelEdit">取消</button>
                </div>
              </div>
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
const categories = ref([])
const loading = ref(false)
const loadingDetail = ref(false)
const selectedCategory = ref(null)
const formData = ref({})
const searchKeyword = ref('')
const statusFilter = ref('')

// 分类统计
const stats = ref({
  totalCategories: 0,
  activeCategories: 0,
  topLevelCategories: 0,
  totalProducts: 0
})

// 展开的分类ID列表
const expandedCategories = ref(new Set())

// 过滤后的分类列表（只包含顶级分类）
const filteredCategories = computed(() => {
  let result = categories.value.filter(cat => !cat.parentId)
  
  // 按名称搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(cat => 
      cat.name.toLowerCase().includes(keyword) ||
      hasMatchingChild(cat.id, keyword)
    )
  }
  
  // 按状态过滤
  if (statusFilter.value) {
    result = result.filter(cat => 
      cat.status === statusFilter.value ||
      hasMatchingStatusChild(cat.id, statusFilter.value)
    )
  }
  
  // 按排序字段排序
  result.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  
  return result
})

// 获取可作为父分类的列表（排除当前选中分类及其子分类）
const parentCategories = computed(() => {
  if (!selectedCategory.value) return []
  
  return categories.value.filter(cat => 
    cat.id !== selectedCategory.value.id && 
    !isDescendant(cat.id, selectedCategory.value.id)
  )
})

// 递归组件：分类节点
const CategoryNode = {
  name: 'CategoryNode',
  props: {
    category: Object,
    categories: Array,
    selectedCategory: Object
  },
  emits: ['select', 'toggle', 'edit', 'delete', 'move', 'add-child'],
  setup(props, { emit }) {
    const isExpanded = ref(true)
    const children = computed(() => props.categories.filter(cat => cat.parentId === props.category.id))
    
    const handleSelect = () => {
      emit('select', props.category)
    }
    
    const handleToggle = (e) => {
      e.stopPropagation()
      isExpanded.value = !isExpanded.value
      emit('toggle', props.category.id)
    }
    
    const handleEdit = (e) => {
      e.stopPropagation()
      emit('edit', props.category)
    }
    
    const handleDelete = (e) => {
      e.stopPropagation()
      emit('delete', props.category)
    }
    
    const handleMove = (direction) => {
      emit('move', props.category.id, direction)
    }
    
    const handleAddChild = (e) => {
      e.stopPropagation()
      emit('add-child', props.category.id)
    }
    
    return {
      isExpanded,
      children,
      handleSelect,
      handleToggle,
      handleEdit,
      handleDelete,
      handleMove,
      handleAddChild
    }
  },
  template: `
    <div class="category-node">
      <div 
        class="category-item" 
        :class="{ selected: selectedCategory && selectedCategory.id === category.id }"
        @click="handleSelect"
      >
        <div class="node-toggle" v-if="children.length" @click="handleToggle">
          <i :class="isExpanded ? 'icon-down' : 'icon-right'"></i>
        </div>
        <div class="node-content">
          <span class="node-icon" v-if="category.icon">
            <img :src="category.icon" alt="">
          </span>
          <span class="node-name">{{ category.name }}</span>
          <span class="node-count">({{ category.productCount || 0 }})</span>
          <span class="node-status" :class="category.status === 'active' ? 'status-active' : 'status-inactive'">
            {{ category.status === 'active' ? '启用' : '禁用' }}
          </span>
        </div>
        <div class="node-actions">
          <button class="action-icon btn-edit" @click="handleEdit" title="编辑">
            <i class="icon-edit"></i>
          </button>
          <button class="action-icon btn-add-child" @click="handleAddChild" title="添加子分类">
            <i class="icon-add-child"></i>
          </button>
          <button class="action-icon btn-delete" @click="handleDelete" title="删除">
            <i class="icon-delete"></i>
          </button>
        </div>
      </div>
      <div class="node-children" v-if="isExpanded && children.length">
        <CategoryNode 
          v-for="child in children" 
          :key="child.id"
          :category="child"
          :categories="categories"
          :selected-category="selectedCategory"
          @select="$emit('select', $event)"
          @toggle="$emit('toggle', $event)"
          @edit="$emit('edit', $event)"
          @delete="$emit('delete', $event)"
          @move="$emit('move', $event)"
          @add-child="$emit('add-child', $event)"
        />
      </div>
    </div>
  `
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

// 加载分类列表
const loadCategories = async () => {
  loading.value = true
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.category.getAll()
    // categories.value = response.data
    
    // 模拟加载分类数据
    setTimeout(() => {
      categories.value = generateMockCategories()
      loadCategoryStats()
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载分类列表失败:', error)
    loading.value = false
  }
}

// 加载分类统计
const loadCategoryStats = () => {
  stats.value = {
    totalCategories: categories.value.length,
    activeCategories: categories.value.filter(cat => cat.status === 'active').length,
    topLevelCategories: categories.value.filter(cat => !cat.parentId).length,
    totalProducts: categories.value.reduce((sum, cat) => sum + (cat.productCount || 0), 0)
  }
}

// 生成模拟分类数据
const generateMockCategories = () => {
  const mockCategories = [
    {
      id: 1,
      name: '电子产品',
      parentId: null,
      sortOrder: 1,
      status: 'active',
      productCount: 120,
      description: '各类电子产品',
      icon: 'https://picsum.photos/id/1/32/32',
      image: 'https://picsum.photos/id/1/200/100'
    },
    {
      id: 2,
      name: '手机',
      parentId: 1,
      sortOrder: 1,
      status: 'active',
      productCount: 50,
      description: '智能手机',
      icon: 'https://picsum.photos/id/2/32/32',
      image: 'https://picsum.photos/id/2/200/100'
    },
    {
      id: 3,
      name: '电脑',
      parentId: 1,
      sortOrder: 2,
      status: 'active',
      productCount: 40,
      description: '笔记本电脑和台式机',
      icon: 'https://picsum.photos/id/3/32/32',
      image: 'https://picsum.photos/id/3/200/100'
    },
    {
      id: 4,
      name: '配件',
      parentId: 1,
      sortOrder: 3,
      status: 'active',
      productCount: 30,
      description: '各类电子配件',
      icon: 'https://picsum.photos/id/4/32/32',
      image: 'https://picsum.photos/id/4/200/100'
    },
    {
      id: 5,
      name: '服装鞋帽',
      parentId: null,
      sortOrder: 2,
      status: 'active',
      productCount: 200,
      description: '各类服装和鞋帽',
      icon: 'https://picsum.photos/id/5/32/32',
      image: 'https://picsum.photos/id/5/200/100'
    },
    {
      id: 6,
      name: '男装',
      parentId: 5,
      sortOrder: 1,
      status: 'active',
      productCount: 80,
      description: '男士服装',
      icon: 'https://picsum.photos/id/6/32/32',
      image: 'https://picsum.photos/id/6/200/100'
    },
    {
      id: 7,
      name: '女装',
      parentId: 5,
      sortOrder: 2,
      status: 'active',
      productCount: 100,
      description: '女士服装',
      icon: 'https://picsum.photos/id/7/32/32',
      image: 'https://picsum.photos/id/7/200/100'
    },
    {
      id: 8,
      name: '运动户外',
      parentId: null,
      sortOrder: 3,
      status: 'active',
      productCount: 80,
      description: '运动装备和户外用品',
      icon: 'https://picsum.photos/id/8/32/32',
      image: 'https://picsum.photos/id/8/200/100'
    },
    {
      id: 9,
      name: '家居生活',
      parentId: null,
      sortOrder: 4,
      status: 'active',
      productCount: 150,
      description: '家居用品和生活用品',
      icon: 'https://picsum.photos/id/9/32/32',
      image: 'https://picsum.photos/id/9/200/100'
    },
    {
      id: 10,
      name: '食品生鲜',
      parentId: null,
      sortOrder: 5,
      status: 'inactive',
      productCount: 60,
      description: '食品和生鲜',
      icon: 'https://picsum.photos/id/10/32/32',
      image: 'https://picsum.photos/id/10/200/100'
    }
  ]
  
  return mockCategories
}

// 搜索分类
const searchCategories = () => {
  // 搜索逻辑已经在computed属性中处理
}

// 刷新分类列表
const refreshCategories = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  loadCategories()
}

// 展开所有分类
const expandAll = () => {
  // 实现展开所有分类的逻辑
}

// 收起所有分类
const collapseAll = () => {
  // 实现收起所有分类的逻辑
}

// 选择分类
const selectCategory = (category) => {
  selectedCategory.value = category
  // 复制分类数据到表单
  formData.value = {
    ...category,
    parentId: category.parentId || 0
  }
}

// 切换分类展开状态
const toggleCategory = (categoryId) => {
  // 实现切换分类展开状态的逻辑
}

// 编辑分类
const editCategory = (category) => {
  selectCategory(category)
  // 在实际应用中，可能需要滚动到详情区域
}

// 删除分类
const deleteCategory = async (category) => {
  // 检查是否有子分类
  const hasChildren = categories.value.some(cat => cat.parentId === category.id)
  if (hasChildren) {
    alert('该分类下有子分类，无法删除！')
    return
  }
  
  // 检查是否有商品
  if (category.productCount && category.productCount > 0) {
    if (!confirm('该分类下有商品，删除后商品将被归类到未分类，确定要删除吗？')) {
      return
    }
  } else {
    if (!confirm('确定要删除该分类吗？')) {
      return
    }
  }
  
  try {
    // 在实际应用中，应该调用API删除分类
    // await apiService.category.delete(category.id)
    
    // 模拟API调用
    setTimeout(() => {
      const index = categories.value.findIndex(cat => cat.id === category.id)
      if (index > -1) {
        categories.value.splice(index, 1)
      }
      
      // 如果删除的是当前选中的分类，清空选中状态
      if (selectedCategory.value && selectedCategory.value.id === category.id) {
        selectedCategory.value = null
        formData.value = {}
      }
      
      loadCategoryStats()
      alert('分类删除成功！')
    }, 300)
  } catch (error) {
    console.error('删除分类失败:', error)
    alert('删除失败，请重试！')
  }
}

// 移动分类
const moveCategory = (categoryId, direction) => {
  // 实现移动分类的逻辑（上移/下移）
}

// 添加子分类
const addChildCategory = (parentId) => {
  const parentCategory = categories.value.find(cat => cat.id === parentId)
  if (parentCategory) {
    // 清空表单并设置父分类ID
    formData.value = {
      name: '',
      parentId: parentId,
      sortOrder: 0,
      status: 'active',
      description: '',
      icon: '',
      image: ''
    }
    
    // 设置选中分类为空，表示这是一个新分类
    selectedCategory.value = null
    
    // 在实际应用中，可能需要滚动到详情区域并聚焦输入框
  }
}

// 创建分类
const createCategory = () => {
  // 清空表单
  formData.value = {
    name: '',
    parentId: 0,
    sortOrder: 0,
    status: 'active',
    description: '',
    icon: '',
    image: ''
  }
  
  // 设置选中分类为空，表示这是一个新分类
  selectedCategory.value = null
  
  // 在实际应用中，可能需要滚动到详情区域并聚焦输入框
}

// 保存分类
const saveCategory = async () => {
  // 表单验证
  if (!formData.value.name || formData.value.name.trim() === '') {
    alert('请输入分类名称！')
    return
  }
  
  try {
    // 准备提交数据
    const submitData = {
      ...formData.value,
      parentId: formData.value.parentId === 0 ? null : formData.value.parentId
    }
    
    let result
    
    if (selectedCategory.value) {
      // 编辑现有分类
      // result = await apiService.category.update(selectedCategory.value.id, submitData)
      
      // 模拟API调用
      setTimeout(() => {
        const index = categories.value.findIndex(cat => cat.id === selectedCategory.value.id)
        if (index > -1) {
          categories.value[index] = { ...categories.value[index], ...submitData }
        }
        
        selectedCategory.value = { ...categories.value[index] }
        alert('分类更新成功！')
      }, 300)
    } else {
      // 创建新分类
      // result = await apiService.category.create(submitData)
      
      // 模拟API调用
      setTimeout(() => {
        const newCategory = {
          ...submitData,
          id: Date.now(), // 临时ID，实际应该由后端生成
          productCount: 0
        }
        
        categories.value.push(newCategory)
        selectedCategory.value = newCategory
        alert('分类创建成功！')
      }, 300)
    }
    
    // 更新统计数据
    loadCategoryStats()
  } catch (error) {
    console.error('保存分类失败:', error)
    alert('保存失败，请重试！')
  }
}

// 取消编辑
const cancelEdit = () => {
  if (selectedCategory.value) {
    // 如果有选中的分类，重新加载其数据
    formData.value = {
      ...selectedCategory.value,
      parentId: selectedCategory.value.parentId || 0
    }
  } else {
    // 如果没有选中的分类（新建状态），清空表单
    formData.value = {}
  }
}

// 处理图标上传
const handleIconUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    // 模拟上传，实际应该调用上传API
    // 这里使用临时URL展示预览
    const reader = new FileReader()
    reader.onload = (e) => {
      formData.value.icon = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

// 处理图片上传
const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    // 模拟上传，实际应该调用上传API
    // 这里使用临时URL展示预览
    const reader = new FileReader()
    reader.onload = (e) => {
      formData.value.image = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

// 检查分类是否是另一个分类的后代
const isDescendant = (categoryId, parentId) => {
  const category = categories.value.find(cat => cat.id === categoryId)
  if (!category || !category.parentId) return false
  if (category.parentId === parentId) return true
  return isDescendant(category.parentId, parentId)
}

// 获取分类路径
const getCategoryPath = (category) => {
  if (!category.parentId) return category.name
  
  const parent = categories.value.find(cat => cat.id === category.parentId)
  if (parent) {
    return getCategoryPath(parent) + ' > ' + category.name
  }
  
  return category.name
}

// 检查分类是否有匹配关键词的子分类
const hasMatchingChild = (categoryId, keyword) => {
  const children = categories.value.filter(cat => cat.parentId === categoryId)
  for (const child of children) {
    if (child.name.toLowerCase().includes(keyword) || hasMatchingChild(child.id, keyword)) {
      return true
    }
  }
  return false
}

// 检查分类是否有匹配状态的子分类
const hasMatchingStatusChild = (categoryId, status) => {
  const children = categories.value.filter(cat => cat.parentId === categoryId)
  for (const child of children) {
    if (child.status === status || hasMatchingStatusChild(child.id, status)) {
      return true
    }
  }
  return false
}

// 页面加载时执行
onMounted(() => {
  loadCategories()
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

.btn-default {
  background: #ecf0f1;
  color: #2c3e50;
  border: 1px solid #bdc3c7;
}

.btn-default:hover {
  background: #bdc3c7;
}

.btn-success {
  background: #2ecc71;
  color: white;
}

.btn-success:hover {
  background: #27ae60;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

/* 分类统计卡片样式 */
.category-stats {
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

/* 分类管理区域样式 */
.category-management {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* 分类树视图样式 */
.category-tree {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
}

.tree-header {
  padding: 20px;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tree-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.tree-controls {
  display: flex;
  gap: 8px;
}

.tree-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  max-height: 600px;
}

.tree-loading,
.tree-empty {
  text-align: center;
  color: #999;
  padding: 40px;
}

.category-nodes {
  padding-left: 0;
}

/* 分类节点样式 */
.category-node {
  margin-bottom: 4px;
}

.category-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f8f9fa;
  border: 2px solid transparent;
}

.category-item:hover {
  background: #ecf0f1;
}

.category-item.selected {
  background: #3498db;
  color: white;
  border-color: #2980b9;
}

.node-toggle {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
  flex-shrink: 0;
}

.node-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.node-icon img {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.node-name {
  flex: 1;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-count {
  font-size: 12px;
  color: #999;
}

.category-item.selected .node-count {
  color: rgba(255, 255, 255, 0.8);
}

.node-status {
  padding: 2px 8px;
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

.node-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.category-item:hover .node-actions {
  opacity: 1;
}

.category-item.selected .node-actions {
  opacity: 1;
}

.action-icon {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease;
}

.action-icon:hover {
  background: rgba(0, 0, 0, 0.1);
}

.category-item.selected .action-icon:hover {
  background: rgba(255, 255, 255, 0.2);
}

.node-children {
  padding-left: 28px;
  margin-top: 4px;
}

/* 分类详情样式 */
.category-detail {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
}

.detail-header {
  padding: 20px;
  border-bottom: 1px solid #e1e5e9;
}

.detail-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.detail-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.select-prompt {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  text-align: center;
}

.detail-loading {
  text-align: center;
  color: #999;
  padding: 40px;
}

.detail-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #2c3e50;
  font-size: 14px;
}

.form-input,
.form-select,
.form-textarea {
  padding: 10px 12px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

/* 图标上传器样式 */
.icon-uploader,
.image-uploader {
  position: relative;
  border: 2px dashed #e1e5e9;
  border-radius: 6px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-uploader:hover,
.image-uploader:hover {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.05);
}

.icon-preview img {
  max-width: 80px;
  max-height: 80px;
  object-fit: contain;
  border-radius: 4px;
}

.image-preview img {
  max-width: 100%;
  max-height: 200px;
  object-fit: contain;
  border-radius: 4px;
}

.icon-placeholder,
.image-placeholder {
  color: #999;
}

.icon-file-input,
.image-file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  justify-content: flex-end;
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
  
  .category-management {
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
  
  .category-stats {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 480px) {
  .content-wrapper {
    padding: 10px;
  }
  
  .toolbar,
  .category-tree,
  .category-detail {
    padding: 16px 12px;
  }
  
  .category-stats {
    grid-template-columns: 1fr;
  }
  
  .tree-controls {
    flex-direction: column;
  }
  
  .form-actions {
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

.icon-down::before {
  content: '▼';
}

.icon-right::before {
  content: '▶';
}

.icon-edit::before {
  content: '✏️';
}

.icon-add-child::before {
  content: '➕';
}

.icon-delete::before {
  content: '🗑️';
}

.icon-upload::before {
  content: '📤';
}
</style>