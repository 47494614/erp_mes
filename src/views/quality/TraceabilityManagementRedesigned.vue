<template>
  <div class="traceability-redesigned">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">
          <el-icon><Connection /></el-icon>
          产品追溯管理
        </h1>
        <p class="page-subtitle">全流程质量追溯与合规管理</p>
      </div>
      <div class="header-right">
        <el-button-group>
          <el-button type="primary" @click="handleQuickTrace" :loading="quickTraceLoading">
            <el-icon><Search /></el-icon> 快速追溯
          </el-button>
          <el-button type="success" @click="handleCreateBatch">
            <el-icon><Plus /></el-icon> 批次管理
          </el-button>
          <el-button type="info" @click="handleAnalysis">
            <el-icon><TrendCharts /></el-icon> 数据分析
          </el-button>
        </el-button-group>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon total">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.totalBatches }}</div>
              <div class="stat-label">总批次数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.completedBatches }}</div>
              <div class="stat-label">已完成批次</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.inProductionBatches }}</div>
              <div class="stat-label">生产中批次</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon danger">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.abnormalBatches }}</div>
              <div class="stat-label">异常批次</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 主要内容区域 -->
    <el-card class="main-card">
      <!-- 高级搜索区域 -->
      <div class="search-section">
        <el-form :model="advancedSearchForm" inline class="advanced-search-form">
          <el-form-item label="追溯码">
            <el-input 
              v-model="advancedSearchForm.traceCode" 
              placeholder="请输入追溯码/序列号"
              clearable
              style="width: 200px"
            >
              <template #prefix>
                <el-icon><Key /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item label="产品信息">
            <el-input 
              v-model="advancedSearchForm.productInfo" 
              placeholder="产品编码/名称"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          
          <el-form-item label="批次范围">
            <el-input 
              v-model="advancedSearchForm.batchRange" 
              placeholder="起始批次-结束批次"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          
          <el-form-item label="生产时间">
            <el-date-picker
              v-model="advancedSearchForm.productionDateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 350px"
            />
          </el-form-item>
          
          <el-form-item label="状态">
            <el-select 
              v-model="advancedSearchForm.status" 
              placeholder="选择状态"
              clearable
              style="width: 120px"
            >
              <el-option label="全部" value="" />
              <el-option label="计划中" value="planned" />
              <el-option label="生产中" value="in_production" />
              <el-option label="已完成" value="completed" />
              <el-option label="已出库" value="shipped" />
              <el-option label="异常" value="abnormal" />
            </el-select>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleAdvancedSearch">
              <el-icon><Search /></el-icon> 搜索
            </el-button>
            <el-button @click="resetAdvancedSearch">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
            <el-button type="info" @click="exportSearchResults">
              <el-icon><Download /></el-icon> 导出
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 快速筛选标签 -->
      <div class="quick-filters">
        <span class="filter-label">快速筛选：</span>
        <el-tag 
          v-for="filter in quickFilters" 
          :key="filter.key"
          :type="activeFilter === filter.key ? 'primary' : ''"
          @click="applyQuickFilter(filter.key)"
          class="filter-tag"
        >
          {{ filter.label }}
        </el-tag>
      </div>

      <!-- 数据表格 -->
      <div class="table-section">
        <el-table
          v-loading="tableLoading"
          :data="tableData"
          border
          stripe
          style="width: 100%"
          :default-sort="{ prop: 'created_at', order: 'descending' }"
          @sort-change="handleSortChange"
        >
          <!-- 基本信息 -->
          <el-table-column type="selection" width="55" />
          <el-table-column type="expand">
            <template #default="{ row }">
              <div class="expand-content">
                <el-descriptions :column="3" border>
                  <el-descriptions-item label="追溯码">{{ row.traceCode }}</el-descriptions-item>
                  <el-descriptions-item label="产品编码">{{ row.productCode }}</el-descriptions-item>
                  <el-descriptions-item label="产品名称">{{ row.productName }}</el-descriptions-item>
                  <el-descriptions-item label="批次号">{{ row.batchNumber }}</el-descriptions-item>
                  <el-descriptions-item label="生产日期">{{ formatDate(row.productionDate) }}</el-descriptions-item>
                  <el-descriptions-item label="供应商">{{ row.supplierName }}</el-descriptions-item>
                  <el-descriptions-item label="创建时间">{{ formatDateTime(row.created_at) }}</el-descriptions-item>
                  <el-descriptions-item label="更新时间">{{ formatDateTime(row.updated_at) }}</el-descriptions-item>
                  <el-descriptions-item label="操作员">{{ row.operator }}</el-descriptions-item>
                </el-descriptions>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="traceCode" label="追溯码" width="150" sortable>
            <template #default="{ row }">
              <el-link type="primary" @click="handleTraceDetail(row)">
                {{ row.traceCode }}
              </el-link>
            </template>
          </el-table-column>
          
          <el-table-column prop="productCode" label="产品编码" width="120" sortable />
          <el-table-column prop="productName" label="产品名称" width="150" show-overflow-tooltip />
          <el-table-column prop="batchNumber" label="批次号" width="120" sortable />
          
          <!-- 质量指标 -->
          <el-table-column label="质量状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getQualityStatusType(row.qualityStatus)">
                {{ getQualityStatusText(row.qualityStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="工序进度" width="120">
            <template #default="{ row }">
              <el-progress 
                :percentage="row.processProgress" 
                :color="getProgressColor(row.processProgress)"
                :stroke-width="6"
              />
            </template>
          </el-table-column>
          
          <!-- 统计信息 -->
          <el-table-column label="工序/物料/质检" width="150">
            <template #default="{ row }">
              <div class="mini-stats">
                <span class="stat-item">
                  <el-icon><Operation /></el-icon>{{ row.processCount }}
                </span>
                <span class="stat-item">
                  <el-icon><Box /></el-icon>{{ row.materialCount }}
                </span>
                <span class="stat-item">
                  <el-icon><Document /></el-icon>{{ row.qualityCount }}
                </span>
              </div>
            </template>
          </el-table-column>
          
          <!-- 时间信息 -->
          <el-table-column prop="productionDate" label="生产日期" width="120" sortable>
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
          
          <!-- 操作列 -->
          <el-table-column label="操作" fixed="right" width="280">
            <template #default="{ row }">
              <el-button-group>
                <el-button size="small" @click="handleViewDetail(row)">
                  <el-icon><View /></el-icon> 详情
                </el-button>
                <el-button size="small" type="primary" @click="handleEdit(row)">
                  <el-icon><Edit /></el-icon> 编辑
                </el-button>
                <el-dropdown @command="command => handleCommand(command, row)">
                  <el-button size="small" type="info">
                    更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="traceChart">
                        <el-icon><TrendCharts /></el-icon> 追溯图谱
                      </el-dropdown-item>
                      <el-dropdown-item command="exportReport">
                        <el-icon><Download /></el-icon> 导出报告
                      </el-dropdown-item>
                      <el-dropdown-item command="printLabel">
                        <el-icon><Printer /></el-icon> 打印标签
                      </el-dropdown-item>
                      <el-dropdown-item command="qualityAlert" divided v-if="row.qualityStatus === 'abnormal'">
                        <el-icon><Warning /></el-icon> 质量预警
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <el-icon><Delete /></el-icon> 删除
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[20, 50, 100, 200]"
            :small="false"
            :disabled="false"
            :background="true"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </el-card>

    <!-- 快速追溯对话框 -->
    <el-dialog
      v-model="quickTraceDialogVisible"
      title="快速追溯查询"
      width="600px"
      destroy-on-close
    >
      <el-form :model="quickTraceForm" label-width="120px">
        <el-form-item label="追溯类型">
          <el-radio-group v-model="quickTraceForm.type">
            <el-radio label="code">追溯码查询</el-radio>
            <el-radio label="batch">批次查询</el-radio>
            <el-radio label="product">产品查询</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item :label="getQuickTraceLabel()">
          <el-input 
            v-model="quickTraceForm.value" 
            :placeholder="getQuickTracePlaceholder()"
            clearable
            @keyup.enter="handleQuickTraceSubmit"
          />
        </el-form-item>
        
        <el-form-item label="查询深度">
          <el-select v-model="quickTraceForm.depth" placeholder="选择查询深度">
            <el-option label="基本信息" value="basic" />
            <el-option label="详细信息" value="detail" />
            <el-option label="全链路" value="full" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="quickTraceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleQuickTraceSubmit" :loading="quickTraceLoading">
          查询
        </el-button>
      </template>
    </el-dialog>

    <!-- 批次管理对话框 -->
    <el-dialog
      v-model="batchManagementDialogVisible"
      title="批次管理"
      width="900px"
      destroy-on-close
    >
      <el-tabs v-model="activeBatchTab">
        <el-tab-pane label="批次创建" name="create">
          <batch-create @success="handleBatchCreateSuccess" />
        </el-tab-pane>
        <el-tab-pane label="批次合并" name="merge">
          <batch-merge @success="handleBatchMergeSuccess" />
        </el-tab-pane>
        <el-tab-pane label="批次拆分" name="split">
          <batch-split @success="handleBatchSplitSuccess" />
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <!-- 数据分析对话框 -->
    <el-dialog
      v-model="analysisDialogVisible"
      title="追溯数据分析"
      width="1200px"
      destroy-on-close
    >
      <traceability-analysis />
    </el-dialog>

    <!-- 追溯详情对话框 -->
    <traceability-detail
      v-model="detailDialogVisible"
      :traceability-data="selectedRow"
      @refresh="fetchData"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Connection, Search, Plus, TrendCharts, Box, CircleCheck, 
  Loading, Warning, Key, Download, Refresh, Operation, 
  Document, View, Edit, Printer, Delete, ArrowDown
} from '@element-plus/icons-vue'
import TraceabilityDetail from './components/TraceabilityDetail.vue'
import TraceabilityAnalysis from './components/TraceabilityAnalysis.vue'
import BatchCreate from './components/BatchCreate.vue'
import BatchMerge from './components/BatchMerge.vue'
//import BatchSplit from './components/BatchSplit.vue'
import { api } from '@/services/api'
import dayjs from 'dayjs'

// 响应式数据
const tableLoading = ref(false)
const quickTraceLoading = ref(false)
const quickTraceDialogVisible = ref(false)
const batchManagementDialogVisible = ref(false)
const analysisDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const activeBatchTab = ref('create')
const selectedRow = ref(null)
const activeFilter = ref('all')

// 统计数据
const statistics = reactive({
  totalBatches: 0,
  completedBatches: 0,
  inProductionBatches: 0,
  abnormalBatches: 0
})

// 表格数据
const tableData = ref([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 高级搜索表单
const advancedSearchForm = reactive({
  traceCode: '',
  productInfo: '',
  batchRange: '',
  productionDateRange: [],
  status: ''
})

// 快速追溯表单
const quickTraceForm = reactive({
  type: 'code',
  value: '',
  depth: 'detail'
})

// 快速筛选选项
const quickFilters = [
  { key: 'all', label: '全部' },
  { key: 'today', label: '今日生产' },
  { key: 'week', label: '本周生产' },
  { key: 'month', label: '本月生产' },
  { key: 'abnormal', label: '异常批次' },
  { key: 'completed', label: '已完成' },
  { key: 'urgent', label: '紧急批次' }
]

// 方法
const fetchData = async () => {
  tableLoading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...advancedSearchForm
    }
    
    // 处理时间范围
    if (advancedSearchForm.productionDateRange?.length === 2) {
      params.startDate = advancedSearchForm.productionDateRange[0]
      params.endDate = advancedSearchForm.productionDateRange[1]
    }
    
    const response = await api.get('/quality/traceability/redesigned', { params })
    
    if (response.data) {
      tableData.value = response.data.records || []
      pagination.total = response.data.total || 0
      
      // 更新统计数据
      updateStatistics(response.data.statistics || {})
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败: ' + error.message)
    // 使用模拟数据
    useMockData()
  } finally {
    tableLoading.value = false
  }
}

const useMockData = () => {
  tableData.value = [
    {
      id: 1,
      traceCode: 'CP001-202401-B001-0001',
      productCode: 'P001',
      productName: '智能传感器模块',
      batchNumber: 'B202401001',
      productionDate: '2024-01-15',
      supplierName: '精密电子供应商',
      qualityStatus: 'pass',
      processProgress: 85,
      processCount: 8,
      materialCount: 12,
      qualityCount: 5,
      status: 'in_production',
      operator: '张三',
      created_at: '2024-01-15 08:00:00',
      updated_at: '2024-01-15 16:30:00'
    },
    {
      id: 2,
      traceCode: 'CP001-202401-B002-0001',
      productCode: 'P002',
      productName: '控制单元主板',
      batchNumber: 'B202401002',
      productionDate: '2024-01-14',
      supplierName: '半导体供应商',
      qualityStatus: 'abnormal',
      processProgress: 60,
      processCount: 6,
      materialCount: 10,
      qualityCount: 3,
      status: 'abnormal',
      operator: '李四',
      created_at: '2024-01-14 09:00:00',
      updated_at: '2024-01-15 10:15:00'
    }
  ]
  pagination.total = 2
  
  statistics.totalBatches = 156
  statistics.completedBatches = 98
  statistics.inProductionBatches = 45
  statistics.abnormalBatches = 13
}

const updateStatistics = (data) => {
  Object.assign(statistics, data)
}

const handleAdvancedSearch = () => {
  pagination.currentPage = 1
  fetchData()
}

const resetAdvancedSearch = () => {
  Object.keys(advancedSearchForm).forEach(key => {
    advancedSearchForm[key] = ''
  })
  advancedSearchForm.productionDateRange = []
  handleAdvancedSearch()
}

const applyQuickFilter = (filterKey) => {
  activeFilter.value = filterKey
  
  // 根据筛选条件设置搜索参数
  switch (filterKey) {
    case 'today':
      advancedSearchForm.productionDateRange = [
        dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')
      ]
      break
    case 'week':
      advancedSearchForm.productionDateRange = [
        dayjs().startOf('week').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().endOf('week').format('YYYY-MM-DD HH:mm:ss')
      ]
      break
    case 'month':
      advancedSearchForm.productionDateRange = [
        dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().endOf('month').format('YYYY-MM-DD HH:mm:ss')
      ]
      break
    case 'abnormal':
      advancedSearchForm.status = 'abnormal'
      break
    case 'completed':
      advancedSearchForm.status = 'completed'
      break
    case 'urgent':
      advancedSearchForm.priority = 'urgent'
      break
    default:
      resetAdvancedSearch()
      return
  }
  
  handleAdvancedSearch()
}

const exportSearchResults = async () => {
  try {
    ElMessage.info('正在导出数据...')
    const response = await api.post('/quality/traceability/export', advancedSearchForm)
    
    // 创建下载链接
    const blob = new Blob([response.data])
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `追溯数据_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`
    a.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

const handleSortChange = ({ prop, order }) => {
  // 处理排序逻辑
  fetchData()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  fetchData()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  fetchData()
}

const handleQuickTrace = () => {
  quickTraceDialogVisible.value = true
}

const handleCreateBatch = () => {
  batchManagementDialogVisible.value = true
}

const handleAnalysis = () => {
  analysisDialogVisible.value = true
}

const getQuickTraceLabel = () => {
  const labels = {
    code: '追溯码',
    batch: '批次号',
    product: '产品编码'
  }
  return labels[quickTraceForm.type]
}

const getQuickTracePlaceholder = () => {
  const placeholders = {
    code: '请输入完整的追溯码',
    batch: '请输入批次号',
    product: '请输入产品编码'
  }
  return placeholders[quickTraceForm.type]
}

const handleQuickTraceSubmit = async () => {
  if (!quickTraceForm.value.trim()) {
    ElMessage.warning('请输入查询内容')
    return
  }
  
  quickTraceLoading.value = true
  try {
    const response = await api.get('/quality/traceability/quick-search', {
      params: {
        type: quickTraceForm.type,
        value: quickTraceForm.value,
        depth: quickTraceForm.depth
      }
    })
    
    if (response.data) {
      // 跳转到详情页面
      handleTraceDetail(response.data)
      quickTraceDialogVisible.value = false
    }
  } catch (error) {
    console.error('快速追溯失败:', error)
    ElMessage.error('快速追溯失败: ' + error.message)
  } finally {
    quickTraceLoading.value = false
  }
}

const handleTraceDetail = (row) => {
  selectedRow.value = row
  detailDialogVisible.value = true
}

const handleViewDetail = (row) => {
  handleTraceDetail(row)
}

const handleEdit = (row) => {
  // 编辑逻辑
  ElMessage.info(`编辑批次: ${row.batchNumber}`)
}

const handleCommand = (command, row) => {
  switch (command) {
    case 'traceChart':
      // 显示追溯图谱
      ElMessage.info(`显示追溯图谱: ${row.traceCode}`)
      break
    case 'exportReport':
      // 导出报告
      ElMessage.info(`导出报告: ${row.traceCode}`)
      break
    case 'printLabel':
      // 打印标签
      ElMessage.info(`打印标签: ${row.traceCode}`)
      break
    case 'qualityAlert':
      // 质量预警
      ElMessage.warning(`质量预警: ${row.traceCode}`)
      break
    case 'delete':
      // 删除
      ElMessageBox.confirm(
        `确定要删除追溯记录 ${row.traceCode} 吗？`,
        '警告',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(async () => {
        try {
          await api.delete(`/quality/traceability/${row.id}`)
          ElMessage.success('删除成功')
          fetchData()
        } catch (error) {
          ElMessage.error('删除失败')
        }
      })
      break
  }
}

const handleBatchCreateSuccess = () => {
  batchManagementDialogVisible.value = false
  fetchData()
}

const handleBatchMergeSuccess = () => {
  batchManagementDialogVisible.value = false
  fetchData()
}

const handleBatchSplitSuccess = () => {
  batchManagementDialogVisible.value = false
  fetchData()
}

// 工具方法
const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (dateTime) => {
  return dayjs(dateTime).format('YYYY-MM-DD HH:mm:ss')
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

const getQualityStatusType = (status) => {
  const types = {
    pass: 'success',
    fail: 'danger',
    pending: 'warning',
    abnormal: 'danger'
  }
  return types[status] || ''
}

const getQualityStatusText = (status) => {
  const texts = {
    pass: '合格',
    fail: '不合格',
    pending: '待检',
    abnormal: '异常'
  }
  return texts[status] || status
}

const getProgressColor = (percentage) => {
  if (percentage < 30) return '#f56c6c'
  if (percentage < 70) return '#e6a23c'
  return '#67c23a'
}

// 生命周期
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.traceability-redesigned {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
}

.header-left .page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

/* 统计卡片 */
.stats-cards {
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 24px;
  color: white;
}

.stat-icon.total { background: linear-gradient(135deg, #667eea, #764ba2); }
.stat-icon.success { background: linear-gradient(135deg, #67c23a, #85ce61); }
.stat-icon.warning { background: linear-gradient(135deg, #e6a23c, #f5d65b); }
.stat-icon.danger { background: linear-gradient(135deg, #f56c6c, #ff8b94); }

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

/* 主要卡片 */
.main-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

/* 搜索区域 */
.search-section {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 6px;
}

.advanced-search-form {
  margin: 0;
}

.advanced-search-form .el-form-item {
  margin-bottom: 12px;
}

/* 快速筛选 */
.quick-filters {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.filter-tag {
  cursor: pointer;
  transition: all 0.3s ease;
  margin-right: 8px;
}

.filter-tag:hover {
  transform: translateY(-1px);
}

/* 表格区域 */
.table-section {
  margin-top: 20px;
}

.expand-content {
  padding: 20px;
}

.mini-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #606266;
}

/* 分页 */
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .page-header {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  
  .header-right .el-button-group {
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .traceability-redesigned {
    padding: 12px;
  }
  
  .stats-cards .el-col {
    margin-bottom: 12px;
  }
  
  .advanced-search-form {
    flex-direction: column;
  }
  
  .advanced-search-form .el-form-item {
    width: 100%;
    margin-right: 0;
  }
  
  .quick-filters {
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>