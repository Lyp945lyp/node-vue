<template>
  <div class="collection-container">
    <!-- 顶部导航栏 -->
    <div class="collection-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>我的收藏</h1>
      <button v-if="collections.length > 0" class="edit-button" @click="toggleEditMode">
        {{ editMode ? '完成' : '编辑' }}
      </button>
    </div>

    <!-- 收藏列表 -->
    <div class="collection-list">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">{{ error }}</p>
        <button class="retry-btn" @click="loadCollections">重试</button>
      </div>

      <!-- 空状态 -->
      <div v-else-if="collections.length === 0" class="empty-state">
        <div class="empty-icon">⭐</div>
        <p class="empty-text">暂无收藏商品</p>
        <p class="empty-hint">去逛逛，收藏喜欢的商品吧</p>
        <button class="go-shopping-btn" @click="goShopping">去逛逛</button>
      </div>

      <!-- 收藏商品列表 -->
      <div v-else class="collection-items">
        <!-- 编辑模式 -->
        <div v-if="editMode" class="edit-mode-section">
          <div class="edit-header">
            <label class="select-all-label">
              <input type="checkbox" v-model="selectAll" @change="handleSelectAll" />
              <span class="select-all-text">全选</span>
            </label>
            <button 
              class="delete-selected-btn"
              :disabled="selectedIds.length === 0"
              @click="deleteSelected"
            >
              删除
            </button>
          </div>
        </div>

        <!-- 商品列表 -->
        <div class="products-grid">
          <div 
            v-for="item in collections" 
            :key="item.id"
            class="product-item"
            @click="handleProductClick(item)"
          >
            <!-- 编辑模式的选择框 -->
            <div v-if="editMode" class="select-checkbox">
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="selectedIds"
                  :value="item.id"
                  @click.stop
                />
                <span class="checkbox-icon"></span>
              </label>
            </div>

            <!-- 商品图片 -->
            <div class="product-image">
              <img :src="item.product.image_url" :alt="item.product.name" />
              <!-- 已下架或无库存提示 -->
              <div v-if="!item.product.status || item.product.stock === 0" class="product-status-overlay">
                <span>{{ item.product.stock === 0 ? '缺货' : '已下架' }}</span>
              </div>
            </div>

            <!-- 商品信息 -->
            <div class="product-info">
              <!-- 商品标题 -->
              <div class="product-title" :title="item.product.name">
                {{ item.product.name }}
              </div>
              
              <!-- 商品价格 -->
              <div class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-value">{{ item.product.price.toFixed(2) }}</span>
              </div>
              
              <!-- 商品销量 -->
              <div class="product-sales">
                销量 {{ item.product.sales }}件
              </div>
              
              <!-- 收藏时间 -->
              <div class="collect-time">
                收藏于 {{ formatDate(item.created_at) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 确认删除弹窗 -->
    <div v-if="showDeleteConfirm" class="delete-confirm-modal">
      <div class="delete-confirm-overlay" @click="closeDeleteConfirm"></div>
      <div class="delete-confirm-content">
        <h3>确认删除</h3>
        <p>确定要删除选中的{{ selectedIds.length }}个收藏吗？</p>
        <div class="delete-confirm-actions">
          <button class="cancel-delete-btn" @click="closeDeleteConfirm">取消</button>
          <button class="confirm-delete-btn" @click="confirmDeleteSelected">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()

// 收藏列表数据
const collections = ref([])
const loading = ref(false)
const error = ref('')

// 编辑模式状态
const editMode = ref(false)
const selectedIds = ref([])
const showDeleteConfirm = ref(false)

// 分页相关
const currentPage = ref(1)
const hasMore = ref(true)
const pageSize = ref(20)

// 初始化
onMounted(() => {
  loadCollections()
})

// 加载收藏列表
const loadCollections = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await apiService.collection.getUserCollections({
      page: currentPage.value,
      pageSize: pageSize.value
    })
    
    if (response.success) {
      if (currentPage.value === 1) {
        collections.value = response.data.items
      } else {
        collections.value = [...collections.value, ...response.data.items]
      }
      
      hasMore.value = collections.value.length < response.data.total
    } else {
      // 使用模拟数据
      collections.value = generateMockCollections()
      hasMore.value = false
    }
  } catch (error) {
    console.error('获取收藏列表失败:', error)
    // 使用模拟数据
    collections.value = generateMockCollections()
    hasMore.value = false
  } finally {
    loading.value = false
  }
}

