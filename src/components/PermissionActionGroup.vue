<template>
  <div class="permission-action-group">
    <!-- 新增按钮 -->
    <PermissionButton
      v-if="showAdd"
      :permission="`${basePermission}:add`"
      type="primary"
      :button-text="addText"
      @click="$emit('add')"
      v-bind="addProps"
    >
      <el-icon v-if="addIcon"><Plus /></el-icon>
      {{ addText }}
    </PermissionButton>

    <!-- 编辑按钮 -->
    <PermissionButton
      v-if="showEdit && selection && selection.length === 1"
      :permission="`${basePermission}:edit`"
      type="warning"
      :button-text="editText"
      @click="$emit('edit', selection[0])"
      v-bind="editProps"
    >
      <el-icon v-if="editIcon"><Edit /></el-icon>
      {{ editText }}
    </PermissionButton>

    <!-- 删除按钮 -->
    <PermissionButton
      v-if="showDelete && selection && selection.length > 0"
      :permission="`${basePermission}:delete`"
      type="danger"
      :button-text="deleteText"
      @click="$emit('delete', selection)"
      v-bind="deleteProps"
    >
      <el-icon v-if="deleteIcon"><Delete /></el-icon>
      {{ deleteText }}
    </PermissionButton>

    <!-- 查看按钮 -->
    <PermissionButton
      v-if="showView && selection && selection.length === 1"
      :permission="`${basePermission}:view`"
      type="info"
      :button-text="viewText"
      @click="$emit('view', selection[0])"
      v-bind="viewProps"
    >
      <el-icon v-if="viewIcon"><View /></el-icon>
      {{ viewText }}
    </PermissionButton>

    <!-- 导出按钮 -->
    <PermissionButton
      v-if="showExport"
      :permission="`${basePermission}:export`"
      type="success"
      :button-text="exportText"
      @click="$emit('export')"
      v-bind="exportProps"
    >
      <el-icon v-if="exportIcon"><Download /></el-icon>
      {{ exportText }}
    </PermissionButton>

    <!-- 导入按钮 -->
    <PermissionButton
      v-if="showImport"
      :permission="`${basePermission}:import`"
      type="primary"
      :button-text="importText"
      @click="$emit('import')"
      v-bind="importProps"
    >
      <el-icon v-if="importIcon"><Upload /></el-icon>
      {{ importText }}
    </PermissionButton>

    <!-- 打印按钮 -->
    <PermissionButton
      v-if="showPrint && selection && selection.length > 0"
      :permission="`${basePermission}:print`"
      type="info"
      :button-text="printText"
      @click="$emit('print', selection)"
      v-bind="printProps"
    >
      <el-icon v-if="printIcon"><Printer /></el-icon>
      {{ printText }}
    </PermissionButton>

    <!-- 审核按钮 -->
    <PermissionButton
      v-if="showAudit && selection && selection.length > 0"
      :permission="`${basePermission}:audit`"
      type="warning"
      :button-text="auditText"
      @click="$emit('audit', selection)"
      v-bind="auditProps"
    >
      <el-icon v-if="auditIcon"><Check /></el-icon>
      {{ auditText }}
    </PermissionButton>

    <!-- 提交按钮 -->
    <PermissionButton
      v-if="showSubmit && selection && selection.length > 0"
      :permission="`${basePermission}:submit`"
      type="success"
      :button-text="submitText"
      @click="$emit('submit', selection)"
      v-bind="submitProps"
    >
      <el-icon v-if="submitIcon"><Check /></el-icon>
      {{ submitText }}
    </PermissionButton>

    <!-- 撤销按钮 -->
    <PermissionButton
      v-if="showCancel && selection && selection.length > 0"
      :permission="`${basePermission}:cancel`"
      type="warning"
      :button-text="cancelText"
      @click="$emit('cancel', selection)"
      v-bind="cancelProps"
    >
      <el-icon v-if="cancelIcon"><Close /></el-icon>
      {{ cancelText }}
    </PermissionButton>

    <!-- 自定义按钮插槽 -->
    <slot name="custom" :has-permission="hasButtonPermission"></slot>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PermissionButton from './PermissionButton.vue'
import { usePermission } from '../composables/usePermission'
import {
  Plus,
  Edit,
  Delete,
  View,
  Download,
  Upload,
  Printer,
  Check,
  Close
} from '@element-plus/icons-vue'

const props = defineProps({
  // 基础权限标识
  basePermission: {
    type: String,
    required: true
  },
  // 当前选中的数据项
  selection: {
    type: Array,
    default: () => []
  },
  // 显示控制
  showAdd: { type: Boolean, default: true },
  showEdit: { type: Boolean, default: true },
  showDelete: { type: Boolean, default: true },
  showView: { type: Boolean, default: false },
  showExport: { type: Boolean, default: false },
  showImport: { type: Boolean, default: false },
  showPrint: { type: Boolean, default: false },
  showAudit: { type: Boolean, default: false },
  showSubmit: { type: Boolean, default: false },
  showCancel: { type: Boolean, default: false },
  // 按钮文本
  addText: { type: String, default: '新增' },
  editText: { type: String, default: '编辑' },
  deleteText: { type: String, default: '删除' },
  viewText: { type: String, default: '查看' },
  exportText: { type: String, default: '导出' },
  importText: { type: String, default: '导入' },
  printText: { type: String, default: '打印' },
  auditText: { type: String, default: '审核' },
  submitText: { type: String, default: '提交' },
  cancelText: { type: String, default: '撤销' },
  // 图标控制
  addIcon: { type: Boolean, default: true },
  editIcon: { type: Boolean, default: true },
  deleteIcon: { type: Boolean, default: true },
  viewIcon: { type: Boolean, default: true },
  exportIcon: { type: Boolean, default: true },
  importIcon: { type: Boolean, default: true },
  printIcon: { type: Boolean, default: true },
  auditIcon: { type: Boolean, default: true },
  submitIcon: { type: Boolean, default: true },
  cancelIcon: { type: Boolean, default: true },
  // 按钮属性
  addProps: { type: Object, default: () => ({}) },
  editProps: { type: Object, default: () => ({}) },
  deleteProps: { type: Object, default: () => ({}) },
  viewProps: { type: Object, default: () => ({}) },
  exportProps: { type: Object, default: () => ({}) },
  importProps: { type: Object, default: () => ({}) },
  printProps: { type: Object, default: () => ({}) },
  auditProps: { type: Object, default: () => ({}) },
  submitProps: { type: Object, default: () => ({}) },
  cancelProps: { type: Object, default: () => ({}) }
})

const emit = defineEmits([
  'add',
  'edit',
  'delete',
  'view',
  'export',
  'import',
  'print',
  'audit',
  'submit',
  'cancel'
])

// 权限检查函数
const { hasButtonPermission: checkButtonPermission } = usePermission()

const hasButtonPermission = (action) => {
  return checkButtonPermission(props.basePermission, action)
}
</script>

<style scoped>
.permission-action-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.permission-action-group .el-button {
  margin-left: 0;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .permission-action-group {
    flex-direction: column;
    align-items: stretch;
  }
  
  .permission-action-group .el-button {
    width: 100%;
  }
}
</style>