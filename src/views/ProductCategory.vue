<template>
  <div class="category-container">
    <!-- 顶部导航栏 -->
    <div class="category-header">
      <div class="header-left">
        <router-link to="/" class="back-button">
          <span class="back-icon">←</span>
        </router-link>
        <h1>{{ currentCategory?.name || '商品分类' }}</h1>
      </div>
      <div class="header-right">
        <button class="search-button" @click="navigateToSearch">
          <span class="search-icon">🔍</span>
        </button>
      </div>
    </div>

    <!-- 分类主体内容 -->
    <div class="category-main">
      <!-- 左侧一级分类列表 -->
      <div class="left-category-list">
        <div
          v-for="category in primaryCategories"
          :key="category.id"
          :class="['category-item', { 'active': currentPrimaryId === category.id }]"
          @click="selectPrimaryCategory(category.id)"
        >
          {{ category.name }}
        </div>
      </div>

      <!-- 右侧二级分类和商品列表 -->
      <div class="right-content">
        <!-- 二级分类导航 -->
        <div class="secondary-category-nav">
          <button
            v-for="subCategory in currentSubCategories"
            :key="subCategory.id"
            :class="['sub-category-btn', { 'active': currentSubCategoryId === subCategory.id }]"
            @click="selectSubCategory(subCategory.id)"
          >
            {{ subCategory.name }}
          </button>
        </div>

        <!-- 筛选和排序选项 -->
        <div class="filter-sort-bar">
          <button
            class="filter-btn"
            @click="toggleFilter"
          >
            筛选
            <span class="filter-icon">📋</span>
          </button>
          <div class="sort-options">
            <button
              v-for="option in sortOptions"
              :key="option.key"
              :class="['sort-btn', { 'active': currentSort === option.key }]"
              @click="setSort(option.key)"
            >
              {{ option.label }}
              <span v-if="currentSort === option.key && option.key !== 'default'" class="sort-icon">
                {{ sortAsc ? '↑' : '↓' }}
              </span>
            </button>
          </div>
        </div>

        <!-- 商品列表 -->
        <div class="product-list">
          <div v-if="loading" class="loading-container">
            <div class="loading-spinner"></div>
            <p>加载中...</p>
          </div>

          <div v-else-if="products.length === 0" class="empty-container">
            <div class="empty-icon">📦</div>
            <p>该分类下暂无商品</p>
          </div>

          <div v-else class="product-grid">
            <router-link
              v-for="product in products"
              :key="product.id"
              :to="`/product/${product.id}`"
              class="product-card"
            >
              <div class="product-image">
                <img :src="product.image_url || 'https://via.placeholder.com/200'" :alt="product.name" />
                <div v-if="product.is_new" class="tag-new">新品</div>
                <div v-if="product.is_hot" class="tag-hot">热销</div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-desc">{{ truncate(product.description, 20) }}</p>
                <div class="product-price">
                  <span class="price">¥{{ product.price }}</span>
                  <span v-if="product.original_price && product.original_price > product.price" class="original-price">¥{{ product.original_price }}</span>
                </div>
                <div class="product-stats">
                  <span class="sales">销量 {{ product.sales_count || 0 }}</span>
                  <span class="rating">评分 {{ product.rating || 5.0 }}</span>
                </div>
              </div>
            </router-link>
          </div>

          <!-- 加载更多 -->
          <div v-if="products.length > 0 && !loading" class="load-more-container">
            <button
              v-if="hasMore"
              class="load-more-btn"
              @click="loadMore"
              :disabled="loadingMore"
            >
              {{ loadingMore ? '加载中...' : '加载更多' }}
            </button>
            <p v-else class="no-more">没有更多商品了</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选弹窗 -->
    <div v-if="showFilter" class="filter-overlay" @click="closeFilter">
      <div class="filter-panel" @click.stop>
        <div class="filter-header">
          <h3>筛选</h3>
          <button class="close-filter-btn" @click="closeFilter">×</button>
        </div>
        
        <!-- 价格区间 -->
        <div class="filter-section">
          <h4>价格区间</h4>
          <div class="price-range">
            <input
              type="number"
              v-model="priceFilter.min"
              placeholder="最低价"
              class="price-input"
            />
            <span>-</span>
            <input
              type="number"
              v-model="priceFilter.max"
              placeholder="最高价"
              class="price-input"
            />
          </div>
        </div>

        <!-- 品牌筛选 -->
        <div class="filter-section">
          <h4>品牌</h4>
          <div class="brand-list">
            <label v-for="brand in brands" :key="brand.id" class="brand-checkbox">
              <input
                type="checkbox"
                v-model="selectedBrands"
                :value="brand.id"
              />
              <span>{{ brand.name }}</span>
            </label>
          </div>
        </div>

        <!-- 属性筛选 -->
        <div v-if="productAttributes.length > 0" class="filter-section">
          <h4>商品属性</h4>
          <div v-for="attr in productAttributes" :key="attr.id" class="attribute-group">
            <p class="attr-name">{{ attr.name }}</p>
            <div class="attr-values">
              <label v-for="value in attr.values" :key="value" class="attr-checkbox">
                <input
                  type="checkbox"
                  :value="value"
                  v-model="selectedAttributes[attr.id]"
                />
                <span>{{ value }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 筛选操作按钮 -->
        <div class="filter-actions">
          <button class="reset-filter-btn" @click="resetFilter">重置</button>
          <button class="apply-filter-btn" @click="applyFilter">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../services/apiService.js'

const router = useRouter()
const route = useRoute()

// 状态
const loading = ref(false)
const loadingMore = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const pageSize = ref(20)

// 分类相关
const primaryCategories = ref([])
const allCategories = ref({})
const currentPrimaryId = ref(Number(route.params.id) || 0)
const currentSubCategoryId = ref(0)
const currentCategory = computed(() => {
  if (currentSubCategoryId.value) {
    return allCategories.value[currentSubCategoryId.value]
  }
  return allCategories.value[currentPrimaryId.value]
})
const currentSubCategories = computed(() => {
  if (!currentPrimaryId.value) return []
  return allCategories.value[currentPrimaryId.value]?.children || []
})

// 商品列表
const products = ref([])

// 筛选和排序
const showFilter = ref(false)
const sortOptions = [
  { key: 'default', label: '默认' },
  { key: 'price', label: '价格' },
  { key: 'sales', label: '销量' },
  { key: 'rating', label: '评分' },
  { key: 'newest', label: '最新' }
]
const currentSort = ref('default')
const sortAsc = ref(false)

// 筛选条件
const priceFilter = reactive({
  min: '',
  max: ''
})
const brands = ref([])
const selectedBrands = ref([])
const productAttributes = ref([])
const selectedAttributes = reactive({})

// 截断文本函数
const truncate = (text, length) => {
  if (!text) return ''
  return text.length > length ? text.substring(0, length) + '...' : text
}

// 获取一级分类
const getPrimaryCategories = async () => {
  try {
    const response = await apiService.category.getCategories()
    if (response.success) {
      primaryCategories.value = response.data.filter(cat => !cat.parent_id)
      // 构建分类映射，方便查找
      buildCategoryMap(response.data)
      // 如果没有选中的一级分类，默认选择第一个
      if (!currentPrimaryId.value && primaryCategories.value.length > 0) {
        selectPrimaryCategory(primaryCategories.value[0].id)
      }
    }
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

// 构建分类映射
const buildCategoryMap = (categories) => {
  const map = {}
  categories.forEach(cat => {
    map[cat.id] = { ...cat, children: [] }
  })
  
  // 构建父子关系
  categories.forEach(cat => {
    if (cat.parent_id) {
      if (map[cat.parent_id]) {
        map[cat.parent_id].children.push(map[cat.id])
      }
    }
  })
  
  allCategories.value = map
}

// 选择一级分类
const selectPrimaryCategory = (categoryId) => {
  currentPrimaryId.value = categoryId
  currentSubCategoryId.value = 0
  currentPage.value = 1
  products.value = []
  // 更新路由参数
  router.replace(`/category/${categoryId}`)
  // 获取该分类下的商品
  fetchProducts()
  // 获取品牌和属性
  fetchFilters()
}

// 选择二级分类
const selectSubCategory = (subCategoryId) => {
  currentSubCategoryId.value = subCategoryId
  currentPage.value = 1
  products.value = []
  fetchProducts()
}

// 设置排序方式
const setSort = (sortKey) => {
  if (currentSort.value === sortKey && sortKey !== 'default') {
    // 切换排序方向
    sortAsc.value = !sortAsc.value
  } else {
    currentSort.value = sortKey
    sortAsc.value = false
  }
  currentPage.value = 1
  products.value = []
  fetchProducts()
}

// 获取商品列表
const fetchProducts = async () => {
  if (loading.value && currentPage.value > 1) return
  
  const params = {
    page: currentPage.value,
    pageSize: pageSize.value,
    categoryId: currentSubCategoryId.value || currentPrimaryId.value
  }
  
  // 添加排序参数
  if (currentSort.value !== 'default') {
    params.sortBy = currentSort.value
    params.sortOrder = sortAsc.value ? 'asc' : 'desc'
  }
  
  try {
    loading.value = currentPage.value === 1
    loadingMore.value = currentPage.value > 1
    
    const response = await apiService.product.getProducts(params)
    if (response.success) {
      if (currentPage.value === 1) {
        products.value = response.data.items
      } else {
        products.value = [...products.value, ...response.data.items]
      }
      
      // 检查是否还有更多数据
      hasMore.value = products.value.length < response.data.total
      currentPage.value++
    }
  } catch (error) {
    console.error('获取商品失败:', error)
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 加载更多商品
const loadMore = () => {
  if (hasMore.value && !loadingMore.value) {
    fetchProducts()
  }
}

// 获取筛选条件
const fetchFilters = async () => {
  try {
    const response = await apiService.product.getProductFilters({
      categoryId: currentSubCategoryId.value || currentPrimaryId.value
    })
    if (response.success) {
      brands.value = response.data.brands || []
      productAttributes.value = response.data.attributes || []
      // 初始化属性选择
      productAttributes.value.forEach(attr => {
        selectedAttributes[attr.id] = []
      })
    }
  } catch (error) {
    console.error('获取筛选条件失败:', error)
  }
}

// 切换筛选弹窗
const toggleFilter = () => {
  showFilter.value = !showFilter.value
}

// 关闭筛选弹窗
const closeFilter = () => {
  showFilter.value = false
}

// 重置筛选条件
const resetFilter = () => {
  priceFilter.min = ''
  priceFilter.max = ''
  selectedBrands.value = []
  productAttributes.value.forEach(attr => {
    selectedAttributes[attr.id] = []
  })
}

// 应用筛选条件
const applyFilter = () => {
  currentPage.value = 1
  products.value = []
  closeFilter()
  fetchProducts()
}

// 导航到搜索页面
const navigateToSearch = () => {
  router.push('/search')
}

// 监听路由参数变化
watch(() => route.params.id, (newId) => {
  if (newId && Number(newId) !== currentPrimaryId.value) {
    currentPrimaryId.value = Number(newId)
    currentSubCategoryId.value = 0
    currentPage.value = 1
    products.value = []
    fetchProducts()
    fetchFilters()
  }
})

// 初始化
onMounted(() => {
  getPrimaryCategories()
  if (currentPrimaryId.value) {
    fetchProducts()
    fetchFilters()
  }
})
</script>

<style scoped>
.category-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.category-header {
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

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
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

.category-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right .search-button {
  background: none;
  border: none;
  font-size: 18px;
  color: #333;
  cursor: pointer;
  padding: 8px;
}

/* 分类主体内容 */
.category-main {
  display: flex;
  height: calc(100vh - 60px);
}

/* 左侧一级分类列表 */
.left-category-list {
  width: 90px;
  background-color: #f8f8f8;
  overflow-y: auto;
}

.category-item {
  padding: 20px 12px;
  text-align: center;
  font-size: 14px;
  color: #666;
  border-bottom: 1px solid #eee;
  position: relative;
}

.category-item.active {
  background-color: #fff;
  color: #42b883;
  font-weight: 500;
}

.category-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background-color: #42b883;
}

/* 右侧内容区域 */
.right-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 二级分类导航 */
.secondary-category-nav {
  display: flex;
  gap: 16px;
  padding: 12px 16px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  overflow-x: auto;
}

.sub-category-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  white-space: nowrap;
  position: relative;
}

.sub-category-btn.active {
  color: #42b883;
  font-weight: 500;
}

.sub-category-btn.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background-color: #42b883;
}

/* 筛选和排序栏 */
.filter-sort-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.sort-options {
  display: flex;
  gap: 16px;
}

.sort-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.sort-btn.active {
  color: #42b883;
  font-weight: 500;
}

.sort-icon {
  font-size: 12px;
}

/* 商品列表 */
.product-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #42b883;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.product-card {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.2s;
}

.product-card:hover {
  transform: translateY(-2px);
}

.product-image {
  position: relative;
  width: 100%;
  padding-bottom: 100%;
  overflow: hidden;
}

.product-image img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tag-new,
.tag-hot {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  font-size: 12px;
  color: #fff;
  border-radius: 4px;
}

.tag-new {
  background-color: #1890ff;
}

.tag-hot {
  background-color: #ff4d4f;
}

.product-info {
  padding: 8px 12px;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-desc {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.price {
  font-size: 16px;
  font-weight: 600;
  color: #ff4d4f;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
}

.product-stats {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

/* 加载更多 */
.load-more-container {
  padding: 16px;
  text-align: center;
}

.load-more-btn {
  padding: 8px 24px;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.load-more-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.no-more {
  font-size: 14px;
  color: #999;
}

/* 筛选弹窗 */
.filter-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: flex-end;
  z-index: 1000;
}

.filter-panel {
  background-color: #fff;
  width: 100%;
  max-height: 80vh;
  border-radius: 16px 16px 0 0;
  overflow-y: auto;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.filter-header h3 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.close-filter-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.filter-section {
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.filter-section h4 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

/* 价格区间 */
.price-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

/* 品牌列表 */
.brand-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.brand-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.brand-checkbox input[type="checkbox"] {
  margin: 0;
}

/* 属性筛选 */
.attribute-group {
  margin-bottom: 12px;
}

.attribute-group:last-child {
  margin-bottom: 0;
}

.attr-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.attr-values {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.attr-checkbox {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background-color: #f0f0f0;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
}

.attr-checkbox input[type="checkbox"] {
  margin: 0;
}

.attr-checkbox input[type="checkbox"]:checked + span {
  color: #42b883;
}

/* 筛选操作按钮 */
.filter-actions {
  display: flex;
  gap: 16px;
  padding: 16px;
  background-color: #f8f8f8;
}

.reset-filter-btn,
.apply-filter-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.reset-filter-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.apply-filter-btn {
  background-color: #42b883;
  color: #fff;
}

.apply-filter-btn:hover {
  background-color: #38a169;
}
</style>