<template>
  <div class="batch-create">
    <el-form
      ref="batchFormRef"
      :model="batchForm"
      :rules="batchRules"
      label-width="120px"
    >
      <el-form-item label="产品信息" prop="productInfo">
        <el-input 
          v-model="batchForm.productInfo" 
          placeholder="请选择产品"
          readonly
          @click="handleSelectProduct"
        >
          <template #suffix>
            <el-button @click="handleSelectProduct" circle>
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="批次类型" prop="batchType">
        <el-select v-model="batchForm.batchType" placeholder="请选择批次类型">
          <el-option label="生产批次" value="production" />
          <el-option label="试制批次" value="trial" />
          <el-option label="返工批次" value="rework" />
          <el-option label="特殊批次" value="special" />
        </el-select>
      </el-form-item>

      <el-form-item label="批次编码规则" prop="codeRule">
        <el-select v-model="batchForm.codeRule" placeholder="请选择编码规则">
          <el-option label="标准规则" value="standard" />
          <el-option label="自定义规则" value="custom" />
        </el-select>
      </el-form-item>

      <el-form-item label="批次号前缀" prop="batchPrefix">
        <el-input v-model="batchForm.batchPrefix" placeholder="如：B202401" />
      </el-form-item>

      <el-form-item label="批次数量" prop="batchCount">
        <el-input-number 
          v-model="batchForm.batchCount" 
          :min="1" 
          :max="1000"
          placeholder="请输入批次数量"
        />
      </el-form-item>

      <el-form-item label="计划开始日期" prop="planStartDate">
        <el-date-picker
          v-model="batchForm.planStartDate"
          type="date"
          placeholder="选择计划开始日期"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="计划完成日期" prop="planEndDate">
        <el-date-picker
          v-model="batchForm.planEndDate"
          type="date"
          placeholder="选择计划完成日期"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="批次负责人" prop="responsible">
        <el-select v-model="batchForm.responsible" placeholder="请选择负责人" filterable>
          <el-option 
            v-for="user in userList" 
            :key="user.id" 
            :label="user.name" 
            :value="user.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="备注" prop="remarks">
        <el-input
          v-model="batchForm.remarks"
          type="textarea"
          :rows="3"
          placeholder="请输入备注信息"
        />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handlePreviewBatch">
          <el-icon><View /></el-icon> 预览批次
        </el-button>
        <el-button type="success" @click="handleSubmit" :loading="submitting">
          <el-icon><Check /></el-icon> 创建批次
        </el-button>
        <el-button @click="handleReset">
          <el-icon><Refresh /></el-icon> 重置
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 批次预览 -->
    <div v-if="previewBatches.length > 0" class="batch-preview">
      <h4>批次预览</h4>
      <el-table :data="previewBatches" border max-height="300">
        <el-table-column type="index" width="50" />
        <el-table-column prop="batchNumber" label="批次号" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag type="info">计划中</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="planStartDate" label="计划开始日期" width="120" />
        <el-table-column prop="planEndDate" label="计划完成日期" width="120" />
        <el-table-column prop="responsibleName" label="负责人" width="100" />
      </el-table>
    </div>

    <!-- 产品选择对话框 -->
    <el-dialog
      v-model="productDialogVisible"
      title="选择产品"
      width="800px"
    >
      <el-form :model="productSearchForm" inline>
        <el-form-item>
          <el-input 
            v-model="productSearchForm.keyword" 
            placeholder="产品编码或名称"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchProducts">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="productList" @row-click="handleSelectProductRow">
        <el-table-column prop="code" label="产品编码" width="120" />
        <el-table-column prop="name" label="产品名称" />
        <el-table-column prop="category" label="产品类别" width="120" />
        <el-table-column prop="specification" label="规格型号" width="150" />
        <el-table-column prop="unit" label="单位" width="80" />
      </el-table>

      <template #footer>
        <el-button @click="productDialogVisible = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, View, Check, Refresh } from '@element-plus/icons-vue'
import { api } from '@/services/api'
import dayjs from 'dayjs'

const emit = defineEmits(['success'])

// 响应式数据
const batchFormRef = ref(null)
const submitting = ref(false)
const productDialogVisible = ref(false)
const previewBatches = ref([])

const batchForm = reactive({
  productInfo: '',
  productId: '',
  batchType: 'production',
  codeRule: 'standard',
  batchPrefix: '',
  batchCount: 1,
  planStartDate: '',
  planEndDate: '',
  responsible: '',
  remarks: ''
})

const productSearchForm = reactive({
  keyword: ''
})

const userList = ref([])
const productList = ref([])

