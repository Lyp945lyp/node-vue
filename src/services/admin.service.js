// 管理员API服务
import axios from 'axios'

// 创建axios实例
const adminAPI = axios.create({
  baseURL: 'http://localhost:3000/api/admin', // 管理员API基础URL
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器 - 添加管理员token
adminAPI.interceptors.request.use(
  (config) => {
    // 从localStorage中获取管理员token
    const adminToken = localStorage.getItem('admin_token')
    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理响应错误
adminAPI.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    // 处理常见错误
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // 未授权，清除token并跳转到登录页面
          localStorage.removeItem('admin_token')
          localStorage.removeItem('is_admin')
          localStorage.removeItem('is_super_admin')
          window.location.href = '/admin/login'
          break
        case 403:
          console.error('权限不足')
          break
        case 500:
          console.error('服务器错误')
          break
        default:
          console.error('请求失败:', error.response.data.message || '未知错误')
      }
    } else if (error.request) {
      console.error('网络错误，请检查您的网络连接')
    } else {
      console.error('请求配置错误:', error.message)
    }
    return Promise.reject(error)
  }
)

// 管理员认证服务
const authService = {
  // 管理员登录
  async login(credentials) {
    const response = await adminAPI.post('/auth/login', credentials)
    // 保存token和管理员信息到localStorage
    if (response.token) {
      localStorage.setItem('admin_token', response.token)
      localStorage.setItem('is_admin', 'true')
      localStorage.setItem('is_super_admin', response.user.isSuperAdmin ? 'true' : 'false')
    }
    return response
  },
  
  // 管理员登出
  async logout() {
    await adminAPI.post('/auth/logout')
    // 清除localStorage中的管理员信息
    localStorage.removeItem('admin_token')
    localStorage.removeItem('is_admin')
    localStorage.removeItem('is_super_admin')
  },
  
  // 获取当前登录的管理员信息
  async getCurrentAdmin() {
    return await adminAPI.get('/auth/me')
  },
  
  // 修改管理员密码
  async changePassword(data) {
    return await adminAPI.post('/auth/change-password', data)
  },
  
  // 重置管理员密码（超级管理员操作）
  async resetPassword(userId, newPassword) {
    return await adminAPI.post(`/auth/reset-password/${userId}`, { newPassword })
  }
}

// 管理员用户服务
const adminUserService = {
  // 获取管理员列表
  async getAdminUsers(params = {}) {
    return await adminAPI.get('/users', { params })
  },
  
  // 获取单个管理员详情
  async getAdminUser(userId) {
    return await adminAPI.get(`/users/${userId}`)
  },
  
  // 创建新管理员
  async createAdminUser(data) {
    return await adminAPI.post('/users', data)
  },
  
  // 更新管理员信息
  async updateAdminUser(userId, data) {
    return await adminAPI.put(`/users/${userId}`, data)
  },
  
  // 删除管理员
  async deleteAdminUser(userId) {
    return await adminAPI.delete(`/users/${userId}`)
  },
  
  // 批量删除管理员
  async bulkDeleteAdminUsers(userIds) {
    return await adminAPI.post('/users/batch-delete', { userIds })
  },
  
  // 切换管理员状态（启用/禁用）
  async toggleAdminStatus(userId, isActive) {
    return await adminAPI.patch(`/users/${userId}/status`, { isActive })
  },
  
  // 更新管理员角色
  async updateAdminRole(userId, roleData) {
    return await adminAPI.patch(`/users/${userId}/role`, roleData)
  }
}

