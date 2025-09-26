<template>
  <div class="search-container">
    <!-- 搜索头部 -->
    <div class="search-header">
      <div class="search-input-wrapper">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="请输入商品名称"
          @input="handleInput"
          @focus="showSearchPanel = true"
          @keypress.enter="search"
          ref="searchInput"
        />
        <button v-if="searchKeyword" class="clear-btn" @click="clearSearch">
          ✕
        </button>
      </div>
      <button class="cancel-btn" @click="cancelSearch">
        取消
      </button>
    </div>

    <!-- 搜索面板 (搜索前显示) -->
    <div v-if="showSearchPanel && !showResults" class="search-panel">
      <!-- 语音搜索和扫码搜索 -->
      <div class="quick-search-options">
        <button class="quick-search-btn" @click="voiceSearch">
          <span class="quick-search-icon">🎤</span>
          <span>语音搜索</span>
        </button>
        <button class="quick-search-btn" @click="scanCodeSearch">
          <span class="quick-search-icon">📷</span>
          <span>扫码搜索</span>
        </button>
      </div>

      <!-- 历史搜索 -->
      <div v-if="searchHistory.length > 0" class="history-search-section">
        <div class="section-header">
          <h3>历史搜索</h3>
          <button class="clear-history-btn" @click="clearHistory">
            清空
          </button>
        </div>
        <div class="history-tags">
          <span 
            v-for="item in searchHistory" 
            :key="item"
            class="history-tag"
            @click="searchWithKeyword(item)"
          >
            {{ item }}
          </span>
        </div>
      </div>

      <!-- 热门搜索 -->
      <div class="hot-search-section">
        <div class="section-header">
          <h3>热门搜索</h3>
        </div>
        <div class="hot-search-list">
          <div 
            v-for="(item, index) in hotSearchList" 
            :key="item.id"
            class="hot-search-item"
            @click="searchWithKeyword(item.keyword)"
          >
            <div class="hot-rank" :class="getRankClass(index)">
              {{ index + 1 }}
            </div>
            <div class="hot-keyword">
              {{ item.keyword }}
            </div>
            <div class="hot-count">
              {{ item.count }}人搜索
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 搜索结果页面 -->
    <div v-if="showResults" class="search-results">
      <!-- 筛选和排序栏 -->
      <div class="filter-sort-bar">
        <button 
          class="filter-btn" 
          @click="toggleFilterModal"
        >
          筛选
          <span class="filter-arrow" :class="{ 'active': showFilterModal }">▼</span>
        </button>
        <button 
          class="sort-btn" 
          :class="{ 'active': activeSort === 'default' }"
          @click="setSort('default')"
        >
          默认
        </button>
        <button 
          class="sort-btn" 
          :class="{ 'active': activeSort === 'price' }"
          @click="togglePriceSort"
        >
          价格 
          <span v-if="activeSort === 'price'" class="price-arrow" :class="priceSortAsc ? 'asc' : 'desc'">
            {{ priceSortAsc ? '↑' : '↓' }}
          </span>
        </button>
        <button 
          class="sort-btn" 
          :class="{ 'active': activeSort === 'sales' }"
          @click="setSort('sales')"
        >
          销量
        </button>
        <button 
          class="sort-btn" 
          :class="{ 'active': activeSort === 'newest' }"
          @click="setSort('newest')"
        >
          新品
        </button>
      </div>

      <!-- 筛选弹窗 -->
      <div v-if="showFilterModal" class="filter-modal">
        <div class="filter-modal-overlay" @click="toggleFilterModal"></div>
        <div class="filter-modal-content">
          <div class="filter-modal-header">
            <h3>筛选条件</h3>
            <button class="filter-close-btn" @click="toggleFilterModal">✕</button>
          </div>
          
          <!-- 价格区间 -->
          <div class="filter-section">
            <h4>价格区间</h4>
            <div class="price-range">
              <input 
                v-model="priceMin"
                type="number"
                placeholder="最低价"
                class="price-input"
              />
              <span>-</span>
              <input 
                v-model="priceMax"
                type="number"
                placeholder="最高价"
                class="price-input"
              />
            </div>
          </div>

          <!-- 品牌 -->
          <div class="filter-section">
            <h4>品牌</h4>
            <div class="filter-options">
              <label 
                v-for="brand in filterOptions.brands" 
                :key="brand.id"
                class="filter-option"
              >
                <input 
                  type="checkbox" 
                  :value="brand.id"
                  v-model="selectedFilters.brands"
                />
                <span>{{ brand.name }}</span>
              </label>
            </div>
          </div>

          <!-- 分类 -->
          <div class="filter-section">
            <h4>分类</h4>
            <div class="filter-options">
              <label 
                v-for="category in filterOptions.categories" 
                :key="category.id"
                class="filter-option"
              >
                <input 
                  type="checkbox" 
                  :value="category.id"
                  v-model="selectedFilters.categories"
                />
                <span>{{ category.name }}</span>
              </label>
            </div>
          </div>

          <!-- 筛选操作按钮 -->
          <div class="filter-actions">
            <button class="reset-btn" @click="resetFilters">重置</button>
            <button class="confirm-btn" @click="applyFilters">确定</button>
          </div>
        </div>
      </div>

      <!-- 搜索结果列表 -->
      <div class="results-list">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>正在加载...</p>
        </div>

        <!-- 空状态 -->
        <div v-else-if="!loading && results.length === 0" class="empty-state">
          <div class="empty-icon">🔍</div>
          <p>暂无相关商品</p>
          <p class="empty-hint">换个关键词试试吧</p>
        </div>

        <!-- 商品列表 -->
        <div v-else class="products-grid">
          <div 
            v-for="product in results" 
            :key="product.id"
            class="product-item"
            @click="navigateToProductDetail(product.id)"
          >
            <div class="product-image">
              <img :src="product.image_url || 'https://via.placeholder.com/200'" :alt="product.name" />
              <div v-if="product.discount" class="discount-tag">
                {{ product.discount }}折
              </div>
            </div>
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-price">
              <span class="price">¥{{ product.price }}</span>
              <span v-if="product.original_price" class="original-price">¥{{ product.original_price }}</span>
            </div>
            <div class="product-info">
              <span class="sales">销量: {{ product.sales }}件</span>
              <span class="shop-name">{{ product.shop_name }}</span>
            </div>
          </div>
        </div>

        <!-- 加载更多 -->
        <div v-if="!loading && results.length > 0 && hasMore" class="load-more">
          <button class="load-more-btn" @click="loadMoreResults">
            加载更多
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../services/apiService.js'

