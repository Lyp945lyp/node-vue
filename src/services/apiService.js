// API 基础服务
import axios from 'axios'

// 导入管理员API服务
import adminAPI from './admin.service.js'

// 创建axios实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 在请求发送之前做些什么
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    // 对请求错误做些什么
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    // 对响应数据做点什么
    return response.data
  },
  (error) => {
    // 对响应错误做点什么
    if (error.response) {
      // 服务器返回错误状态码
      switch (error.response.status) {
        case 401:
          // 未授权，清除token并跳转到登录页
          localStorage.removeItem('token')
          window.location.href = '/login'
          break
        case 403:
          alert('权限不足')
          break
        case 500:
          alert('服务器错误')
          break
        default:
          alert(error.response.data.message || '请求失败')
      }
    } else if (error.request) {
      // 请求发出但没有收到响应
      alert('网络错误，请检查您的网络连接')
    } else {
      // 请求配置错误
      alert('请求配置错误: ' + error.message)
    }
    return Promise.reject(error)
  }
)

/**
 * 统一的请求方法
 * @param {string} endpoint - API端点
 * @param {string} method - HTTP方法
 * @param {object} data - 请求数据
 * @param {object} headers - 请求头
 * @returns {Promise} - 返回请求结果
 */
const request = (endpoint, method = 'GET', data = null, headers = {}) => {
  try {
    const config = {
      url: endpoint,
      method,
      headers: {
        ...headers
      }
    }

    // 如果有数据，添加到请求体
    if (data) {
      config.data = data
    }

    return api(config)
  } catch (error) {
    console.error('API请求错误:', error)
    throw error
  }
}

// 导出管理员API服务
export const admin = adminAPI

/**
 * 用户认证相关API
 */
export const authService = {
  // 用户登录
  login: (credentials) => request('/auth/login', 'POST', credentials),
  
  // 用户注册
  register: (userData) => request('/auth/register', 'POST', userData),
  
  // 获取当前用户信息
  getCurrentUser: () => request('/auth/me'),
  
  // 用户登出
  logout: () => request('/auth/logout', 'POST'),
  
  // 更新用户信息
  updateProfile: (userData) => request('/auth/profile', 'PUT', userData),
  
  // 更新密码
  updatePassword: (passwordData) => request('/auth/password', 'PUT', passwordData)
}

/**
 * 用户相关API
 */
export const userService = {
  // 获取所有用户
  getAll: () => request('/users'),
  
  // 获取单个用户
  getById: (id) => request(`/users/${id}`),
  
  // 创建用户
  create: (userData) => request('/users', 'POST', userData),
  
  // 更新用户
  update: (id, userData) => request(`/users/${id}`, 'PUT', userData),
  
  // 删除用户
  delete: (id) => request(`/users/${id}`, 'DELETE'),
  
  // 获取用户订单
  getOrders: (userId) => request(`/users/${userId}/orders`),
  
  // 获取用户收藏
  getFavorites: (userId) => request(`/users/${userId}/favorites`),
  
  // 获取用户优惠券
  getCoupons: (userId) => request(`/users/${userId}/coupons`)
}

/**
 * 产品相关API
 */
export const productService = {
  // 获取所有产品
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/products?${query}`)
  },
  
  // 获取单个产品
  getById: (id) => request(`/products/${id}`),
  
  // 获取产品评价
  getReviews: (productId, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/products/${productId}/reviews?${query}`)
  },
  
  // 搜索产品
  search: (keyword, params = {}) => {
    const query = new URLSearchParams({ keyword, ...params }).toString()
    return request(`/products/search?${query}`)
  },
  
  // 获取热门产品
  getHotProducts: () => request('/products/hot'),
  
  // 获取新品
  getNewProducts: () => request('/products/new'),
  
  // 获取推荐产品
  getRecommendProducts: () => request('/products/recommend')
}

/**
 * 分类相关API
 */
