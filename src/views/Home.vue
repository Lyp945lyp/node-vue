<template>
  <div class="home">
    <!-- 顶部轮播图 -->
    <div class="banner">
      <swiper
        :slides-per-view="1"
        :space-between="0"
        :autoplay="{ delay: 3000 }"
        :loop="true"
      >
        <swiper-slide v-for="(slide, index) in banners" :key="index">
          <img :src="slide.image" :alt="slide.title" class="banner-image" />
        </swiper-slide>
      </swiper>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-entry">
      <div class="entry-item" v-for="item in quickEntries" :key="item.id" @click="navigateTo(item.route)">
        <div class="entry-icon">
          <img :src="item.icon" :alt="item.name" />
        </div>
        <span class="entry-name">{{ item.name }}</span>
      </div>
    </div>

    <!-- 限时活动 -->
    <div class="flash-sale" v-if="flashSale.active">
      <div class="section-header">
        <div class="section-title">
          <span class="flash-icon">🔥</span>
          <span>限时秒杀</span>
          <div class="countdown" v-if="flashSale.countdown">
            <span class="countdown-label">距结束</span>
            <span class="countdown-time">{{ formatTime(flashSale.countdown.hours) }}</span>
            <span>:</span>
            <span class="countdown-time">{{ formatTime(flashSale.countdown.minutes) }}</span>
            <span>:</span>
            <span class="countdown-time">{{ formatTime(flashSale.countdown.seconds) }}</span>
          </div>
        </div>
        <router-link to="/flash-sales" class="more-link">更多</router-link>
      </div>
      <div class="flash-products">
        <div class="flash-product-item" v-for="product in flashSale.products" :key="product.id">
          <img :src="product.image" :alt="product.name" class="product-image" />
          <div class="product-info">
            <div class="product-price">
              <span class="currency">¥</span>
              <span class="price">{{ product.flashPrice }}</span>
            </div>
            <div class="original-price">{{ product.originalPrice }}</div>
            <div class="product-name">{{ product.name }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 热门商品 -->
    <div class="hot-products">
      <div class="section-header">
        <h2 class="section-title">热门商品</h2>
        <router-link to="/products?sort=hot" class="more-link">查看全部</router-link>
      </div>
      <div class="product-grid">
        <div class="product-item" v-for="product in hotProducts" :key="product.id" @click="goToProductDetail(product.id)">
          <div class="product-image-container">
            <img :src="product.images[0]" :alt="product.name" class="product-image" />
          </div>
          <div class="product-info">
            <div class="product-name">{{ product.name }}</div>
            <div class="product-price">
              <span class="currency">¥</span>
              <span class="price">{{ product.price }}</span>
            </div>
            <div class="product-stats">
              <span class="sales">{{ product.sales }}人已购</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 新品上架 -->
    <div class="new-products">
      <div class="section-header">
        <h2 class="section-title">新品上架</h2>
        <router-link to="/products?sort=new" class="more-link">查看全部</router-link>
      </div>
      <div class="product-grid">
        <div class="product-item" v-for="product in newProducts" :key="product.id" @click="goToProductDetail(product.id)">
          <div class="product-image-container">
            <img :src="product.images[0]" :alt="product.name" class="product-image" />
          </div>
          <div class="product-info">
            <div class="product-name">{{ product.name }}</div>
            <div class="product-price">
              <span class="currency">¥</span>
              <span class="price">{{ product.price }}</span>
            </div>
            <div class="product-stats">
              <span class="sales">{{ product.sales }}人已购</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 品牌专区 -->
    <div class="brands-section">
      <div class="section-header">
        <h2 class="section-title">品牌专区</h2>
        <router-link to="/brands" class="more-link">更多品牌</router-link>
      </div>
      <div class="brands-grid">
        <div class="brand-item" v-for="brand in brands" :key="brand.id" @click="goToBrandProducts(brand.id)">
          <img :src="brand.logo" :alt="brand.name" class="brand-logo" />
          <span class="brand-name">{{ brand.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay } from 'swiper/modules'
import apiService from '../services/apiService.js'

// 引入Swiper样式
import 'swiper/css'
import 'swiper/css/autoplay'

const router = useRouter()

// 数据引用
const banners = ref([
  { id: 1, image: 'https://example.com/banner1.jpg', title: '双11特惠' },
  { id: 2, image: 'https://example.com/banner2.jpg', title: '新品上市' },
  { id: 3, image: 'https://example.com/banner3.jpg', title: '限时秒杀' }
])

const quickEntries = ref([
  { id: 1, name: '分类', icon: 'https://example.com/category.png', route: '/categories' },
  { id: 2, name: '购物车', icon: 'https://example.com/cart.png', route: '/cart' },
  { id: 3, name: '订单', icon: 'https://example.com/order.png', route: '/orders' },
  { id: 4, name: '优惠券', icon: 'https://example.com/coupon.png', route: '/user/coupons' }
])

const flashSale = ref({
  active: true,
  countdown: {
    hours: 12,
    minutes: 34,
    seconds: 56
  },
  products: [
    { id: 1, name: 'iPhone 15 Pro', image: 'https://example.com/iphone15pro1.jpg', flashPrice: 8699, originalPrice: 8999 },
    { id: 2, name: '小米14 Pro', image: 'https://example.com/xiaomi14pro1.jpg', flashPrice: 5699, originalPrice: 5999 },
    { id: 3, name: 'Nike Air Jordan 1', image: 'https://example.com/aj1_1.jpg', flashPrice: 999, originalPrice: 1299 }
  ]
})

const hotProducts = ref([
  { id: 1, name: 'iPhone 15 Pro', price: 8699, sales: 500, images: ['https://example.com/iphone15pro1.jpg'] },
  { id: 2, name: '小米14 Pro', price: 5699, sales: 300, images: ['https://example.com/xiaomi14pro1.jpg'] },
  { id: 3, name: 'Nike Air Jordan 1', price: 999, sales: 800, images: ['https://example.com/aj1_1.jpg'] },
  { id: 4, name: '北欧风格沙发', price: 3699, sales: 50, images: ['https://example.com/sofa1.jpg'] }
])

const newProducts = ref([
  { id: 5, name: 'MacBook Pro 14', price: 12499, sales: 100, images: ['https://example.com/macbook14_1.jpg'] },
  { id: 6, name: 'iPad Air 5', price: 4799, sales: 150, images: ['https://example.com/ipadair5_1.jpg'] },
  { id: 7, name: 'AirPods Pro 2', price: 1899, sales: 400, images: ['https://example.com/airpodspro2_1.jpg'] },
  { id: 8, name: '华为 Mate 60 Pro', price: 6999, sales: 250, images: ['https://example.com/mate60pro_1.jpg'] }
])

const brands = ref([
  { id: 1, name: '苹果', logo: 'https://example.com/apple.png' },
  { id: 2, name: '三星', logo: 'https://example.com/samsung.png' },
  { id: 3, name: '华为', logo: 'https://example.com/huawei.png' },
  { id: 4, name: '小米', logo: 'https://example.com/xiaomi.png' },
  { id: 5, name: '耐克', logo: 'https://example.com/nike.png' },
  { id: 6, name: '阿迪达斯', logo: 'https://example.com/adidas.png' }
])

// 格式化时间（补零）
const formatTime = (time) => {
  return time < 10 ? `0${time}` : time
}

// 导航到指定路由
const navigateTo = (route) => {
  router.push(route)
}

// 跳转到商品详情
const goToProductDetail = (productId) => {
  router.push(`/product/${productId}`)
}

// 跳转到品牌商品
const goToBrandProducts = (brandId) => {
  router.push(`/products?brandId=${brandId}`)
}

// 获取数据
const fetchData = async () => {
  try {
    // 在实际项目中，这里会调用API获取真实数据
    // const hotProductsResponse = await apiService.product.getHotProducts()
    // const newProductsResponse = await apiService.product.getNewProducts()
    // const flashSaleResponse = await apiService.promotion.getActive()
    // const brandsResponse = await apiService.brand.getAll()
    
    // 模拟数据已在上面定义
  } catch (error) {
    console.error('获取首页数据失败:', error)
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
/* 首页样式 */
.home {
  padding-bottom: 80px; /* 为底部导航栏留出空间 */
}

/* 轮播图样式 */
.banner {
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 快捷入口样式 */
.quick-entry {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 20px 0;
  background-color: #fff;
}

.entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
}

.entry-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.entry-icon img {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.entry-name {
  font-size: 12px;
  color: #333;
}

/* 限时活动样式 */
.flash-sale {
  margin-top: 10px;
  padding: 15px;
  background-color: #fff;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.flash-icon {
  margin-right: 8px;
  font-size: 18px;
}

.countdown {
  margin-left: 10px;
  font-size: 12px;
  color: #ff4d4f;
}

.countdown-label {
  margin-right: 5px;
}

.countdown-time {
  background-color: #ff4d4f;
  color: #fff;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 12px;
}

.more-link {
  font-size: 14px;
  color: #999;
  text-decoration: none;
}

.flash-products {
  display: flex;
  overflow-x: auto;
  gap: 10px;
  padding-bottom: 5px;
}

.flash-product-item {
  flex-shrink: 0;
  width: 120px;
  display: flex;
  flex-direction: column;
}

.product-image {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
}

.product-info {
  margin-top: 8px;
}

.product-price {
  display: flex;
  align-items: baseline;
  color: #ff4d4f;
  font-weight: 600;
}

.currency {
  font-size: 12px;
}

.price {
  font-size: 16px;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
  margin-top: 2px;
}

.product-name {
  font-size: 12px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 4px;
}

/* 商品列表样式 */
.hot-products,
.new-products {
  margin-top: 10px;
  padding: 15px;
  background-color: #fff;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.product-item {
  background-color: #f9f9f9;
  border-radius: 8px;
  overflow: hidden;
}

.product-image-container {
  width: 100%;
  padding-top: 100%; /* 1:1 宽高比 */
  position: relative;
}

.product-image-container .product-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px 8px 0 0;
}

.product-stats {
  display: flex;
  align-items: center;
  margin-top: 4px;
}

.sales {
  font-size: 11px;
  color: #999;
}

/* 品牌专区样式 */
.brands-section {
  margin-top: 10px;
  padding: 15px;
  background-color: #fff;
}

.brands-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.brand-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.brand-logo {
  width: 60px;
  height: 60px;
  object-fit: contain;
  margin-bottom: 8px;
}

.brand-name {
  font-size: 12px;
  color: #333;
}
</style>