const router = useRouter()

// 搜索相关状态
const searchKeyword = ref('')
const showSearchPanel = ref(true)
const showResults = ref(false)
const loading = ref(false)
const searchInput = ref(null)

// 搜索历史
const searchHistory = ref([])

// 热门搜索
const hotSearchList = ref([])

// 搜索结果
const results = ref([])
const page = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)

// 筛选和排序
const showFilterModal = ref(false)
const activeSort = ref('default') // 'default', 'price', 'sales', 'newest'
const priceSortAsc = ref(true) // 价格排序方向
const priceMin = ref('')
const priceMax = ref('')

// 筛选选项
const filterOptions = ref({
  brands: [],
  categories: []
})

// 已选筛选条件
const selectedFilters = ref({
  brands: [],
  categories: []
})

// 初始化
onMounted(() => {
  // 自动聚焦搜索框
  nextTick(() => {
    if (searchInput.value) {
      searchInput.value.focus()
    }
  })
  
  // 加载搜索历史
  loadSearchHistory()
  
  // 加载热门搜索
  loadHotSearch()
  
  // 加载筛选选项
  loadFilterOptions()
})

// 加载搜索历史
const loadSearchHistory = () => {
  try {
    const history = localStorage.getItem('searchHistory')
    if (history) {
      searchHistory.value = JSON.parse(history)
    }
  } catch (error) {
    console.error('加载搜索历史失败:', error)
  }
}

