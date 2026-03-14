<template>
  <div class="dict-page">
    <el-card class="box-card" shadow="never">
      <template #header>
        <div class="header-row">
          <el-form ref="formRef" inline :model="form" label-width="72px" class="search-form">
            <el-form-item label="关键词">
              <el-input
                v-model="form.keyword"
                placeholder="字典编码/名称"
                clearable
                style="width: 200px"
                @keyup.enter="onSearch"
              />
            </el-form-item>
            <el-form-item>
              <el-button v-hasPermi="'system:dict:query'" type="primary" @click="onSearch">搜索</el-button>
              <el-button v-hasPermi="'system:dict:query'" @click="onReset">重置</el-button>
            </el-form-item>
          </el-form>
          <el-button v-hasPermi="'system:dict:add'" type="primary" @click="onAdd">新增</el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="tableData"
        class="data-table uniform-columns"
        size="default"
      >
        <el-table-column prop="id" label="ID" align="center" width="72" />
        <el-table-column prop="dictCode" label="字典编码" min-width="120" show-overflow-tooltip />
        <el-table-column prop="dictName" label="字典名称" min-width="120" show-overflow-tooltip />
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
        <el-table-column label="操作" fixed="right" align="center" class-name="op-column" width="240">
          <template #default="{ row }">
            <div class="op-cell">
              <el-button v-hasPermi="'system:dict:edit'" type="primary" link size="small" @click="onEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'system:dict:detail'" type="primary" link size="small" @click="onDetail(row)">详情</el-button>
              <el-button v-hasPermi="'system:dict:edit'" type="primary" link size="small" @click="onOpenItems(row)">字典项</el-button>
              <el-button
                v-hasPermi="'system:dict:edit'"
                type="primary"
                link
                size="small"
                @click="onToggleStatus(row)"
              >
                {{ row.status === 1 ? '停用' : '启用' }}
              </el-button>
              <el-button v-hasPermi="'system:dict:remove'" type="danger" link size="small" @click="onDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          :current-page="pagination.page"
          :page-size="pagination.size"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="onSizeChange"
          @current-change="onPageChange"
        />
      </div>
    </el-card>

    <!-- 新增字典（仅新增用弹窗） -->
    <el-dialog
      v-model="formVisible"
      title="新增字典"
      width="520px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form
        ref="formDialogRef"
        :model="formData"
        :rules="formRules"
        label-width="90px"
      >
        <el-form-item label="字典编码" prop="dictCode">
          <el-input v-model="formData.dictCode" placeholder="请输入字典编码" />
        </el-form-item>
        <el-form-item label="字典名称" prop="dictName">
          <el-input v-model="formData.dictName" placeholder="请输入字典名称" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="9999" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入描述" :rows="3" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
            <el-option v-for="opt in statusOptions" :key="String(opt.value)" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="onSubmitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情 -->
    <el-dialog v-model="detailVisible" title="字典详情" width="520px" destroy-on-close>
      <el-descriptions v-if="detailDict" :column="1" border size="small">
        <el-descriptions-item label="字典编码">{{ detailDict.dictCode ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="字典名称">{{ detailDict.dictName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述">{{ detailDict.description ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="排序">{{ detailDict.sortOrder ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailDict.status === 1 ? 'success' : 'info'" size="small">
            {{ statusLabel(detailDict.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailDict.createTime ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailDict.updateTime ?? '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 编辑字典 + 字典项（一体抽屉） -->
    <el-drawer
      v-model="itemDrawerVisible"
      class="item-drawer"
      size="640px"
      destroy-on-close
      @closed="onDrawerClosed"
    >
      <template #header>
        <span class="item-drawer-title">编辑字典 · {{ drawerDictForm.dictName || drawerDictForm.dictCode || '' }}</span>
      </template>
      <div class="item-drawer-body">
        <!-- 字典基本信息 -->
        <section class="drawer-section">
          <div class="drawer-section-title">基本信息</div>
          <el-form ref="drawerFormRef" :model="drawerDictForm" :rules="formRules" label-width="90px" class="drawer-dict-form">
            <el-form-item label="字典编码" prop="dictCode">
              <el-input v-model="drawerDictForm.dictCode" placeholder="字典编码" disabled />
            </el-form-item>
            <el-form-item label="字典名称" prop="dictName">
              <el-input v-model="drawerDictForm.dictName" placeholder="请输入字典名称" />
            </el-form-item>
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number v-model="drawerDictForm.sortOrder" :min="0" :max="9999" controls-position="right" style="width: 100%" />
            </el-form-item>
            <el-form-item label="描述" prop="description">
              <el-input v-model="drawerDictForm.description" type="textarea" placeholder="请输入描述" :rows="2" />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="drawerDictForm.status" placeholder="请选择" style="width: 100%">
                <el-option v-for="opt in statusOptions" :key="String(opt.value)" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="drawerSaveLoading" @click="onSaveDrawerDict">保存</el-button>
            </el-form-item>
          </el-form>
        </section>
        <!-- 字典项 -->
        <section class="drawer-section">
          <div class="drawer-section-title">字典项</div>
          <div class="item-drawer-toolbar">
            <el-button v-hasPermi="'system:dict:edit'" type="primary" size="default" @click="onAddItem">新增项</el-button>
          </div>
        <el-table
          v-loading="itemLoading"
          :data="displayedItemList"
          class="item-drawer-table"
          size="default"
        >
          <el-table-column prop="itemValue" label="字典值" min-width="100" show-overflow-tooltip />
          <el-table-column prop="itemLabel" label="字典标签" min-width="120" show-overflow-tooltip />
          <el-table-column prop="sortOrder" label="排序" width="72" align="center" />
          <el-table-column label="状态" width="72" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                {{ statusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="默认" width="64" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.isDefault === 1" type="warning" size="small">是</el-tag>
              <span v-else class="text-placeholder">-</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template #default="{ row }">
              <div class="op-cell">
                <el-button v-hasPermi="'system:dict:edit'" type="primary" link size="small" @click="onEditItem(row)">编辑</el-button>
                <el-button v-hasPermi="'system:dict:remove'" type="danger" link size="small" @click="onDeleteItem(row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="itemList.length > 0" class="item-drawer-pagination">
          <el-pagination
            :current-page="itemPagination.page"
            :page-size="itemPagination.pageSize"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            :total="itemList.length"
            @size-change="onItemSizeChange"
            @current-change="onItemPageChange"
          />
        </div>
        </section>
      </div>
    </el-drawer>

    <!-- 字典项 新增/编辑 -->
    <el-dialog
      v-model="itemFormVisible"
      :title="itemFormMode === 'add' ? '新增字典项' : '编辑字典项'"
      width="440px"
      destroy-on-close
      @closed="resetItemForm"
    >
      <el-form ref="itemFormRef" :model="itemFormData" :rules="itemFormRules" label-width="90px">
        <el-form-item label="字典值" prop="itemValue">
          <el-input v-model="itemFormData.itemValue" placeholder="请输入" :disabled="itemFormMode === 'edit'" />
        </el-form-item>
        <el-form-item label="字典标签" prop="itemLabel">
          <el-input v-model="itemFormData.itemLabel" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="itemFormData.sortOrder" :min="0" :max="9999" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="itemFormData.status" placeholder="请选择" style="width: 100%">
            <el-option v-for="opt in statusOptions" :key="String(opt.value)" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="默认项" prop="isDefault">
          <el-radio-group v-model="itemFormData.isDefault">
            <el-radio :value="0">否</el-radio>
            <el-radio :value="1">是</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="itemFormVisible = false">取消</el-button>
        <el-button type="primary" :loading="itemSubmitLoading" @click="onSubmitItemForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useDictOptions } from '@/utils/dict'
import {
  getDictPage,
  getDictById,
  createDict,
  updateDict,
  deleteDict,
  getDictItems,
  createDictItem,
  updateDictItem,
  deleteDictItem,
} from '@/api/dict'
import type { SysDict, SysDictItem } from '@/api/dict'

defineOptions({ name: 'SystemDict' })

const statusOptions = useDictOptions('sys_status')

const loading = ref(false)
const formRef = ref<InstanceType<typeof import('element-plus').ElForm>>()
const formDialogRef = ref<FormInstance>()
const formVisible = ref(false)
const formMode = ref<'add' | 'edit'>('add')
const submitLoading = ref(false)
const detailVisible = ref(false)
const detailDict = ref<SysDict | null>(null)
const tableData = ref<SysDict[]>([])

const itemDrawerVisible = ref(false)
const currentDict = ref<SysDict | null>(null)
const drawerFormRef = ref<FormInstance>()
const drawerDictForm = reactive({
  id: undefined as number | undefined,
  dictCode: '',
  dictName: '',
  description: '',
  sortOrder: 0 as number,
  status: 1 as number,
})
const drawerSaveLoading = ref(false)
const itemList = ref<SysDictItem[]>([])
const itemPagination = reactive({ page: 1, pageSize: 10 })
const itemLoading = ref(false)

const displayedItemList = computed(() => {
  const list = itemList.value
  const { page, pageSize } = itemPagination
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
})
const itemFormVisible = ref(false)
const itemFormMode = ref<'add' | 'edit'>('add')
const itemFormRef = ref<FormInstance>()
const itemSubmitLoading = ref(false)
const itemFormData = reactive({
  id: undefined as number | undefined,
  dictId: undefined as number | undefined,
  itemValue: '',
  itemLabel: '',
  sortOrder: 0 as number,
  status: 1 as number,
  isDefault: 0 as number,
})
const itemFormRules: FormRules = {
  itemValue: [{ required: true, message: '请输入字典值', trigger: 'blur' }],
  itemLabel: [{ required: true, message: '请输入字典标签', trigger: 'blur' }],
}

const form = reactive({
  keyword: '',
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0,
})

const formData = reactive({
  id: undefined as number | undefined,
  dictCode: '',
  dictName: '',
  description: '',
  sortOrder: 0 as number,
  status: 1 as number,
})

const formRules: FormRules = {
  dictCode: [{ required: true, message: '请输入字典编码', trigger: 'blur' }],
  dictName: [{ required: true, message: '请输入字典名称', trigger: 'blur' }],
}

function statusLabel(status: number | undefined): string {
  const opt = statusOptions.value.find((o) => Number(o.value) === Number(status))
  return opt?.label ?? (status === 1 ? '正常' : '停用')
}

function loadList() {
  loading.value = true
  getDictPage({
    page: pagination.page,
    size: pagination.size,
    keyword: form.keyword || undefined,
  })
    .then((res) => {
      const data = res?.data as { records?: SysDict[]; total?: number } | undefined
      if (data) {
        tableData.value = data.records ?? []
        pagination.total = data.total ?? 0
      }
    })
    .finally(() => {
      loading.value = false
    })
}

function onSearch() {
  pagination.page = 1
  loadList()
}

function onReset() {
  formRef.value?.resetFields()
  form.keyword = ''
  pagination.page = 1
  loadList()
}

function resetForm() {
  formData.id = undefined
  formData.dictCode = ''
  formData.dictName = ''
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

function fillDrawerForm(row: SysDict) {
  drawerDictForm.id = row.id
  drawerDictForm.dictCode = row.dictCode ?? ''
  drawerDictForm.dictName = row.dictName ?? ''
  drawerDictForm.description = row.description ?? ''
  drawerDictForm.sortOrder = row.sortOrder ?? 0
  drawerDictForm.status = row.status ?? 1
}

function onEdit(row: SysDict) {
  currentDict.value = row
  fillDrawerForm(row)
  itemDrawerVisible.value = true
  itemList.value = []
  loadItemList()
}

function onSaveDrawerDict() {
  drawerFormRef.value?.validate((valid) => {
    if (!valid) return
    drawerSaveLoading.value = true
    const payload: SysDict = {
      id: drawerDictForm.id,
      dictCode: drawerDictForm.dictCode,
      dictName: drawerDictForm.dictName,
      description: drawerDictForm.description || undefined,
      sortOrder: drawerDictForm.sortOrder,
      status: drawerDictForm.status,
    }
    updateDict(payload)
      .then((res) => {
        if (res?.code === 200) {
          ElMessage.success('保存成功')
          loadList()
          if (currentDict.value) {
            currentDict.value = { ...currentDict.value, ...payload }
          }
        } else {
          ElMessage.error(res?.message ?? '保存失败')
        }
      })
      .finally(() => {
        drawerSaveLoading.value = false
      })
  })
}

function onDrawerClosed() {
  currentDict.value = null
  itemList.value = []
  itemPagination.page = 1
  itemPagination.pageSize = 10
  drawerDictForm.id = undefined
  drawerDictForm.dictCode = ''
  drawerDictForm.dictName = ''
  drawerDictForm.description = ''
  drawerDictForm.sortOrder = 0
  drawerDictForm.status = 1
  drawerFormRef.value?.clearValidate()
}

function onSubmitForm() {
  formDialogRef.value?.validate((valid) => {
    if (!valid) return
    submitLoading.value = true
    const payload: SysDict = {
      dictCode: formData.dictCode,
      dictName: formData.dictName,
      description: formData.description || undefined,
      sortOrder: formData.sortOrder,
      status: formData.status,
    }
    createDict(payload)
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
  })
}

function onDetail(row: SysDict) {
  detailDict.value = null
  detailVisible.value = true
  getDictById(row.id!)
    .then((res) => {
      if (res?.data) detailDict.value = res.data
    })
    .catch(() => {
      detailDict.value = row
    })
}

function onToggleStatus(row: SysDict) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  ElMessageBox.confirm(`确定要${action}字典「${row.dictName || row.dictCode}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => updateDict({ ...row, status: newStatus }))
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

function onDelete(row: SysDict) {
  ElMessageBox.confirm(`确定要删除字典「${row.dictName || row.dictCode}」吗？删除后不可恢复。`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => deleteDict(row.id!))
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
  pagination.size = size
  pagination.page = 1
  loadList()
}

function onPageChange(page: number) {
  pagination.page = page
  loadList()
}

function loadItemList() {
  if (!currentDict.value?.id) return
  itemLoading.value = true
  itemPagination.page = 1
  getDictItems(currentDict.value.id)
    .then((res) => {
      itemList.value = Array.isArray(res?.data) ? res.data : []
    })
    .finally(() => {
      itemLoading.value = false
    })
}

function onItemPageChange(page: number) {
  itemPagination.page = page
}

function onItemSizeChange(size: number) {
  itemPagination.pageSize = size
  itemPagination.page = 1
}

function onOpenItems(row: SysDict) {
  currentDict.value = row
  fillDrawerForm(row)
  itemDrawerVisible.value = true
  itemList.value = []
  loadItemList()
}

function resetItemForm() {
  itemFormData.id = undefined
  itemFormData.dictId = undefined
  itemFormData.itemValue = ''
  itemFormData.itemLabel = ''
  itemFormData.sortOrder = 0
  itemFormData.status = 1
  itemFormData.isDefault = 0
  itemFormRef.value?.clearValidate()
}

function onAddItem() {
  itemFormMode.value = 'add'
  resetItemForm()
  itemFormData.dictId = currentDict.value?.id
  itemFormVisible.value = true
}

function onEditItem(row: SysDictItem) {
  itemFormMode.value = 'edit'
  itemFormData.id = row.id
  itemFormData.dictId = row.dictId ?? currentDict.value?.id
  itemFormData.itemValue = row.itemValue ?? ''
  itemFormData.itemLabel = row.itemLabel ?? ''
  itemFormData.sortOrder = row.sortOrder ?? 0
  itemFormData.status = row.status ?? 1
  itemFormData.isDefault = row.isDefault ?? 0
  itemFormVisible.value = true
}

function onSubmitItemForm() {
  itemFormRef.value?.validate((valid) => {
    if (!valid) return
    itemSubmitLoading.value = true
    const payload: SysDictItem = {
      dictId: itemFormData.dictId,
      itemValue: itemFormData.itemValue,
      itemLabel: itemFormData.itemLabel,
      sortOrder: itemFormData.sortOrder,
      status: itemFormData.status,
      isDefault: itemFormData.isDefault,
    }
    if (itemFormMode.value === 'add') {
      createDictItem(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('新增成功')
            itemFormVisible.value = false
            loadItemList()
          } else {
            ElMessage.error(res?.message ?? '新增失败')
          }
        })
        .finally(() => {
          itemSubmitLoading.value = false
        })
    } else {
      payload.id = itemFormData.id
      updateDictItem(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('更新成功')
            itemFormVisible.value = false
            loadItemList()
          } else {
            ElMessage.error(res?.message ?? '更新失败')
          }
        })
        .finally(() => {
          itemSubmitLoading.value = false
        })
    }
  })
}

function onDeleteItem(row: SysDictItem) {
  ElMessageBox.confirm(`确定要删除字典项「${row.itemLabel || row.itemValue}」吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => deleteDictItem(row.id!))
    .then((res) => {
      if (res?.code === 200) {
        ElMessage.success('删除成功')
        loadItemList()
      } else {
        ElMessage.error(res?.message ?? '删除失败')
      }
    })
    .catch(() => {})
}

onMounted(() => {
  loadList()
})
</script>

<style scoped lang="scss">
.dict-page {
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

/* 字典项抽屉：与主页面风格一致 */
.item-drawer :deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 12px 16px;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
  border-bottom: 1px solid #e4e7ed;
}
.item-drawer :deep(.el-drawer__body) {
  padding: 16px;
  background: #fff;
}
.item-drawer-title {
  color: #303133;
  font-size: 14px;
}
.item-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.drawer-section {
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
}
.drawer-section-title {
  color: #303133;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
}
.drawer-dict-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
  :deep(.el-form-item:last-child) {
    margin-bottom: 0;
  }
}
.item-drawer-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}
.item-drawer-table {
  width: 100%;
}
.item-drawer-table :deep(.el-table__header th) {
  color: #303133;
  font-size: 13px;
  font-weight: 600;
  background: #fafafa;
}
.item-drawer-table :deep(.el-table__body td),
.item-drawer-table :deep(.cell) {
  color: #303133;
  font-size: 13px;
}
.item-drawer-table .op-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.item-drawer-table .op-cell .el-button {
  padding: 0 4px;
  margin: 0;
  min-height: auto;
  font-size: 13px;
}
.item-drawer .text-placeholder {
  color: #909399;
  font-size: 13px;
}
.item-drawer-pagination {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
