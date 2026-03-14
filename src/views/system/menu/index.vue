<template>
  <div class="menu-page">
    <div class="layout-row">
      <!-- 左侧：菜单树 -->
      <el-card class="tree-card" shadow="never">
        <template #header>
          <div class="card-header-inner">
            <span class="card-title">菜单树</span>
            <el-button v-hasPermi="'system:menu:add'" type="primary" @click="onAddRoot">
              <el-icon class="btn-icon"><Plus /></el-icon>
              新增根节点
            </el-button>
          </div>
        </template>
        <div class="tree-wrap">
          <el-tree
            v-loading="treeLoading"
            :data="treeData"
            node-key="id"
            :props="{ label: 'menuName', children: 'children' }"
            highlight-current
            default-expand-all
            :expand-on-click-node="false"
            @node-click="onNodeClick"
          >
            <template #default="{ node, data }">
              <span class="tree-node">
                <el-icon class="tree-node-icon" :class="data.children?.length ? 'is-dir' : 'is-menu'">
                  <Folder v-if="data.children && data.children.length" />
                  <Document v-else />
                </el-icon>
                <span class="tree-node-label">{{ node.label }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </el-card>

      <!-- 右侧：详情/表单 -->
      <el-card class="detail-card" shadow="never">
        <template #header>
          <div class="card-header-inner">
            <span class="card-title">菜单详情</span>
            <template v-if="selectedNode && panelMode === 'view'">
              <div class="header-actions">
                <el-button v-hasPermi="'system:menu:edit'" type="primary" @click="panelMode = 'edit'; loadFormFromDetail()">编辑</el-button>
                <el-button v-hasPermi="'system:menu:add'" type="primary" plain @click="onAddChild">
                  <el-icon class="btn-icon"><Plus /></el-icon>
                  新增子节点
                </el-button>
                <el-button v-hasPermi="'system:menu:remove'" type="danger" plain @click="onDelete">删除</el-button>
              </div>
            </template>
            <template v-if="panelMode === 'edit' || panelMode === 'addChild'">
              <div class="header-actions">
                <el-button type="primary" :loading="submitLoading" @click="onSubmitForm">保存</el-button>
                <el-button @click="onCancelForm">取消</el-button>
              </div>
            </template>
          </div>
        </template>

        <!-- 未选中 -->
        <div v-if="!selectedNode && panelMode === 'view'" class="empty-state">
          <el-icon class="empty-icon"><Select /></el-icon>
          <p class="empty-text">请从左侧选择菜单节点</p>
          <p class="empty-hint">点击树节点可查看详情并编辑</p>
        </div>

        <!-- 详情只读 -->
        <template v-else-if="panelMode === 'view' && detail">
          <div class="detail-summary">
            <span class="detail-name">{{ detail.menuName ?? '-' }}</span>
            <el-tag size="small" :type="detail.visible === 1 ? 'success' : 'info'" class="detail-tag">{{ visibleLabel(detail.visible) }}</el-tag>
            <el-tag size="small" :type="detail.status === 1 ? 'success' : 'info'" class="detail-tag">{{ statusLabel(detail.status) }}</el-tag>
          </div>
          <section class="detail-section">
            <div class="section-title">基本信息</div>
            <el-descriptions :column="2" border size="small" class="detail-desc">
              <el-descriptions-item label="菜单名称">{{ detail.menuName ?? '-' }}</el-descriptions-item>
              <el-descriptions-item label="父级">{{ detail.parentId == null || detail.parentId === 0 ? '根' : detail.parentId }}</el-descriptions-item>
              <el-descriptions-item label="排序">{{ detail.sortOrder ?? '-' }}</el-descriptions-item>
              <el-descriptions-item label="可见">{{ visibleLabel(detail.visible) }}</el-descriptions-item>
              <el-descriptions-item label="状态">{{ statusLabel(detail.status) }}</el-descriptions-item>
            </el-descriptions>
          </section>
          <section class="detail-section">
            <div class="section-title">路由与组件</div>
            <el-descriptions :column="1" border size="small" class="detail-desc">
              <el-descriptions-item label="路径">{{ detail.path ?? '-' }}</el-descriptions-item>
              <el-descriptions-item label="组件">{{ detail.component ?? '-' }}</el-descriptions-item>
              <el-descriptions-item label="图标">{{ detail.icon ?? '-' }}</el-descriptions-item>
            </el-descriptions>
          </section>
          <section class="detail-section">
            <div class="section-title">其他</div>
            <el-descriptions :column="2" border size="small" class="detail-desc">
              <el-descriptions-item label="创建时间">{{ detail.createTime ?? '-' }}</el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ detail.updateTime ?? '-' }}</el-descriptions-item>
            </el-descriptions>
          </section>
        </template>

        <!-- 新增/编辑 表单 -->
        <div v-else-if="panelMode === 'edit' || panelMode === 'addChild'" class="form-wrap">
          <section class="detail-section">
            <div class="section-title">{{ panelMode === 'addChild' ? '新增菜单' : '编辑菜单' }}</div>
            <el-form
              ref="formRef"
              :model="formData"
              :rules="formRules"
              label-width="100px"
              class="detail-form"
            >
              <el-row :gutter="20">
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="菜单名称" prop="menuName">
                    <el-input v-model="formData.menuName" placeholder="请输入" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="父级" prop="parentId">
                    <el-input :value="formData.parentId === 0 || formData.parentId == null ? '根' : String(formData.parentId)" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="路径" prop="path">
                    <el-input v-model="formData.path" placeholder="如 /system/user" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="组件" prop="component">
                    <el-input v-model="formData.component" placeholder="如 system/user/index" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="图标" prop="icon">
                    <el-input v-model="formData.icon" placeholder="如 el-icon-user" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="排序" prop="sortOrder">
                    <el-input-number v-model="formData.sortOrder" :min="0" :max="9999" controls-position="right" style="width: 100%" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :xs="24" :sm="24" :md="12">
                  <el-form-item label="可见" prop="visible">
                    <el-select v-model="formData.visible" placeholder="请选择" style="width: 100%">
                      <el-option label="显示" :value="1" />
                      <el-option label="隐藏" :value="0" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="24" :md="12">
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
                </el-col>
              </el-row>
            </el-form>
          </section>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Folder, Document, Plus, Select } from '@element-plus/icons-vue'
