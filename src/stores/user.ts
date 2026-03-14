import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'

export interface UserInfo {
  userId: number
  tenantId: number
  deptId: number
  username: string
  nickname: string
  avatar?: string
  roles: string[]
  permissions: string[]
  loginTime?: number
  expireTime?: number | null
  token?: string
  /** 当前登录的租户名称（选择租户时写入） */
  tenantName?: string
}

function loadStored<T>(key: string, parse = true): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return parse ? (JSON.parse(raw) as T) : (raw as T)
  } catch {
    return null
  }
}

function saveStorage(key: string, value: unknown) {
  if (value == null) {
    localStorage.removeItem(key)
    return
  }
  localStorage.setItem(
    key,
    typeof value === 'string' ? value : JSON.stringify(value)
  )
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(loadStored<string>(TOKEN_KEY, false))
  const userInfo = ref<UserInfo | null>(loadStored<UserInfo>(USER_INFO_KEY))

  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  const nickname = computed(() => userInfo.value?.nickname ?? userInfo.value?.username ?? '')
  const avatar = computed(() => userInfo.value?.avatar ?? '')
  const tenantName = computed(() => userInfo.value?.tenantName ?? '')
  const permissions = computed(() => userInfo.value?.permissions ?? [])

  /** 是否有某权限（支持 system:user 或 system:user:query 等前缀匹配） */
  function hasPermission(permission: string): boolean {
    const list = userInfo.value?.permissions ?? []
    if (list.includes(permission)) return true
    return list.some((p) => p.startsWith(permission + ':') || permission.startsWith(p + ':'))
  }

  function setUser(info: UserInfo, newToken?: string) {
    const t = newToken ?? info.token ?? null
    if (t) {
      token.value = t
      saveStorage(TOKEN_KEY, t)
    }
    userInfo.value = info
    saveStorage(USER_INFO_KEY, info)
  }

  function clearUser() {
    token.value = null
    userInfo.value = null
    saveStorage(TOKEN_KEY, null)
    saveStorage(USER_INFO_KEY, null)
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    nickname,
    avatar,
    tenantName,
    permissions,
    hasPermission,
    setUser,
    clearUser,
  }
})
