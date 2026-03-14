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
                <el-option
                  v-for="opt in statusOptions"
                  :key="String(opt.value)"
                  :label="opt.label"
                  :value="opt.value"
                />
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
              {{ statusLabel(row.status) }}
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

    <!-- 新增/编辑/详情 统一侧边抽屉 -->
    <el-drawer
      v-model="drawerVisible"
      class="role-drawer"
      size="520px"
      destroy-on-close
      @closed="onDrawerClosed"
    >
      <template #header>
        <span class="drawer-title">{{ drawerTitle }}</span>
      </template>
      <div class="drawer-body">
        <!-- 新增/编辑：表单 -->
        <template v-if="drawerMode !== 'detail'">
          <el-form
            ref="formDialogRef"
            :model="formData"
            :rules="formRules"
            label-width="90px"
            v-loading="drawerLoading"
          >
            <el-form-item label="角色编码" prop="roleCode">
              <el-input v-model="formData.roleCode" placeholder="请输入角色编码" :disabled="drawerMode === 'edit'" />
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
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="opt in statusOptions"
                  :key="String(opt.value)"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" @click="onSubmitForm">保存</el-button>
            </el-form-item>
          </el-form>
        </template>
        <!-- 详情：只读 -->
        <el-descriptions v-else-if="drawerMode === 'detail' && detailRole" :column="1" border size="small">
          <el-descriptions-item label="角色编码">{{ detailRole.roleCode ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="角色名称">{{ detailRole.roleName ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="描述">{{ detailRole.description ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="排序">{{ detailRole.sortOrder ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusLabel(detailRole.status) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ detailRole.createTime ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ detailRole.updateTime ?? '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useDictOptions } from '@/utils/dict'
import {
  getRolesPage,
  getRoleById,
  addRole,
  updateRole,
  deleteRole,
} from '@/api/role'
import type { SysRole } from '@/api/role'

defineOptions({ name: 'SystemRole' })

const statusOptions = useDictOptions('sys_status')

const loading = ref(false)
const formRef = ref<InstanceType<typeof import('element-plus').ElForm>>()
const formDialogRef = ref<FormInstance>()
const drawerVisible = ref(false)
const drawerMode = ref<'add' | 'edit' | 'detail'>('add')
const drawerLoading = ref(false)
const submitLoading = ref(false)
const detailRole = ref<SysRole | null>(null)
const tableData = ref<SysRole[]>([])

const drawerTitle = computed(() => {
  if (drawerMode.value === 'add') return '新增角色'
  if (drawerMode.value === 'edit') return '编辑角色'
  return '角色详情'
})

const form = reactive({
  roleName: '',
  status: undefined as number | string | undefined,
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

function statusLabel(status: number | undefined): string {
  const opt = statusOptions.value.find((o) => Number(o.value) === Number(status))
  return opt?.label ?? (status === 1 ? '正常' : '停用')
}

function loadList() {
  loading.value = true
  getRolesPage({
    pageNum: pagination.pageNum,
    pageSize: pagination.pageSize,
    roleName: form.roleName || undefined,
    status: form.status as number | undefined,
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

function onDrawerClosed() {
  detailRole.value = null
  resetForm()
}

function onAdd() {
  drawerMode.value = 'add'
  resetForm()
  drawerVisible.value = true
}

function onEdit(row: SysRole) {
  drawerMode.value = 'edit'
  resetForm()
  drawerVisible.value = true
  drawerLoading.value = true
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
      drawerLoading.value = false
    })
}

function onDetail(row: SysRole) {
  drawerMode.value = 'detail'
  detailRole.value = null
  drawerVisible.value = true
  getRoleById(row.id!)
    .then((res) => {
      if (res?.data) detailRole.value = res.data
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
    if (drawerMode.value === 'add') {
      addRole(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('新增成功')
            drawerVisible.value = false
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
            drawerVisible.value = false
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

.role-drawer :deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 12px 16px;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
  border-bottom: 1px solid #e4e7ed;
}
.role-drawer :deep(.el-drawer__body) {
  padding: 16px;
  background: #fff;
}
.drawer-title {
  color: #303133;
}
.drawer-body :deep(.el-form-item) {
  margin-bottom: 14px;
}
</style>
