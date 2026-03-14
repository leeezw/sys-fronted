import request from '../utils/request'

export interface SysMenu {
  id: number
  menuName: string
  parentId: number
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
