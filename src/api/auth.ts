import request from '../utils/request'

export interface PreLoginRequest {
  username: string
  password: string
}

export interface LoginRequest {
  tenantCode: string
  username: string
  password: string
}

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

/** 预登录：校验用户名密码，返回可选租户列表 */
export function preLogin(params: PreLoginRequest) {
  return request.post('/api/auth/pre-login', params) as Promise<
    ApiResult<Record<string, unknown>[]>
  >
}

/** 登录：选择租户后携带 tenantCode 登录，返回 token 等 */
export function login(params: LoginRequest) {
  return request.post('/api/auth/login', params) as Promise<ApiResult<Record<string, unknown>>>
}

/** 退出登录 */
export function logout() {
  return request.post('/api/auth/logout') as Promise<ApiResult<unknown>>
}