import { useDictOptions } from '@/utils/dict'
import {
  getMenuTree,
  getMenuById,
  saveMenu,
  updateMenu,
  deleteMenu,
} from '@/api/menu'
import type { SysMenu } from '@/api/menu'

defineOptions({ name: 'SystemMenu' })

const statusOptions = useDictOptions('sys_status')

const treeLoading = ref(false)
const treeData = ref<SysMenu[]>([])
const selectedNode = ref<SysMenu | null>(null)
const detail = ref<SysMenu | null>(null)
const panelMode = ref<'view' | 'edit' | 'addChild'>('view')
const formRef = ref<FormInstance>()
const submitLoading = ref(false)

const formData = reactive({
  id: undefined as number | undefined,
  menuName: '',
  parentId: undefined as number | undefined,
  path: '',
  component: '',
  icon: '',
  sortOrder: 0 as number,
  visible: 1 as number,
  status: 1 as number,
})

const formRules: FormRules = {
  menuName: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
}

function visibleLabel(v: number | undefined): string {
  return v === 1 ? '显示' : '隐藏'
}

function statusLabel(status: number | undefined): string {
  const opt = statusOptions.value.find((o) => Number(o.value) === Number(status))
  return opt?.label ?? (status === 1 ? '正常' : '停用')
}

function loadTree() {
  treeLoading.value = true
  getMenuTree()
    .then((res) => {
      if (res?.data && Array.isArray(res.data)) {
        treeData.value = res.data
      } else {
        treeData.value = []
      }
    })
    .finally(() => {
      treeLoading.value = false
    })
}

function onNodeClick(node: SysMenu) {
  selectedNode.value = node
  panelMode.value = 'view'
  detail.value = null
  if (!node?.id) return
  getMenuById(node.id).then((res) => {
    if (res?.data) detail.value = res.data
  })
}

function loadFormFromDetail() {
  if (!detail.value) return
  const d = detail.value
  formData.id = d.id
  formData.menuName = d.menuName ?? ''
  formData.parentId = d.parentId
  formData.path = d.path ?? ''
  formData.component = d.component ?? ''
  formData.icon = d.icon ?? ''
  formData.sortOrder = d.sortOrder ?? 0
  formData.visible = d.visible ?? 1
  formData.status = d.status ?? 1
  formRef.value?.clearValidate()
}

function resetForm() {
  formData.id = undefined
  formData.menuName = ''
  formData.parentId = undefined
  formData.path = ''
  formData.component = ''
  formData.icon = ''
  formData.sortOrder = 0
  formData.visible = 1
  formData.status = 1
  formRef.value?.clearValidate()
}

function onAddRoot() {
  selectedNode.value = null
  detail.value = null
  panelMode.value = 'addChild'
  resetForm()
  formData.parentId = 0
}

