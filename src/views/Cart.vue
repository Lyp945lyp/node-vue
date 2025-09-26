<template>
  <div class="cart-container">
    <!-- 顶部导航栏 -->
    <div class="cart-header">
      <h1>购物车</h1>
      <button class="edit-cart-btn" @click="toggleEditMode">
        {{ editMode ? '完成' : '编辑' }}
      </button>
    </div>

    <!-- 购物车主体内容 -->
    <div class="cart-main">
      <!-- 空购物车状态 -->
      <div v-if="cartItems.length === 0" class="empty-cart">
        <div class="empty-icon">🛒</div>
        <p>购物车还是空的，去逛逛吧~</p>
        <router-link to="/" class="go-shopping-btn">去购物</router-link>
      </div>

      <!-- 购物车商品列表 -->
      <div v-else class="cart-items">
        <!-- 店铺分组 -->
        <div v-for="shopGroup in groupedCartItems" :key="shopGroup.shopId" class="shop-group">
          <!-- 店铺信息 -->
          <div class="shop-header">
            <label class="checkbox-label">
              <input
                type="checkbox"
                :checked="isShopSelected(shopGroup.shopId)"
                @change="toggleShopSelection(shopGroup.shopId)"
                class="shop-checkbox"
              />
              <span class="shop-name">{{ shopGroup.shopName }}</span>
            </label>
          </div>

          <!-- 店铺内商品 -->
          <div class="shop-items">
            <div v-for="item in shopGroup.items" :key="item.id" class="cart-item">
              <!-- 选择框 -->
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  :checked="isItemSelected(item.id)"
                  @change="toggleItemSelection(item.id)"
                  class="item-checkbox"
                />
              </label>

              <!-- 商品图片 -->
              <div class="item-image">
                <img :src="item.product.image_url || 'https://via.placeholder.com/100'" :alt="item.product.name" />
              </div>

              <!-- 商品信息 -->
              <div class="item-info">
                <h3 class="item-name">{{ item.product.name }}</h3>
                <p class="item-sku">{{ getItemSkuText(item) }}</p>
                <div class="item-price-quantity">
                  <div class="item-price">¥{{ item.price }}</div>
                  
                  <!-- 数量控制器 -->
                  <div v-if="!editMode" class="quantity-controller">
                    <button
                      class="quantity-btn minus"
                      @click="decreaseQuantity(item.id)"
                      :disabled="item.quantity <= 1"
                    >
                      -
                    </button>
                    <span class="quantity">{{ item.quantity }}</span>
                    <button
                      class="quantity-btn plus"
                      @click="increaseQuantity(item.id)"
                      :disabled="item.quantity >= (item.sku?.stock || 999)"
                    >
                      +
                    </button>
                  </div>
                  
                  <!-- 编辑模式下的删除按钮 -->
                  <button v-if="editMode" class="delete-btn" @click="removeItem(item.id)">
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部结算栏 -->
    <div v-if="cartItems.length > 0" class="bottom-checkout-bar">
      <!-- 全选和删除 -->
      <div class="checkout-left">
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="isAllSelected"
            @change="toggleAllSelection"
            class="all-checkbox"
          />
          <span class="all-select-text">{{ editMode ? '全选' : '全选' }}</span>
        </label>
        
        <button v-if="editMode" class="delete-selected-btn" @click="deleteSelectedItems" :disabled="selectedItems.length === 0">
          删除所选
        </button>
      </div>

      <!-- 合计和结算 -->
      <div class="checkout-right">
        <div class="total-info" v-if="!editMode">
          <span class="total-label">合计：</span>
          <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
          <span class="total-count">({{ totalCount }}件)</span>
        </div>
        
        <button
          :class="['checkout-btn', { 'edit-mode': editMode }]"
          @click="handleCheckout"
          :disabled="selectedItems.length === 0"
        >
          {{ editMode ? '移入收藏' : '结算' }}
          <span v-if="!editMode && selectedItems.length > 0">({{ selectedItems.length }})</span>
        </button>
      </div>
    </div>

    <!-- 猜你喜欢 -->
    <div v-if="cartItems.length === 0" class="recommendations-section">
      <h2 class="section-title">猜你喜欢</h2>
      <div class="recommendations-grid">
        <router-link
          v-for="item in recommendations"
          :key="item.id"
          :to="`/product/${item.id}`"
          class="recommendation-card"
        >
          <div class="recommendation-image">
            <img :src="item.image_url || 'https://via.placeholder.com/200'" :alt="item.name" />
          </div>
          <h3 class="recommendation-name">{{ item.name }}</h3>
          <div class="recommendation-price">¥{{ item.price }}</div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../services/apiService.js'

const router = useRouter()

// 购物车数据
const cartItems = ref([])

// 推荐商品
const recommendations = ref([])

// 状态
const loading = ref(false)
const error = ref('')
const editMode = ref(false)
const selectedItemIds = ref(new Set())

// 初始化
onMounted(() => {
  fetchCartItems()
  fetchRecommendations()
})

