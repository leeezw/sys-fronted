<template>
  <div class="common-layout">
    <el-container>
      <el-aside :width="asideWidth" class="aside">
        <div class="aside-brand">
          <img src="../assets/hero.png" alt="logo" class="aside-logo" />
          <div v-show="!isCollapse" class="aside-tenant">{{ userStore.tenantName || '租户' }}</div>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical-demo"
          :collapse="isCollapse"
          background-color="#fff"
          text-color="#303133"
          active-text-color="#409EFF"
          router
          @open="handleOpen"
          @close="handleClose"
        >
          <template v-for="item in menuList" :key="item.id">
            <el-sub-menu v-if="item.children?.length" :index="'sub-' + item.id">
              <template #title>
                <el-icon v-if="menuIcon(item.icon)">
                  <component :is="menuIcon(item.icon)" />
                </el-icon>
                <span>{{ item.menuName }}</span>
              </template>
              <template v-for="child in item.children" :key="child.id">
                <el-sub-menu
                  v-if="child.children?.length"
                  :index="'sub-' + child.id"
                >
                  <template #title>
                    <el-icon v-if="menuIcon(child.icon)">
                      <component :is="menuIcon(child.icon)" />
                    </el-icon>
                    <span>{{ child.menuName }}</span>
                  </template>
                  <el-menu-item
                    v-for="sub in child.children"
                    :key="sub.id"
                    :index="sub.path || '/'"
                  >
                    <el-icon v-if="menuIcon(sub.icon)">
                      <component :is="menuIcon(sub.icon)" />
                    </el-icon>
                    <template #title>{{ sub.menuName }}</template>
                  </el-menu-item>
                </el-sub-menu>
                <el-menu-item v-else :index="child.path || '/'">
                  <el-icon v-if="menuIcon(child.icon)">
                    <component :is="menuIcon(child.icon)" />
                  </el-icon>
                  <template #title>{{ child.menuName }}</template>
                </el-menu-item>
              </template>
            </el-sub-menu>
            <el-menu-item v-else :index="item.path || '/'">
              <el-icon v-if="menuIcon(item.icon)">
                <component :is="menuIcon(item.icon)" />
              </el-icon>
              <template #title>{{ item.menuName }}</template>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="header">
          <el-tooltip :content="isCollapse ? '展开菜单' : '收起菜单'" placement="bottom">
            <el-button
              class="header-toggle-btn"
              :icon="isCollapse ? Expand : Fold"
              circle
              text
              @click="isCollapse = !isCollapse"
            />
          </el-tooltip>
          <span class="header-title" />
          <el-dropdown trigger="click" class="header-user" @command="handleLogout">
            <span class="header-user-trigger">
              <el-icon><User /></el-icon>
              <span>{{ userStore.nickname || userStore.userInfo?.username || '用户' }}</span>
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
              <el-icon><SwitchButton /></el-icon>
              退出
            </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
        <el-footer>Footer</el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useRouter } from 'vue-router'
import {
  HomeFilled,
  Document,
  Menu as IconMenu,
  Location,
  Setting,
  Fold,
  Expand,
  User,
  UserFilled,
  ArrowDown,
  SwitchButton,
  Lock,
  Grid,
  Connection,
  Share,
  Odometer,
  DataAnalysis,
  Postcard,
  Reading,
  Upload,
  EditPen,
  Tools,
  Files,
} from '@element-plus/icons-vue'
import type { Component } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import { getUserMenus, type SysMenu } from '../api/menu'
import { logout } from '../api/auth'
import { addRoutesFromMenus } from '../router'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const isCollapse = ref(false)
const menuList = ref<SysMenu[]>([])

const asideWidth = computed(() => (isCollapse.value ? '64px' : '200px'))
const activeMenu = computed(() => route.path)

async function handleLogout() {
  try {
    await logout()
  } catch {
    // 接口失败也继续前端退出
  } finally {
    userStore.clearUser()
    ElMessage.success('已退出登录')
    router.push('/login')
  }
}

const iconMap: Record<string, Component> = {
  HomeFilled,
  Home: HomeFilled,
  Document,
  Menu: IconMenu,
  IconMenu,
  Location,
  Setting,
  User,
  UserFilled,
  IconUser: User,
  IconSettings: Setting,
  Lock,
  IconLock: Lock,
  Grid,
  Connection,
  Share,
  Odometer,
  DataAnalysis,
  IconDashboard: DataAnalysis,
  Postcard,
  Reading,
  Upload,
  EditPen,
  Tools,
  IconBranch: Share,
  IconApps: Grid,
  Files,
  CodeOutlined: EditPen,
  SettingOutlined: Setting,
  IdcardOutlined: Postcard,
  BookOutlined: Reading,
  CloudUploadOutlined: Upload,
  FileTextOutlined: Document,
}