function onAddChild() {
  if (!selectedNode.value?.id) return
  panelMode.value = 'addChild'
  resetForm()
  formData.parentId = selectedNode.value.id
  formData.status = 1
}

function onCancelForm() {
  if (selectedNode.value) {
    panelMode.value = 'view'
    if (selectedNode.value.id) {
      getMenuById(selectedNode.value.id).then((res) => {
        if (res?.data) detail.value = res.data
      })
    }
  } else {
    panelMode.value = 'view'
    detail.value = null
  }
}

function onDelete() {
  if (!detail.value?.id) return
  ElMessageBox.confirm('确定删除该菜单吗？若有子菜单将一并删除。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteMenu(detail.value!.id!)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('删除成功')
            selectedNode.value = null
            detail.value = null
            panelMode.value = 'view'
            loadTree()
          } else {
            ElMessage.error(res?.message ?? '删除失败')
          }
        })
    })
    .catch(() => {})
}

function onSubmitForm() {
  formRef.value?.validate((valid) => {
    if (!valid) return
    submitLoading.value = true
    const payload: SysMenu = {
      menuName: formData.menuName,
      parentId: formData.parentId,
      path: formData.path || undefined,
      component: formData.component || undefined,
      icon: formData.icon || undefined,
      sortOrder: formData.sortOrder,
      visible: formData.visible,
      status: formData.status,
    }
    const isAdd = panelMode.value === 'addChild'
    if (isAdd) {
      saveMenu(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('新增成功')
            loadTree()
            onCancelForm()
          } else {
            ElMessage.error(res?.message ?? '新增失败')
          }
        })
        .finally(() => {
          submitLoading.value = false
        })
    } else {
      payload.id = formData.id
      updateMenu(payload)
        .then((res) => {
          if (res?.code === 200) {
            ElMessage.success('更新成功')
            loadTree()
            panelMode.value = 'view'
            if (detail.value?.id === payload.id) {
              detail.value = { ...detail.value, ...payload }
            }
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

onMounted(() => {
  loadTree()
})
</script>

<style scoped>
.menu-page {
  padding: 0;
}
.layout-row {
  display: flex;
  gap: 16px;
  min-height: 400px;
  align-items: stretch;
}
.tree-card,
.detail-card {
  :deep(.el-card__header) {
    padding: 10px 12px;
    border-bottom: none;
  }
  :deep(.el-card__body) {
    padding: 12px;
  }
}
.tree-card {
  width: 340px;
  flex-shrink: 0;
}
.card-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}
.btn-icon {
  margin-right: 4px;
  vertical-align: -0.15em;
}
.tree-wrap {
  padding: 4px 0;
  max-height: calc(100vh - 180px);
  overflow: auto;
}
.tree-wrap :deep(.el-tree) {
  background: transparent;
}
.tree-wrap :deep(.el-tree-node) {
  margin: 2px 0;
}
.tree-wrap :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background: #ecf5ff;
  color: var(--el-color-primary);
  border-radius: 4px;
}
.tree-wrap :deep(.el-tree-node__content) {
  height: 32px;
  border-radius: 4px;
  padding-right: 12px;
}
.tree-wrap :deep(.el-tree-node__content:hover) {
  background: #f5f7fa;
}
.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #303133;
}
.tree-node-icon {
  font-size: 16px;
  flex-shrink: 0;
}
.tree-node-icon.is-dir {
  color: #e6a23c;
}
.tree-node-icon.is-menu {
  color: var(--el-color-primary);
}
.tree-node-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.detail-card {
  flex: 1;
  min-width: 0;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  color: #909399;
}
.empty-icon {
  font-size: 56px;
  margin-bottom: 12px;
  color: #c0c4cc;
}
.empty-text {
  font-size: 14px;
  color: #606266;
  margin: 0 0 6px;
}
.empty-hint {
  font-size: 13px;
  margin: 0;
  color: #909399;
}
.detail-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}
.detail-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
.detail-tag {
  margin: 0;
}
.detail-section {
  margin-bottom: 20px;
}
.detail-section:last-child {
  margin-bottom: 0;
}
.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
}
.detail-desc {
  max-width: 100%;
}
.detail-desc :deep(.el-descriptions__label) {
  width: 100px;
  font-size: 12px;
  color: #909399;
}
.detail-desc :deep(.el-descriptions__content) {
  font-size: 13px;
  color: #303133;
}
.form-wrap .detail-section {
  margin-bottom: 0;
}
.detail-form :deep(.el-form-item) {
  margin-bottom: 14px;
}
</style>
