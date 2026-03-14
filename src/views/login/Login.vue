<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  User,
  Lock,
  Monitor,
  Iphone,
  House,
  ChatDotRound,
  Document,
  Loading,
  ArrowRight,
} from '@element-plus/icons-vue'
import loginLeft from '../../assets/login-left.png'
import { preLogin, login } from '../../api/auth'
import { useUserStore, type UserInfo } from '../../stores/user'

const router = useRouter()
const userStore = useUserStore()
const username = ref('')
const password = ref('')

type Step = 'form' | 'tenant'
const step = ref<Step>('form')
const tenantList = ref<Record<string, unknown>[]>([])
const loadingPre = ref(false)
const loadingLogin = ref(false)

const tenantItems = computed(() =>
  tenantList.value.map((item) => ({
    code: (item.tenantCode ?? item.code ?? '') as string,
    name: (item.tenantName ?? item.name ?? item.tenantCode ?? item.code ?? '未知租户') as string,
  }))
)

async function handlePreLogin() {
  const u = username.value.trim()
  const p = password.value
  if (!u || !p) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  loadingPre.value = true
  try {
    const res = await preLogin({ username: u, password: p })
    if (res.code !== 200) {
      ElMessage.error(res.message || '预登录失败')
      return
    }
    const list = Array.isArray(res.data) ? res.data : []
    if (list.length === 0) {
      ElMessage.warning('暂无可用租户')
      return
    }
    tenantList.value = list
    step.value = 'tenant'
  } catch {
    // 错误已在 request 拦截器里提示
  } finally {
    loadingPre.value = false
  }
}

async function handleSelectTenant(tenant: { code: string; name: string }) {
  const u = username.value.trim()
  const p = password.value
  loadingLogin.value = true
  try {
    const res = await login({ tenantCode: tenant.code, username: u, password: p })
    if (res.code !== 200) {
      ElMessage.error(res.message || '登录失败')
      return
    }
    const data = res.data as unknown as Record<string, unknown>
    const token = (data.token ?? data.accessToken ?? data.access_token) as string | undefined
    const info = data.userInfo as UserInfo | undefined
    if (info && token) {
      userStore.setUser({ ...info, token, tenantName: tenant.name }, token)
    } else if (token) {
      userStore.setUser(
        { userId: 0, tenantId: 0, deptId: 0, username: '', nickname: '', roles: [], permissions: [], token },
        token
      )
    } else if (data && typeof data === 'object') {
      localStorage.setItem('token', JSON.stringify(data))
    }
    ElMessage.success('登录成功')
    router.push('/')
  } catch {
    // 错误已在 request 拦截器里提示
  } finally {
    loadingLogin.value = false
  }
}

function backToForm() {
  step.value = 'form'
}
</script>

<template>
  <div class="login-page">
    <!-- 背景渐变 + 网格 -->
    <div class="page-bg" />

    <!-- 左上角 Logo -->
    <div class="logo-wrap">
      <div class="logo-text">
        <div class="logo-title">水源水丝沐空间</div>
      </div>
    </div>

    <!-- 中央卡片 -->
    <div class="card">
      <!-- 左侧 60%：插画 -->
      <div class="card-left">
        <img
          :src="loginLeft"
          alt="让门店增长更轻松"
          class="left-bg-img"
        />
      </div>

      <!-- 右侧 40%：登录表单 / 租户选择 -->
      <div class="card-right">
        <Transition name="step" mode="out-in">
          <div
            :key="step"
            :class="['step-panel', step === 'tenant' && 'step-panel-tenant']"
          >
            <!-- 阶段一：账号密码 -->
            <template v-if="step === 'form'">
              <div class="form-header">
                <span class="form-title">用户登录</span>
              </div>
              <el-form class="login-form" label-position="top" @submit.prevent="handlePreLogin">
                <el-form-item>
                  <el-input
                    v-model="username"
                    placeholder="水源水丝沐空间"
                    size="large"
                    class="input-with-icon"
                  >
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item>
                  <el-input
                    v-model="password"
                    type="password"
                    placeholder="请输入密码"
                    size="large"
                    class="input-with-icon"
                    show-password
                  >
                    <template #prefix>
                      <el-icon><Lock /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <div class="forgot-wrap">
                  <a href="#" class="forgot-link">忘记密码?</a>
                </div>
                <el-form-item>
                  <el-button
                    type="primary"
                    size="large"
                    class="login-btn"
                    style="width: 100%"
                    :loading="loadingPre"
                    @click="handlePreLogin"
                  >
                    登录
                  </el-button>
                </el-form-item>
              </el-form>
            </template>

            <!-- 阶段二：选择租户 -->
            <template v-else>
              <div class="form-header">
                <span class="form-title">选择租户</span>
                <el-button text type="primary" size="small" @click="backToForm">返回</el-button>
              </div>
              <p class="tenant-tip">请选择要登录的租户</p>
              <div class="tenant-list">
                <div
                  v-for="item in tenantItems"
                  :key="item.code"
                  class="tenant-item"
                  @click="handleSelectTenant(item)"
                >
                  <span class="tenant-name">{{ item.name }}</span>
                  <el-icon v-if="loadingLogin" class="tenant-loading"><Loading /></el-icon>
                  <el-icon v-else class="tenant-arrow"><ArrowRight /></el-icon>
                </div>
              </div>
            </template>
          </div>
        </Transition>

        <div v-show="step === 'form'" class="footer-links">
          <a href="#">商家版下载</a>
          <span class="divider">|</span>
          <a href="#">大客户下载</a>
          <span class="divider">|</span>
          <a href="#">客户端下载</a>
          <el-icon class="client-icon"><Monitor /></el-icon>
        </div>
      </div>
    </div>

    <!-- 右侧悬浮菜单 -->
    <div class="float-menu">
      <div class="float-item">
        <el-icon :size="20"><Iphone /></el-icon>
        <span>移动收银</span>
      </div>
      <div class="float-item">
        <el-icon :size="20"><House /></el-icon>
        <span>官网首页</span>
      </div>
      <div class="float-item">
        <el-icon :size="20"><ChatDotRound /></el-icon>
        <span>咨询建议</span>
      </div>
      <div class="float-item">
        <el-icon :size="20"><Document /></el-icon>
        <span>申请试用</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-x: hidden;
}

