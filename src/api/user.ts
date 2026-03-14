import request from '../utils/request'

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

export interface RoleInfo {
  id?: number
  roleCode?: string
  roleName?: string
}

export interface PostInfo {
  id?: number
  postCode?: string
  postName?: string
}

export interface SysUser {
  id?: number
  createTime?: string
  updateTime?: string
  createBy?: number
  updateBy?: number
  deleted?: number
  tenantId?: number
  username?: string
  password?: string
  nickname?: string
  avatar?: string
  email?: string
  phone?: string
  deptId?: number
  status?: number
  deptName?: string
  roles?: RoleInfo[]
  posts?: PostInfo[]
}

export interface PageResultSysUser {
  records: SysUser[]
  total: number
  current: number
  size: number
  pages: number
}

export interface UserPageParams {
  pageNum?: number
  pageSize?: number
  username?: string
  nickname?: string
  status?: number
  deptId?: number
}

/** 用户分页列表 */
export function getUsersPage(params: UserPageParams) {
  return request.get('/api/system/user/page', { params }) as Promise<
    ApiResult<PageResultSysUser>
  >
}

/** 根据 ID 获取用户 */
export function getUserById(id: number) {
  return request.get(`/api/system/user/${id}`) as Promise<ApiResult<SysUser>>
}

/** 新增用户 */
export function addUser(data: SysUser) {
  return request.post('/api/system/user', data) as Promise<ApiResult<Record<string, unknown>>>
}

/** 更新用户 */
export function updateUser(data: SysUser) {
  return request.put('/api/system/user', data) as Promise<ApiResult<void>>
}

/** 删除用户 */
export function deleteUser(id: number) {
  return request.delete(`/api/system/user/${id}`) as Promise<ApiResult<void>>
}

/** 批量更新用户状态（禁用/启用） */
export function batchUpdateUserStatus(ids: number[], status: number) {
  return request.put('/api/system/user/batch-status', { ids, status }) as Promise<ApiResult<void>>
}