// 保存搜索历史
const saveSearchHistory = (keyword) => {
  if (!keyword.trim()) return
  
  // 去重并添加到开头
  const index = searchHistory.value.indexOf(keyword)
  if (index > -1) {
    searchHistory.value.splice(index, 1)
  }
  searchHistory.value.unshift(keyword)
  
  // 限制历史记录数量为10条
  if (searchHistory.value.length > 10) {
    searchHistory.value = searchHistory.value.slice(0, 10)
  }
  
  // 保存到localStorage
  try {
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
  } catch (error) {
    console.error('保存搜索历史失败:', error)
  }
}

// 清除搜索历史
const clearHistory = () => {
  if (confirm('确定要清空搜索历史吗？')) {
    searchHistory.value = []
    try {
      localStorage.removeItem('searchHistory')
    } catch (error) {
      console.error('清空搜索历史失败:', error)
    }
  }
}

// 加载热门搜索
const loadHotSearch = async () => {
  try {
    const response = await apiService.search.getHotSearch()
    if (response.success) {
      hotSearchList.value = response.data
    } else {
      // 使用模拟数据
      hotSearchList.value = generateMockHotSearch()
    }
  } catch (error) {
    console.error('加载热门搜索失败:', error)
    // 使用模拟数据
    hotSearchList.value = generateMockHotSearch()
  }
}

// 生成模拟热门搜索数据
const generateMockHotSearch = () => {
  return [
    { id: 1, keyword: '智能手表', count: 12543 },
    { id: 2, keyword: '无线耳机', count: 9876 },
    { id: 3, keyword: '运动鞋', count: 8765 },
    { id: 4, keyword: '护肤套装', count: 7654 },
    { id: 5, keyword: '笔记本电脑', count: 6543 },
    { id: 6, keyword: '智能音箱', count: 5432 },
    { id: 7, keyword: '保温杯', count: 4321 },
    { id: 8, keyword: '防晒霜', count: 3210 }
  ]
}

// 加载筛选选项
const loadFilterOptions = async () => {
  try {
    const response = await apiService.search.getFilterOptions()
    if (response.success) {
      filterOptions.value = response.data
    } else {
      // 使用模拟数据
      filterOptions.value = generateMockFilterOptions()
    }
  } catch (error) {
    console.error('加载筛选选项失败:', error)
    // 使用模拟数据
    filterOptions.value = generateMockFilterOptions()
  }
}

// 生成模拟筛选选项
const generateMockFilterOptions = () => {
  return {
    brands: [
      { id: 1, name: 'Apple' },
      { id: 2, name: 'Samsung' },
      { id: 3, name: '华为' },
      { id: 4, name: '小米' },
      { id: 5, name: 'Nike' }
    ],
    categories: [
      { id: 1, name: '手机' },
      { id: 2, name: '电脑' },
      { id: 3, name: '耳机' },
      { id: 4, name: '手表' },
      { id: 5, name: '服装' }
    ]
  }
}

// 处理输入
const handleInput = () => {
  // 可以在这里实现搜索建议功能
}

// 清除搜索框
const clearSearch = () => {
  searchKeyword.value = ''
  if (searchInput.value) {
    searchInput.value.focus()
  }
}

// 取消搜索
const cancelSearch = () => {
  router.back()
}

// 使用关键词搜索
const searchWithKeyword = (keyword) => {
  searchKeyword.value = keyword
  search()
}

// 搜索
const search = async () => {
  const keyword = searchKeyword.value.trim()
  if (!keyword) return
  
  // 保存搜索历史
  saveSearchHistory(keyword)
  
  // 重置分页
  page.value = 1
  hasMore.value = true
  results.value = []
  
  // 执行搜索
  await fetchResults()
  
  // 显示搜索结果
  showSearchPanel.value = false
  showResults.value = true
}

