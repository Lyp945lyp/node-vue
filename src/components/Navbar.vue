<template>
  <header class="navbar">
    <div class="navbar-container">
      <h1 class="navbar-title">前端vue3+ 后端nodejs</h1>
      <nav class="nav-links">
        <router-link 
          to="/users" 
          class="nav-link"
          active-class="nav-link-active"
        >
          用户管理
        </router-link>
        <router-link 
          to="/products" 
          class="nav-link"
          active-class="nav-link-active"
        >
          产品管理
        </router-link>
        <button class="refresh-btn" @click="refreshCurrentView">刷新</button>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 刷新当前视图
const refreshCurrentView = () => {
  // 重新加载当前路由
  router.go(0)
}
</script>

<style scoped>
.navbar {
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  padding: 15px 0;
  width: 100%;
}

.navbar-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.navbar-title {
  font-size: 1.8rem;
  margin: 0;
  color: #333;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-link {
  text-decoration: none;
  color: #666;
  font-size: 1.1rem;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #42b883;
  background-color: #f0f0f0;
}

.nav-link-active {
  color: white;
  background-color: #42b883;
}

.nav-link-active:hover {
  color: white;
  background-color: #38a169;
}

.refresh-btn {
  background-color: #42b883;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s;
}

.refresh-btn:hover {
  background-color: #38a169;
}

.refresh-btn:active {
  transform: translateY(1px);
}
</style>