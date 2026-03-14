import request from '../utils/request'

export interface SysMenu {
  id?: number
  menuName?: string
  parentId?: number
  path?: string
  component?: string
  icon?: string
  sortOrder?: number
  visible?: number
  status?: number
  children?: SysMenu[]
  createTime?: string
  updateTime?: string
  createBy?: number
  updateBy?: number
  deleted?: number
  tenantId?: number
}

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

/** 获取当前用户菜单（树形） */
export function getUserMenus() {
  return request.get('/api/system/menu/user-menus') as Promise<ApiResult<SysMenu[]>>
}

/** 菜单树（管理用） */
export function getMenuTree() {
  return request.get('/api/system/menu/tree') as Promise<ApiResult<SysMenu[]>>
}

/** 根据 ID 获取菜单 */
export function getMenuById(id: number) {
  return request.get(`/api/system/menu/${id}`) as Promise<ApiResult<SysMenu>>
}

/** 新增菜单 */
export function saveMenu(data: SysMenu) {
  return request.post('/api/system/menu/save', data) as Promise<ApiResult<void>>
}

/** 更新菜单 */
export function updateMenu(data: SysMenu) {
  return request.put('/api/system/menu/update', data) as Promise<ApiResult<void>>
}

/** 删除菜单 */
export function deleteMenu(id: number) {
  return request.delete(`/api/system/menu/delete/${id}`) as Promise<ApiResult<void>>
}
