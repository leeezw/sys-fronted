import request from '../utils/request'

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
  timestamp?: number
}

/** 获取门店总数（可后续对接真实接口） */
export async function getStoreCount(): Promise<number> {
  try {
    const res = await request.get('/api/store/count') as ApiResult<number>
    if (res?.code === 200 && typeof res.data === 'number') return res.data
    return 0
  } catch {
    return 0
  }
}