// 获取搜索结果
const fetchResults = async () => {
  if (loading.value || !hasMore.value) return
  
  loading.value = true
  
  try {
    // 构建搜索参数
    const searchParams = {
      keyword: searchKeyword.value.trim(),
      page: page.value,
      pageSize: pageSize.value,
      sort: activeSort.value,
      priceAsc: priceSortAsc.value,
      priceMin: priceMin.value || undefined,
      priceMax: priceMax.value || undefined,
      brands: selectedFilters.brands.length > 0 ? selectedFilters.brands : undefined,
      categories: selectedFilters.categories.length > 0 ? selectedFilters.categories : undefined
    }
    
    const response = await apiService.search.searchProducts(searchParams)
    if (response.success) {
      const newResults = response.data.products || []
      
      if (page.value === 1) {
        results.value = newResults
      } else {
        results.value = [...results.value, ...newResults]
      }
      
      // 判断是否还有更多数据
      hasMore.value = newResults.length === pageSize.value
      
      // 增加页码
      page.value++
    } else {
      // 使用模拟数据
      if (page.value === 1) {
        results.value = generateMockProducts()
      }
      hasMore.value = page.value < 3 // 模拟3页数据
      page.value++
    }
  } catch (error) {
    console.error('搜索商品失败:', error)
    // 使用模拟数据
    if (page.value === 1) {
      results.value = generateMockProducts()
    }
    hasMore.value = page.value < 3 // 模拟3页数据
    page.value++
  } finally {
    loading.value = false
  }
}

// 生成模拟商品数据
const generateMockProducts = () => {
  return Array.from({ length: pageSize.value }, (_, index) => ({
    id: `product_${(page.value - 1) * pageSize.value + index + 1}`,
    name: `智能手表 ${searchKeyword.value || '爆款'} 款式${(page.value - 1) * pageSize.value + index + 1}`,
    price: (Math.random() * 2000 + 100).toFixed(2),
    original_price: (Math.random() * 500 + 2100).toFixed(2),
    sales: Math.floor(Math.random() * 10000),
    image_url: `https://via.placeholder.com/200?text=P${(page.value - 1) * pageSize.value + index + 1}`,
    shop_name: '电子产品旗舰店',
    discount: Math.floor(Math.random() * 5 + 5) // 5-9折
  }))
}

// 加载更多结果
const loadMoreResults = () => {
  fetchResults()
}

// 设置排序方式
const setSort = (sortType) => {
  activeSort.value = sortType
  // 重置分页
  page.value = 1
  hasMore.value = true
  results.value = []
  // 重新搜索
  fetchResults()
}

// 切换价格排序方向
const togglePriceSort = () => {
  if (activeSort.value !== 'price') {
    activeSort.value = 'price'
  } else {
    priceSortAsc.value = !priceSortAsc.value
  }
  // 重置分页
  page.value = 1
  hasMore.value = true
  results.value = []
  // 重新搜索
  fetchResults()
}

// 切换筛选弹窗
const toggleFilterModal = () => {
  showFilterModal.value = !showFilterModal.value
}

// 重置筛选条件
const resetFilters = () => {
  priceMin.value = ''
  priceMax.value = ''
  selectedFilters.value = {
    brands: [],
    categories: []
  }
}

// 应用筛选条件
const applyFilters = () => {
  // 重置分页
  page.value = 1
  hasMore.value = true
  results.value = []
  // 重新搜索
  fetchResults()
  // 关闭筛选弹窗
  showFilterModal.value = false
}

// 获取热门搜索排名样式类
const getRankClass = (index) => {
  if (index === 0) return 'rank-first'
  if (index === 1) return 'rank-second'
  if (index === 2) return 'rank-third'
  return 'rank-normal'
}

// 导航到商品详情
const navigateToProductDetail = (productId) => {
  router.push(`/product/detail?id=${productId}`)
}

// 语音搜索
const voiceSearch = () => {
  alert('语音搜索功能暂未实现')
}

// 扫码搜索
const scanCodeSearch = () => {
  alert('扫码搜索功能暂未实现')
}
</script>

<style scoped>
.search-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 搜索头部 */
.search-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 100;
}

.search-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 20px;
  padding: 8px 16px;
  margin-right: 12px;
}

.search-icon {
  font-size: 16px;
  color: #999;
  margin-right: 8px;
}

.search-input-wrapper input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  font-size: 14px;
  color: #333;
}

.search-input-wrapper input::placeholder {
  color: #999;
}

.clear-btn {
  background: none;
  border: none;
  font-size: 16px;
  color: #999;
  cursor: pointer;
  padding: 4px;
}

