<template>
  <div class="admin-layout">
    <!-- 侧边栏导航（复用Dashboard中的侧边栏结构） -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>商城管理</h2>
      </div>
      
      <nav class="sidebar-nav">
        <ul>
          <li class="nav-item" :class="{ active: currentRoute === '/admin/dashboard' }">
            <router-link to="/admin/dashboard">
              <i class="icon-home"></i>
              <span>仪表盘</span>
            </router-link>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/products') || currentRoute.startsWith('/admin/categories') || currentRoute.startsWith('/admin/brands') }">
            <a href="#" @click.prevent="toggleSubmenu('products')">
              <i class="icon-products"></i>
              <span>商品管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'products' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'products'">
              <li><router-link to="/admin/products">商品列表</router-link></li>
              <li><router-link to="/admin/products/create">添加商品</router-link></li>
              <li><router-link to="/admin/categories">分类管理</router-link></li>
              <li><router-link to="/admin/brands">品牌管理</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/orders') }">
            <a href="#" @click.prevent="toggleSubmenu('orders')">
              <i class="icon-orders"></i>
              <span>订单管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'orders' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'orders'">
              <li><router-link to="/admin/orders">订单列表</router-link></li>
              <li><router-link to="/admin/orders/statistics">订单统计</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/users') }">
            <a href="#" @click.prevent="toggleSubmenu('users')">
              <i class="icon-users"></i>
              <span>用户管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'users' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'users'">
              <li><router-link to="/admin/users">用户列表</router-link></li>
              <li><router-link to="/admin/admin-users">管理员列表</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/promotions') }">
            <a href="#" @click.prevent="toggleSubmenu('promotions')">
              <i class="icon-promotions"></i>
              <span>促销管理</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'promotions' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'promotions'">
              <li><router-link to="/admin/promotions">优惠券管理</router-link></li>
              <li><router-link to="/admin/promotions/activities">促销活动</router-link></li>
              <li><router-link to="/admin/promotions/discounts">折扣管理</router-link></li>
            </ul>
          </li>
          
          <li class="nav-item" :class="{ active: currentRoute.startsWith('/admin/settings') }">
            <a href="#" @click.prevent="toggleSubmenu('settings')">
              <i class="icon-settings"></i>
              <span>系统设置</span>
              <i class="icon-arrow" :class="{ expanded: expandedSubmenu === 'settings' }"></i>
            </a>
            <ul class="submenu" v-show="expandedSubmenu === 'settings'">
              <li><router-link to="/admin/settings" class="active">站点设置</router-link></li>
              <li><router-link to="/admin/settings/payment">支付设置</router-link></li>
              <li><router-link to="/admin/settings/shipping">物流设置</router-link></li>
              <li><router-link to="/admin/settings/security">安全设置</router-link></li>
              <li><router-link to="/admin/settings/notification">通知设置</router-link></li>
            </ul>
          </li>
        </ul>
      </nav>
      
      <div class="sidebar-footer">
        <button class="logout-btn" @click="handleLogout">
          <i class="icon-logout"></i>
          <span>退出登录</span>
        </button>
      </div>
    </aside>
    
    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 顶部导航栏 -->
      <header class="top-header">
        <div class="header-left">
          <button class="menu-toggle" @click="toggleSidebar">
            <i class="icon-menu"></i>
          </button>
        </div>
        
        <div class="header-center">
          <h1>系统设置</h1>
        </div>
        
        <div class="header-right">
          <div class="user-info">
            <div class="avatar">
              <img :src="user.avatar || 'https://picsum.photos/id/64/40/40'" alt="管理员头像">
            </div>
            <div class="user-details">
              <p class="username">{{ user.username || '管理员' }}</p>
              <p class="role">超级管理员</p>
            </div>
          </div>
        </div>
      </header>
      
      <!-- 内容主体 -->
      <div class="content-wrapper">
        <!-- 设置选项卡 -->
        <div class="settings-tabs">
          <button 
            v-for="tab in settingTabs" 
            :key="tab.id"
            class="tab-btn"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            <i :class="tab.icon"></i>
            <span>{{ tab.name }}</span>
          </button>
        </div>
        
        <!-- 设置表单 -->
        <div class="settings-form-container">
          <div v-if="loading" class="form-loading">加载中...</div>
          <div v-else>
            <!-- 站点基本设置 -->
            <div v-if="activeTab === 'basic'" class="settings-form">
              <h2 class="form-section-title">站点基本设置</h2>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="siteName">站点名称</label>
                  <input 
                    id="siteName" 
                    v-model="settings.siteName" 
                    type="text"
                    class="form-input"
                    placeholder="请输入站点名称"
                  >
                </div>
                
                <div class="form-group">
                  <label for="siteDomain">站点域名</label>
                  <input 
                    id="siteDomain" 
                    v-model="settings.siteDomain" 
                    type="text"
                    class="form-input"
                    placeholder="请输入站点域名"
                  >
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="siteLogo">站点Logo</label>
                  <div class="file-upload">
                    <input 
                      id="siteLogo" 
                      type="file"
                      class="file-input"
                      @change="handleFileUpload('siteLogo', $event)"
                    >
                    <label for="siteLogo" class="file-label">
                      <i class="icon-upload"></i>
                      <span>选择图片</span>
                    </label>
                    <div v-if="settings.siteLogo" class="file-preview">
                      <img :src="settings.siteLogo" alt="站点Logo">
                      <button class="remove-file-btn" @click="removeFile('siteLogo')">×</button>
                    </div>
                  </div>
                </div>
                
                <div class="form-group">
                  <label for="favicon">站点图标 (Favicon)</label>
                  <div class="file-upload">
                    <input 
                      id="favicon" 
                      type="file"
                      class="file-input"
                      @change="handleFileUpload('favicon', $event)"
                    >
                    <label for="favicon" class="file-label">
                      <i class="icon-upload"></i>
                      <span>选择图片</span>
                    </label>
                    <div v-if="settings.favicon" class="file-preview">
                      <img :src="settings.favicon" alt="站点图标">
                      <button class="remove-file-btn" @click="removeFile('favicon')">×</button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="form-group">
                <label for="siteDescription">站点描述</label>
                <textarea 
                  id="siteDescription" 
                  v-model="settings.siteDescription" 
                  class="form-textarea"
                  placeholder="请输入站点描述"
                  rows="3"
                ></textarea>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="contactEmail">联系邮箱</label>
                  <input 
                    id="contactEmail" 
                    v-model="settings.contactEmail" 
                    type="email"
                    class="form-input"
                    placeholder="请输入联系邮箱"
                  >
                </div>
                
                <div class="form-group">
                  <label for="contactPhone">联系电话</label>
                  <input 
                    id="contactPhone" 
                    v-model="settings.contactPhone" 
                    type="tel"
                    class="form-input"
                    placeholder="请输入联系电话"
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label for="address">公司地址</label>
                <input 
                  id="address" 
                  v-model="settings.address" 
                  type="text"
                  class="form-input"
                  placeholder="请输入公司地址"
                >
              </div>
              
              <div class="form-group">
                <label for="copyright">版权信息</label>
                <input 
                  id="copyright" 
                  v-model="settings.copyright"
                  type="text"
                  class="form-input"
                  placeholder="请输入版权信息"
                >
              </div>
            </div>
            
            <!-- SEO设置 -->
            <div v-else-if="activeTab === 'seo'" class="settings-form">
              <h2 class="form-section-title">SEO设置</h2>
              
              <div class="form-group">
                <label for="metaTitle">首页标题</label>
                <input 
                  id="metaTitle" 
                  v-model="settings.metaTitle" 
                  type="text"
                  class="form-input"
                  placeholder="请输入首页标题"
                >
              </div>
              
              <div class="form-group">
                <label for="metaKeywords">首页关键词</label>
                <input 
                  id="metaKeywords" 
                  v-model="settings.metaKeywords" 
                  type="text"
                  class="form-input"
                  placeholder="请输入首页关键词，用逗号分隔"
                >
              </div>
              
              <div class="form-group">
                <label for="metaDescription">首页描述</label>
                <textarea 
                  id="metaDescription" 
                  v-model="settings.metaDescription" 
                  class="form-textarea"
                  placeholder="请输入首页描述"
                  rows="4"
                ></textarea>
              </div>
              
              <div class="form-group">
                <label for="robotsTxt">Robots.txt内容</label>
                <textarea 
                  id="robotsTxt" 
                  v-model="settings.robotsTxt" 
                  class="form-textarea"
                  placeholder="请输入robots.txt内容"
                  rows="6"
                ></textarea>
              </div>
            </div>
            
            <!-- 第三方服务设置 -->
            <div v-else-if="activeTab === 'thirdParty'" class="settings-form">
              <h2 class="form-section-title">第三方服务设置</h2>
              
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="settings.enableGoogleAnalytics">
                  <span>启用Google Analytics</span>
                </label>
                <div v-if="settings.enableGoogleAnalytics" class="form-nested">
                  <input 
                    v-model="settings.googleAnalyticsId" 
                    type="text"
                    class="form-input"
                    placeholder="请输入Google Analytics ID"
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="settings.enableBaiduAnalytics">
                  <span>启用百度统计</span>
                </label>
                <div v-if="settings.enableBaiduAnalytics" class="form-nested">
                  <input 
                    v-model="settings.baiduAnalyticsId" 
                    type="text"
                    class="form-input"
                    placeholder="请输入百度统计ID"
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="settings.enableSocialShare">
                  <span>启用社交媒体分享</span>
                </label>
                <div v-if="settings.enableSocialShare" class="form-nested">
                  <div class="checkbox-group">
                    <label class="checkbox-label">
                      <input type="checkbox" v-model="settings.socialShare.facebook">
                      <span>Facebook</span>
                    </label>
                    <label class="checkbox-label">
                      <input type="checkbox" v-model="settings.socialShare.twitter">
                      <span>Twitter</span>
                    </label>
                    <label class="checkbox-label">
                      <input type="checkbox" v-model="settings.socialShare.weibo">
                      <span>微博</span>
                    </label>
                    <label class="checkbox-label">
                      <input type="checkbox" v-model="settings.socialShare.wechat">
                      <span>微信</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 缓存设置 -->
            <div v-else-if="activeTab === 'cache'" class="settings-form">
              <h2 class="form-section-title">缓存设置</h2>
              
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="settings.enableCache">
                  <span>启用页面缓存</span>
                </label>
              </div>
              
              <div v-if="settings.enableCache" class="form-nested">
                <div class="form-group">
                  <label for="cacheTime">缓存时间 (秒)</label>
                  <input 
                    id="cacheTime" 
                    v-model.number="settings.cacheTime"
                    type="number"
                    class="form-input"
                    min="0"
                  >
                </div>
                
                <div class="form-group">
                  <label class="checkbox-label">
                    <input type="checkbox" v-model="settings.cacheStaticFiles">
                    <span>缓存静态文件</span>
                  </label>
                </div>
              </div>
              
              <div class="cache-actions">
                <button class="btn btn-danger" @click="clearCache">
                  <i class="icon-clear"></i> 清空缓存
                </button>
                <div class="cache-info">
                  上次清空缓存: {{ formatDateTime(settings.lastCacheClearTime) }}
                </div>
              </div>
            </div>
            
            <!-- 系统信息 -->
            <div v-else-if="activeTab === 'systemInfo'" class="settings-form">
              <h2 class="form-section-title">系统信息</h2>
              
              <div class="system-info-grid">
                <div class="info-item">
                  <span class="info-label">系统版本</span>
                  <span class="info-value">{{ systemInfo.version }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">部署时间</span>
                  <span class="info-value">{{ formatDateTime(systemInfo.deployTime) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">服务器环境</span>
                  <span class="info-value">{{ systemInfo.environment }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">数据库版本</span>
                  <span class="info-value">{{ systemInfo.databaseVersion }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Node.js版本</span>
                  <span class="info-value">{{ systemInfo.nodeVersion }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Vue版本</span>
                  <span class="info-value">{{ systemInfo.vueVersion }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">系统更新</span>
                  <span class="info-value update-available">有可用更新</span>
                </div>
              </div>
              
              <div class="system-actions">
                <button class="btn btn-primary" @click="checkUpdate">
                  <i class="icon-check"></i> 检查更新
                </button>
                <button class="btn btn-info" @click="exportSettings">
                  <i class="icon-export"></i> 导出设置
                </button>
                <button class="btn btn-warning" @click="importSettings">
                  <i class="icon-import"></i> 导入设置
                </button>
                <input 
                  type="file" 
                  id="settingsImport" 
                  class="hidden-file-input"
                  @change="handleImportSettings"
                  accept=".json"
                >
              </div>
            </div>
          </div>
        </div>
        
        <!-- 操作按钮 -->
        <div class="settings-actions">
          <button class="btn btn-secondary" @click="resetForm">
            <i class="icon-reset"></i> 重置
          </button>
          <button class="btn btn-primary" @click="saveSettings" :disabled="isSaving">
            <i v-if="!isSaving" class="icon-save"></i>
            <i v-if="isSaving" class="icon-loading"></i>
            {{ isSaving ? '保存中...' : '保存设置' }}
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import apiService from '../../services/apiService'

const router = useRouter()
const route = useRoute()

// 状态管理
const currentRoute = computed(() => route.fullPath)
const expandedSubmenu = ref('settings') // 默认展开系统设置子菜单
const sidebarCollapsed = ref(false)
const user = ref({})
const loading = ref(false)
const isSaving = ref(false)
const activeTab = ref('basic') // 默认选中基本设置选项卡

// 设置选项卡
const settingTabs = [
  {
    id: 'basic',
    name: '基本设置',
    icon: 'icon-basic'
  },
  {
    id: 'seo',
    name: 'SEO设置',
    icon: 'icon-seo'
  },
  {
    id: 'thirdParty',
    name: '第三方服务',
    icon: 'icon-third-party'
  },
  {
    id: 'cache',
    name: '缓存设置',
    icon: 'icon-cache'
  },
  {
    id: 'systemInfo',
    name: '系统信息',
    icon: 'icon-system-info'
  }
]

// 系统设置数据
const settings = ref({
  // 基本设置
  siteName: '',
  siteDomain: '',
  siteLogo: '',
  favicon: '',
  siteDescription: '',
  contactEmail: '',
  contactPhone: '',
  address: '',
  copyright: '',
  
  // SEO设置
  metaTitle: '',
  metaKeywords: '',
  metaDescription: '',
  robotsTxt: '',
  
  // 第三方服务设置
  enableGoogleAnalytics: false,
  googleAnalyticsId: '',
  enableBaiduAnalytics: false,
  baiduAnalyticsId: '',
  enableSocialShare: true,
  socialShare: {
    facebook: true,
    twitter: true,
    weibo: true,
    wechat: true
  },
  
  // 缓存设置
  enableCache: true,
  cacheTime: 3600,
  cacheStaticFiles: true,
  lastCacheClearTime: ''
})

// 系统信息
const systemInfo = ref({
  version: '1.0.0',
  deployTime: '',
  environment: 'development',
  databaseVersion: 'MySQL 8.0',
  nodeVersion: 'v16.14.0',
  vueVersion: '3.5.21'
})

// 原始设置数据（用于重置）
let originalSettings = {}

// 工具函数

// 切换子菜单
const toggleSubmenu = (menu) => {
  expandedSubmenu.value = expandedSubmenu.value === menu ? '' : menu
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 处理退出登录
const handleLogout = async () => {
  try {
    // 使用管理员专用的登出服务
    await apiService.admin.auth.logout()
    // 清除管理员相关的localStorage项
    localStorage.removeItem('admin_token')
    localStorage.removeItem('is_admin')
    localStorage.removeItem('is_super_admin')
    router.push('/admin/login')
  } catch (error) {
    console.error('退出登录失败:', error)
    // 无论如何都清除管理员状态
    localStorage.removeItem('admin_token')
    localStorage.removeItem('is_admin')
    localStorage.removeItem('is_super_admin')
    router.push('/admin/login')
  }
}

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return '-' // 如果没有日期，返回'-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 加载设置
const loadSettings = async () => {
  loading.value = true
  try {
    // 在实际应用中，应该从API获取这些数据
    // const response = await apiService.settings.get()
    // settings.value = response.data
    
    // 模拟加载设置数据
    setTimeout(() => {
      settings.value = generateMockSettings()
      // 保存原始设置数据用于重置
      originalSettings = JSON.parse(JSON.stringify(settings.value))
      
      // 设置系统信息
      systemInfo.value.deployTime = settings.value.lastCacheClearTime
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载设置失败:', error)
    loading.value = false
  }
}

// 生成模拟设置数据
const generateMockSettings = () => {
  return {
    // 基本设置
    siteName: '电商管理系统',
    siteDomain: 'https://example.com',
    siteLogo: 'https://picsum.photos/id/65/200/60',
    favicon: 'https://picsum.photos/id/65/32/32',
    siteDescription: '一个现代化的电商管理系统，提供完整的商品管理、订单处理、用户管理等功能。',
    contactEmail: 'support@example.com',
    contactPhone: '400-123-4567',
    address: '北京市朝阳区科技园B座12层',
    copyright: '© 2024 电商管理系统 版权所有',
    
    // SEO设置
    metaTitle: '电商管理系统 - 专业的电商解决方案',
    metaKeywords: '电商系统,商城管理,商品管理,订单处理,用户管理',
    metaDescription: '电商管理系统提供完整的电商解决方案，包括商品管理、订单处理、用户管理等功能，帮助商家轻松开展线上业务。',
    robotsTxt: `User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /

Sitemap: https://example.com/sitemap.xml`,
    
    // 第三方服务设置
    enableGoogleAnalytics: true,
    googleAnalyticsId: 'UA-XXXXXXXXX-X',
    enableBaiduAnalytics: true,
    baiduAnalyticsId: 'XXXXXXXXXXXXXXXXXXXX',
    enableSocialShare: true,
    socialShare: {
      facebook: true,
      twitter: true,
      weibo: true,
      wechat: true
    },
    
    // 缓存设置
    enableCache: true,
    cacheTime: 3600,
    cacheStaticFiles: true,
    lastCacheClearTime: new Date(Date.now() - 86400000).toISOString() // 24小时前
  }
}

// 处理文件上传
const handleFileUpload = (field, event) => {
  const file = event.target.files[0]
  if (file) {
    // 检查文件类型
    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validImageTypes.includes(file.type)) {
      alert('请上传有效的图片文件（JPG、PNG、GIF、WebP）')
      return
    }
    
    // 检查文件大小（最大2MB）
    if (file.size > 2 * 1024 * 1024) {
      alert('图片大小不能超过2MB')
      return
    }
    
    // 创建预览URL
    const reader = new FileReader()
    reader.onload = (e) => {
      settings.value[field] = e.target.result
    }
    reader.readAsDataURL(file)
    
    // 清空input，允许再次选择同一文件
    event.target.value = ''
  }
}

// 移除文件
const removeFile = (field) => {
  settings.value[field] = ''
}

// 重置表单
const resetForm = () => {
  if (confirm('确定要重置当前设置吗？未保存的更改将会丢失。')) {
    settings.value = JSON.parse(JSON.stringify(originalSettings))
  }
}

// 保存设置
const saveSettings = async () => {
  isSaving.value = true
  try {
    // 在实际应用中，应该调用API保存设置
    // await apiService.settings.save(settings.value)
    
    // 模拟API调用
    setTimeout(() => {
      // 更新原始设置数据
      originalSettings = JSON.parse(JSON.stringify(settings.value))
      isSaving.value = false
      alert('设置保存成功')
    }, 1000)
  } catch (error) {
    console.error('保存设置失败:', error)
    isSaving.value = false
    alert('保存设置失败，请重试')
  }
}

// 清空缓存
const clearCache = async () => {
  if (confirm('确定要清空系统缓存吗？')) {
    try {
      // 在实际应用中，应该调用API清空缓存
      // await apiService.settings.clearCache()
      
      // 模拟API调用
      setTimeout(() => {
        settings.value.lastCacheClearTime = new Date().toISOString()
        systemInfo.value.deployTime = settings.value.lastCacheClearTime
        alert('缓存清空成功')
      }, 500)
    } catch (error) {
      console.error('清空缓存失败:', error)
      alert('清空缓存失败，请重试')
    }
  }
}

// 检查更新
const checkUpdate = async () => {
  try {
    // 在实际应用中，应该调用API检查更新
    // const response = await apiService.settings.checkUpdate()
    
    // 模拟API调用
    setTimeout(() => {
      alert('系统已是最新版本，无需更新。')
    }, 500)
  } catch (error) {
    console.error('检查更新失败:', error)
    alert('检查更新失败，请重试')
  }
}

// 导出设置
const exportSettings = () => {
  // 创建一个副本，排除不需要导出的字段
  const settingsToExport = JSON.parse(JSON.stringify(settings.value))
  
  // 转换为JSON字符串
  const dataStr = JSON.stringify(settingsToExport, null, 2)
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
  
  // 创建下载链接
  const exportFileDefaultName = `system-settings-${new Date().toISOString().split('T')[0]}.json`
  
  const linkElement = document.createElement('a')
  linkElement.setAttribute('href', dataUri)
  linkElement.setAttribute('download', exportFileDefaultName)
  linkElement.click()
}

// 导入设置
const importSettings = () => {
  document.getElementById('settingsImport').click()
}

// 处理导入设置文件
const handleImportSettings = (event) => {
  const file = event.target.files[0]
  if (file) {
    // 检查文件类型
    if (!file.name.endsWith('.json')) {
      alert('请上传JSON格式的设置文件')
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedSettings = JSON.parse(e.target.result)
        
        if (confirm('确定要导入设置吗？这将会覆盖当前所有设置。')) {
          // 合并导入的设置
          settings.value = { ...settings.value, ...importedSettings }
          originalSettings = JSON.parse(JSON.stringify(settings.value))
          alert('设置导入成功')
        }
      } catch (error) {
        console.error('解析设置文件失败:', error)
        alert('解析设置文件失败，请检查文件格式是否正确')
      }
    }
    reader.readAsText(file)
    
    // 清空input
    event.target.value = ''
  }
}

// 生命周期钩子
onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式（复用Dashboard中的样式） */
.sidebar {
  width: 240px;
  background: #2c3e50;
  color: white;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow-y: auto;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  padding: 20px;
  background: #34495e;
  border-bottom: 1px solid #4a5f7a;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  position: relative;
}

.nav-item a,
.nav-item router-link {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  color: #ecf0f1;
  text-decoration: none;
  transition: background-color 0.3s ease;
}

.nav-item a:hover,
.nav-item router-link:hover {
  background: #34495e;
}

.nav-item.active a,
.nav-item.active router-link {
  background: #3498db;
  border-left: 4px solid #2980b9;
}

.nav-item i {
  margin-right: 12px;
  font-size: 16px;
}

.nav-item .icon-arrow {
  margin-left: auto;
  transition: transform 0.3s ease;
}

.nav-item .icon-arrow.expanded {
  transform: rotate(90deg);
}

.submenu {
  list-style: none;
  padding: 0;
  margin: 0;
  background: #34495e;
}

.submenu li a,
.submenu li router-link {
  padding-left: 50px;
  font-size: 14px;
  border-left: 3px solid transparent;
}

.submenu li a:hover,
.submenu li router-link:hover {
  border-left-color: #3498db;
}

.submenu li router-link.active {
  border-left-color: #2ecc71;
  background: rgba(52, 152, 219, 0.2);
}

.sidebar-footer {
  margin-top: auto;
  padding: 20px;
  border-top: 1px solid #4a5f7a;
}

.logout-btn {
  width: 100%;
  padding: 12px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease;
}

.logout-btn:hover {
  background: #c0392b;
}

.logout-btn i {
  margin-right: 8px;
}

/* 主内容区域样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f7fa;
}

.top-header {
  height: 60px;
  background: white;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.menu-toggle {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #333;
}

.header-center h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details p {
  margin: 0;
  line-height: 1.2;
}

.username {
  font-weight: 600;
  color: #2c3e50;
}

.role {
  font-size: 12px;
  color: #666;
}

.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 设置选项卡样式 */
.settings-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  padding-bottom: 20px;
  border-bottom: 2px solid #e1e5e9;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: white;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  border-color: #3498db;
  color: #3498db;
}

.tab-btn.active {
  background: #3498db;
  border-color: #3498db;
  color: white;
}

/* 设置表单容器样式 */
.settings-form-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.form-loading {
  text-align: center;
  color: #999;
  padding: 60px 20px;
}

/* 设置表单样式 */
.settings-form {
  padding: 10px 0;
}

.form-section-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #e1e5e9;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.form-group {
  flex: 1;
  min-width: 250px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #2c3e50;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s ease;
  font-family: inherit;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

/* 复选框样式 */
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 10px 0;
  color: #2c3e50;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-group {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: 10px;
}

/* 嵌套表单样式 */
.form-nested {
  margin-top: 12px;
  margin-left: 24px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #3498db;
}

/* 文件上传样式 */
.file-upload {
  position: relative;
}

.file-input {
  display: none;
}

.file-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #f8f9fa;
  border: 2px dashed #e1e5e9;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  text-align: center;
}

.file-label:hover {
  border-color: #3498db;
  background: #e8f4fd;
}

.file-preview {
  position: relative;
  margin-top: 12px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  overflow: hidden;
  width: 200px;
  height: 100px;
}

.file-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.remove-file-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  background: rgba(231, 76, 60, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease;
}

.remove-file-btn:hover {
  background: rgba(231, 76, 60, 1);
}

/* 缓存操作样式 */
.cache-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.cache-info {
  color: #666;
  font-size: 14px;
}

/* 系统信息样式 */
.system-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.info-item {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #3498db;
}

.info-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.info-value {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.info-value.update-available {
  color: #e74c3c;
}

/* 系统操作按钮 */
.system-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.hidden-file-input {
  display: none;
}

/* 设置操作按钮 */
.settings-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

.btn-primary:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover {
  background: #7f8c8d;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background: #c0392b;
}

.btn-info {
  background: #1abc9c;
  color: white;
}

.btn-info:hover {
  background: #16a085;
}

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-warning:hover {
  background: #e67e22;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
    transform: translateX(-100%);
  }
  
  .sidebar.open {
    transform: translateX(0);
  }
  
  .settings-tabs {
    flex-direction: column;
  }
  
  .tab-btn {
    justify-content: center;
  }
  
  .form-row {
    flex-direction: column;
  }
  
  .system-info-grid {
    grid-template-columns: 1fr;
  }
  
  .cache-actions,
  .system-actions,
  .settings-actions {
    flex-direction: column;
  }
  
  .checkbox-group {
    flex-direction: column;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .content-wrapper {
    padding: 10px;
  }
  
  .settings-form-container,
  .settings-actions {
    padding: 16px 12px;
  }
  
  .form-group {
    min-width: auto;
  }
  
  .file-preview {
    width: 100%;
    height: 120px;
  }
}

/* 图标样式 */
.icon-home::before {
  content: '🏠';
}

.icon-products::before {
  content: '🛍️';
}

.icon-orders::before {
  content: '📋';
}

.icon-users::before {
  content: '👥';
}

.icon-promotions::before {
  content: '🎁';
}

.icon-settings::before {
  content: '⚙️';
}

.icon-logout::before {
  content: '🚪';
}

.icon-menu::before {
  content: '☰';
}

.icon-arrow::before {
  content: '▶';
}

.icon-basic::before {
  content: '📝';
}

.icon-seo::before {
  content: '🔍';
}

.icon-third-party::before {
  content: '🔗';
}

.icon-cache::before {
  content: '🗄️';
}

.icon-system-info::before {
  content: 'ℹ️';
}

.icon-save::before {
  content: '💾';
}

.icon-reset::before {
  content: '🔄';
}

.icon-clear::before {
  content: '🧹';
}

.icon-check::before {
  content: '✅';
}

.icon-export::before {
  content: '📤';
}

.icon-import::before {
  content: '📥';
}

.icon-upload::before {
  content: '📁';
}

.icon-loading::before {
  content: '⏳';
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>