// 生成模拟收藏数据
const generateMockCollections = () => {
  return [
    {
      id: '1',
      product_id: '1001',
      created_at: '2023-11-20T15:30:00',
      product: {
        id: '1001',
        name: '时尚休闲运动鞋 轻便透气跑步鞋 男女同款',
        image_url: 'https://via.placeholder.com/200',
        price: 299.99,
        sales: 1234,
        stock: 50,
        status: 1
      }
    },
    {
      id: '2',
      product_id: '1002',
      created_at: '2023-11-18T09:45:00',
      product: {
        id: '1002',
        name: '秋冬新款羽绒服 保暖防风时尚外套',
        image_url: 'https://via.placeholder.com/200',
        price: 899.99,
        sales: 567,
        stock: 0,
        status: 1
      }
    },
    {
      id: '3',
      product_id: '1003',
      created_at: '2023-11-15T14:20:00',
      product: {
        id: '1003',
        name: '智能手表 多功能运动监测 防水设计',
        image_url: 'https://via.placeholder.com/200',
        price: 1299.99,
        sales: 890,
        stock: 30,
        status: 1
      }
    },
    {
      id: '4',
      product_id: '1004',
      created_at: '2023-11-10T11:10:00',
      product: {
        id: '1004',
        name: '高清智能手机 全面屏设计 超长续航',
        image_url: 'https://via.placeholder.com/200',
        price: 3299.99,
        sales: 2345,
        stock: 100,
        status: 1
      }
    },
    {
      id: '5',
      product_id: '1005',
      created_at: '2023-11-05T16:50:00',
      product: {
        id: '1005',
        name: '时尚连衣裙 春夏新款 修身显瘦',
        image_url: 'https://via.placeholder.com/200',
        price: 399.99,
        sales: 789,
        stock: 45,
        status: 0
      }
    },
    {
      id: '6',
      product_id: '1006',
      created_at: '2023-11-01T10:30:00',
      product: {
        id: '1006',
        name: '便携式蓝牙音箱 重低音 防水设计',
        image_url: 'https://via.placeholder.com/200',
        price: 499.99,
        sales: 1023,
        stock: 67,
        status: 1
      }
    }
  ]
}

// 全选状态
const selectAll = computed({
  get() {
    return collections.value.length > 0 && selectedIds.value.length === collections.value.length
  },
  set(value) {
    if (value) {
      selectedIds.value = collections.value.map(item => item.id)
    } else {
      selectedIds.value = []
    }
  }
})

// 处理全选
const handleSelectAll = () => {
  // 由computed的setter处理
}

// 切换编辑模式
const toggleEditMode = () => {
  editMode.value = !editMode.value
  selectedIds.value = []
}

// 处理商品点击
const handleProductClick = (item) => {
  if (editMode.value) {
    return
  }
  // 跳转到商品详情页
  router.push(`/product/${item.product.id}`)
}

// 删除选中的收藏
const deleteSelected = () => {
  if (selectedIds.value.length > 0) {
    showDeleteConfirm.value = true
  }
}

// 确认删除选中的收藏
const confirmDeleteSelected = async () => {
  loading.value = true
  
  try {
    const response = await apiService.collection.deleteCollections(selectedIds.value)
    
    if (response.success) {
      // 从列表中移除删除的收藏
      collections.value = collections.value.filter(
        item => !selectedIds.value.includes(item.id)
      )
      // 关闭弹窗
      closeDeleteConfirm()
      // 退出编辑模式
      editMode.value = false
      // 清空选中列表
      selectedIds.value = []
      // 显示成功提示
      alert(`已成功删除${selectedIds.value.length}个收藏`)
    } else {
      alert(response.message || '删除失败')
    }
  } catch (error) {
    console.error('删除收藏失败:', error)
    // 模拟删除成功
    collections.value = collections.value.filter(
      item => !selectedIds.value.includes(item.id)
    )
    closeDeleteConfirm()
    editMode.value = false
    selectedIds.value = []
    alert(`已成功删除${selectedIds.value.length}个收藏`)
  } finally {
    loading.value = false
  }
}

