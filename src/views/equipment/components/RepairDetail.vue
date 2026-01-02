<template>
  <el-dialog
    v-model="dialogVisible"
    title="维修记录详情"
    width="700px"
    :before-close="handleClose"
  >
    <div v-if="repair" class="repair-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="维修单号">
          {{ repair.repair_code }}
        </el-descriptions-item>
        <el-descriptions-item label="维修类型">
          <el-tag :type="getRepairTypeColor(repair.repair_type)">
            {{ repair.repair_type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="故障时间">
          {{ formatDateTime(repair.fault_date) }}
        </el-descriptions-item>
        <el-descriptions-item label="维修人员">
          {{ repair.repair_person }}
        </el-descriptions-item>
        <el-descriptions-item label="维修时间">
          {{ formatDateTime(repair.repair_date) }}
        </el-descriptions-item>
        <el-descriptions-item label="维修时长">
          {{ repair.repair_duration ? `${repair.repair_duration} 小时` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="维修费用">
          {{ repair.repair_cost ? `¥${repair.repair_cost}` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备件费用">
          {{ repair.spare_parts_cost ? `¥${repair.spare_parts_cost}` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="停机时间">
          {{ repair.downtime_hours ? `${repair.downtime_hours} 小时` : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(repair.status)">
            {{ repair.status }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-section" v-if="repair.fault_description">
        <h4>故障描述</h4>
        <p>{{ repair.fault_description }}</p>
      </div>

      <div class="detail-section" v-if="repair.repair_description">
        <h4>维修过程</h4>
        <p>{{ repair.repair_description }}</p>
      </div>

      <div class="detail-section" v-if="repair.result">
        <h4>维修结果</h4>
        <p>{{ repair.result }}</p>
      </div>

      <div class="detail-section" v-if="repair.notes">
        <h4>备注</h4>
        <p>{{ repair.notes }}</p>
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
  repair: {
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

// 获取维修类型颜色
const getRepairTypeColor = (type) => {
  const colorMap = {
    '紧急维修': 'danger',
    '计划维修': 'primary',
    '外委维修': 'warning'
  }
  return colorMap[type] || 'info'
}

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    '待维修': 'warning',
    '维修中': 'primary',
    '已完成': 'success',
    '已取消': 'danger'
  }
  return typeMap[status] || 'info'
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
.repair-detail {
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