// 获取购物车数据
const fetchCartItems = async () => {
  try {
    loading.value = true
    const response = await apiService.cart.getCartItems()
    if (response.success) {
      cartItems.value = response.data
      // 默认全选
      selectAllItems()
    }
  } catch (error) {
    console.error('获取购物车失败:', error)
    error.value = '获取购物车失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 获取推荐商品
const fetchRecommendations = async () => {
  try {
    const response = await apiService.product.getRecommendations(null, { limit: 4 })
    if (response.success) {
      recommendations.value = response.data
    }
  } catch (error) {
    console.error('获取推荐商品失败:', error)
  }
}

// 按店铺分组购物车商品
const groupedCartItems = computed(() => {
  const groups = {}
  
  cartItems.value.forEach(item => {
    const shopId = item.shop_id || 'default'
    const shopName = item.shop_name || '默认店铺'
    
    if (!groups[shopId]) {
      groups[shopId] = {
        shopId,
        shopName,
        items: []
      }
    }
    
    groups[shopId].items.push(item)
  })
  
  return Object.values(groups)
})

// 是否所有商品都被选中
const isAllSelected = computed(() => {
  if (cartItems.value.length === 0) return false
  return selectedItemIds.value.size === cartItems.value.length
})

// 已选中的商品
const selectedItems = computed(() => {
  return cartItems.value.filter(item => selectedItemIds.value.has(item.id))
})

// 计算总价
const totalPrice = computed(() => {
  return selectedItems.value.reduce((sum, item) => {
    return sum + (item.price * item.quantity)
  }, 0)
})

// 计算总数量
const totalCount = computed(() => {
  return selectedItems.value.reduce((sum, item) => {
    return sum + item.quantity
  }, 0)
})

// 切换编辑模式
const toggleEditMode = () => {
  editMode.value = !editMode.value
}

// 选择/取消选择所有商品
const toggleAllSelection = () => {
  if (isAllSelected.value) {
    selectedItemIds.value.clear()
  } else {
    selectAllItems()
  }
}

// 全选
const selectAllItems = () => {
  const ids = new Set()
  cartItems.value.forEach(item => {
    ids.add(item.id)
  })
  selectedItemIds.value = ids
}

// 检查商品是否被选中
const isItemSelected = (itemId) => {
  return selectedItemIds.value.has(itemId)
}

// 切换商品选中状态
const toggleItemSelection = (itemId) => {
  if (selectedItemIds.value.has(itemId)) {
    selectedItemIds.value.delete(itemId)
  } else {
    selectedItemIds.value.add(itemId)
  }
}

// 检查店铺内商品是否全部被选中
const isShopSelected = (shopId) => {
  const shopItems = groupedCartItems.value.find(group => group.shopId === shopId)?.items || []
  return shopItems.every(item => selectedItemIds.value.has(item.id))
}

// 切换店铺内所有商品的选中状态
const toggleShopSelection = (shopId) => {
  const shopItems = groupedCartItems.value.find(group => group.shopId === shopId)?.items || []
  const isAllSelectedInShop = isShopSelected(shopId)
  
  shopItems.forEach(item => {
    if (isAllSelectedInShop) {
      selectedItemIds.value.delete(item.id)
    } else {
      selectedItemIds.value.add(item.id)
    }
  })
}

// 增加商品数量
const increaseQuantity = async (itemId) => {
  const item = cartItems.value.find(i => i.id === itemId)
  if (!item) return
  
  const newQuantity = item.quantity + 1
  const maxQuantity = item.sku?.stock || 999
  
  if (newQuantity > maxQuantity) return
  
  try {
    const response = await apiService.cart.updateCartItem(itemId, {
      quantity: newQuantity
    })
    
    if (response.success) {
      item.quantity = newQuantity
    } else {
      alert(response.message || '更新数量失败')
    }
  } catch (error) {
    console.error('更新数量失败:', error)
    alert('更新数量失败，请稍后重试')
  }
}

// 减少商品数量
const decreaseQuantity = async (itemId) => {
  const item = cartItems.value.find(i => i.id === itemId)
  if (!item || item.quantity <= 1) return
  
  const newQuantity = item.quantity - 1
  
  try {
    const response = await apiService.cart.updateCartItem(itemId, {
      quantity: newQuantity
    })
    
    if (response.success) {
      item.quantity = newQuantity
    } else {
      alert(response.message || '更新数量失败')
    }
  } catch (error) {
    console.error('更新数量失败:', error)
    alert('更新数量失败，请稍后重试')
  }
}

// 删除单个商品
const removeItem = async (itemId) => {
  try {
    const response = await apiService.cart.removeCartItem(itemId)
    
    if (response.success) {
      const index = cartItems.value.findIndex(item => item.id === itemId)
      if (index > -1) {
        cartItems.value.splice(index, 1)
        selectedItemIds.value.delete(itemId)
      }
    } else {
      alert(response.message || '删除商品失败')
    }
  } catch (error) {
    console.error('删除商品失败:', error)
    alert('删除商品失败，请稍后重试')
  }
}

// 删除选中的商品
const deleteSelectedItems = async () => {
  if (selectedItems.value.length === 0) return
  
  if (!confirm(`确定要删除选中的 ${selectedItems.value.length} 件商品吗？`)) {
    return
  }
  
  try {
    const itemIds = selectedItems.value.map(item => item.id)
    const response = await apiService.cart.batchRemoveCartItems(itemIds)
    
    if (response.success) {
      // 从购物车中移除已删除的商品
      cartItems.value = cartItems.value.filter(item => !itemIds.includes(item.id))
      // 清空选中状态
      selectedItemIds.value.clear()
    } else {
      alert(response.message || '删除商品失败')
    }
  } catch (error) {
    console.error('删除商品失败:', error)
    alert('删除商品失败，请稍后重试')
  }
}

// 处理结算
const handleCheckout = () => {
  if (selectedItems.value.length === 0) return
  
  if (editMode.value) {
    // 移入收藏
    moveToFavorites()
  } else {
    // 去结算
    goToCheckout()
  }
}

// 移入收藏
const moveToFavorites = async () => {
  try {
    const productIds = selectedItems.value.map(item => item.product_id)
    const response = await apiService.user.batchAddToFavorites(productIds)
    
    if (response.success) {
      alert('已成功添加到收藏夹')
      // 删除选中的商品
      deleteSelectedItems()
    } else {
      alert(response.message || '添加到收藏夹失败')
    }
  } catch (error) {
    console.error('添加到收藏夹失败:', error)
    alert('添加到收藏夹失败，请稍后重试')
  }
}

// 去结算
const goToCheckout = () => {
  // 构建结算参数
  const checkoutItems = selectedItems.value.map(item => ({
    cartItemId: item.id,
    productId: item.product_id,
    skuId: item.sku_id,
    quantity: item.quantity
  }))
  
  // 跳转到订单确认页面
  router.push({
    path: '/order/confirm',
    query: {
      items: JSON.stringify(checkoutItems)
    }
  })
}

// 获取商品SKU文本
const getItemSkuText = (item) => {
  if (!item.sku || !item.sku.attributes) return ''
  
  return item.sku.attributes.map(attr => `${attr.name}: ${attr.value}`).join('，')
}
</script>

<style scoped>
.cart-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.cart-header {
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

.cart-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.edit-cart-btn {
  background: none;
  border: none;
  font-size: 16px;
  color: #42b883;
  cursor: pointer;
}

/* 购物车主体内容 */
.cart-main {
  padding-bottom: 80px; /* 为底部结算栏留出空间 */
}

/* 空购物车状态 */
.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.empty-cart p {
  font-size: 16px;
  color: #999;
  margin-bottom: 24px;
}

.go-shopping-btn {
  padding: 12px 32px;
  background-color: #42b883;
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
}

/* 购物车商品列表 */
.cart-items {
  background-color: #fff;
  margin-bottom: 12px;
}

/* 店铺分组 */
.shop-group {
  border-bottom: 1px solid #eee;
}

.shop-group:last-child {
  border-bottom: none;
}

/* 店铺信息 */
.shop-header {
  padding: 12px 16px;
  background-color: #fafafa;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.shop-checkbox,
.item-checkbox,
.all-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.shop-name {
  font-size: 14px;
  color: #333;
}

/* 店铺内商品 */
.shop-items {
  padding: 0 16px;
}

.cart-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.cart-item:last-child {
  border-bottom: none;
}

/* 商品图片 */
.item-image {
  width: 80px;
  height: 80px;
  margin-right: 12px;
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

/* 商品信息 */
.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.item-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-sku {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.item-price-quantity {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 500;
}

/* 数量控制器 */
.quantity-controller {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity-btn {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  background-color: #fff;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.quantity-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.quantity {
  font-size: 14px;
  color: #333;
  min-width: 20px;
  text-align: center;
}

/* 删除按钮（编辑模式） */
.delete-btn {
  padding: 4px 12px;
  background-color: #fff;
  color: #ff4d4f;
  border: 1px solid #ff4d4f;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

/* 底部结算栏 */
.bottom-checkout-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

/* 左侧：全选和删除 */
.checkout-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.all-select-text {
  font-size: 14px;
  color: #333;
}

.delete-selected-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #ff4d4f;
  cursor: pointer;
}

.delete-selected-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* 右侧：合计和结算 */
.checkout-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.total-info {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.total-label {
  font-size: 14px;
  color: #666;
}

.total-price {
  font-size: 20px;
  color: #ff4d4f;
  font-weight: 600;
}

.total-count {
  font-size: 14px;
  color: #999;
}

.checkout-btn {
  padding: 10px 32px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.checkout-btn.edit-mode {
  background-color: #42b883;
}

.checkout-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 推荐商品 */
.recommendations-section {
  background-color: #fff;
  padding: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
}

.recommendations-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.recommendation-card {
  text-decoration: none;
  border-radius: 8px;
  overflow: hidden;
}

.recommendation-image {
  width: 100%;
  padding-bottom: 100%;
  position: relative;
  margin-bottom: 8px;
}

.recommendation-image img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recommendation-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recommendation-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 500;
}
</style>