function menuIcon(name?: string): Component | null {
  if (!name) return null
  const key = name.replace(/^el-icon-/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase())
  return iconMap[key] ?? iconMap[name] ?? null
}

function handleOpen(_key: string, _keyPath: string[]) {}
function handleClose(_key: string, _keyPath: string[]) {}

function sortMenus(items: SysMenu[]): SysMenu[] {
  return [...items]
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((item) =>
      item.children?.length
        ? { ...item, children: sortMenus(item.children) }
        : item
    )
}

onMounted(async () => {
  try {
    const res = await getUserMenus()
    if (res.code === 200 && Array.isArray(res.data)) {
      const list = sortMenus(res.data)
      menuList.value = list
      addRoutesFromMenus(list)
    }
  } catch {
    menuList.value = []
  }
})
</script>

<style scoped>
.common-layout {
  height: 100vh;
}
.common-layout .el-container {
  height: 100%;
}
.aside {
  background: #fff;
  color: #303133;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  border-right: 1px solid #e6e6e6;
  transition: width 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}
.aside-brand {
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.aside-logo {
  width: 36px;
  height: 36px;
  object-fit: contain;
}
.aside-tenant {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  text-align: center;
  word-break: break-all;
  line-height: 1.3;
}
.aside :deep(.el-menu-vertical-demo) {
  border: none !important;
  flex: 1;
  overflow-y: auto;
  transition: width 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
/* 菜单内文字与图标淡入淡出，避免展开/收起时突兀 */
.aside :deep(.el-menu-item .el-icon),
.aside :deep(.el-menu-item span),
.aside :deep(.el-sub-menu__title .el-icon),
.aside :deep(.el-sub-menu__title > span) {
  transition: opacity 0.2s ease;
}
.aside :deep(.el-menu-item .el-icon),
.aside :deep(.el-sub-menu__title .el-icon) {
  flex-shrink: 0;
}
.aside :deep(.el-menu--collapse .el-menu-item span),
.aside :deep(.el-menu--collapse .el-sub-menu__title > span:not(.el-sub-menu__icon-arrow)),
.aside :deep(.el-menu--collapse .el-sub-menu .el-menu-item span) {
  opacity: 0;
  transition: opacity 0.18s ease;
}
.aside :deep(.el-menu-vertical-demo .el-menu-item),
.aside :deep(.el-menu-vertical-demo .el-sub-menu__title),
.aside :deep(.el-menu-vertical-demo .el-sub-menu .el-menu-item),
.aside :deep(.el-menu-vertical-demo .el-sub-menu .el-menu),
.aside :deep(.el-menu-vertical-demo > .el-menu-item),
.aside :deep(.el-menu-vertical-demo > .el-sub-menu > .el-sub-menu__title) {
  border: none !important;
  border-left: none !important;
  border-right: none !important;
  border-top: none !important;
  border-bottom: none !important;
  outline: none;
}
.aside :deep(.el-sub-menu .el-menu) {
  border: none !important;
}
.aside :deep(.el-sub-menu__icon-arrow) {
  margin-top: 0;
}
.aside :deep(.el-menu-item),
.aside :deep(.el-sub-menu__title) {
  border-radius: 8px;
  margin: 2px 8px;
  width: auto;
}
.aside :deep(.el-menu-item.is-active) {
  color: #fff !important;
  background: #409EFF !important;
  border-radius: 8px;
}
.aside :deep(.el-menu-item.is-active .el-icon) {
  color: #fff;
}
.aside :deep(.el-sub-menu .el-menu-item) {
  margin: 2px 8px;
  min-width: 0;
  border-radius: 6px;
}
.aside :deep(.el-sub-menu .el-menu-item.is-active) {
  border-radius: 6px;
}
.aside :deep(.el-menu--collapse) {
  width: 64px;
}
.aside :deep(.el-menu-vertical-demo:not(.el-menu--collapse)) {
  width: 200px;
}
.header {
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  gap: 8px;
}
.header-toggle-btn {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  padding: 0;
  font-size: 18px;
}
.header :deep(.header-toggle-btn),
.header :deep(.header-toggle-btn:hover),
.header :deep(.header-toggle-btn:focus),
.header :deep(.header-toggle-btn:active) {
  background-color: transparent !important;
  background: transparent !important;
  color: #606266 !important;
}
.header :deep(.header-toggle-btn:hover) {
  color: #303133 !important;
}
.header-title {
  flex: 1;
}
.header-user {
  flex-shrink: 0;
}
.header-user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  color: #303133;
  font-size: 14px;
}
.header-user-trigger:hover {
  color: #409EFF;
}
.el-main {
  background: #f0f2f5;
  padding: 10px;
  overflow: auto;
}
.el-footer {
  background: #fff;
  border-top: 1px solid #e6e6e6;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #909399;
}
</style>
