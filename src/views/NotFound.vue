<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="not-found">
    <p class="code">404</p>
    <p class="tip">页面不存在</p>
    <el-button type="primary" @click="goHome">返回首页</el-button>
  </div>
</template>

<style scoped>
.not-found {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.code {
  font-size: 72px;
  font-weight: 700;
  color: #909399;
  margin: 0;
}
.tip {
  font-size: 16px;
  color: #606266;
  margin: 0;
}
</style>
