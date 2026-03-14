import request from '../utils/request'

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

export interface SysPermission {
  id?: number
  createTime?: string
  updateTime?: string
  createBy?: number
  updateBy?: number
  deleted?: number
  tenantId?: number
  permissionCode?: string
  permissionName?: string
  permissionType?: number
  parentId?: number
  path?: string
  component?: string
  icon?: string
  sortOrder?: number
  status?: number
  children?: SysPermission[]
}

/** 权限树 */
export function getPermissionTree() {
  return request.get('/api/system/permission/tree') as Promise<ApiResult<SysPermission[]>>
}

/** 根据 ID 获取权限 */
export function getPermissionById(id: number) {
  return request.get(`/api/system/permission/${id}`) as Promise<ApiResult<SysPermission>>
}

/** 新增权限 */
export function addPermission(data: SysPermission) {
  return request.post('/api/system/permission', data) as Promise<ApiResult<void>>
}

/** 更新权限 */
export function updatePermission(data: SysPermission) {
  return request.put('/api/system/permission', data) as Promise<ApiResult<void>>
}

/** 删除权限 */
export function deletePermission(id: number) {
  return request.delete(`/api/system/permission/${id}`) as Promise<ApiResult<void>>
}