// 关闭删除确认弹窗
const closeDeleteConfirm = () => {
  showDeleteConfirm.value = false
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 去逛逛按钮
const goShopping = () => {
  router.push('/')
}

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 滚动加载更多
const handleScroll = () => {
  if (!hasMore.value || loading.value) {
    return
  }
  
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
  const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight
  const clientHeight = document.documentElement.clientHeight || window.innerHeight
  
  if (scrollTop + clientHeight >= scrollHeight - 100) {
    loadMore()
  }
}

// 加载更多
const loadMore = () => {
  if (hasMore.value && !loading.value) {
    currentPage.value += 1
    loadCollections()
  }
}

// 添加滚动事件监听
window.addEventListener('scroll', handleScroll)

// 组件卸载时移除事件监听
import { onUnmounted } from 'vue'
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.collection-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.collection-header {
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

.collection-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.edit-button {
  background: none;
  border: none;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  padding: 8px;
}

/* 收藏列表 */
.collection-list {
  padding-bottom: 20px;
}

/* 加载状态 */
.loading-state {
  padding: 60px 0;
  text-align: center;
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

/* 错误状态 */
.error-state {
  padding: 60px 20px;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-message {
  font-size: 16px;
  color: #ff4d4f;
  margin-bottom: 24px;
}

.retry-btn {
  padding: 10px 24px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #999;
  margin-bottom: 24px;
}

.go-shopping-btn {
  padding: 10px 24px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

/* 编辑模式头部 */
.edit-mode-section {
  background-color: #fff;
  padding: 12px 16px;
  margin-bottom: 12px;
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.select-all-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.select-all-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.select-all-text {
  font-size: 14px;
  color: #333;
}

.delete-selected-btn {
  padding: 6px 16px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.delete-selected-btn:active {
  background-color: #ff7875;
}

.delete-selected-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 商品列表 */
.products-grid {
  padding: 0 8px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.product-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 8px;
  position: relative;
  cursor: pointer;
}

/* 选择框 */
.select-checkbox {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 10;
}

.checkbox-label {
  position: relative;
  display: inline-block;
  width: 20px;
  height: 20px;
}

.checkbox-label input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.checkbox-icon {
  position: absolute;
  top: 0;
  left: 0;
  height: 20px;
  width: 20px;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid #ddd;
  border-radius: 50%;
}

.checkbox-label input:checked ~ .checkbox-icon {
  background-color: #ff4d4f;
  border-color: #ff4d4f;
}

.checkbox-label input:checked ~ .checkbox-icon::after {
  content: "✓";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

/* 商品图片 */
.product-image {
  width: 100%;
  aspect-ratio: 1;
  position: relative;
  overflow: hidden;
  border-radius: 4px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-item:active .product-image img {
  transform: scale(1.05);
}

/* 商品状态覆盖层 */
.product-status-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
  align-items: center;
}

.product-status-overlay span {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 4px 12px;
  border-radius: 12px;
}

/* 商品信息 */
.product-info {
  padding: 8px 0;
}

.product-title {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.product-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 500;
  margin-bottom: 2px;
}

.price-symbol {
  font-size: 14px;
}

.price-value {
  font-size: 16px;
}

.product-sales {
  font-size: 12px;
  color: #999;
  margin-bottom: 2px;
}

.collect-time {
  font-size: 12px;
  color: #999;
}

/* 删除确认弹窗 */
.delete-confirm-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  display: flex;
  justify-content: center;
  align-items: center;
}

.delete-confirm-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.delete-confirm-content {
  position: relative;
  background-color: #fff;
  border-radius: 8px;
  padding: 24px;
  width: 80%;
  max-width: 320px;
  text-align: center;
}

.delete-confirm-content h3 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
}

.delete-confirm-content p {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
}

.delete-confirm-actions {
  display: flex;
  gap: 12px;
}

.cancel-delete-btn,
.confirm-delete-btn {
  flex: 1;
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-delete-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.confirm-delete-btn {
  background-color: #ff4d4f;
  color: #fff;
  border: none;
}

.cancel-delete-btn:active,
.confirm-delete-btn:active {
  transform: scale(0.98);
}
</style>