import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import { menuToRoutes } from './routes'

const LAYOUT_NAME = 'Layout'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: LAYOUT_NAME,
      component: () => import('../layout/MainLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('../views/Home.vue'),
        },
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/dashboard/index.vue'),
          meta: { title: '工作台' },
        },
        {
          path: 'admin/dashboard',
          name: 'AdminDashboard',
          component: () => import('../views/dashboard/index.vue'),
          meta: { title: '数据分析' },
        },
      ],
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/Login.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('../views/NotFound.vue'),
    },
  ],
})

/** 根据菜单动态注册路由（供 MainLayout 在拉取菜单后调用） */
export function addRoutesFromMenus(menus: import('../api/menu').SysMenu[]) {
  const children = menuToRoutes(menus)
  const layoutRoute = router.getRoutes().find((r) => r.name === LAYOUT_NAME)
  if (!layoutRoute) return
  for (const child of children) {
    const path = typeof child.path === 'string' ? child.path : ''
    const exists = layoutRoute.children?.some(
      (c) => (typeof c.path === 'string' ? c.path : '') === path
    )
    if (!exists && path) {
      router.addRoute(LAYOUT_NAME, child)
    }
  }
}

router.beforeEach((to) => {
  const userStore = useUserStore()

  if (to.meta.guestOnly && userStore.isLoggedIn) {
    return { path: '/' }
  }
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return { path: '/login' }
  }
})

export default router
