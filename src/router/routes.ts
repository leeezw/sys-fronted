import type { RouteRecordRaw } from 'vue-router'
import type { SysMenu } from '../api/menu'

/** 使用 Vite glob 收集 views 下所有页面，便于根据后端 component 字段解析 */
const viewModules = import.meta.glob('../views/**/*.vue')

/**
 * 将后端返回的 component 字符串转为路由组件 loader
 * 例如: "dashboard/index" -> ../views/dashboard/index.vue
 * "Layout" 且 path 含 dashboard -> 使用 dashboard 页面
 */
function getViewComponent(component?: string, routePath?: string) {
  if (!component) return undefined
  if (component === 'Layout' && routePath?.includes('dashboard')) {
    return viewModules['../views/dashboard/index.vue']
  }
  const path = component.startsWith('views/')
    ? `../${component}.vue`
    : `../views/${component}.vue`
  return viewModules[path]
}

/**
 * 从菜单树中收集所有带 path 的叶子节点，生成路由配置（用于动态添加）
 */
export function menuToRoutes(menus: SysMenu[], parentPath = ''): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = []
  for (const menu of menus) {
    const path = menu.path?.trim() || ''
    if (!path) {
      if (menu.children?.length) {
        routes.push(...menuToRoutes(menu.children, parentPath))
      }
      continue
    }
    const fullPath = path.startsWith('/') ? path : `${parentPath}/${path}`.replace(/\/+/g, '/')
    if (menu.children?.length) {
      routes.push(...menuToRoutes(menu.children, fullPath))
    } else {
      const loader = getViewComponent(menu.component, fullPath)
      if (loader) {
        routes.push({
          path: fullPath.replace(/^\//, ''),
          name: `Menu_${menu.id}`,
          component: loader as () => Promise<unknown>,
          meta: { title: menu.menuName },
        })
      }
    }
  }
  return routes
}

export { viewModules, getViewComponent }