// 商品管理服务
const productService = {
  // 获取商品列表
  async getProducts(params = {}) {
    return await adminAPI.get('/products', { params })
  },
  
  // 获取单个商品详情
  async getProduct(productId) {
    return await adminAPI.get(`/products/${productId}`)
  },
  
  // 创建新商品
  async createProduct(data) {
    return await adminAPI.post('/products', data)
  },
  
  // 更新商品信息
  async updateProduct(productId, data) {
    return await adminAPI.put(`/products/${productId}`, data)
  },
  
  // 删除商品
  async deleteProduct(productId) {
    return await adminAPI.delete(`/products/${productId}`)
  },
  
  // 批量删除商品
  async bulkDeleteProducts(productIds) {
    return await adminAPI.post('/products/batch-delete', { productIds })
  },
  
  // 切换商品状态（上架/下架）
  async toggleProductStatus(productId, isActive) {
    return await adminAPI.patch(`/products/${productId}/status`, { isActive })
  },
  
  // 上传商品图片
  async uploadProductImage(productId, file) {
    const formData = new FormData()
    formData.append('image', file)
    return await adminAPI.post(`/products/${productId}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 删除商品图片
  async deleteProductImage(productId, imageId) {
    return await adminAPI.delete(`/products/${productId}/images/${imageId}`)
  }
}

// 分类管理服务
const categoryService = {
  // 获取分类列表（树状结构）
  async getCategories(params = {}) {
    return await adminAPI.get('/categories', { params })
  },
  
  // 获取单个分类详情
  async getCategory(categoryId) {
    return await adminAPI.get(`/categories/${categoryId}`)
  },
  
  // 创建新分类
  async createCategory(data) {
    return await adminAPI.post('/categories', data)
  },
  
  // 更新分类信息
  async updateCategory(categoryId, data) {
    return await adminAPI.put(`/categories/${categoryId}`, data)
  },
  
  // 删除分类
  async deleteCategory(categoryId) {
    return await adminAPI.delete(`/categories/${categoryId}`)
  },
  
  // 移动分类（调整层级关系）
  async moveCategory(categoryId, parentId) {
    return await adminAPI.patch(`/categories/${categoryId}/move`, { parentId })
  },
  
  // 排序分类
  async sortCategories(sortedIds) {
    return await adminAPI.post('/categories/sort', { sortedIds })
  }
}

// 品牌管理服务
const brandService = {
  // 获取品牌列表
  async getBrands(params = {}) {
    return await adminAPI.get('/brands', { params })
  },
  
  // 获取单个品牌详情
  async getBrand(brandId) {
    return await adminAPI.get(`/brands/${brandId}`)
  },
  
  // 创建新品牌
  async createBrand(data) {
    return await adminAPI.post('/brands', data)
  },
  
  // 更新品牌信息
  async updateBrand(brandId, data) {
    return await adminAPI.put(`/brands/${brandId}`, data)
  },
  
  // 删除品牌
  async deleteBrand(brandId) {
    return await adminAPI.delete(`/brands/${brandId}`)
  },
  
  // 批量删除品牌
  async bulkDeleteBrands(brandIds) {
    return await adminAPI.post('/brands/batch-delete', { brandIds })
  },
  
  // 上传品牌Logo
  async uploadBrandLogo(brandId, file) {
    const formData = new FormData()
    formData.append('logo', file)
    return await adminAPI.post(`/brands/${brandId}/logo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}

// 订单管理服务
const orderService = {
  // 获取订单列表
  async getOrders(params = {}) {
    return await adminAPI.get('/orders', { params })
  },
  
  // 获取单个订单详情
  async getOrder(orderId) {
    return await adminAPI.get(`/orders/${orderId}`)
  },
  
  // 更新订单状态
  async updateOrderStatus(orderId, status) {
    return await adminAPI.patch(`/orders/${orderId}/status`, { status })
  },
  
  // 发货订单
  async shipOrder(orderId, shippingInfo) {
    return await adminAPI.post(`/orders/${orderId}/ship`, shippingInfo)
  },
  
  // 取消订单
  async cancelOrder(orderId, reason = '') {
    return await adminAPI.post(`/orders/${orderId}/cancel`, { reason })
  },
  
  // 退款订单
  async refundOrder(orderId, amount, reason = '') {
    return await adminAPI.post(`/orders/${orderId}/refund`, { amount, reason })
  },
  
  // 导出订单
  async exportOrders(params = {}) {
    const response = await adminAPI.get('/orders/export', {
      params,
      responseType: 'blob' // 设置响应类型为二进制数据
    })
    return response
  },
  
  // 获取订单统计数据
  async getOrderStatistics(params = {}) {
    return await adminAPI.get('/orders/statistics', { params })
  }
}

// 用户管理服务
const userService = {
  // 获取用户列表
  async getUsers(params = {}) {
    return await adminAPI.get('/customers', { params })
  },
  
  // 获取单个用户详情
  async getUser(userId) {
    return await adminAPI.get(`/customers/${userId}`)
  },
  
  // 更新用户信息
  async updateUser(userId, data) {
    return await adminAPI.put(`/customers/${userId}`, data)
  },
  
  // 禁用/启用用户
  async toggleUserStatus(userId, isActive) {
    return await adminAPI.patch(`/customers/${userId}/status`, { isActive })
  },
  
  // 设置用户标签
  async setUserTags(userId, tags) {
    return await adminAPI.patch(`/customers/${userId}/tags`, { tags })
  },
  
  // 获取用户消费统计
  async getUserSpendingStatistics(userId) {
    return await adminAPI.get(`/customers/${userId}/spending`)
  }
}

// 促销管理服务
const promotionService = {
  // 获取优惠券列表
  async getCoupons(params = {}) {
    return await adminAPI.get('/coupons', { params })
  },
  
  // 创建优惠券
  async createCoupon(data) {
    return await adminAPI.post('/coupons', data)
  },
  
  // 更新优惠券
  async updateCoupon(couponId, data) {
    return await adminAPI.put(`/coupons/${couponId}`, data)
  },
  
  // 删除优惠券
  async deleteCoupon(couponId) {
    return await adminAPI.delete(`/coupons/${couponId}`)
  },
  
  // 启用/禁用优惠券
  async toggleCouponStatus(couponId, isActive) {
    return await adminAPI.patch(`/coupons/${couponId}/status`, { isActive })
  },
  
  // 获取促销活动列表
  async getPromotionActivities(params = {}) {
    return await adminAPI.get('/promotions/activities', { params })
  },
  
  // 创建促销活动
  async createPromotionActivity(data) {
    return await adminAPI.post('/promotions/activities', data)
  },
  
  // 更新促销活动
  async updatePromotionActivity(activityId, data) {
    return await adminAPI.put(`/promotions/activities/${activityId}`, data)
  },
  
  // 删除促销活动
  async deletePromotionActivity(activityId) {
    return await adminAPI.delete(`/promotions/activities/${activityId}`)
  }
}

// 系统设置服务
const settingsService = {
  // 获取系统设置
  async getSettings() {
    return await adminAPI.get('/settings')
  },
  
  // 更新系统设置
  async updateSettings(data) {
    return await adminAPI.put('/settings', data)
  },
  
  // 获取支付设置
  async getPaymentSettings() {
    return await adminAPI.get('/settings/payment')
  },
  
  // 更新支付设置
  async updatePaymentSettings(data) {
    return await adminAPI.put('/settings/payment', data)
  },
  
  // 获取物流设置
  async getShippingSettings() {
    return await adminAPI.get('/settings/shipping')
  },
  
  // 更新物流设置
  async updateShippingSettings(data) {
    return await adminAPI.put('/settings/shipping', data)
  },
  
  // 获取安全设置
  async getSecuritySettings() {
    return await adminAPI.get('/settings/security')
  },
  
  // 更新安全设置
  async updateSecuritySettings(data) {
    return await adminAPI.put('/settings/security', data)
  },
  
  // 获取通知设置
  async getNotificationSettings() {
    return await adminAPI.get('/settings/notification')
  },
  
  // 更新通知设置
  async updateNotificationSettings(data) {
    return await adminAPI.put('/settings/notification', data)
  },
  
  // 导出系统设置
  async exportSettings() {
    const response = await adminAPI.get('/settings/export', {
      responseType: 'blob'
    })
    return response
  },
  
  // 导入系统设置
  async importSettings(file) {
    const formData = new FormData()
    formData.append('settingsFile', file)
    return await adminAPI.post('/settings/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 清空系统缓存
  async clearCache() {
    return await adminAPI.post('/settings/clear-cache')
  },
  
  // 获取系统信息
  async getSystemInfo() {
    return await adminAPI.get('/settings/system-info')
  },
  
  // 检查系统更新
  async checkUpdate() {
    return await adminAPI.get('/settings/check-update')
  }
}

// 数据统计服务
const statisticsService = {
  // 获取仪表盘数据
  async getDashboardData(params = {}) {
    return await adminAPI.get('/statistics/dashboard', { params })
  },
  
  // 获取销售统计数据
  async getSalesStatistics(params = {}) {
    return await adminAPI.get('/statistics/sales', { params })
  },
  
  // 获取流量统计数据
  async getTrafficStatistics(params = {}) {
    return await adminAPI.get('/statistics/traffic', { params })
  },
  
  // 获取热门商品统计
  async getHotProducts(params = {}) {
    return await adminAPI.get('/statistics/hot-products', { params })
  },
  
  // 获取用户增长统计
  async getUserGrowth(params = {}) {
    return await adminAPI.get('/statistics/user-growth', { params })
  }
}

// 导出所有服务
export default {
  auth: authService,
  adminUsers: adminUserService,
  products: productService,
  categories: categoryService,
  brands: brandService,
  orders: orderService,
  users: userService,
  promotions: promotionService,
  settings: settingsService,
  statistics: statisticsService
}