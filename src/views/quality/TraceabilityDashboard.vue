<template>
  <div class="traceability-dashboard">
    <!-- 页面头部 -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="title-section">
          <el-icon class="title-icon"><Connection /></el-icon>
          <div>
            <h1>产品追溯管理</h1>
            <p class="subtitle">全流程质量追溯与合规管理平台</p>
          </div>
        </div>
        <div class="actions-section">
          <el-button type="primary" @click="handleCreateTrace">
            <el-icon><Plus /></el-icon>新增追溯
          </el-button>
          <el-button @click="handleBatchOperation">
            <el-icon><Operation /></el-icon>批次管理
          </el-button>
          <el-button @click="handleDataAnalysis">
            <el-icon><TrendCharts /></el-icon>数据分析
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计概览 -->
    <el-card class="stats-card">
      <template #header>
        <div class="stats-header">
          <span>追溯统计概览</span>
          <el-button link @click="refreshStats">
            <el-icon><Refresh /></el-icon>刷新
          </el-button>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item primary">
            <div class="stat-icon">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总追溯记录</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item success">
            <div class="stat-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.completed }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item warning">
            <div class="stat-icon">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.inProgress }}</div>
              <div class="stat-label">进行中</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item danger">
            <div class="stat-icon">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.exception }}</div>
              <div class="stat-label">异常记录</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 查询与过滤区 -->
    <el-card class="filter-card">
      <el-row :gutter="20">
        <el-col :span="18">
          <el-form :model="searchForm" label-width="80px" class="search-form">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="产品编码">
                  <el-input 
                    v-model="searchForm.productCode" 
                    placeholder="请输入产品编码"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="批次号">
                  <el-input 
                    v-model="searchForm.batchNumber" 
                    placeholder="请输入批次号"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="生产日期">
                  <el-date-picker
                    v-model="searchForm.productionDate"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-col>
        <el-col :span="6">
          <div class="filter-actions">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </div>
        </el-col>
      </el-row>
      
      <!-- 快速过滤 -->
      <div class="quick-filters">
        <span class="filter-label">快速过滤：</span>
        <el-tag 
          v-for="filter in quickFilters" 
          :key="filter.key"
          :type="activeFilter === filter.key ? 'primary' : ''"
          class="filter-tag"
          @click="applyQuickFilter(filter.key)"
        >
          {{ filter.label }}
        </el-tag>
      </div>
    </el-card>

    <!-- 追溯记录列表 -->
    <el-card class="records-card">
      <template #header>
        <div class="records-header">
          <span>追溯记录列表</span>
          <div class="records-actions">
            <el-button link @click="refreshTable">
              <el-icon><Refresh /></el-icon>刷新
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productCode" label="产品编码" width="120" />
        <el-table-column prop="productName" label="产品名称" width="150" />
        <el-table-column prop="batchNumber" label="批次号" width="120" />
        <el-table-column prop="productionDate" label="生产日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.productionDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="记录详情" width="250">
          <template #default="{ row }">
            <div class="record-details">
              <div class="detail-item">
                <span class="label">工序:</span>
                <el-button type="primary" size="small" link @click="viewProcessDetails(row)">
                  {{ row.processCount || 0 }}条记录
                </el-button>
              </div>
              <div class="detail-item">
                <span class="label">物料:</span>
                <el-button type="success" size="small" link @click="viewMaterialDetails(row)">
                  {{ row.materialCount || 0 }}条记录
                </el-button>
              </div>
              <div class="detail-item">
                <span class="label">质检:</span>
                <el-button type="warning" size="small" link @click="viewQualityDetails(row)">
                  {{ row.qualityCount || 0 }}条记录
                </el-button>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button size="small" type="primary" @click="handleView(row)">
                查看
              </el-button>
              <el-button size="small" @click="handleEdit(row)">
                编辑
              </el-button>
              <el-dropdown @command="(command) => handleCommand(command, row)">
                <el-button size="small">
                  更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="traceChart">
                      <el-icon><Connection /></el-icon>追溯图
                    </el-dropdown-item>
                    <el-dropdown-item command="export">
                      <el-icon><Download /></el-icon>导出
                    </el-dropdown-item>
                    <el-dropdown-item command="print">
                      <el-icon><Printer /></el-icon>打印
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" divided>
                      <el-icon><Delete /></el-icon>删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="pagination.currentPage"
          :page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :small="false"
          :disabled="false"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 追溯详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="detailDialogTitle"
      width="800px"
      destroy-on-close
    >
      <traceability-detail 
        :record="selectedRecord"
        :view-mode="dialogViewMode"
        @refresh="refreshTable"
        @close="detailDialogVisible = false"
      />
    </el-dialog>
    
    <!-- 批次管理对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      title="批次管理"
      width="800px"
      destroy-on-close
    >
      <el-tabs v-model="batchActiveTab">
        <el-tab-pane label="批次列表" name="list">
          <el-table :data="batchData" v-loading="batchLoading" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="batchNumber" label="批次号" width="120" />
            <el-table-column prop="productName" label="产品名称" width="150" />
            <el-table-column prop="quantity" label="数量" width="100" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="productionDate" label="生产日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.productionDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getBatchStatusType(row.status)">
                  {{ getBatchStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button size="small" @click="handleEditBatch(row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDeleteBatch(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="创建批次" name="create">
          <el-form :model="batchForm" :rules="batchRules" ref="batchFormRef" label-width="100px">
            <el-form-item label="批次号" prop="batchNumber">
              <el-input v-model="batchForm.batchNumber" />
            </el-form-item>
            <el-form-item label="产品名称" prop="productName">
              <el-input v-model="batchForm.productName" />
            </el-form-item>
            <el-form-item label="数量" prop="quantity">
              <el-input-number v-model="batchForm.quantity" :min="0" />
            </el-form-item>
            <el-form-item label="单位" prop="unit">
              <el-select v-model="batchForm.unit">
                <el-option label="件" value="件" />
                <el-option label="千克" value="千克" />
                <el-option label="米" value="米" />
              </el-select>
            </el-form-item>
            <el-form-item label="生产日期" prop="productionDate">
              <el-date-picker
                v-model="batchForm.productionDate"
                type="date"
                placeholder="选择生产日期"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="batchForm.status">
                <el-option label="活动" value="active" />
                <el-option label="完成" value="completed" />
                <el-option label="异常" value="exception" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="submitBatchForm">创建批次</el-button>
              <el-button @click="resetBatchForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Connection, Plus, Operation, TrendCharts, Refresh, Search,
  Box, CircleCheck, Loading, Warning, Download, Printer, 
  Delete, ArrowDown
} from '@element-plus/icons-vue'
import TraceabilityDetail from './components/TraceabilityDetail.vue'
import { 
  getTraceabilityList, 
  getTraceabilityDetail, 
  createTraceability, 
  updateTraceability, 
  deleteTraceability,
  getBatchList,
  createBatch,
  deleteBatch
} from '@/api/quality/traceability'
import dayjs from 'dayjs'

// 统计数据
const stats = reactive({
  total: 128,
  completed: 96,
  inProgress: 24,
  exception: 8
})

// 搜索表单
const searchForm = reactive({
  productCode: '',
  batchNumber: '',
  productionDate: []
})

// 快速过滤选项
const quickFilters = [
  { key: 'all', label: '全部' },
  { key: 'today', label: '今日生产' },
  { key: 'week', label: '本周生产' },
  { key: 'month', label: '本月生产' },
  { key: 'exception', label: '异常记录' }
]

const activeFilter = ref('all')

// 表格数据
const tableData = ref([])
const loading = ref(false)
const selectedRecords = ref([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 对话框控制
const detailDialogVisible = ref(false)
const detailDialogTitle = ref('')
const selectedRecord = ref(null)
const dialogViewMode = ref(false)

// 批次管理
const batchDialogVisible = ref(false)
const batchActiveTab = ref('list')
const batchData = ref([])
const batchLoading = ref(false)

const batchForm = reactive({
  batchNumber: '',
  productName: '',
  quantity: 0,
  unit: '件',
  productionDate: '',
  status: 'active'
})

const batchRules = {
  batchNumber: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  productName: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  productionDate: [{ required: true, message: '请选择生产日期', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const batchFormRef = ref()

// 生命周期
onMounted(() => {
  fetchData()
  fetchBatchData()
})

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      productCode: searchForm.productCode,
      batchNumber: searchForm.batchNumber
    }
    
    if (searchForm.productionDate && searchForm.productionDate.length === 2) {
      params.startDate = dayjs(searchForm.productionDate[0]).format('YYYY-MM-DD')
      params.endDate = dayjs(searchForm.productionDate[1]).format('YYYY-MM-DD')
    }
    
    const response = await getTraceabilityList(params)
    
    if (response.data && response.data.list) {
      tableData.value = response.data.list
      pagination.total = response.data.pagination.total
    } else {
      tableData.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取追溯记录失败:', error)
    ElMessage.error('获取追溯记录失败: ' + (error.response?.data?.message || error.message))
  } finally {
    loading.value = false
  }
}

// 获取批次数据
const fetchBatchData = async () => {
  batchLoading.value = true
  try {
    const params = {
      page: 1,
      pageSize: 100 // 获取所有批次
    }
    
    const response = await getBatchList(params)
    
    if (response.data && response.data.list) {
      batchData.value = response.data.list
    } else {
      batchData.value = []
    }
  } catch (error) {
    console.error('获取批次记录失败:', error)
    ElMessage.error('获取批次记录失败: ' + (error.response?.data?.message || error.message))
  } finally {
    batchLoading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  pagination.currentPage = 1
  fetchData()
}

const resetSearch = () => {
  searchForm.productCode = ''
  searchForm.batchNumber = ''
  searchForm.productionDate = []
  handleSearch()
}

// 快速过滤
const applyQuickFilter = (filterKey) => {
  activeFilter.value = filterKey
  // 根据过滤条件更新搜索参数
  handleSearch()
}

// 表格操作
const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchData()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchData()
}

// 表格选择
const handleSelectionChange = (selection) => {
  selectedRecords.value = selection
}

// 操作按钮
const handleCreateTrace = () => {
  // 设置对话框标题
  detailDialogTitle.value = '新增追溯记录'
  // 清空选中记录，表示是新增操作
  selectedRecord.value = null
  // 设置为非只读视图模式，允许编辑
  dialogViewMode.value = false
  // 显示对话框
  detailDialogVisible.value = true
}

const handleBatchOperation = () => {
  batchDialogVisible.value = true
  fetchBatchData()
}

const handleDataAnalysis = () => {
  ElMessage.info('数据分析功能开发中')
}

const handleView = (row) => {
  detailDialogTitle.value = `查看追溯记录 - ${row.productName}`
  selectedRecord.value = row
  dialogViewMode.value = true
  detailDialogVisible.value = true
}

const handleEdit = (row) => {
  detailDialogTitle.value = `编辑追溯记录 - ${row.productName}`
  selectedRecord.value = row
  dialogViewMode.value = false
  detailDialogVisible.value = true
}

const handleCommand = (command, row) => {
  switch (command) {
    case 'traceChart':
      ElMessage.info(`显示 ${row.productName} 的追溯图`)
      break
    case 'export':
      ElMessage.info(`导出 ${row.productName} 的追溯记录`)
      break
    case 'print':
      ElMessage.info(`打印 ${row.productName} 的追溯记录`)
      break
    case 'delete':
      handleDelete(row)
      break
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除 ${row.productName} (${row.batchNumber}) 的追溯记录吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteTraceability(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      ElMessage.error('删除失败: ' + (error.response?.data?.message || error.message))
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 子记录查看
const viewProcessDetails = (row) => {
  ElMessage.info(`查看 ${row.productName} 的工序记录`)
}

const viewMaterialDetails = (row) => {
  ElMessage.info(`查看 ${row.productName} 的物料记录`)
}

const viewQualityDetails = (row) => {
  ElMessage.info(`查看 ${row.productName} 的质检记录`)
}

// 批次操作
const handleEditBatch = (row) => {
  ElMessage.info(`编辑批次 ${row.batchNumber}`)
}

const handleDeleteBatch = (row) => {
  ElMessageBox.confirm(
    `确定要删除批次 ${row.batchNumber} 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteBatch(row.id)
      ElMessage.success('删除成功')
      fetchBatchData()
    } catch (error) {
      ElMessage.error('删除失败: ' + (error.response?.data?.message || error.message))
    }
  }).catch(() => {
    // 用户取消删除
  })
}

const submitBatchForm = async () => {
  try {
    const valid = await batchFormRef.value.validate()
    if (!valid) return
    
    await createBatch(batchForm)
    ElMessage.success('创建批次成功')
    batchActiveTab.value = 'list'
    fetchBatchData()
    resetBatchForm()
  } catch (error) {
    ElMessage.error('创建批次失败: ' + (error.response?.data?.message || error.message))
  }
}

const resetBatchForm = () => {
  batchForm.batchNumber = ''
  batchForm.productName = ''
  batchForm.quantity = 0
  batchForm.unit = '件'
  batchForm.productionDate = ''
  batchForm.status = 'active'
  batchFormRef.value?.resetFields()
}

// 刷新
const refreshStats = () => {
  ElMessage.success('统计信息已刷新')
}

const refreshTable = () => {
  fetchData()
  ElMessage.success('列表已刷新')
}

// 工具函数
const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD') : ''
}

const getStatusType = (status) => {
  const statusMap = {
    'active': 'primary',
    'completed': 'success',
    'in_production': 'primary',
    'shipped': 'warning',
    'sold': 'info',
    'exception': 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    'active': '活动中',
    'in_production': '在产',
    'completed': '完成',
    'shipped': '已出库',
    'sold': '已售出',
    'exception': '异常'
  }
  return statusMap[status] || '未知'
}

const getBatchStatusType = (status) => {
  const statusMap = {
    'active': 'primary',
    'completed': 'success',
    'exception': 'danger',
    'merged': 'warning'
  }
  return statusMap[status] || 'info'
}

const getBatchStatusText = (status) => {
  const statusMap = {
    'active': '活动中',
    'completed': '已完成',
    'exception': '异常',
    'merged': '已合并'
  }
  return statusMap[status] || '未知'
}
</script>

<style scoped>
.traceability-dashboard {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 84px);
}

.dashboard-header {
  background: linear-gradient(120deg, #409eff, #106bff);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.title-section h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.subtitle {
  margin: 5px 0 0 0;
  opacity: 0.9;
  font-size: 14px;
}

.actions-section {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.stats-card,
.filter-card,
.records-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.stats-header,
.records-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 6px;
  background: #f8f9fa;
  transition: all 0.3s;
}

.stat-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-item.primary {
  border-left: 4px solid #409eff;
}

.stat-item.success {
  border-left: 4px solid #67c23a;
}

.stat-item.warning {
  border-left: 4px solid #e6a23c;
}

.stat-item.danger {
  border-left: 4px solid #f56c6c;
}

.stat-icon {
  font-size: 28px;
  margin-right: 15px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.search-form {
  margin-bottom: 0;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 100%;
  align-items: flex-end;
}

.quick-filters {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.filter-label {
  font-weight: 500;
  margin-right: 10px;
  color: #606266;
}

.filter-tag {
  cursor: pointer;
  margin-right: 10px;
  transition: all 0.3s;
}

.filter-tag:hover {
  transform: translateY(-2px);
}

.record-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.detail-item .label {
  font-size: 12px;
  color: #606266;
}

.table-actions {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .actions-section {
    justify-content: center;
  }
  
  .el-col {
    margin-bottom: 10px;
  }
  
  .filter-actions {
    justify-content: center;
  }
}
</style>
