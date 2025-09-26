// API服务工具类，用于统一处理API请求

// API基础URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

/**
 * 统一的请求方法
 * @param {string} endpoint - API端点
 * @param {string} method - HTTP方法
 * @param {object} data - 请求数据
 * @param {object} headers - 请求头
 * @returns {Promise} - 返回请求结果
 */
const request = async (endpoint, method = 'GET', data = null, headers = {}) => {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    }

    // 如果有数据，添加到请求体
    if (data) {
      options.body = JSON.stringify(data)
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options)
    
    if (!response.ok) {
      throw new Error(`HTTP错误! 状态码: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('API请求错误:', error)
    throw error
  }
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
  delete: (id) => request(`/users/${id}`, 'DELETE')
}

/**
 * 产品相关API
 */
export const productService = {
  // 获取所有产品
  getAll: () => request('/products'),
  
  // 获取单个产品
  getById: (id) => request(`/products/${id}`),
  
  // 创建产品
  create: (productData) => request('/products', 'POST', productData),
  
  // 更新产品
  update: (id, productData) => request(`/products/${id}`, 'PUT', productData),
  
  // 删除产品
  delete: (id) => request(`/products/${id}`, 'DELETE')
}

/**
 * 导出默认的API服务
 */
export default {
  user: userService,
  product: productService,
  request // 暴露原始请求方法，以便在需要时使用
}