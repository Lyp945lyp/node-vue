<template>
  <div class="users-view">
    <section class="section">
      <div class="section-header">
        <h2>用户列表</h2>
        <button class="add-btn" @click="addUser">新增用户</button>
      </div>
      
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="error" class="error-message">{{ error }}</div>
      <div v-else-if="users.length === 0" class="empty">暂无用户数据</div>
      <div v-else class="card-grid">
        <div v-for="user in users" :key="user.id" class="card">
          <h3>{{ user.username }}</h3>
          <p>{{ user.email }}</p>
          <small>创建于: {{ new Date(user.created_at).toLocaleDateString() }}</small>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiService from '../services/apiService.js'

// 数据引用
const users = ref([])
const loading = ref(false)
const error = ref('')

// 获取用户数据
const fetchUsers = async () => {
  try {
    loading.value = true
    const result = await apiService.user.getAll()
    if (result.success) {
      users.value = result.data
    }
  } catch (err) {
    error.value = '获取用户数据失败: ' + err.message
    console.error('获取用户数据出错:', err)
  } finally {
    loading.value = false
  }
}

// 新增用户
const addUser = async () => {
  try {
    const result = await apiService.user.create({
      username: 'newuser',
      email: 'newuser@example.com',
      password: 'password123'
    })
    if (result.success) {
      fetchUsers() // 重新获取用户列表
    }
  } catch (err) {
    error.value = '新增用户失败: ' + err.message
    console.error('新增用户出错:', err)
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchUsers()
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