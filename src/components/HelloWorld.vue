<script setup lang="ts">
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

const inputVal = ref('')
const loading = ref(false)

function handleClick() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1500)
}
</script>

<template>
  <div class="hello-world">
    <h2>Element Plus 组件示例</h2>

    <el-space wrap :size="16">
      <el-button type="primary" :loading="loading" @click="handleClick">
        主要按钮
      </el-button>
      <el-button type="success">成功按钮</el-button>
      <el-button type="warning">警告按钮</el-button>
      <el-button type="danger">危险按钮</el-button>
    </el-space>

    <el-input
      v-model="inputVal"
      placeholder="请输入内容"
      clearable
      style="max-width: 320px; margin-top: 16px;"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <el-card class="demo-card" shadow="hover">
      <template #header>
        <span>卡片标题</span>
      </template>
      <p>这是一段卡片内容，可以放置任意内容。</p>
      <el-tag type="info">标签</el-tag>
      <el-tag type="success" style="margin-left: 8px">成功</el-tag>
    </el-card>

    <el-table :data="[{ id: 1, name: '张三', role: '管理员' }, { id: 2, name: '李四', role: '用户' }]" stripe style="width: 100%; max-width: 480px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="姓名" />
      <el-table-column prop="role" label="角色" />
    </el-table>
  </div>
</template>

<style scoped>
.hello-world {
  padding: 24px;
  max-width: 640px;
  margin: 0 auto;
}

.hello-world h2 {
  margin: 0 0 20px;
  font-size: 20px;
}

.demo-card {
  margin-top: 16px;
  margin-bottom: 16px;
}
</style>
