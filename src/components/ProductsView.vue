<template>
  <div class="products-view">
    <section class="section">
      <div class="section-header">
        <h2>产品列表</h2>
        <button class="add-btn" @click="addProduct">新增产品</button>
      </div>
      
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="error" class="error-message">{{ error }}</div>
      <div v-else-if="products.length === 0" class="empty">暂无产品数据</div>
      <div v-else class="card-grid">
        <div v-for="product in products" :key="product.id" class="card">
          <h3>{{ product.name }}</h3>
          <p>{{ product.description }}</p>
          <div class="price">¥{{ product.price }}</div>
          <small>库存: {{ product.stock }} 件</small>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiService from '../services/apiService.js'

// 数据引用
const products = ref([])
const loading = ref(false)
const error = ref('')

// 获取产品数据
const fetchProducts = async () => {
  try {
    loading.value = true
    const result = await apiService.product.getAll()
    if (result.success) {
      products.value = result.data
    }
  } catch (err) {
    error.value = '获取产品数据失败: ' + err.message
    console.error('获取产品数据出错:', err)
  } finally {
    loading.value = false
  }
}

// 新增产品
const addProduct = async () => {
  try {
    const result = await apiService.product.create({
      name: '新产品',
      description: '这是一个新的产品',
      price: 99.99,
      stock: 100
    })
    if (result.success) {
      fetchProducts() // 重新获取产品列表
    }
  } catch (err) {
    error.value = '新增产品失败: ' + err.message
    console.error('新增产品出错:', err)
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.add-btn {
  background-color: #42b883;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s;
}

.add-btn:hover {
  background-color: #38a169;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.card {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.card h3 {
  font-size: 1.5rem;
  margin-bottom: 10px;
  color: #333;
}

.card p {
  color: #666;
  margin-bottom: 10px;
}

.price {
  font-size: 1.3rem;
  font-weight: bold;
  color: #42b883;
  margin: 10px 0;
}

.card small {
  color: #999;
}

.loading,
.empty {
  text-align: center;
  padding: 40px;
  color: #666;
}

.error-message {
  background-color: #ffebee;
  color: #c62828;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}
</style>