// 管理员后台路由配置
import { createRouter, createWebHistory } from 'vue-router'

// 导入组件
import AdminLogin from '../../views/admin/AdminLogin.vue'
import Dashboard from '../../views/admin/Dashboard.vue'
import ProductList from '../../views/admin/ProductList.vue'
import OrderList from '../../views/admin/OrderList.vue'
import UserList from '../../views/admin/UserList.vue'
import PromotionList from '../../views/admin/PromotionList.vue'
import CategoryList from '../../views/admin/CategoryList.vue'
import BrandList from '../../views/admin/BrandList.vue'
import AdminUserList from '../../views/admin/AdminUserList.vue'
import Settings from '../../views/admin/Settings.vue'

// 路由实例
const router = createRouter({
  history: createWebHistory('/admin'),
  routes: [
    // 管理员登录路由
    {
      path: '/login',
      name: 'AdminLogin',
      component: AdminLogin,
      meta: {
        title: '管理员登录',
        requiresAuth: false
      }
    },
    
    // 管理员后台首页
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: Dashboard,
      meta: {
        title: '仪表盘',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 商品管理路由
    {
      path: '/products',
      name: 'ProductList',
      component: ProductList,
      meta: {
        title: '商品列表',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/products/create',
      redirect: '/products',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/products/edit/:id',
      redirect: '/products',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/products/detail/:id',
      redirect: '/products',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 订单管理路由
    {
      path: '/orders',
      name: 'OrderList',
      component: OrderList,
      meta: {
        title: '订单列表',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/orders/detail/:id',
      redirect: '/orders',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/orders/statistics',
      redirect: '/orders',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 用户管理路由
    {
      path: '/users',
      name: 'UserList',
      component: UserList,
      meta: {
        title: '用户列表',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/users/detail/:id',
      redirect: '/users',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/admin-users',
      name: 'AdminUserList',
      component: AdminUserList,
      meta: {
        title: '管理员列表',
        requiresAuth: true,
        requiresSuperAdmin: true
      }
    },
    {
      path: '/admin-users/create',
      redirect: '/admin-users',
      meta: {
        requiresAuth: true,
        requiresSuperAdmin: true
      }
    },
    
    // 促销管理路由
    {
      path: '/promotions',
      name: 'PromotionList',
      component: PromotionList,
      meta: {
        title: '优惠券管理',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/promotions/create',
      redirect: '/promotions',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/promotions/activities',
      redirect: '/promotions',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/promotions/discounts',
      redirect: '/promotions',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 分类管理路由
    {
      path: '/categories',
      name: 'CategoryList',
      component: CategoryList,
      meta: {
        title: '分类管理',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 品牌管理路由
    {
      path: '/brands',
      name: 'BrandList',
      component: BrandList,
      meta: {
        title: '品牌管理',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 系统设置路由
    {
      path: '/settings',
      name: 'Settings',
      component: Settings,
      meta: {
        title: '系统设置',
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/settings/payment',
      redirect: '/settings',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/settings/shipping',
      redirect: '/settings',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/settings/security',
      redirect: '/settings',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/settings/notification',
      redirect: '/settings',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    
    // 未找到页面路由
    {
      path: '/:pathMatch(.*)*',
      redirect: '/dashboard',
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title + ' - 电商管理系统'
  } else {
    document.title = '电商管理系统'
  }
  
  // 获取本地存储的管理员token
  const adminToken = localStorage.getItem('admin_token')
  
  // 判断是否需要登录
  if (to.meta.requiresAuth) {
    if (!adminToken) {
      // 未登录，重定向到登录页面
      return next({ name: 'AdminLogin', query: { redirect: to.fullPath } })
    } else {
      // 已登录，检查是否为管理员
      const isAdmin = localStorage.getItem('is_admin') === 'true'
      const isSuperAdmin = localStorage.getItem('is_super_admin') === 'true'
      
      if (to.meta.requiresSuperAdmin && !isSuperAdmin) {
        // 需要超级管理员权限，但当前用户不是超级管理员
        alert('您没有权限访问该页面')
        return next({ name: 'Dashboard' })
      } else if (to.meta.requiresAdmin && !isAdmin) {
        // 需要管理员权限，但当前用户不是管理员
        alert('您没有权限访问该页面')
        return next({ name: 'Dashboard' })
      } else {
        // 权限验证通过
        next()
      }
    }
  } else {
    // 不需要登录
    if (adminToken && to.name === 'AdminLogin') {
      // 已登录但访问登录页面，重定向到首页
      next({ name: 'Dashboard' })
    } else {
      next()
    }
  }
})

export default router