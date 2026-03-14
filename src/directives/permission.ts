import type { Directive, DirectiveBinding } from 'vue'
import { useUserStore } from '@/stores/user'

/**
 * 权限码约定：与后端登录返回的 userInfo.permissions 一致，通常为 模块:资源:操作
 * 例如：system:user:query（查询）、system:user:add、system:user:edit、system:user:remove、system:user:detail
 */

/**
 * 判断当前用户是否拥有指定权限（支持任一）
 * @param perm 权限码，如 'system:user:edit'，或权限码数组（有任一即可）
 */
export function hasPermi(perm: string | string[]): boolean {
  const store = useUserStore()
  if (Array.isArray(perm)) {
    return perm.length === 0 ? true : perm.some((p) => store.hasPermission(p))
  }
  return store.hasPermission(perm)
}

/**
 * 指令 v-hasPermi：无权限时移除该 DOM 节点（不渲染按钮/链接）
 * 用法：v-hasPermi="'system:user:edit'" 或 v-hasPermi="['system:user:edit', 'system:user:add']"
 * 数组表示拥有任一权限即显示。后端需在登录接口的 userInfo.permissions 中返回权限列表。
 */
export const hasPermiDirective: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string | string[]>) {
    const value = binding.value
    if (value == null || value === '') return
    const has = hasPermi(value)
    if (!has) {
      el.parentNode?.removeChild(el)
    }
  },
}
