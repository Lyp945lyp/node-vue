import { createRouter, createWebHistory } from 'vue-router'

// 导入管理员后台路由
import adminRoutes from './admin/index.js'

// 商城页面组件
const Home = () => import('../views/Home.vue')
const CategoryList = () => import('../views/ProductCategory.vue')
const ProductList = () => import('../views/admin/ProductList.vue')
const ProductDetail = () => import('../views/ProductDetail.vue')
const Search = () => import('../views/Search.vue')
const Cart = () => import('../views/Cart.vue')
const OrderConfirm = () => import('../views/order/OrderConfirm.vue')
const OrderSuccess = () => import('../views/order/PaySuccess.vue')
const OrderList = () => import('../views/order/OrderList.vue')
const OrderDetail = () => import('../views/order/OrderDetail.vue')
const UserCenter = () => import('../views/My.vue')
const UserProfile = () => import('../views/user/Distribution.vue')
const Favorites = () => import('../views/user/Collection.vue')
const Coupons = () => import('../views/user/Coupon.vue')
const AddressManage = () => import('../views/user/Address.vue')

// 认证页面组件
const Login = () => import('../views/auth/Login.vue')
const Register = () => import('../views/auth/Register.vue')

const routes = [
  // 公共路由
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      title: '首页'
    }
  },
  {
    path: '/categories',
    name: 'CategoryList',
    component: CategoryList,
    meta: {
      title: '商品分类'
    }
  },
  {
    path: '/category/:id/products',
    name: 'CategoryProducts',
    component: ProductList,
    meta: {
      title: '分类商品'
    }
  },
  {
    path: '/products',
    name: 'ProductList',
    component: ProductList,
    meta: {
      title: '商品列表'
    }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: {
      title: '商品详情'
    }
  },
  {
    path: '/search',
    name: 'Search',
    component: Search,
    meta: {
      title: '搜索结果'
    }
  },
  
  // 购物车相关路由
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: {
      title: '购物车',
      requiresAuth: true
    }
  },
  
  // 订单相关路由
  {
    path: '/order/confirm',
    name: 'OrderConfirm',
    component: OrderConfirm,
    meta: {
      title: '确认订单',
      requiresAuth: true
    }
  },
  {
    path: '/order/success/:id',
    name: 'OrderSuccess',
    component: OrderSuccess,
    meta: {
      title: '订单提交成功',
      requiresAuth: true
    }
  },
  {
    path: '/orders',
    name: 'OrderList',
    component: OrderList,
    meta: {
      title: '我的订单',
      requiresAuth: true
    }
  },
  {
    path: '/order/:id',
    name: 'OrderDetail',
    component: OrderDetail,
    meta: {
      title: '订单详情',
      requiresAuth: true
    }
  },
  
  // 认证相关路由
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '登录',
      requiresGuest: true
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: {
      title: '注册',
      requiresGuest: true
    }
  },
  
  // 用户中心相关路由
  {
    path: '/user',
    name: 'UserCenter',
    component: UserCenter,
    meta: {
      title: '个人中心',
      requiresAuth: true
    }
  },
  {
    path: '/user/profile',
    name: 'UserProfile',
    component: UserProfile,
    meta: {
      title: '个人资料',
      requiresAuth: true
    }
  },
  {
    path: '/user/favorites',
    name: 'Favorites',
    component: Favorites,
    meta: {
      title: '我的收藏',
      requiresAuth: true
    }
  },
  {
    path: '/user/coupons',
    name: 'Coupons',
    component: Coupons,
    meta: {
      title: '我的优惠券',
      requiresAuth: true
    }
  },
  {
    path: '/user/addresses',
    name: 'AddressManage',
    component: AddressManage,
    meta: {
      title: '收货地址管理',
      requiresAuth: true
    }
  },
  
  // 管理员登录路由 - 单独放在主路由中以避免嵌套问题
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../views/admin/AdminLogin.vue'),
    meta: {
      title: '管理员登录',
      requiresAuth: false
    }
  }

  // 管理员后台路由已经在 adminRoutes 中定义
]

// 创建主应用路由
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 集成管理员路由 - 在路由实例创建后动态添加
adminRoutes.routes?.forEach(route => {
  // 确保所有管理员路由都有正确的路径前缀
  if (route.path && !route.path.startsWith('/admin')) {
    route.path = `/admin${route.path.startsWith('/') ? '' : '/'}${route.path}`
  }
  router.addRoute(route)
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    if (to.path.startsWith('/admin')) {
      document.title = to.meta.title + ' - 电商管理系统'
    } else {
      document.title = to.meta.title + ' - 移动购物商城'
    }
  }
  
  // 管理员路由特殊处理
  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    // 检查管理员登录状态
    const adminToken = localStorage.getItem('admin_token')
    const isAdmin = localStorage.getItem('is_admin') === 'true'
    const isSuperAdmin = localStorage.getItem('is_super_admin') === 'true'
    
    if (!adminToken) {
      // 未登录管理员，重定向到管理员登录页面
      next({ path: '/admin/login', query: { redirect: to.fullPath } })
      return
    }
    
    // 检查管理员权限
    if (to.meta.requiresSuperAdmin && !isSuperAdmin) {
      alert('您没有权限访问该页面')
      next({ path: '/admin/dashboard' })
      return
    } else if (to.meta.requiresAdmin && !isAdmin) {
      alert('您没有权限访问该页面')
      next({ path: '/admin/dashboard' })
      return
    }
  } else {
    // 普通用户路由处理
    // 检查是否需要登录
    const isAuthenticated = !!localStorage.getItem('token')
    
    if (to.meta.requiresAuth && !isAuthenticated) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
    
    // 检查是否需要游客状态
    if (to.meta.requiresGuest && isAuthenticated) {
      next({ name: 'Home' })
      return
    }
    
    // 检查是否需要管理员权限（针对混合路由）
    if (to.meta.requiresAdmin) {
      const userRole = localStorage.getItem('role')
      if (userRole !== 'admin') {
        next({ name: 'Home' })
        return
      }
    }
  }
  
  next()
})

export default router