// 验证规则
const batchRules = {
  productInfo: [
    { required: true, message: '请选择产品', trigger: 'change' }
  ],
  batchType: [
    { required: true, message: '请选择批次类型', trigger: 'change' }
  ],
  codeRule: [
    { required: true, message: '请选择编码规则', trigger: 'change' }
  ],
  batchPrefix: [
    { required: true, message: '请输入批次号前缀', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  batchCount: [
    { required: true, message: '请输入批次数量', trigger: 'blur' },
    { type: 'number', min: 1, max: 1000, message: '批次数量在 1-1000 之间', trigger: 'blur' }
  ],
  planStartDate: [
    { required: true, message: '请选择计划开始日期', trigger: 'change' }
  ],
  planEndDate: [
    { required: true, message: '请选择计划完成日期', trigger: 'change' }
  ],
  responsible: [
    { required: true, message: '请选择批次负责人', trigger: 'change' }
  ]
}

// 方法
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

const loadProductList = async () => {
  try {
    const response = await api.get('/baseData/products')
    productList.value = response.data || []
  } catch (error) {
    console.error('获取产品列表失败:', error)
    // 模拟数据
    productList.value = [
      { id: 1, code: 'P001', name: '智能传感器模块', category: '电子产品', specification: 'V2.0', unit: '个' },
      { id: 2, code: 'P002', name: '控制单元主板', category: '电子产品', specification: 'Standard', unit: '块' },
      { id: 3, code: 'P003', name: '显示屏组件', category: '显示设备', specification: '7inch', unit: '套' }
    ]
  }
}

const handleSelectProduct = () => {
  productDialogVisible.value = true
  searchProducts()
}

const searchProducts = () => {
  // 这里可以调用API搜索产品
  loadProductList()
}

const handleSelectProductRow = (row) => {
  batchForm.productInfo = `${row.code} - ${row.name}`
  batchForm.productId = row.id
  productDialogVisible.value = false
  
  // 自动生成批次前缀
  if (!batchForm.batchPrefix) {
    const date = dayjs().format('YYYYMM')
    batchForm.batchPrefix = `B${date}`
  }
}

const handlePreviewBatch = () => {
  batchFormRef.value.validate((valid) => {
    if (valid) {
      generateBatchPreview()
    }
  })
}

const generateBatchPreview = () => {
  const batches = []
  const startDate = dayjs(batchForm.planStartDate)
  const endDate = dayjs(batchForm.planEndDate)
  const responsibleUser = userList.value.find(u => u.id === batchForm.responsible)
  
  for (let i = 1; i <= batchForm.batchCount; i++) {
    const batchNumber = generateBatchNumber(i)
    batches.push({
      batchNumber,
      status: 'planned',
      planStartDate: batchForm.planStartDate,
      planEndDate: batchForm.planEndDate,
      responsibleName: responsibleUser?.name || '',
      productId: batchForm.productId
    })
  }
  
  previewBatches.value = batches
}

const generateBatchNumber = (index) => {
  const prefix = batchForm.batchPrefix
  const sequence = String(index).padStart(3, '0')
  
  switch (batchForm.codeRule) {
    case 'standard':
      return `${prefix}${sequence}`
    case 'custom':
      return `${prefix}-${sequence}`
    default:
      return `${prefix}${sequence}`
  }
}

const handleSubmit = async () => {
  if (!batchFormRef.value) return
  
  try {
    await batchFormRef.value.validate()
    
    submitting.value = true
    
    const batchData = {
      productId: batchForm.productId,
      batchType: batchForm.batchType,
      batchPrefix: batchForm.batchPrefix,
      batchCount: batchForm.batchCount,
      planStartDate: dayjs(batchForm.planStartDate).format('YYYY-MM-DD'),
      planEndDate: dayjs(batchForm.planEndDate).format('YYYY-MM-DD'),
      responsible: batchForm.responsible,
      remarks: batchForm.remarks
    }
    
    await api.post('/quality/traceability/batch/create', batchData)
    
    ElMessage.success('批次创建成功')
    emit('success')
    handleReset()
  } catch (error) {
    console.error('创建批次失败:', error)
    ElMessage.error('创建批次失败: ' + (error.response?.data?.message || error.message))
  } finally {
    submitting.value = false
  }
}

const handleReset = () => {
  if (batchFormRef.value) {
    batchFormRef.value.resetFields()
  }
  previewBatches.value = []
}

// 生命周期
onMounted(() => {
  loadUserList()
  loadProductList()
})
</script>

<style scoped>
.batch-create {
  padding: 0;
}

.batch-preview {
  margin-top: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
}

.batch-preview h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

:deep(.el-input-group__append) {
  padding: 0;
}

:deep(.el-input-group__append .el-button) {
  border: none;
  border-radius: 0 4px 4px 0;
}
</style>