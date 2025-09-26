<template>
  <div class="order-confirm-container">
    <!-- 顶部导航栏 -->
    <div class="order-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>确认订单</h1>
      <div class="header-right"></div>
    </div>

    <!-- 订单确认主体内容 -->
    <div class="order-main">
      <!-- 收货地址 -->
      <div class="address-section">
        <div class="section-header">
          <h2>收货地址</h2>
          <button class="address-select-btn" @click="selectAddress">
            <span class="address-icon">🏠</span>
            <span class="select-text">选择地址</span>
            <span class="arrow-icon">→</span>
          </button>
        </div>
        
        <div v-if="selectedAddress" class="address-detail">
          <div class="address-header">
            <span class="consignee">{{ selectedAddress.consignee }}</span>
            <span class="phone">{{ formatPhone(selectedAddress.phone) }}</span>
            <span v-if="selectedAddress.is_default" class="default-tag">默认</span>
          </div>
          <div class="address-info">
            {{ selectedAddress.province }} {{ selectedAddress.city }} {{ selectedAddress.district }} {{ selectedAddress.detail_address }}
          </div>
        </div>
        
        <div v-else class="no-address">
          <p>请添加收货地址</p>
          <button class="add-address-btn" @click="addAddress">添加地址</button>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="products-section">
        <div class="section-header">
          <h2>商品信息</h2>
        </div>
        
        <div class="products-list">
          <div v-for="shopGroup in groupedProducts" :key="shopGroup.shopId" class="shop-group">
            <div class="shop-name">{{ shopGroup.shopName }}</div>
            
            <div v-for="item in shopGroup.items" :key="item.cartItemId || item.id" class="product-item">
              <div class="product-image">
                <img :src="item.product.image_url || 'https://via.placeholder.com/100'" :alt="item.product.name" />
              </div>
              
              <div class="product-info">
                <h3 class="product-name">{{ item.product.name }}</h3>
                <p class="product-sku">{{ getItemSkuText(item) }}</p>
                <div class="product-price-quantity">
                  <div class="product-price">¥{{ item.price }}</div>
                  <div class="product-quantity">x{{ item.quantity }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 配送方式 -->
      <div class="delivery-section">
        <div class="section-header">
          <h2>配送方式</h2>
          <button class="delivery-select-btn" @click="selectDeliveryMethod">
            <span class="delivery-name">{{ selectedDeliveryMethod.name }}</span>
            <span class="delivery-fee">+¥{{ selectedDeliveryMethod.fee }}</span>
            <span class="arrow-icon">→</span>
          </button>
        </div>
      </div>

      <!-- 支付方式 -->
      <div class="payment-section">
        <div class="section-header">
          <h2>支付方式</h2>
          <button class="payment-select-btn" @click="selectPaymentMethod">
            <span class="payment-name">{{ selectedPaymentMethod.name }}</span>
            <span class="arrow-icon">→</span>
          </button>
        </div>
      </div>

      <!-- 优惠券 -->
      <div class="coupon-section">
        <div class="section-header">
          <h2>优惠券</h2>
          <button class="coupon-select-btn" @click="selectCoupon">
            <span v-if="selectedCoupon">
              {{ selectedCoupon.name }} -¥{{ selectedCoupon.discount }}
            </span>
            <span v-else class="no-coupon">选择优惠券</span>
            <span class="arrow-icon">→</span>
          </button>
        </div>
        
        <div v-if="availableCoupons.length > 0" class="coupon-hint">
          可用优惠券 {{ availableCoupons.length }} 张
        </div>
      </div>

      <!-- 订单备注 -->
      <div class="remark-section">
        <div class="section-header">
          <h2>订单备注</h2>
          <input
            type="text"
            v-model="orderRemark"
            placeholder="选填，填写订单备注信息"
            class="remark-input"
          />
        </div>
      </div>

      <!-- 商品金额汇总 -->
      <div class="summary-section">
        <div class="summary-item">
          <span>商品总价：</span>
          <span>¥{{ productTotalPrice.toFixed(2) }}</span>
        </div>
        <div class="summary-item">
          <span>运费：</span>
          <span>¥{{ selectedDeliveryMethod.fee.toFixed(2) }}</span>
        </div>
        <div class="summary-item">
          <span>优惠券：</span>
          <span class="discount">-¥{{ selectedCoupon ? selectedCoupon.discount.toFixed(2) : '0.00' }}</span>
        </div>
        <div class="summary-item">
          <span>积分抵扣：</span>
          <span class="discount">-¥{{ pointsDeduction.toFixed(2) }}</span>
        </div>
        <div class="summary-item total">
          <span>实付款：</span>
          <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <!-- 底部提交订单按钮 -->
    <div class="bottom-submit-bar">
      <div class="submit-left">
        <div class="total-price-text">
          合计：¥<span class="price-value">{{ totalPrice.toFixed(2) }}</span>
        </div>
        <div class="order-count">共{{ totalCount }}件商品</div>
      </div>
      
      <button class="submit-order-btn" @click="submitOrder" :disabled="!selectedAddress || loading">
        {{ loading ? '提交中...' : '提交订单' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()
const route = useRoute()

// 订单相关数据
const products = ref([])
const addresses = ref([])
const selectedAddress = ref(null)
const deliveryMethods = ref([
  { id: 1, name: '快递配送', fee: 10 },
  { id: 2, name: '门店自提', fee: 0 },
  { id: 3, name: '同城闪送', fee: 15 }
])
const selectedDeliveryMethod = ref(deliveryMethods.value[0])
const paymentMethods = ref([
  { id: 1, name: '微信支付' },
  { id: 2, name: '支付宝' },
  { id: 3, name: '银行卡支付' }
])
const selectedPaymentMethod = ref(paymentMethods.value[0])
const availableCoupons = ref([])
const selectedCoupon = ref(null)
const userPoints = ref(1000)
const pointsDeduction = ref(0)
const orderRemark = ref('')

// 状态
const loading = ref(false)
const error = ref('')

// 初始化
onMounted(() => {
  // 从路由参数获取要结算的商品
  const itemsParam = route.query.items
  if (itemsParam) {
    try {
      const parsedItems = JSON.parse(itemsParam)
      // 这里应该调用API获取商品详情
      // 简化版：直接使用参数中的信息
      initProductsFromParams(parsedItems)
    } catch (e) {
      console.error('解析商品参数失败:', e)
      // 如果解析失败，返回购物车页面
      router.push('/cart')
    }
  } else {
    // 如果没有商品参数，尝试从单个商品页面进入
    const productId = route.query.productId
    const skuId = route.query.skuId
    const quantity = parseInt(route.query.quantity) || 1
    
    if (productId) {
      initSingleProduct(productId, skuId, quantity)
    } else {
      // 如果都没有，返回购物车页面
      router.push('/cart')
    }
  }
  
  // 获取收货地址
  fetchAddresses()
  
  // 获取可用优惠券
  fetchAvailableCoupons()
})

// 从参数初始化商品列表
const initProductsFromParams = (items) => {
  // 这里应该调用API获取商品详情
  // 简化版：模拟商品数据
  products.value = items.map(item => ({
    ...item,
    product: {
      id: item.productId,
      name: `商品${item.productId}`,
      image_url: `https://via.placeholder.com/100?text=商品${item.productId}`
    },
    price: 99.99,
    shop_id: 1,
    shop_name: '测试店铺'
  }))
}

// 初始化单个商品
const initSingleProduct = async (productId, skuId, quantity) => {
  try {
    // 这里应该调用API获取商品详情
    // 简化版：模拟商品数据
    products.value = [{
      productId,
      skuId,
      quantity,
      product: {
        id: productId,
        name: `商品${productId}`,
        image_url: `https://via.placeholder.com/100?text=商品${productId}`
      },
      price: 99.99,
      shop_id: 1,
      shop_name: '测试店铺'
    }]
  } catch (error) {
    console.error('获取商品详情失败:', error)
    router.push('/cart')
  }
}

// 获取收货地址
const fetchAddresses = async () => {
  try {
    const response = await apiService.user.getAddresses()
    if (response.success) {
      addresses.value = response.data
      // 选择默认地址或第一个地址
      const defaultAddress = addresses.value.find(addr => addr.is_default)
      selectedAddress.value = defaultAddress || (addresses.value.length > 0 ? addresses.value[0] : null)
    }
  } catch (error) {
    console.error('获取地址失败:', error)
  }
}

// 获取可用优惠券
const fetchAvailableCoupons = async () => {
  try {
    const response = await apiService.coupon.getAvailableCoupons()
    if (response.success) {
      availableCoupons.value = response.data
    }
  } catch (error) {
    console.error('获取优惠券失败:', error)
  }
}

// 按店铺分组商品
const groupedProducts = computed(() => {
  const groups = {}
  
  products.value.forEach(item => {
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

// 计算商品总价
const productTotalPrice = computed(() => {
  return products.value.reduce((sum, item) => {
    return sum + (item.price * item.quantity)
  }, 0)
})

// 计算总数量
const totalCount = computed(() => {
  return products.value.reduce((sum, item) => {
    return sum + item.quantity
  }, 0)
})

// 计算实付款
const totalPrice = computed(() => {
  let total = productTotalPrice.value + selectedDeliveryMethod.value.fee
  // 减去优惠券折扣
  if (selectedCoupon) {
    total -= selectedCoupon.discount
  }
  // 减去积分抵扣
  total -= pointsDeduction.value
  // 确保总金额不小于0
  return Math.max(0, total)
})

// 格式化手机号码
const formatPhone = (phone) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3')
}

// 获取商品SKU文本
const getItemSkuText = (item) => {
  if (!item.sku_attributes) {
    return '标准规格'
  }
  return item.sku_attributes.map(attr => `${attr.name}: ${attr.value}`).join('，')
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}

// 选择收货地址
const selectAddress = () => {
  // 实际应用中应该跳转到地址选择页面
  alert('地址选择功能暂未实现')
}

// 添加收货地址
const addAddress = () => {
  // 实际应用中应该跳转到地址添加页面
  alert('添加地址功能暂未实现')
}

// 选择配送方式
const selectDeliveryMethod = () => {
  // 实际应用中应该弹出选择框
  alert('配送方式选择功能暂未实现')
}

// 选择支付方式
const selectPaymentMethod = () => {
  // 实际应用中应该弹出选择框
  alert('支付方式选择功能暂未实现')
}

// 选择优惠券
const selectCoupon = () => {
  // 实际应用中应该跳转到优惠券选择页面
  alert('优惠券选择功能暂未实现')
}

// 提交订单
const submitOrder = async () => {
  if (!selectedAddress) {
    alert('请选择收货地址')
    return
  }
  
  if (products.value.length === 0) {
    alert('请选择商品')
    return
  }
  
  loading.value = true
  
  try {
    // 构建订单数据
    const orderData = {
      address_id: selectedAddress.value.id,
      delivery_method_id: selectedDeliveryMethod.value.id,
      payment_method_id: selectedPaymentMethod.value.id,
      coupon_id: selectedCoupon?.id,
      points_deduction: pointsDeduction.value,
      remark: orderRemark.value,
      items: products.value.map(item => ({
        product_id: item.productId,
        sku_id: item.skuId,
        quantity: item.quantity,
        price: item.price
      }))
    }
    
    // 提交订单
    const response = await apiService.order.createOrder(orderData)
    
    if (response.success) {
      // 订单创建成功，跳转到支付页面
      router.push({
        path: '/order/pay',
        query: {
          orderId: response.data.order_id,
          amount: totalPrice.value
        }
      })
    } else {
      alert(response.message || '创建订单失败，请稍后重试')
    }
  } catch (error) {
    console.error('创建订单失败:', error)
    alert('创建订单失败，请检查网络连接或稍后重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.order-confirm-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.order-header {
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

.order-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right {
  width: 40px; /* 保持标题居中 */
}

/* 订单确认主体内容 */
.order-main {
  padding-bottom: 100px; /* 为底部提交按钮留出空间 */
}

/* 通用区域样式 */
.address-section,
.products-section,
.delivery-section,
.payment-section,
.coupon-section,
.remark-section,
.summary-section {
  background-color: #fff;
  margin-bottom: 12px;
}

.section-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

/* 收货地址 */
.address-select-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  padding: 0;
}

.address-icon {
  font-size: 20px;
  margin-right: 8px;
}

.select-text {
  flex: 1;
  font-size: 14px;
  color: #666;
}

.arrow-icon {
  font-size: 14px;
  color: #999;
}

.address-detail {
  padding: 16px;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.consignee {
  font-size: 16px;
  color: #333;
  margin-right: 16px;
}

.phone {
  font-size: 14px;
  color: #666;
  margin-right: 12px;
}

.default-tag {
  padding: 2px 8px;
  background-color: #f6ffed;
  color: #52c41a;
  font-size: 12px;
  border-radius: 2px;
}

.address-info {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.no-address {
  padding: 30px 16px;
  text-align: center;
}

.no-address p {
  font-size: 14px;
  color: #999;
  margin-bottom: 16px;
}

.add-address-btn {
  padding: 8px 24px;
  background-color: #fff;
  color: #42b883;
  border: 1px solid #42b883;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

/* 商品列表 */
.products-list {
  padding: 0 16px;
}

.shop-group {
  margin-bottom: 16px;
}

.shop-group:last-child {
  margin-bottom: 0;
}

.shop-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
  padding-top: 16px;
}

.product-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  margin-right: 12px;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-sku {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.product-price-quantity {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 16px;
  color: #ff4d4f;
  font-weight: 500;
}

.product-quantity {
  font-size: 14px;
  color: #666;
}

/* 配送方式、支付方式、优惠券 */
.delivery-select-btn,
.payment-select-btn,
.coupon-select-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  padding: 0;
}

.delivery-name,
.payment-name {
  font-size: 14px;
  color: #333;
}

.delivery-fee {
  font-size: 14px;
  color: #999;
  margin-left: 8px;
}

.no-coupon {
  font-size: 14px;
  color: #999;
}

.coupon-hint {
  padding: 8px 16px;
  font-size: 12px;
  color: #999;
  background-color: #f9f9f9;
}

/* 订单备注 */
.remark-input {
  width: 100%;
  padding: 8px 0;
  border: none;
  font-size: 14px;
  color: #666;
  outline: none;
}

.remark-input::placeholder {
  color: #999;
}

/* 商品金额汇总 */
.summary-section {
  padding: 0 16px 16px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  font-size: 14px;
  color: #666;
}

.summary-item.total {
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.summary-item.total span:first-child {
  color: #333;
  font-weight: 500;
}

.total-price {
  font-size: 18px;
  color: #ff4d4f;
  font-weight: 600;
}

.discount {
  color: #ff4d4f;
}

/* 底部提交订单按钮 */
.bottom-submit-bar {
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

.submit-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.total-price-text {
  font-size: 14px;
  color: #333;
}

.price-value {
  font-size: 18px;
  color: #ff4d4f;
  font-weight: 600;
}

.order-count {
  font-size: 12px;
  color: #999;
}

.submit-order-btn {
  padding: 12px 32px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.submit-order-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>