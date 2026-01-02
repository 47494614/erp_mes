<template>
  <div class="process-summary">
    <!-- 快速查询区域 -->
    <el-card class="search-card" style="margin-bottom: 16px;">
      <el-form :model="searchForm" inline label-width="80px" size="small">
        <el-form-item label="产品编码">
          <el-input v-model="searchForm.productCode" placeholder="请输入产品编码" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入产品名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="工序名称">
          <el-input v-model="searchForm.processName" placeholder="请输入工序名称" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="完成率">
          <el-select v-model="searchForm.completionFilter" placeholder="筛选条件" clearable style="width: 120px">
            <el-option label="大于80%" value="high" />
            <el-option label="50%-80%" value="medium" />
            <el-option label="小于50%" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div class="table-header">
      <el-button type="success" @click="handleExport" :loading="exporting">
        <el-icon><Download /></el-icon>
        导出Excel
      </el-button>
    </div>

    <el-table
      v-loading="loading"
      :data="tableData"
      border
      stripe
      style="width: 100%"
      size="small"
      show-summary
    >
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="task_code" label="任务编号" width="120" />
      <el-table-column prop="product_name" label="生产产品" width="180" />
      <el-table-column prop="specs" label="规格" width="100" align="center" />
      <el-table-column prop="quantity" label="生产数量" width="100" align="center"/>
      <el-table-column prop="processes" label="工序总数" width="100" align="center"/>
      <el-table-column prop="pendingCount" label="未开始工序" width="100" align="center"/>
      <el-table-column prop="inProgressCount" label="进行中工序" width="100" align="center"/>
      <el-table-column prop="completedCount" label="已完成工序" width="100" align="center"/>
      <el-table-column prop="reportCount" label="报工人数" width="100" align="center"/>
      <el-table-column prop="reportCount" label="完工率" width="100" align="center">
        <template #default="{ row }">
          <el-progress 
            :percentage="parseFloat(row.qualification_rate || 0)" 
            :color="getProgressColor(row.qualification_rate)"
            :stroke-width="8"
          />
        </template>
      </el-table-column>
      
    </el-table>

    <div class="pagination-wrapper">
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Search, Refresh } from '@element-plus/icons-vue'
import { productionApi } from '@/services/api'

const props = defineProps({
  searchParams: {
    type: Object,
    default: () => ({})
  }
})

const loading = ref(false)
const exporting = ref(false)
const tableData = ref([])

const searchForm = reactive({
  productCode: '',
  productName: '',
  processName: '',
  completionFilter: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...props.searchParams,
      ...searchForm
    }

    if (props.searchParams.dateRange && props.searchParams.dateRange.length === 2) {
      params.startDate = props.searchParams.dateRange[0]
      params.endDate = props.searchParams.dateRange[1]
    }

    // 处理完成率筛选
    if (searchForm.completionFilter) {
      switch (searchForm.completionFilter) {
        case 'high':
          params.minCompletionRate = 80
          break
        case 'medium':
          params.minCompletionRate = 50
          params.maxCompletionRate = 80
          break
        case 'low':
          params.maxCompletionRate = 50
          break
      }
      delete params.completionFilter
    }

    // 过滤空值参数
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })

    const response = await productionApi.getProcessSummary(params)
    tableData.value = response.data?.data?.items.map(item => ({
      ...item,
      qualification_rate: ((parseFloat(item.completedCount) / parseFloat(item.processes))*100).toFixed(2)
     })) || []
    pagination.total = response.data?.data?.total || 0
  } catch (error) {
    console.error('加载生产过程汇总失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.productCode = ''
  searchForm.productName = ''
  searchForm.processName = ''
  searchForm.completionFilter = ''
  handleSearch()
}

const handleExport = async () => {
  exporting.value = true
  try {
    const params = { ...props.searchParams }
    
    if (props.searchParams.dateRange && props.searchParams.dateRange.length === 2) {
      params.startDate = props.searchParams.dateRange[0]
      params.endDate = props.searchParams.dateRange[1]
    }

    const response = await productionApi.exportProcessSummary(params)
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `生产过程汇总_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  loadData()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  loadData()
}

const getProgressColor = (rate) => {
  rate = parseFloat(rate || 0)
  if (rate >= 98) return '#67c23a'
  if (rate >= 95) return '#e6a23c'
  return '#f56c6c'
}

const getEfficiencyClass = (efficiency) => {
  if (efficiency >= 90) return 'text-success'
  if (efficiency >= 70) return 'text-warning'
  return 'text-danger'
}

const getDefectRateClass = (rate) => {
  rate = parseFloat(rate || 0)
  if (rate <= 2) return 'text-success'
  if (rate <= 5) return 'text-warning'
  return 'text-danger'
}

const getCapacityType = (rate) => {
  rate = parseFloat(rate || 0)
  if (rate >= 85) return 'success'
  if (rate >= 70) return 'warning'
  return 'danger'
}

defineExpose({
  loadData
})

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.process-summary {
  height: 100%;
}

.table-header {
  margin-bottom: 16px;
  display: flex;
  justify-content: flex-end;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.text-success {
  color: #67c23a;
  font-weight: bold;
}

.text-warning {
  color: #e6a23c;
  font-weight: bold;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}
</style>