.cancel-btn {
  background: none;
  border: none;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  padding: 4px 8px;
}

/* 搜索面板 */
.search-panel {
  padding: 16px;
  background-color: #fff;
}

/* 快速搜索选项 */
.quick-search-options {
  display: flex;
  justify-content: space-around;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.quick-search-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 12px 24px;
}

.quick-search-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.quick-search-btn span:last-child {
  font-size: 14px;
  color: #666;
}

/* 历史搜索和热门搜索 */
.history-search-section,
.hot-search-section {
  margin-top: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-header h3 {
  font-size: 14px;
  color: #666;
  font-weight: normal;
}

.clear-history-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #999;
  cursor: pointer;
}

/* 历史搜索标签 */
.history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.history-tag {
  padding: 8px 16px;
  background-color: #f5f5f5;
  border-radius: 16px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: background-color 0.2s;
}

.history-tag:active {
  background-color: #e5e5e5;
}

/* 热门搜索列表 */
.hot-search-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hot-search-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  cursor: pointer;
}

.hot-rank {
  width: 24px;
  height: 24px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  font-weight: bold;
  border-radius: 4px;
  margin-right: 12px;
}

.rank-first {
  background-color: #ff4d4f;
  color: #fff;
}

.rank-second {
  background-color: #faad14;
  color: #fff;
}

.rank-third {
  background-color: #1890ff;
  color: #fff;
}

.rank-normal {
  background-color: #f5f5f5;
  color: #666;
}

.hot-keyword {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.hot-count {
  font-size: 12px;
  color: #999;
}

/* 搜索结果页面 */
.search-results {
  background-color: #fff;
}

/* 筛选和排序栏 */
.filter-sort-bar {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 12px 0;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 57px; /* 搜索头部高度 */
  z-index: 90;
}

.filter-btn,
.sort-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  padding: 8px 12px;
  position: relative;
}

.filter-btn.active,
.sort-btn.active {
  color: #ff4d4f;
}

.filter-arrow {
  font-size: 12px;
  margin-left: 4px;
  transition: transform 0.2s;
}

.filter-arrow.active {
  transform: rotate(180deg);
}

.price-arrow {
  font-size: 12px;
  margin-left: 4px;
}

.price-arrow.asc::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 2px;
  background-color: #ff4d4f;
}

.price-arrow.desc::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 2px;
  background-color: #ff4d4f;
}

/* 筛选弹窗 */
.filter-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
}

.filter-modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.filter-modal-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  max-height: 70vh;
  overflow-y: auto;
}

.filter-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  background-color: #fff;
  z-index: 10;
}

.filter-modal-header h3 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.filter-close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
}

/* 筛选内容 */
.filter-section {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-section h4 {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

/* 价格区间 */
.price-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.price-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

/* 筛选选项 */
.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

.filter-option input[type="checkbox"] {
  cursor: pointer;
}

/* 筛选操作按钮 */
.filter-actions {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #eee;
}

.reset-btn,
.confirm-btn {
  flex: 1;
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.confirm-btn {
  background-color: #ff4d4f;
  color: #fff;
  border: none;
}

.reset-btn:active,
.confirm-btn:active {
  transform: scale(0.98);
}

/* 搜索结果列表 */
.results-list {
  padding: 16px;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 60px 0;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #ff4d4f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 14px;
  color: #999;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state p {
  font-size: 16px;
  color: #666;
  margin-bottom: 4px;
}

.empty-hint {
  font-size: 14px;
  color: #999;
}

/* 商品网格 */
.products-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.product-item {
  padding: 8px;
  background-color: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

.product-item:active {
  transform: scale(0.98);
}

.product-image {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 8px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.discount-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 4px 8px;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
}

.product-name {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  margin-bottom: 8px;
}

.price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 600;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
  margin-left: 8px;
}

.product-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sales {
  font-size: 12px;
  color: #999;
}

.shop-name {
  font-size: 12px;
  color: #999;
}

/* 加载更多 */
.load-more {
  text-align: center;
  padding: 20px 0;
}

.load-more-btn {
  padding: 10px 32px;
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.load-more-btn:active {
  background-color: #f5f5f5;
}
</style>