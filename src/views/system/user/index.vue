<template>
  <div class="user-page">
    <el-card class="box-card" shadow="never">
      <template #header>
        <div class="header-row">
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
          <el-button v-hasPermi="'system:user:add'" type="primary" @click="onAdd">新增</el-button>
        </div>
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
        <el-table-column label="操作" fixed="right" align="center" class-name="op-column" width="200">
          <template #default="{ row }">
            <div class="op-cell">
              <el-button v-hasPermi="'system:user:edit'" type="primary" link size="small" @click="onEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'system:user:detail'" type="primary" link size="small" @click="onDetail(row)">详情</el-button>
              <el-button
                v-hasPermi="'system:user:edit'"
                type="primary"
                link
                size="small"
                @click="onToggleStatus(row)"
              >
                {{ row.status === 1 ? '停用' : '启用' }}
              </el-button>
              <el-button v-hasPermi="'system:user:remove'" type="danger" link size="small" @click="onDelete(row)">删除</el-button>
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

    <!-- 新增/编辑 -->
    <el-dialog
      v-model="formVisible"
      :title="formMode === 'add' ? '新增用户' : '编辑用户'"
      width="520px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form
        ref="formDialogRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
        v-loading="formLoading"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" placeholder="请输入用户名" :disabled="formMode === 'edit'" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item v-if="formMode === 'add'" label="密码" prop="password">
          <el-input v-model="formData.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item v-else label="密码" prop="password">
          <el-input v-model="formData.password" type="password" placeholder="不修改请留空" show-password />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="onSubmitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情 -->
    <el-dialog v-model="detailVisible" title="用户详情" width="520px" destroy-on-close>
      <el-descriptions v-if="detailUser" :column="1" border size="small">
        <el-descriptions-item label="用户名">{{ detailUser.username ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ detailUser.nickname ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailUser.deptName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ detailUser.phone ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ detailUser.email ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailUser.status === 1 ? 'success' : 'info'" size="small">
            {{ detailUser.status === 1 ? '正常' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailUser.createTime ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailUser.updateTime ?? '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getUsersPage,
  getUserById,
  addUser,
  updateUser,
  deleteUser,
  batchUpdateUserStatus,
} from '@/api/user'
import type { SysUser } from '@/api/user'

defineOptions({ name: 'SystemUser' })

const loading = ref(false)
const formRef = ref<InstanceType<typeof import('element-plus').ElForm>>()
const formDialogRef = ref<FormInstance>()
const formVisible = ref(false)
const formMode = ref<'add' | 'edit'>('add')
const formLoading = ref(false)
const submitLoading = ref(false)
const detailVisible = ref(false)
const detailUser = ref<SysUser | null>(null)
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

const formData = reactive({
  id: undefined as number | undefined,
  username: '',
  nickname: '',
  password: '',
  phone: '',
  email: '',
  status: 1 as number,
})

const formRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  password: [{ min: 6, message: '密码至少6位', trigger: 'blur' }],
}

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

function resetForm() {
  formData.id = undefined
  formData.username = ''
  formData.nickname = ''
  formData.password = ''
  formData.phone = ''
  formData.email = ''
  formData.status = 1
  formDialogRef.value?.clearValidate()
}

function onAdd() {
  formMode.value = 'add'
  resetForm()
  formVisible.value = true
}

function onEdit(row: SysUser) {
  formMode.value = 'edit'
  resetForm()
  formVisible.value = true
  formLoading.value = true
  getUserById(row.id!)
    .then((res) => {
      if (res?.data) {
        const d = res.data
        formData.id = d.id
        formData.username = d.username ?? ''
        formData.nickname = d.nickname ?? ''
        formData.password = ''
        formData.phone = d.phone ?? ''
        formData.email = d.email ?? ''
        formData.status = d.status ?? 1
      }
    })
    .finally(() => {
      formLoading.value = false
    })
}

function onSubmitForm() {
  if (formMode.value === 'add' && !formData.password?.trim()) {
    ElMessage.warning('请输入密码')
    return
  }
  if (formMode.value === 'add' && formData.password.length < 6) {
    ElMessage.warning('密码至少6位')
    return
  }
  formDialogRef.value?.validate((valid) => {
    if (!valid) return
    submitLoading.value = true
    const payload: SysUser = {
      username: formData.username,
      nickname: formData.nickname,
      phone: formData.phone || undefined,
      email: formData.email || undefined,
      status: formData.status,
    }
    if (formMode.value === 'add') {
      payload.password = formData.password || undefined
      addUser(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('新增成功')
            formVisible.value = false
            loadList()
          } else {
            ElMessage.error(res?.message ?? '新增失败')
          }
        })
        .finally(() => {
          submitLoading.value = false
        })
    } else {
      payload.id = formData.id
      if (formData.password) payload.password = formData.password
      updateUser(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('更新成功')
            formVisible.value = false
            loadList()
          } else {
            ElMessage.error(res?.message ?? '更新失败')
          }
        })
        .finally(() => {
          submitLoading.value = false
        })
    }
  })
}

function onDetail(row: SysUser) {
  detailUser.value = null
  detailVisible.value = true
  getUserById(row.id!)
    .then((res) => {
      if (res?.data) detailUser.value = res.data
    })
}

function onToggleStatus(row: SysUser) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  ElMessageBox.confirm(`确定要${action}用户「${row.nickname || row.username}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      return batchUpdateUserStatus([row.id!], newStatus)
    })
    .then((res) => {
      if (res?.code === 200) {
        ElMessage.success(`${action}成功`)
        loadList()
      } else {
        ElMessage.error(res?.message ?? `${action}失败`)
      }
    })
    .catch(() => {})
}

function onDelete(row: SysUser) {
  ElMessageBox.confirm(`确定要删除用户「${row.nickname || row.username}」吗？删除后不可恢复。`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => deleteUser(row.id!))
    .then((res) => {
      if (res?.code === 200) {
        ElMessage.success('删除成功')
        loadList()
      } else {
        ElMessage.error(res?.message ?? '删除失败')
      }
    })
    .catch(() => {})
}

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
.header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.box-card {
  :deep(.el-card__header) {
    padding: 10px 12px;
    border-bottom: none;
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
  gap: 2px;
  flex-wrap: wrap;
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
</style>
