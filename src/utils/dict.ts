import { ref, onMounted } from 'vue'
import { getDictItemsByCode } from '@/api/dict'
import type { SysDictItem } from '@/api/dict'

export interface DictOption {
  value: number | string
  label: string
}

const dictCache = new Map<string, DictOption[]>()

/** 状态字典：正常/停用，字典编码建议为 sys_status，项 itemValue 0/1 */
const STATUS_FALLBACK: DictOption[] = [
  { value: 0, label: '停用' },
  { value: 1, label: '正常' },
]

function parseItemValue(v: string | undefined): number | string {
  if (v === undefined || v === '') return v ?? ''
  const n = Number(v)
  return Number.isNaN(n) ? v : n
}

/**
 * 按字典编码获取下拉选项，用于 el-select / el-radio 等
 * @param dictCode 字典编码，如 sys_status
 * @param fallback 接口失败或无数据时的默认选项
 */
export function useDictOptions(
  dictCode: string,
  fallback: DictOption[] = STATUS_FALLBACK
) {
  const options = ref<DictOption[]>(dictCache.get(dictCode) ?? fallback)

  onMounted(() => {
    if (dictCache.has(dictCode)) {
      options.value = dictCache.get(dictCode)!
      return
    }
    getDictItemsByCode(dictCode)
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : []
        if (list.length > 0) {
          const opts: DictOption[] = list.map((item: SysDictItem) => ({
            value: parseItemValue(item.itemValue),
            label: item.itemLabel ?? item.itemValue ?? '',
          }))
          dictCache.set(dictCode, opts)
          options.value = opts
        }
      })
      .catch(() => {})
  })

  return options
}