export const categoryService = {
  // 获取所有分类
  getAll: () => request('/categories'),
  
  // 获取单个分类
  getById: (id) => request(`/categories/${id}`),
  
  // 获取分类下的产品
  getProducts: (categoryId, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/categories/${categoryId}/products?${query}`)
  }
}

/**
 * 购物车相关API
 */
export const cartService = {
  // 获取购物车
  getCart: () => request('/cart'),
  
  // 添加商品到购物车
  addItem: (itemData) => request('/cart/items', 'POST', itemData),
  
  // 更新购物车商品
  updateItem: (itemId, itemData) => request(`/cart/items/${itemId}`, 'PUT', itemData),
  
  // 删除购物车商品
  removeItem: (itemId) => request(`/cart/items/${itemId}`, 'DELETE'),
  
  // 清空购物车
  clearCart: () => request('/cart/clear', 'POST'),
  
  // 选择购物车商品
  selectItems: (itemIds) => request('/cart/select', 'POST', { itemIds }),
  
  // 取消选择购物车商品
  unselectItems: (itemIds) => request('/cart/unselect', 'POST', { itemIds })
}

/**
 * 订单相关API
 */
export const orderService = {
  // 获取所有订单
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/orders?${query}`)
  },
  
  // 获取单个订单
  getById: (id) => request(`/orders/${id}`),
  
  // 创建订单
  create: (orderData) => request('/orders', 'POST', orderData),
  
  // 支付订单
  pay: (orderId, paymentData) => request(`/orders/${orderId}/pay`, 'POST', paymentData),
  
  // 取消订单
  cancel: (orderId) => request(`/orders/${orderId}/cancel`, 'POST'),
  
  // 确认收货
  confirm: (orderId) => request(`/orders/${orderId}/confirm`, 'POST'),
  
  // 获取订单状态数量
  getStatusCount: () => request('/orders/status/count')
}

/**
 * 促销活动相关API
 */
export const promotionService = {
  // 获取所有促销活动
  getAll: () => request('/promotions'),
  
  // 获取进行中的促销活动
  getActive: () => request('/promotions/active'),
  
  // 获取促销详情
  getById: (id) => request(`/promotions/${id}`)
}

/**
 * 优惠券相关API
 */
export const couponService = {
  // 获取所有优惠券
  getAll: () => request('/coupons'),
  
  // 获取可用优惠券
  getAvailable: () => request('/coupons/available'),
  
  // 领取优惠券
  receive: (couponId) => request(`/coupons/${couponId}/receive`, 'POST'),
  
  // 获取用户优惠券
  getUserCoupons: () => request('/coupons/user')
}

/**
 * 收藏相关API
 */
export const favoriteService = {
  // 获取收藏列表
  getAll: () => request('/favorites'),
  
  // 添加收藏
  add: (productId) => request('/favorites', 'POST', { productId }),
  
  // 取消收藏
  remove: (id) => request(`/favorites/${id}`, 'DELETE'),
  
  // 检查是否收藏
  isFavorite: (productId) => request(`/favorites/check/${productId}`)
}

/**
 * 搜索历史相关API
 */
export const searchHistoryService = {
  // 获取搜索历史
  getAll: () => request('/search-history'),
  
  // 添加搜索记录
  add: (keyword) => request('/search-history', 'POST', { keyword }),
  
  // 清空搜索历史
  clear: () => request('/search-history/clear', 'POST'),
  
  // 获取热门搜索
  getHotSearches: () => request('/search-history/hot')
}

/**
 * 系统配置相关API
 */
export const systemConfigService = {
  // 获取系统配置
  getConfig: (key) => request(`/config/${key}`),
  
  // 获取所有配置
  getAllConfigs: () => request('/config')
}

/**
 * 导出默认的API服务
 */
export default {
  auth: authService,
  user: userService,
  product: productService,
  category: categoryService,
  cart: cartService,
  order: orderService,
  promotion: promotionService,
  coupon: couponService,
  favorite: favoriteService,
  searchHistory: searchHistoryService,
  systemConfig: systemConfigService,
  admin,
  request // 暴露原始请求方法，以便在需要时使用
}