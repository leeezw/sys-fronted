<template>
  <div class="page-placeholder">
    <el-card>
      <template #header><span>文件管理</span></template>
      <el-empty description="暂无内容" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'FileList' })
</script>

<style scoped>
.page-placeholder { padding: 16px; }
</style>
