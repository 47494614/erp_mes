<template>
  <div class="batch-merge">
    <el-steps :active="currentStep" finish-status="success" align-center>
      <el-step title="选择批次" />
      <el-step title="合并配置" />
      <el-step title="确认合并" />
    </el-steps>

    <!-- 步骤1: 选择批次 -->
    <div v-if="currentStep === 0" class="step-content">
      <h3>选择要合并的批次</h3>
      
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item>
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="批次号或产品信息"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchBatches">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table 
        :data="batchList" 
        border 
        @selection-change="handleSelectionChange"
        :row-class-name="getRowClassName"
      >
        <el-table-column type="selection" width="55" :selectable="isRowSelectable" />
        <el-table-column type="index" width="50" />
        <el-table-column prop="batchNumber" label="批次号" width="150" />
        <el-table-column prop="productInfo" label="产品信息" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="responsibleName" label="负责人" width="100" />
        <el-table-column prop="remark" label="备注" show-overflow-tooltip />
      </el-table>

      <div class="step-actions">
        <el-button 
          type="primary" 
          @click="nextStep"
          :disabled="selectedBatches.length < 2"
        >
          下一步
        </el-button>
      </div>
    </div>

    <!-- 步骤2: 合并配置 -->
    <div v-if="currentStep === 1" class="step-content">
      <h3>合并配置</h3>
      
      <el-form 
        ref="mergeFormRef"
        :model="mergeForm" 
        :rules="mergeRules"
        label-width="120px"
      >
        <el-form-item label="合并后的批次号" prop="newBatchNumber">
          <el-input v-model="mergeForm.newBatchNumber" placeholder="请输入新的批次号" />
        </el-form-item>
        
        <el-form-item label="合并方式" prop="mergeType">
          <el-radio-group v-model="mergeForm.mergeType">
            <el-radio label="physical">物理合并</el-radio>
            <el-radio label="logical">逻辑合并</el-radio>
            <el-radio label="replace">替换合并</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="数量处理" prop="quantityHandling">
          <el-radio-group v-model="mergeForm.quantityHandling">
            <el-radio label="sum">数量累加</el-radio>
            <el-radio label="max">取最大值</el-radio>
            <el-radio label="min">取最小值</el-radio>
            <el-radio label="custom">自定义</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item 
          v-if="mergeForm.quantityHandling === 'custom'" 
          label="自定义数量" 
          prop="customQuantity"
        >
          <el-input-number 
            v-model="mergeForm.customQuantity" 
            :min="0"
            placeholder="请输入数量"
          />
        </el-form-item>

        <el-form-item label="日期处理" prop="dateHandling">
          <el-radio-group v-model="mergeForm.dateHandling">
            <el-radio label="earliest">最早日期</el-radio>
            <el-radio label="latest">最晚日期</el-radio>
            <el-radio label="custom">自定义</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item 
          v-if="mergeForm.dateHandling === 'custom'" 
          label="自定义日期" 
          prop="customDate"
        >
          <el-date-picker
            v-model="mergeForm.customDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="负责人" prop="responsible">
          <el-select v-model="mergeForm.responsible" placeholder="请选择负责人" filterable>
            <el-option 
              v-for="user in userList" 
              :key="user.id" 
              :label="user.name" 
              :value="user.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="合并原因" prop="mergeReason">
          <el-select v-model="mergeForm.mergeReason" placeholder="请选择合并原因">
            <el-option label="生产优化" value="production_optimization" />
            <el-option label="库存整理" value="inventory_organization" />
            <el-option label="质量改善" value="quality_improvement" />
            <el-option label="客户要求" value="customer_requirement" />
            <el-option label="其他原因" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="mergeForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入合并备注"
          />
        </el-form-item>
      </el-form>

      <div class="merge-preview">
        <h4>合并预览</h4>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="源批次数量">
            {{ selectedBatches.length }} 个
          </el-descriptions-item>
          <el-descriptions-item label="总数量">
            {{ totalQuantity }}
          </el-descriptions-item>
          <el-descriptions-item label="最早批次">
            {{ earliestBatch }}
          </el-descriptions-item>
          <el-descriptions-item label="最晚批次">
            {{ latestBatch }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <div class="step-actions">
        <el-button @click="prevStep">上一步</el-button>
        <el-button type="primary" @click="nextStep">下一步</el-button>
      </div>
    </div>

    <!-- 步骤3: 确认合并 -->
    <div v-if="currentStep === 2" class="step-content">
      <h3>确认合并信息</h3>
      
      <div class="confirm-content">
        <el-alert
          title="合并确认"
          type="warning"
          :description="`您即将合并 ${selectedBatches.length} 个批次，此操作不可撤销，请确认信息无误。`"
          show-icon
          :closable="false"
        />

        <div class="batch-summary">
          <h4>批次合并详情</h4>
          
          <el-descriptions :column="3" border style="margin-bottom: 20px">
            <el-descriptions-item label="新批次号">
              <el-tag type="primary">{{ mergeForm.newBatchNumber }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="合并方式">
              {{ getMergeTypeText(mergeForm.mergeType) }}
            </el-descriptions-item>
            <el-descriptions-item label="负责人">
              {{ getResponsibleName(mergeForm.responsible) }}
            </el-descriptions-item>
          </el-descriptions>

          <h5>源批次信息</h5>
          <el-table :data="selectedBatches" border>
            <el-table-column prop="batchNumber" label="批次号" width="150" />
            <el-table-column prop="productInfo" label="产品信息" />
            <el-table-column prop="quantity" label="数量" width="100" />
            <el-table-column prop="productionDate" label="生产日期" width="120" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <el-form>
          <el-form-item>
            <el-checkbox v-model="confirmed">
              我已确认上述信息无误，并了解合并操作的后果
            </el-checkbox>
          </el-form-item>
        </el-form>
      </div>

      <div class="step-actions">
        <el-button @click="prevStep">上一步</el-button>
        <el-button 
          type="primary" 
          @click="handleMerge"
          :loading="merging"
          :disabled="!confirmed"
        >
          确认合并
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { api } from '@/services/api'
import dayjs from 'dayjs'

const emit = defineEmits(['success'])

// 响应式数据
const currentStep = ref(0)
const mergeFormRef = ref(null)
const merging = ref(false)
const confirmed = ref(false)

const selectedBatches = ref([])
const batchList = ref([])
const userList = ref([])

const searchForm = reactive({
  keyword: '',
  dateRange: []
})

const mergeForm = reactive({
  newBatchNumber: '',
  mergeType: 'logical',
  quantityHandling: 'sum',
  customQuantity: 0,
  dateHandling: 'latest',
  customDate: '',
  responsible: '',
  mergeReason: '',
  remarks: ''
})

const mergeRules = {
  newBatchNumber: [
    { required: true, message: '请输入新批次号', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  mergeType: [
    { required: true, message: '请选择合并方式', trigger: 'change' }
  ],
  quantityHandling: [
    { required: true, message: '请选择数量处理方式', trigger: 'change' }
  ],
  dateHandling: [
    { required: true, message: '请选择日期处理方式', trigger: 'change' }
  ],
  responsible: [
    { required: true, message: '请选择负责人', trigger: 'change' }
  ],
  mergeReason: [
    { required: true, message: '请选择合并原因', trigger: 'change' }
  ]
}

// 计算属性
const totalQuantity = computed(() => {
  return selectedBatches.value.reduce((total, batch) => total + (batch.quantity || 0), 0)
})

const earliestBatch = computed(() => {
  if (selectedBatches.value.length === 0) return ''
  const sorted = [...selectedBatches.value].sort((a, b) => 
    new Date(a.productionDate) - new Date(b.productionDate)
  )
  return sorted[0]?.batchNumber || ''
})

const latestBatch = computed(() => {
  if (selectedBatches.value.length === 0) return ''
  const sorted = [...selectedBatches.value].sort((a, b) => 
    new Date(b.productionDate) - new Date(a.productionDate)
  )
  return sorted[0]?.batchNumber || ''
})

// 方法
const loadBatchList = async () => {
  try {
    const response = await api.get('/quality/traceability/batch/list')
    batchList.value = response.data || []
  } catch (error) {
    console.error('获取批次列表失败:', error)
    // 模拟数据
    batchList.value = [
      {
        id: 1,
        batchNumber: 'B202401001',
        productInfo: 'P001 - 智能传感器模块',
        status: 'completed',
        quantity: 100,
        productionDate: '2024-01-15',
        responsibleName: '张三',
        remark: '正常生产批次'
      },
      {
        id: 2,
        batchNumber: 'B202401002',
        productInfo: 'P001 - 智能传感器模块',
        status: 'completed',
        quantity: 150,
        productionDate: '2024-01-16',
        responsibleName: '李四',
        remark: '补充生产批次'
      }
    ]
  }
}

const loadUserList = async () => {
  try {
    const response = await api.get('/system/users')
    userList.value = response.data || []
  } catch (error) {
    console.error('获取用户列表失败:', error)
    // 模拟数据
    userList.value = [
      { id: 1, name: '张三' },
      { id: 2, name: '李四' },
      { id: 3, name: '王五' }
    ]
  }
}

const searchBatches = () => {
  loadBatchList()
}

const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.dateRange = []
  loadBatchList()
}

const handleSelectionChange = (selection) => {
  selectedBatches.value = selection
  
  // 自动生成新批次号
  if (selection.length >= 2) {
    const firstBatch = selection[0]
    const date = dayjs().format('YYYYMM')
    mergeForm.newBatchNumber = `MERGE_${date}_${selection.length}B`
  }
}

const getRowClassName = ({ row }) => {
  return selectedBatches.value.some(batch => batch.id === row.id) ? 'selected-row' : ''
}

const isRowSelectable = (row) => {
  // 只有相同产品的批次才能合并
  if (selectedBatches.value.length === 0) return true
  
  const firstBatch = selectedBatches.value[0]
  return row.productInfo === firstBatch.productInfo
}

const nextStep = async () => {
  if (currentStep.value === 0) {
    if (selectedBatches.value.length < 2) {
      ElMessage.warning('请至少选择2个批次进行合并')
      return
    }
  } else if (currentStep.value === 1) {
    if (!mergeFormRef.value) return
    try {
      await mergeFormRef.value.validate()
    } catch {
      return
    }
  }
  
  currentStep.value++
}

const prevStep = () => {
  currentStep.value--
}

const handleMerge = async () => {
  if (!confirmed.value) {
    ElMessage.warning('请先确认合并信息')
    return
  }

  try {
    merging.value = true
    
    const mergeData = {
      batchIds: selectedBatches.value.map(batch => batch.id),
      newBatchNumber: mergeForm.newBatchNumber,
      mergeType: mergeForm.mergeType,
      quantityHandling: mergeForm.quantityHandling,
      customQuantity: mergeForm.customQuantity,
      dateHandling: mergeForm.dateHandling,
      customDate: mergeForm.customDate,
      responsible: mergeForm.responsible,
      mergeReason: mergeForm.mergeReason,
      remarks: mergeForm.remarks
    }
    
    await api.post('/quality/traceability/batch/merge', mergeData)
    
    ElMessage.success('批次合并成功')
    emit('success')
  } catch (error) {
    console.error('批次合并失败:', error)
    ElMessage.error('批次合并失败: ' + (error.response?.data?.message || error.message))
  } finally {
    merging.value = false
  }
}

const getStatusType = (status) => {
  const types = {
    planned: '',
    in_production: 'warning',
    completed: 'success',
    shipped: 'info',
    abnormal: 'danger'
  }
  return types[status] || ''
}

const getStatusText = (status) => {
  const texts = {
    planned: '计划中',
    in_production: '生产中',
    completed: '已完成',
    shipped: '已出库',
    abnormal: '异常'
  }
  return texts[status] || status
}

const getMergeTypeText = (type) => {
  const texts = {
    physical: '物理合并',
    logical: '逻辑合并',
    replace: '替换合并'
  }
  return texts[type] || type
}

const getResponsibleName = (responsibleId) => {
  const user = userList.value.find(u => u.id === responsibleId)
  return user?.name || ''
}

// 生命周期
onMounted(() => {
  loadBatchList()
  loadUserList()
})
</script>

<style scoped>
.batch-merge {
  padding: 0;
}

.step-content {
  margin-top: 24px;
}

.step-content h3 {
  margin: 0 0 20px 0;
  color: #303133;
}

.search-form {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
}

.step-actions {
  margin-top: 24px;
  text-align: center;
}

.step-actions .el-button {
  margin: 0 8px;
}

:deep(.selected-row) {
  background-color: #f0f9ff;
}

.merge-preview {
  margin-top: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
}

.merge-preview h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

.confirm-content {
  margin-top: 20px;
}

.batch-summary {
  margin-top: 20px;
}

.batch-summary h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

.batch-summary h5 {
  margin: 16px 0 12px 0;
  color: #606266;
}

:deep(.el-alert) {
  margin-bottom: 20px;
}
</style>