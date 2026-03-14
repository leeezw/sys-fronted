import request from '../utils/request'

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

export interface SysRole {
  id?: number
  createTime?: string
  updateTime?: string
  createBy?: number
  updateBy?: number
  deleted?: number
  tenantId?: number
  roleCode?: string
  roleName?: string
  description?: string
  sortOrder?: number
  status?: number
  dataScope?: number
}

export interface PageResultSysRole {
  records: SysRole[]
  total: number
  current: number
  size: number
  pages: number
}

export interface RolePageParams {
  pageNum?: number
  pageSize?: number
  roleName?: string
  status?: number
}

/** 角色分页列表 */
export function getRolesPage(params: RolePageParams) {
  return request.get('/api/system/role/page', { params }) as Promise<
    ApiResult<PageResultSysRole>
  >
}

/** 根据 ID 获取角色 */
export function getRoleById(id: number) {
  return request.get(`/api/system/role/${id}`) as Promise<ApiResult<SysRole>>
}

/** 新增角色 */
export function addRole(data: SysRole) {
  return request.post('/api/system/role', data) as Promise<ApiResult<void>>
}

/** 更新角色 */
export function updateRole(data: SysRole) {
  return request.put('/api/system/role', data) as Promise<ApiResult<void>>
}

/** 删除角色 */
export function deleteRole(id: number) {
  return request.delete(`/api/system/role/${id}`) as Promise<ApiResult<void>>
}
