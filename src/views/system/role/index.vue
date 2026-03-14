<template>
  <div class="role-page">
    <el-card class="box-card" shadow="never">
      <template #header>
        <div class="header-row">
          <el-form ref="formRef" inline :model="form" label-width="72px" class="search-form">
            <el-form-item label="角色名称">
              <el-input
                v-model="form.roleName"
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
              <el-button v-hasPermi="'system:role:query'" type="primary" @click="onSearch">搜索</el-button>
              <el-button v-hasPermi="'system:role:query'" @click="onReset">重置</el-button>
            </el-form-item>
          </el-form>
          <el-button v-hasPermi="'system:role:add'" type="primary" @click="onAdd">新增</el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="tableData"
        class="data-table uniform-columns"
        size="default"
      >
        <el-table-column prop="id" label="ID" align="center" />
        <el-table-column prop="roleCode" label="角色编码" min-width="120" show-overflow-tooltip />
        <el-table-column prop="roleName" label="角色名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="160" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="168" show-overflow-tooltip />
        <el-table-column label="操作" fixed="right" align="center" class-name="op-column" width="200">
          <template #default="{ row }">
            <div class="op-cell">
              <el-button v-hasPermi="'system:role:edit'" type="primary" link size="small" @click="onEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'system:role:detail'" type="primary" link size="small" @click="onDetail(row)">详情</el-button>
              <el-button
                v-hasPermi="'system:role:edit'"
                type="primary"
                link
                size="small"
                @click="onToggleStatus(row)"
              >
                {{ row.status === 1 ? '停用' : '启用' }}
              </el-button>
              <el-button v-hasPermi="'system:role:remove'" type="danger" link size="small" @click="onDelete(row)">删除</el-button>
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
      :title="formMode === 'add' ? '新增角色' : '编辑角色'"
      width="520px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form
        ref="formDialogRef"
        :model="formData"
        :rules="formRules"
        label-width="90px"
        v-loading="formLoading"
      >
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入角色编码" :disabled="formMode === 'edit'" />
        </el-form-item>
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="formData.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="9999" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入描述" :rows="3" />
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
    <el-dialog v-model="detailVisible" title="角色详情" width="520px" destroy-on-close>
      <el-descriptions v-if="detailRole" :column="1" border size="small">
        <el-descriptions-item label="角色编码">{{ detailRole.roleCode ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="角色名称">{{ detailRole.roleName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述">{{ detailRole.description ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="排序">{{ detailRole.sortOrder ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailRole.status === 1 ? 'success' : 'info'" size="small">
            {{ detailRole.status === 1 ? '正常' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailRole.createTime ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailRole.updateTime ?? '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getRolesPage,
  getRoleById,
  addRole,
  updateRole,
  deleteRole,
} from '@/api/role'
import type { SysRole } from '@/api/role'

defineOptions({ name: 'SystemRole' })

const loading = ref(false)
const formRef = ref<InstanceType<typeof import('element-plus').ElForm>>()
const formDialogRef = ref<FormInstance>()
const formVisible = ref(false)
const formMode = ref<'add' | 'edit'>('add')
const formLoading = ref(false)
const submitLoading = ref(false)
const detailVisible = ref(false)
const detailRole = ref<SysRole | null>(null)
const tableData = ref<SysRole[]>([])

const form = reactive({
  roleName: '',
  status: undefined as number | undefined,
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
})

const formData = reactive({
  id: undefined as number | undefined,
  roleCode: '',
  roleName: '',
  description: '',
  sortOrder: 0 as number,
  status: 1 as number,
})

const formRules: FormRules = {
  roleCode: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
}

function loadList() {
  loading.value = true
  getRolesPage({
    pageNum: pagination.pageNum,
    pageSize: pagination.pageSize,
    roleName: form.roleName || undefined,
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
  form.roleName = ''
  form.status = undefined
  pagination.pageNum = 1
  loadList()
}

function resetForm() {
  formData.id = undefined
  formData.roleCode = ''
  formData.roleName = ''
  formData.description = ''
  formData.sortOrder = 0
  formData.status = 1
  formDialogRef.value?.clearValidate()
}

function onAdd() {
  formMode.value = 'add'
  resetForm()
  formVisible.value = true
}

function onEdit(row: SysRole) {
  formMode.value = 'edit'
  resetForm()
  formVisible.value = true
  formLoading.value = true
  getRoleById(row.id!)
    .then((res) => {
      if (res?.data) {
        const d = res.data
        formData.id = d.id
        formData.roleCode = d.roleCode ?? ''
        formData.roleName = d.roleName ?? ''
        formData.description = d.description ?? ''
        formData.sortOrder = d.sortOrder ?? 0
        formData.status = d.status ?? 1
      }
    })
    .finally(() => {
      formLoading.value = false
    })
}

function onSubmitForm() {
  formDialogRef.value?.validate((valid) => {
    if (!valid) return
    submitLoading.value = true
    const payload: SysRole = {
      roleCode: formData.roleCode,
      roleName: formData.roleName,
      description: formData.description || undefined,
      sortOrder: formData.sortOrder,
      status: formData.status,
    }
    if (formMode.value === 'add') {
      addRole(payload)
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
      updateRole(payload)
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

function onDetail(row: SysRole) {
  detailRole.value = null
  detailVisible.value = true
  getRoleById(row.id!)
    .then((res) => {
      if (res?.data) detailRole.value = res.data
    })
}

function onToggleStatus(row: SysRole) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  ElMessageBox.confirm(`确定要${action}角色「${row.roleName || row.roleCode}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => updateRole({ ...row, status: newStatus }))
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

function onDelete(row: SysRole) {
  ElMessageBox.confirm(`确定要删除角色「${row.roleName || row.roleCode}」吗？删除后不可恢复。`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => deleteRole(row.id!))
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
.role-page {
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
  width: 12.5%;
}
.uniform-columns :deep(.el-table__fixed-right .el-table__fixed-body-wrapper table col) {
  width: 100%;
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
