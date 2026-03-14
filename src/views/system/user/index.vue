<template>
  <div class="user-page">
    <el-card class="box-card" shadow="never">
      <template #header>
        <el-form ref="formRef" inline :model="form" label-width="72px" class="search-form">
          <el-form-item label="用户名">
            <el-input
              v-model="form.username"
              placeholder="请输入"
              clearable
              style="width: 160px"
              @keyup.enter="onSearch"
            />
          </el-form-item>
          <el-form-item label="昵称">
            <el-input
              v-model="form.nickname"
              placeholder="请输入"
              clearable
              style="width: 160px"
              @keyup.enter="onSearch"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.status" placeholder="全部" clearable style="width: 100px">
              <el-option label="正常" :value="1" />
              <el-option label="停用" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button v-hasPermi="'system:user:query'" type="primary" @click="onSearch">搜索</el-button>
            <el-button v-hasPermi="'system:user:query'" @click="onReset">重置</el-button>
          </el-form-item>
        </el-form>
      </template>

      <el-table
        v-loading="loading"
        :data="tableData"
        class="data-table uniform-columns"
        size="default"
      >
        <el-table-column prop="id" label="ID" align="center" />
        <el-table-column label="头像" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.avatar"
              class="avatar-img"
              :src="row.avatar"
              fit="cover"
            />
            <span v-else class="text-placeholder">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" show-overflow-tooltip />
        <el-table-column prop="nickname" label="昵称" show-overflow-tooltip />
        <el-table-column prop="deptName" label="部门" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" show-overflow-tooltip />
        <el-table-column prop="email" label="邮箱" show-overflow-tooltip />
        <el-table-column label="状态" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip />
        <el-table-column label="操作" fixed="right" align="center" class-name="op-column">
          <template #default="{ row }">
            <div class="op-cell">
              <el-button v-hasPermi="'system:user:edit'" type="primary" link size="small" @click="onEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'system:user:detail'" type="primary" link size="small" @click="onDetail(row)">详情</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          :current-page="pagination.pageNum"
          :page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="onSizeChange"
          @current-change="onPageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="editVisible" title="编辑" width="600px" destroy-on-close>
      <div class="dialog-placeholder">编辑表单区域</div>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button v-hasPermi="'system:user:edit'" type="primary" @click="editVisible = false">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getUsersPage } from '@/api/user'
import type { SysUser } from '@/api/user'

defineOptions({ name: 'SystemUser' })

const loading = ref(false)
const formRef = ref<InstanceType<typeof import('element-plus').ElForm>>()
const editVisible = ref(false)
const tableData = ref<SysUser[]>([])

const form = reactive({
  username: '',
  nickname: '',
  status: undefined as number | undefined,
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
})

function loadList() {
  loading.value = true
  getUsersPage({
    pageNum: pagination.pageNum,
    pageSize: pagination.pageSize,
    username: form.username || undefined,
    nickname: form.nickname || undefined,
    status: form.status,
  })
    .then((res) => {
      if (res?.data) {
        tableData.value = res.data.records ?? []
        pagination.total = res.data.total ?? 0
      }
    })
    .finally(() => {
      loading.value = false
    })
}

function onSearch() {
  pagination.pageNum = 1
  loadList()
}

function onReset() {
  formRef.value?.resetFields()
  form.username = ''
  form.nickname = ''
  form.status = undefined
  pagination.pageNum = 1
  loadList()
}

function onEdit(_row: SysUser) {
  editVisible.value = true
}

function onDetail(_row: SysUser) {}

function onSizeChange(size: number) {
  pagination.pageSize = size
  pagination.pageNum = 1
  loadList()
}

function onPageChange(page: number) {
  pagination.pageNum = page
  loadList()
}

onMounted(() => {
  loadList()
})
</script>

<style scoped lang="scss">
.user-page {
  padding: 0;
}
.box-card {
  :deep(.el-card__header) {
    padding: 10px 12px;
  }
  :deep(.el-card__body) {
    padding: 12px;
  }
}
.search-form {
  :deep(.el-form-item) {
    margin-bottom: 0;
    margin-right: 16px;
  }
}

.data-table {
  width: 100%;
  :deep(.el-table__header th) {
    color: #303133;
    font-size: 13px;
    font-weight: 600;
  }
  :deep(.el-table__body td) {
    color: #303133;
    font-size: 13px;
  }
  :deep(.cell) {
    color: #303133;
  }
}
/* 列宽均匀分布，随屏幕自适应 */
.uniform-columns :deep(.el-table__inner-wrapper .el-table__header-wrapper table),
.uniform-columns :deep(.el-table__inner-wrapper .el-table__body-wrapper table) {
  table-layout: fixed;
  width: 100%;
}
.uniform-columns :deep(.el-table__inner-wrapper .el-table__header-wrapper table col),
.uniform-columns :deep(.el-table__inner-wrapper .el-table__body-wrapper table col) {
  width: 10%;
}
.uniform-columns :deep(.el-table__fixed-right .el-table__fixed-body-wrapper table col) {
  width: 100%;
}
.avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  display: inline-block;
  vertical-align: middle;
}
.text-placeholder {
  color: #909399;
  font-size: 13px;
}
.op-column :deep(.cell) {
  padding: 4px 8px;
}
.op-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: nowrap;
}
.op-cell .el-button {
  padding: 0 4px;
  margin: 0;
  min-height: auto;
  font-size: 13px;
}
.pagination-wrap {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
.dialog-placeholder {
  min-height: 80px;
  color: #909399;
  font-size: 13px;
}
</style>
