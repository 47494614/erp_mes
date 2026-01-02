<template>
  <el-dialog
    v-model="dialogVisible"
    title="运行日志详情"
    width="600px"
    :before-close="handleClose"
  >
    <div v-if="runtimeLog" class="runtime-log-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录日期">
          {{ formatDate(runtimeLog.log_date) }}
        </el-descriptions-item>
        <el-descriptions-item label="运行状态">
          <el-tag :type="getStatusType(runtimeLog.status)">
            {{ runtimeLog.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">
          {{ formatDateTime(runtimeLog.start_time) }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ formatDateTime(runtimeLog.end_time) }}
        </el-descriptions-item>
        <el-descriptions-item label="运行时间">
          {{ runtimeLog.runtime_hours ? `${runtimeLog.runtime_hours} 小时` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="产量">
          {{ runtimeLog.output_quantity || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="操作员" span="2">
          {{ runtimeLog.operator || '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-section" v-if="runtimeLog.notes">
        <h4>备注</h4>
        <p>{{ runtimeLog.notes }}</p>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  runtimeLog: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

// 计算属性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    '正常': 'success',
    '异常': 'warning',
    '停机': 'danger'
  }
  return typeMap[status] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}
</script>

<style scoped>
.runtime-log-detail {
  padding: 0;
}

.detail-section {
  margin-top: 20px;
}

.detail-section h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
}

.detail-section p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
  white-space: pre-wrap;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

:deep(.el-descriptions__label) {
  font-weight: 600;
  color: #606266;
}

:deep(.el-descriptions__content) {
  color: #303133;
}
</style>