.page-bg {
  position: fixed;
  inset: 0;
  background: linear-gradient(to right, hsl(210, 50%, 95%), hsl(330, 50%, 95%));
  z-index: 0;
}
.page-bg::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px);
  background-size: 24px 24px;
  pointer-events: none;
}

.logo-wrap {
  position: fixed;
  top: 28px;
  left: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 10;
}

.logo-text { line-height: 1.35; }
.logo-title {
  font-size: 18px;
  font-weight: 600;
  color: #2C3E50;
}
.logo-sub {
  font-size: 12px;
  color: #606266;
  margin-top: 2px;
}

.card {
  position: relative;
  z-index: 1;
  width: 78%;
  max-width: 1120px;
  min-height: 560px;
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e4e7ed;
  display: flex;
  overflow: hidden;
}

.card-left {
  width: 60%;
  position: relative;
  overflow: hidden;
  background: #fff;
}
.left-bg-img {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.card-right {
  width: 40%;
  padding: 48px 44px;
  background: #fff;
  display: flex;
  flex-direction: column;
  position: relative;
}

.step-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.step-panel-tenant {
  justify-content: flex-start;
}
.tenant-tip {
  color: #606266;
  font-size: 14px;
  margin: 0 0 20px;
}
.tenant-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.tenant-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border: 1px solid #DCDFE6;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.tenant-item:hover {
  border-color: #409EFF;
  background: rgba(64, 158, 255, 0.04);
}
.tenant-name {
  font-size: 15px;
  color: #303133;
}
.tenant-arrow {
  color: #409EFF;
  font-size: 16px;
}
.tenant-loading {
  color: #409EFF;
}

/* 阶段切换动画 */
.step-enter-active,
.step-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.step-enter-from {
  opacity: 0;
  transform: translateX(16px);
}
.step-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}
.step-leave-active {
  position: absolute;
  left: 48px;
  right: 48px;
  top: 48px;
  bottom: 0;
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}
.form-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.login-form :deep(.el-input__wrapper) {
  border-radius: 8px;
  border: 1px solid #DCDFE6;
  box-shadow: none;
}
.login-form :deep(.el-input__wrapper:hover),
.login-form :deep(.el-input__wrapper.is-focus) {
  border-color: #409EFF;
  box-shadow: none;
}
.login-form :deep(.el-input__inner::placeholder) {
  color: #A8A8A8;
}
.forgot-wrap {
  text-align: right;
  margin: -8px 0 20px;
}
.forgot-link {
  font-size: 13px;
  color: #409EFF;
  text-decoration: none;
}
.forgot-link:hover { text-decoration: underline; }

.login-btn {
  height: 44px;
  font-size: 16px;
  border-radius: 8px;
}

.footer-links {
  margin-top: auto;
  padding-top: 24px;
  text-align: center;
  font-size: 13px;
  color: #606266;
}
.footer-links a {
  color: #606266;
  text-decoration: none;
}
.footer-links a:hover { color: #409EFF; }
.divider {
  margin: 0 12px;
  color: #DCDFE6;
}
.client-icon {
  margin-left: 4px;
  vertical-align: -2px;
}

.float-menu {
  position: fixed;
  right: 24px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #fff;
  padding: 12px 10px;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}
.float-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  color: #409EFF;
  font-size: 12px;
  cursor: pointer;
  border-radius: 8px;
}
.float-item:hover {
  background: rgba(64, 158, 255, 0.08);
}
</style>
