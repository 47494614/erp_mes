<template>
  <el-dialog
    v-model="dialogVisible"
    title="保养记录详情"
    width="700px"
    :before-close="handleClose"
  >
    <div v-if="maintenance" class="maintenance-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="保养单号">
          {{ maintenance.maintenance_code }}
        </el-descriptions-item>
        <el-descriptions-item label="保养类型">
          <el-tag :type="getMaintenanceTypeColor(maintenance.maintenance_type)">
            {{ maintenance.maintenance_type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="保养日期">
          {{ formatDate(maintenance.maintenance_date) }}
        </el-descriptions-item>
        <el-descriptions-item label="保养人员">
          {{ maintenance.maintenance_person }}
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">
          {{ formatDateTime(maintenance.start_time) }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ formatDateTime(maintenance.end_time) }}
        </el-descriptions-item>
        <el-descriptions-item label="保养时长">
          {{ maintenance.duration_hours ? `${maintenance.duration_hours} 小时` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="保养费用">
          {{ maintenance.cost ? `¥${maintenance.cost}` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(maintenance.status)">
            {{ maintenance.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="下次保养">
          {{ formatDate(maintenance.next_maintenance_date) }}
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-section" v-if="maintenance.description">
        <h4>保养内容</h4>
        <p>{{ maintenance.description }}</p>
      </div>

      <div class="detail-section" v-if="maintenance.result">
        <h4>保养结果</h4>
        <p>{{ maintenance.result }}</p>
      </div>

      <div class="detail-section" v-if="maintenance.notes">
        <h4>备注</h4>
        <p>{{ maintenance.notes }}</p>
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
  maintenance: {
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

// 获取保养类型颜色
const getMaintenanceTypeColor = (type) => {
  const colorMap = {
    '日常保养': 'success',
    '定期保养': 'primary',
    '故障维修': 'warning',
    '大修': 'danger'
  }
  return colorMap[type] || 'info'
}

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    '计划中': 'info',
    '进行中': 'warning',
    '已完成': 'success',
    '已取消': 'danger'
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
.maintenance-detail {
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