import request from '../utils/request'

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

export interface SysDictItem {
  id?: number
  dictId?: number
  itemValue?: string
  itemLabel?: string
  itemColor?: string
  itemIcon?: string
  description?: string
  sortOrder?: number
  status?: number
  isDefault?: number
  createTime?: string
  updateTime?: string
  deleted?: number
  tenantId?: number
}

export interface SysDict {
  id?: number
  dictCode?: string
  dictName?: string
  description?: string
  status?: number
  sortOrder?: number
  createTime?: string
  updateTime?: string
  createBy?: number
  updateBy?: number
  deleted?: number
  tenantId?: number
  items?: SysDictItem[]
}

export interface PageResultSysDict {
  records: SysDict[]
  total: number
  current?: number
  size?: number
  pages?: number
}

export interface DictPageParams {
  page?: number
  size?: number
  keyword?: string
}

/** 字典分页列表（接口使用 page、size 参数） */
export function getDictPage(params: DictPageParams) {
  return request.get('/api/system/dict/page', { params }) as Promise<
    ApiResult<PageResultSysDict>
  >
}

/** 根据 ID 获取字典（含字典项，用于编辑/详情；若后端未提供则编辑使用行数据） */
export function getDictById(id: number) {
  return request.get(`/api/system/dict/${id}`) as Promise<ApiResult<SysDict>>
}

/** 新增字典 */
export function createDict(data: SysDict) {
  return request.post('/api/system/dict', data) as Promise<ApiResult<void>>
}

/** 更新字典 */
export function updateDict(data: SysDict) {
  return request.put('/api/system/dict', data) as Promise<ApiResult<void>>
}

/** 删除字典 */
export function deleteDict(id: number) {
  return request.delete(`/api/system/dict/${id}`) as Promise<ApiResult<void>>
}

/** 根据字典 ID 获取字典项列表 */
export function getDictItems(dictId: number) {
  return request.get(`/api/system/dict/${dictId}/items`) as Promise<ApiResult<SysDictItem[]>>
}

/** 根据字典编码获取字典项列表（前端按编码拉项用） */
export function getDictItemsByCode(dictCode: string) {
  return request.get(`/api/system/dict/items/${encodeURIComponent(dictCode)}`) as Promise<
    ApiResult<SysDictItem[]>
  >
}

/** 新增字典项 */
export function createDictItem(data: SysDictItem) {
  return request.post('/api/system/dict/item', data) as Promise<ApiResult<void>>
}

/** 更新字典项 */
export function updateDictItem(data: SysDictItem) {
  return request.put('/api/system/dict/item', data) as Promise<ApiResult<void>>
}

/** 删除字典项 */
export function deleteDictItem(id: number) {
  return request.delete(`/api/system/dict/item/${id}`) as Promise<ApiResult<void>>
}
