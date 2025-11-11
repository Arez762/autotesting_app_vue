import { h, resolveComponent } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'

import DefaultLayout from '@/layouts/DefaultLayout'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: DefaultLayout,
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () =>
          import('@/views/dashboard/Dashboard.vue'),
      },
      {
        path: '/user/manageUser',
        name: 'Manage Akun',
        component: () => import('@/views/user/manageUser.vue'),
      },
      {
        path: '/news/manageNews',
        name: 'Manage News',
        component: () => import('@/views/news/manageNews.vue'),
      },
      {
        path: '/news/category',
        name: 'Category',
        component: () => import('@/views/news/category.vue'),
      },
      {
        path: '/user/settingAkun',
        name: 'Setting Akun',
        component: () => import('@/views/user/settingAkun.vue'),
      },
    ],
  },
  {
    path: '/pages/login',
    name: 'Login',
    component: () => import('@/views/pages/Login.vue'),
  },
  {
    path: '/pages/register',
    name: 'Register',
    component: () => import('@/views/pages/Register.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/pages/Page404.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// 🔒 Router Guard: cek login
router.beforeEach((to, from, next) => {
  const user = localStorage.getItem('user')
  if (!user && to.path !== '/pages/login' && to.path !== '/pages/register') {
    next('/pages/login')
  } else {
    next()
  }
})

export default router
