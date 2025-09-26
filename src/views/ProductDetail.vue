<template>
  <div class="product-detail-container">
    <!-- 商品图片轮播 -->
    <div class="product-images">
      <div class="swiper-container">
        <div class="swiper-wrapper">
          <div v-for="(image, index) in product.images" :key="index" class="swiper-slide">
            <img :src="image || 'https://via.placeholder.com/500'" :alt="product.name + '图片' + (index + 1)" />
          </div>
        </div>
        <!-- 指示器 -->
        <div class="swiper-pagination"></div>
        <!-- 返回按钮 -->
        <button class="back-button" @click="navigateBack">
          <span class="back-icon">←</span>
        </button>
        <!-- 分享按钮 -->
        <button class="share-button" @click="shareProduct">
          <span class="share-icon">🔗</span>
        </button>
        <!-- 收藏按钮 -->
        <button class="favorite-button" @click="toggleFavorite" :class="{ 'favorited': isFavorited }">
          <span class="favorite-icon">{{ isFavorited ? '❤️' : '🤍' }}</span>
        </button>
      </div>
    </div>

    <!-- 商品基本信息 -->
    <div class="product-info-section">
      <!-- 促销标签 -->
      <div class="promotion-tags" v-if="product.promotions && product.promotions.length > 0">
        <span v-for="promo in product.promotions" :key="promo.id" class="promo-tag">
          {{ promo.name }}
        </span>
      </div>
      
      <!-- 价格信息 -->
      <div class="price-container">
        <span class="price">¥{{ product.price }}</span>
        <span v-if="product.original_price && product.original_price > product.price" class="original-price">¥{{ product.original_price }}</span>
        <span v-if="product.discount" class="discount">{{ product.discount }}折</span>
      </div>
      
      <!-- 商品标题 -->
      <h1 class="product-title">{{ product.name }}</h1>
      
      <!-- 销量和评分 -->
      <div class="product-stats">
        <span class="sales">销量 {{ product.sales_count || 0 }}</span>
        <span class="rating">评分 {{ product.rating || 5.0 }}</span>
        <span class="reviews">评价 {{ product.review_count || 0 }}</span>
      </div>
      
      <!-- 优惠信息 -->
      <div class="offers-section" v-if="product.offers && product.offers.length > 0">
        <h3 class="section-title">优惠</h3>
        <div class="offer-list">
          <div v-for="offer in product.offers" :key="offer.id" class="offer-item">
            <span class="offer-tag">{{ offer.type }}</span>
            <span class="offer-desc">{{ offer.description }}</span>
            <button class="offer-btn" @click="applyOffer(offer)">去使用</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 商品规格选择 -->
    <div class="sku-selection-section">
      <div class="sku-row" v-for="(attribute, index) in product.attributes" :key="index">
        <span class="sku-label">{{ attribute.name }}:</span>
        <div class="sku-options">
          <button
            v-for="(option, optIndex) in attribute.options"
            :key="optIndex"
            :class="['sku-option', { 'selected': selectedSkuOptions[attribute.id] === option }]"
            @click="selectSkuOption(attribute.id, option)"
          >
            {{ option }}
          </button>
        </div>
      </div>
      
      <!-- 选中的SKU信息 -->
      <div class="selected-sku-info" v-if="selectedSku">
        <p>已选：{{ getSelectedSkuText() }}</p>
        <p>库存：{{ selectedSku.stock }} 件</p>
        <p>价格：¥{{ selectedSku.price || product.price }}</p>
      </div>
    </div>

    <!-- 固定在底部的操作栏 -->
    <div class="bottom-action-bar">
      <div class="action-left">
        <button class="action-btn" @click="navigateToShop">
          <span class="btn-icon">🏪</span>
          <span class="btn-text">店铺</span>
        </button>
        <button class="action-btn" @click="toggleFavorite" :class="{ 'favorited': isFavorited }">
          <span class="btn-icon">{{ isFavorited ? '❤️' : '🤍' }}</span>
          <span class="btn-text">收藏</span>
        </button>
      </div>
      <div class="action-right">
        <button class="cart-btn" @click="addToCart">
          <span class="btn-icon">🛒</span>
          <span class="btn-text">加入购物车</span>
        </button>
        <button class="buy-now-btn" @click="buyNow">
          <span class="btn-text">立即购买</span>
        </button>
      </div>
    </div>

    <!-- 商品详情 -->
    <div class="product-detail-section">
      <h2 class="section-title">商品详情</h2>
      <div class="detail-content" v-html="product.detail_description"></div>
    </div>

    <!-- 用户评价 -->
    <div class="reviews-section">
      <div class="reviews-header">
        <h2 class="section-title">用户评价({{ product.review_count || 0 }})</h2>
        <router-link to="/product/${product.id}/reviews" class="view-all">查看全部</router-link>
      </div>
      
      <div class="reviews-list">
        <div v-for="review in reviews" :key="review.id" class="review-item">
          <div class="reviewer-info">
            <img :src="review.user.avatar || 'https://via.placeholder.com/40'" alt="用户头像" class="reviewer-avatar" />
            <span class="reviewer-name">{{ review.user.username }}</span>
            <div class="rating-stars">
              <span v-for="star in 5" :key="star" :class="['star', { 'filled': star <= review.rating }]">★</span>
            </div>
          </div>
          <div class="review-content">{{ review.content }}</div>
          <div v-if="review.images && review.images.length > 0" class="review-images">
            <img v-for="(img, index) in review.images" :key="index" :src="img" alt="评价图片" class="review-image" />
          </div>
          <div class="review-meta">
            <span class="review-time">{{ formatDate(review.created_at) }}</span>
            <span class="review-sku">{{ review.sku_info }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 推荐商品 -->
    <div class="recommendations-section">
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

    <!-- 数量选择弹窗 -->
    <div v-if="showQuantitySelector" class="quantity-overlay" @click="closeQuantitySelector">
      <div class="quantity-panel" @click.stop>
        <h3 class="panel-title">{{ quantityPanelType === 'cart' ? '加入购物车' : '立即购买' }}</h3>
        
        <!-- 已选商品信息 -->
        <div class="selected-product-info">
          <img :src="product.image_url || 'https://via.placeholder.com/100'" alt="商品图片" class="selected-product-image" />
          <div class="selected-product-details">
            <p class="selected-product-name">{{ getSelectedSkuText() }}</p>
            <p class="selected-product-price">¥{{ selectedSku?.price || product.price }}</p>
            <p class="selected-product-stock">库存：{{ selectedSku?.stock || 0 }}件</p>
          </div>
        </div>
        
        <!-- 数量选择器 -->
        <div class="quantity-selector">
          <span class="quantity-label">数量</span>
          <div class="quantity-controls">
            <button class="quantity-btn minus" @click="decreaseQuantity" :disabled="quantity <= 1">-</button>
            <input type="number" v-model="quantity" class="quantity-input" min="1" :max="selectedSku?.stock || 999" />
            <button class="quantity-btn plus" @click="increaseQuantity" :disabled="quantity >= (selectedSku?.stock || 999)">+</button>
          </div>
        </div>
        
        <!-- 弹窗操作按钮 -->
        <div class="panel-actions">
          <button class="panel-btn cancel" @click="closeQuantitySelector">取消</button>
          <button class="panel-btn confirm" @click="confirmQuantity">
            {{ quantityPanelType === 'cart' ? '确认加入购物车' : '确认购买' }}
          </button>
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

// 商品ID
const productId = Number(route.params.id)

// 商品数据
const product = ref({
  id: productId,
  name: '',
  description: '',
  price: 0,
  original_price: 0,
  discount: 0,
  images: [],
  image_url: '',
  attributes: [],
  skus: [],
  stock: 0,
  sales_count: 0,
  rating: 0,
  review_count: 0,
  promotions: [],
  offers: [],
  shop_id: 0,
  shop_name: '',
  detail_description: ''
})

// 评价数据
const reviews = ref([])

// 推荐商品
const recommendations = ref([])

// 状态
const loading = ref(true)
const error = ref('')
const isFavorited = ref(false)

// SKU选择相关
const selectedSkuOptions = reactive({})
const selectedSku = computed(() => {
  if (!product.value.skus || product.value.skus.length === 0) {
    return null
  }
  
  // 简单匹配，实际应用中可能需要更复杂的逻辑
  const optionValues = Object.values(selectedSkuOptions)
  if (optionValues.length === 0) {
    return product.value.skus[0] || null
  }
  
  // 查找匹配的SKU
  return product.value.skus.find(sku => {
    return sku.attributes.every(attr => {
      return selectedSkuOptions[attr.attribute_id] === attr.value
    })
  }) || null
})

// 数量选择弹窗
const showQuantitySelector = ref(false)
const quantityPanelType = ref('cart') // 'cart' 或 'buy'
const quantity = ref(1)

// 初始化
onMounted(() => {
  fetchProductDetail()
  fetchProductReviews()
  fetchRecommendations()
  checkIsFavorited()
  // 初始化Swiper（实际项目中需要引入Swiper库）
  // initSwiper()
})

// 获取商品详情
const fetchProductDetail = async () => {
  try {
    const response = await apiService.product.getProductDetail(productId)
    if (response.success) {
      product.value = response.data
      // 初始化第一个SKU选项
      if (product.value.attributes && product.value.attributes.length > 0) {
        product.value.attributes.forEach(attr => {
          if (attr.options && attr.options.length > 0) {
            selectedSkuOptions[attr.id] = attr.options[0]
          }
        })
      }
    }
  } catch (error) {
    console.error('获取商品详情失败:', error)
    error.value = '获取商品详情失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 获取商品评价
const fetchProductReviews = async () => {
  try {
    const response = await apiService.product.getProductReviews(productId, { limit: 3 })
    if (response.success) {
      reviews.value = response.data
    }
  } catch (error) {
    console.error('获取商品评价失败:', error)
  }
}

// 获取推荐商品
const fetchRecommendations = async () => {
  try {
    const response = await apiService.product.getRecommendations(productId, { limit: 4 })
    if (response.success) {
      recommendations.value = response.data
    }
  } catch (error) {
    console.error('获取推荐商品失败:', error)
  }
}

// 检查是否已收藏
const checkIsFavorited = async () => {
  try {
    const response = await apiService.user.checkFavorite(productId)
    if (response.success) {
      isFavorited.value = response.data.is_favorited
    }
  } catch (error) {
    console.error('检查收藏状态失败:', error)
  }
}

// 切换收藏状态
const toggleFavorite = async () => {
  try {
    const response = await apiService.user.toggleFavorite(productId)
    if (response.success) {
      isFavorited.value = response.data.is_favorited
    }
  } catch (error) {
    console.error('切换收藏状态失败:', error)
  }
}

// 选择SKU选项
const selectSkuOption = (attributeId, option) => {
  selectedSkuOptions[attributeId] = option
}

// 获取已选SKU文本
const getSelectedSkuText = () => {
  if (!product.value.attributes || product.value.attributes.length === 0) {
    return '标准规格'
  }
  
  return product.value.attributes.map(attr => {
    const selectedOption = selectedSkuOptions[attr.id]
    return `${attr.name}: ${selectedOption || '未选择'}`
  }).join('，')
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 打开数量选择弹窗
const openQuantitySelector = (type) => {
  quantityPanelType.value = type
  quantity.value = 1
  showQuantitySelector.value = true
}

// 关闭数量选择弹窗
const closeQuantitySelector = () => {
  showQuantitySelector.value = false
}

// 增加数量
const increaseQuantity = () => {
  const maxQuantity = selectedSku.value?.stock || 999
  if (quantity.value < maxQuantity) {
    quantity.value++
  }
}

// 减少数量
const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

// 确认数量
const confirmQuantity = async () => {
  if (quantityPanelType.value === 'cart') {
    await addToCartConfirmed()
  } else {
    await buyNowConfirmed()
  }
  closeQuantitySelector()
}

// 加入购物车
const addToCart = () => {
  if (!selectedSku.value) {
    alert('请选择商品规格')
    return
  }
  openQuantitySelector('cart')
}

// 确认加入购物车
const addToCartConfirmed = async () => {
  try {
    const response = await apiService.cart.addToCart({
      productId: product.value.id,
      skuId: selectedSku.value?.id,
      quantity: quantity.value
    })
    if (response.success) {
      alert('加入购物车成功')
    } else {
      alert(response.message || '加入购物车失败')
    }
  } catch (error) {
    console.error('加入购物车失败:', error)
    alert('加入购物车失败，请稍后重试')
  }
}

// 立即购买
const buyNow = () => {
  if (!selectedSku.value) {
    alert('请选择商品规格')
    return
  }
  openQuantitySelector('buy')
}

// 确认立即购买
const buyNowConfirmed = async () => {
  // 跳转到订单确认页面
  router.push({
    path: '/order/confirm',
    query: {
      productId: product.value.id,
      skuId: selectedSku.value?.id,
      quantity: quantity.value
    }
  })
}

// 应用优惠
const applyOffer = (offer) => {
  alert(`已选择优惠：${offer.description}`)
  // 实际应用中可能需要调用API或跳转到优惠券页面
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 分享商品
const shareProduct = () => {
  alert('分享功能暂未实现')
}

// 导航到店铺页面
const navigateToShop = () => {
  if (product.value.shop_id) {
    router.push(`/shop/${product.value.shop_id}`)
  } else {
    alert('店铺信息不存在')
  }
}
</script>

<style scoped>
.product-detail-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 商品图片轮播 */
.product-images {
  position: relative;
  background-color: #fff;
}

.swiper-container {
  width: 100%;
  position: relative;
}

.swiper-slide {
  width: 100%;
}

.swiper-slide img {
  width: 100%;
  height: auto;
  display: block;
}

.swiper-pagination {
  position: absolute;
  bottom: 10px;
  left: 0;
  right: 0;
  text-align: center;
}

.back-button,
.share-button,
.favorite-button {
  position: absolute;
  top: 16px;
  background-color: rgba(0, 0, 0, 0.3);
  color: #fff;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  cursor: pointer;
  z-index: 10;
}

.back-button {
  left: 16px;
}

.share-button {
  right: 16px;
}

.favorite-button {
  right: 72px;
}

.favorite-button.favorited {
  background-color: rgba(255, 0, 0, 0.6);
}

/* 商品基本信息 */
.product-info-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.promotion-tags {
  margin-bottom: 8px;
}

.promo-tag {
  display: inline-block;
  background-color: #fff1f0;
  color: #ff4d4f;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 8px;
}

.price-container {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 8px;
}

.price {
  font-size: 24px;
  font-weight: 600;
  color: #ff4d4f;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.discount {
  font-size: 14px;
  color: #ff4d4f;
  background-color: #fff1f0;
  padding: 2px 6px;
  border-radius: 4px;
}

.product-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
}

.product-stats {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #999;
  margin-bottom: 12px;
}

.offers-section {
  border-top: 1px solid #eee;
  padding-top: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

.offer-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.offer-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.offer-tag {
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 2px 6px;
  border-radius: 2px;
  font-size: 12px;
}

.offer-desc {
  flex: 1;
  font-size: 14px;
  color: #666;
}

.offer-btn {
  padding: 4px 12px;
  background-color: #fff;
  color: #42b883;
  border: 1px solid #42b883;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

/* 商品规格选择 */
.sku-selection-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.sku-row {
  margin-bottom: 16px;
}

.sku-row:last-child {
  margin-bottom: 0;
}

.sku-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.sku-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sku-option {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s;
}

.sku-option:hover {
  border-color: #42b883;
  color: #42b883;
}

.sku-option.selected {
  border-color: #42b883;
  color: #42b883;
  background-color: #f6ffed;
}

.selected-sku-info {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  font-size: 14px;
  color: #666;
}

.selected-sku-info p {
  margin-bottom: 4px;
}

.selected-sku-info p:last-child {
  margin-bottom: 0;
}

/* 底部操作栏 */
.bottom-action-bar {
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

.action-left {
  display: flex;
  gap: 20px;
}

.action-right {
  display: flex;
  gap: 12px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  font-size: 12px;
  color: #666;
  cursor: pointer;
}

.action-btn.favorited .btn-text {
  color: #ff4d4f;
}

.btn-icon {
  font-size: 20px;
}

.cart-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 12px 20px;
  background-color: #fff;
  color: #ff4d4f;
  border: 1px solid #ff4d4f;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.buy-now-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 32px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

/* 商品详情和评价区域 */
.product-detail-section,
.reviews-section,
.recommendations-section {
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
  margin-bottom: 80px; /* 为底部操作栏留出空间 */
}

.detail-content {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.detail-content img {
  max-width: 100%;
  height: auto;
  margin: 8px 0;
}

.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.view-all {
  font-size: 14px;
  color: #999;
  text-decoration: none;
}

.review-item {
  padding: 16px 0;
  border-bottom: 1px solid #eee;
}

.review-item:last-child {
  border-bottom: none;
}

.reviewer-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.reviewer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.reviewer-name {
  font-size: 14px;
  color: #333;
}

.rating-stars {
  display: flex;
  gap: 2px;
}

.star {
  font-size: 14px;
  color: #ddd;
}

.star.filled {
  color: #faad14;
}

.review-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 8px;
}

.review-images {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.review-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.review-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

/* 推荐商品 */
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

/* 数量选择弹窗 */
.quantity-overlay {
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

.quantity-panel {
  background-color: #fff;
  width: 100%;
  border-radius: 16px 16px 0 0;
  padding: 20px;
}

.panel-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
  text-align: center;
}

.selected-product-info {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.selected-product-image {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
}

.selected-product-details {
  flex: 1;
}

.selected-product-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.selected-product-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 500;
  margin-bottom: 4px;
}

.selected-product-stock {
  font-size: 12px;
  color: #999;
}

.quantity-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.quantity-label {
  font-size: 16px;
  color: #333;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity-btn {
  width: 40px;
  height: 40px;
  border: 1px solid #ddd;
  background-color: #fff;
  font-size: 20px;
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

.quantity-input {
  width: 60px;
  height: 40px;
  border: 1px solid #ddd;
  text-align: center;
  font-size: 16px;
  border-radius: 4px;
}

.panel-actions {
  display: flex;
  gap: 12px;
}

.panel-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.panel-btn.cancel {
  background-color: #f0f0f0;
  color: #666;
}

.panel-btn.confirm {
  background-color: #ff4d4f;
  color: #fff;
}
</style>