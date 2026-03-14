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
