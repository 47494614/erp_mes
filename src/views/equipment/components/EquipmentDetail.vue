<template>
  <el-dialog
    v-model="dialogVisible"
    title="设备详情"
    width="900px"
    :before-close="handleClose"
  >
    <div v-if="equipment" class="equipment-detail">
      <!-- 基本信息 -->
      <el-card class="detail-card">
        <template #header>
          <div class="card-header">
            <span>基本信息</span>
            <el-tag :type="getStatusType(equipment.status)" size="large">
              {{ equipment.status }}
            </el-tag>
          </div>
        </template>
        
        <el-descriptions :column="3" border>
          <el-descriptions-item label="设备编码">
            {{ equipment.equipment_code }}
          </el-descriptions-item>
          <el-descriptions-item label="设备名称">
            {{ equipment.equipment_name }}
          </el-descriptions-item>
          <el-descriptions-item label="设备类型">
            {{ equipment.equipment_type }}
          </el-descriptions-item>
          <el-descriptions-item label="设备型号">
            {{ equipment.model || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="制造商">
            {{ equipment.manufacturer || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="序列号">
            {{ equipment.serial_number || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="所属部门">
            {{ equipment.department_name || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="存放位置">
            {{ equipment.location_name || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="责任人">
            {{ equipment.responsible_person || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 技术参数 -->
      <el-card class="detail-card">
        <template #header>
          <span>技术参数</span>
        </template>
        
        <el-descriptions :column="3" border>
          <el-descriptions-item label="设备产能">
            {{ equipment.capacity ? `${equipment.capacity} ${equipment.unit || ''}` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="功率">
            {{ equipment.power ? `${equipment.power} kW` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="重量">
            {{ equipment.weight ? `${equipment.weight} kg` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="设备尺寸">
            {{ equipment.dimensions || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="使用年限">
            {{ equipment.useful_life_years ? `${equipment.useful_life_years} 年` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="总运行时间">
            {{ equipment.total_runtime ? `${equipment.total_runtime} 小时` : '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 财务信息 -->
      <el-card class="detail-card">
        <template #header>
          <span>财务信息</span>
        </template>
        
        <el-descriptions :column="3" border>
          <el-descriptions-item label="采购日期">
            {{ formatDate(equipment.purchase_date) }}
          </el-descriptions-item>
          <el-descriptions-item label="安装日期">
            {{ formatDate(equipment.install_date) }}
          </el-descriptions-item>
          <el-descriptions-item label="采购成本">
            {{ equipment.purchase_cost ? `¥${equipment.purchase_cost}` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="当前价值">
            {{ equipment.current_value ? `¥${equipment.current_value}` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="保养周期">
            {{ equipment.maintenance_cycle ? `${equipment.maintenance_cycle} 天` : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="上次保养">
            {{ formatDate(equipment.last_maintenance_date) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 备注信息 -->
      <el-card class="detail-card" v-if="equipment.notes">
        <template #header>
          <span>备注信息</span>
        </template>
        <p>{{ equipment.notes }}</p>
      </el-card>

      
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import MaintenanceRecords from './MaintenanceRecords.vue'
import RepairRecords from './RepairRecords.vue'
import RuntimeLogs from './RuntimeLogs.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  equipment: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

// 响应式数据
const activeTab = ref('maintenance')

// 计算属性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// 监听对话框显示状态
watch(dialogVisible, (val) => {
  if (val) {
    activeTab.value = 'maintenance'
  }
})

// 标签页切换
const handleTabClick = (tab) => {
  console.log('切换到标签页:', tab.props.name)
}

// 获取状态标签类型
const getStatusType = (status) => {
  const typeMap = {
    '正常': 'success',
    '运行': 'primary',
    '停机': 'info',
    '维修': 'warning',
    '故障': 'danger',
    '报废': 'info'
  }
  return typeMap[status] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}
</script>

<style scoped>
.equipment-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-card {
  margin-bottom: 20px;
}

.detail-card:last-child {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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