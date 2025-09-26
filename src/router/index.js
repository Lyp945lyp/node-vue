import { createRouter, createWebHistory } from 'vue-router'
import UsersView from '../components/UsersView.vue'
import ProductsView from '../components/ProductsView.vue'

const routes = [
  {
    path: '/',
    redirect: '/users'
  },
  {
    path: '/users',
    name: 'Users',
    component: UsersView
  },
  {
    path: '/products',
    name: 'Products',
    component: ProductsView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router