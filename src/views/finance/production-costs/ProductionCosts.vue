<template>
  <div class="production-costs">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>生产费用管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增费用
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="statistics-row">
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ statistics.total_count || 0 }}</div>
          <div class="stat-label">费用单总数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">¥{{ formatMoney(statistics.total_amount || 0) }}</div>
          <div class="stat-label">费用总额</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">¥{{ formatMoney(statistics.avg_amount || 0) }}</div>
          <div class="stat-label">平均费用</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ getPendingCount() }}</div>
          <div class="stat-label">待审批</div>
        </div>
      </el-card>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="费用单号">
          <el-input v-model="searchForm.search" placeholder="输入费用单号或描述" clearable />
        </el-form-item>
        <el-form-item label="费用类型">
          <el-select v-model="searchForm.costType" placeholder="选择费用类型" clearable>
            <el-option label="原材料费用" value="material" />
            <el-option label="人工费用" value="labor" />
            <el-option label="设备费用" value="equipment" />
            <el-option label="制造费用" value="overhead" />
            <el-option label="其他费用" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已审批" value="approved" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="费用日期">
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
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="data-card">
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="cost_code" label="费用单号" width="140" />
        <el-table-column prop="cost_date" label="费用日期" width="110" />
        <el-table-column prop="cost_type" label="费用类型" width="100">
          <template #default="scope">
            <el-tag :type="getCostTypeTagType(scope.row.cost_type)">
              {{ getCostTypeText(scope.row.cost_type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="center_name" label="成本中心" width="120" />
        <el-table-column prop="product_name" label="关联产品" width="120" />
        <el-table-column prop="amount" label="费用金额" width="120" align="right">
          <template #default="scope">
            <span class="amount-text">¥{{ formatMoney(scope.row.amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="responsible_person" label="负责人" width="100" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="费用说明" min-width="150" show-overflow-tooltip />
        <el-table-column prop="created_at" label="创建时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button v-if="scope.row.status === 'draft'" size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button v-if="scope.row.status === 'confirmed'" size="small" type="success" @click="handleApprove(scope.row)">审批</el-button>
            <el-button v-if="scope.row.status === 'draft'" size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="cost-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="费用单号" prop="cost_code">
              <el-input v-model="form.cost_code" placeholder="自动生成" :disabled="form.id" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="费用日期" prop="cost_date">
              <el-date-picker
                v-model="form.cost_date"
                type="date"
                placeholder="选择费用日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="费用类型" prop="cost_type">
              <el-select v-model="form.cost_type" placeholder="选择费用类型" style="width: 100%">
                <el-option label="原材料费用" value="material" />
                <el-option label="人工费用" value="labor" />
                <el-option label="设备费用" value="equipment" />
                <el-option label="制造费用" value="overhead" />
                <el-option label="其他费用" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="成本中心" prop="cost_center_id">
              <el-select v-model="form.cost_center_id" placeholder="选择成本中心" style="width: 100%">
                <el-option
                  v-for="center in costCenters"
                  :key="center.id"
                  :label="center.center_name"
                  :value="center.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="费用金额" prop="amount">
              <el-input-number
                v-model="form.amount"
                :precision="2"
                :min="0"
                style="width: 100%"
                placeholder="输入费用金额"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="responsible_person">
              <el-input v-model="form.responsible_person" placeholder="输入负责人姓名" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="关联产品">
          <el-select v-model="form.product_id" placeholder="选择关联产品" style="width: 100%" clearable>
            <el-option
              v-for="product in products"
              :key="product.id"
              :label="product.product_name"
              :value="product.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="费用说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="输入费用说明"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 审批对话框 -->
    <el-dialog title="费用审批" v-model="approveDialogVisible" width="500px">
      <el-form :model="approveForm" label-width="100px">
        <el-form-item label="审批结果">
          <el-radio-group v-model="approveForm.status">
            <el-radio value="approved">通过</el-radio>
            <el-radio value="cancelled">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批意见">
          <el-input
            v-model="approveForm.approval_notes"
            type="textarea"
            :rows="3"
            placeholder="输入审批意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitApprove">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Download, Search, Refresh } from '@element-plus/icons-vue'
import { productionCostApi } from '@/services/api'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const statistics = ref({})
const costCenters = ref([])
const products = ref([])
const dialogVisible = ref(false)
const approveDialogVisible = ref(false)
const formRef = ref()

// 搜索表单
const searchForm = reactive({
  search: '',
  costType: '',
  status: '',
  dateRange: []
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 表单数据
const form = reactive({
  id: null,
  cost_code: '',
  cost_date: '',
  cost_type: '',
  cost_center_id: '',
  amount: 0,
  product_id: '',
  description: '',
  responsible_person: ''
})

// 审批表单
const approveForm = reactive({
  id: null,
  status: 'approved',
  approval_notes: ''
})

// 表单校验规则
const rules = {
  cost_code: [{ required: true, message: '请输入费用单号', trigger: 'blur' }],
  cost_date: [{ required: true, message: '请选择费用日期', trigger: 'change' }],
  cost_type: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
  cost_center_id: [{ required: true, message: '请选择成本中心', trigger: 'change' }],
  amount: [{ required: true, message: '请输入费用金额', trigger: 'blur' }],
  description: [{ required: true, message: '请输入费用说明', trigger: 'blur' }]
}

// 计算属性
const dialogTitle = computed(() => {
  return form.id ? '编辑生产费用' : '新增生产费用'
})

// 生命周期
onMounted(() => {
  fetchData()
  fetchStatistics()
  fetchCostCenters()
  fetchProducts()
})

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const response = await productionCostApi.getProductionCosts(params)
    tableData.value = response.data
    pagination.total = response.total
  } catch (error) {
    ElMessage.error('获取生产费用数据失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const response = await productionCostApi.getCostStatistics(searchForm)
    statistics.value = response.data.overall
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取成本中心
const fetchCostCenters = async () => {
  try {
    // 模拟数据，实际应该从API获取
    costCenters.value = [
      { id: 1, center_name: '生产一车间' },
      { id: 2, center_name: '生产二车间' },
      { id: 3, center_name: '装配车间' }
    ]
  } catch (error) {
    console.error('获取成本中心失败:', error)
  }
}

// 获取产品列表
const fetchProducts = async () => {
  try {
    // 模拟数据，实际应该从API获取
    products.value = [
      { id: 1, product_name: '产品A' },
      { id: 2, product_name: '产品B' },
      { id: 3, product_name: '产品C' }
    ]
  } catch (error) {
    console.error('获取产品列表失败:', error)
  }
}

// 处理搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
  fetchStatistics()
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    search: '',
    costType: '',
    status: '',
    dateRange: []
  })
  handleSearch()
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.pageSize = size
  fetchData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  fetchData()
}

// 新增
const handleAdd = () => {
  resetForm()
  form.cost_code = generateCostCode()
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

// 查看
const handleView = (row) => {
  // 实现查看详情逻辑
  ElMessage.info('查看功能开发中...')
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确认删除该生产费用记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await productionCostApi.deleteProductionCost(row.id)
      ElMessage.success('删除成功')
      fetchData()
      fetchStatistics()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 审批
const handleApprove = (row) => {
  approveForm.id = row.id
  approveForm.status = 'approved'
  approveForm.approval_notes = ''
  approveDialogVisible.value = true
}

// 提交审批
const handleSubmitApprove = async () => {
  try {
    await productionCostApi.approveProductionCost(approveForm.id, {
      status: approveForm.status,
      approval_notes: approveForm.approval_notes
    })
    ElMessage.success('审批操作成功')
    approveDialogVisible.value = false
    fetchData()
    fetchStatistics()
  } catch (error) {
    ElMessage.error('审批操作失败')
  }
}

// 导出
const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    
    if (form.id) {
      await productionCostApi.updateProductionCost(form.id, form)
      ElMessage.success('更新成功')
    } else {
      await productionCostApi.createProductionCost(form)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchData()
    fetchStatistics()
  } catch (error) {
    if (error !== false) {
      ElMessage.error(form.id ? '更新失败' : '创建失败')
    }
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(form, {
    id: null,
    cost_code: '',
    cost_date: '',
    cost_type: '',
    cost_center_id: '',
    amount: 0,
    product_id: '',
    description: '',
    responsible_person: ''
  })
}

// 生成费用单号
const generateCostCode = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `COST${dateStr}${random}`
}

// 格式化金额
const formatMoney = (amount) => {
  return Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

// 获取费用类型文本
const getCostTypeText = (type) => {
  const typeMap = {
    material: '原材料费用',
    labor: '人工费用',
    equipment: '设备费用',
    overhead: '制造费用',
    other: '其他费用'
  }
  return typeMap[type] || type
}

// 获取费用类型标签类型
const getCostTypeTagType = (type) => {
  const typeMap = {
    material: 'primary',
    labor: 'success',
    equipment: 'warning',
    overhead: 'info',
    other: ''
  }
  return typeMap[type] || ''
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    draft: '草稿',
    confirmed: '已确认',
    approved: '已审批',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const statusMap = {
    draft: 'info',
    confirmed: 'warning',
    approved: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || ''
}

// 获取待审批数量
const getPendingCount = () => {
  return tableData.value.filter(item => item.status === 'confirmed').length
}
</script>

<style scoped>
.production-costs {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.page-header h2 {
  margin: 0;
  color: #303133;
  font-size: 24px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.statistics-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.stat-item {
  text-align: center;
  padding: 20px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.search-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.search-form {
  padding: 10px 0;
}

.data-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.amount-text {
  font-weight: bold;
  color: #e6a23c;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.cost-form {
  padding: 20px;
}
</style>