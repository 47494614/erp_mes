<template>
  <div class="plan-detail">
    <!-- 快速查询区域 -->
    <el-card class="search-card" style="margin-bottom: 16px;">
      <el-form :model="searchForm" inline label-width="80px" size="small">
        <el-form-item label="产品编码">
          <el-input v-model="searchForm.productCode" placeholder="请输入产品编码" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入产品名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="规格">
          <el-input v-model="searchForm.specification" placeholder="请输入规格" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待开始" value="pending" />
            <el-option label="准备中" value="preparing" />
            <el-option label="物料已发放" value="material_issued" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已暂停" value="paused" />
            <el-option label="已取消" value="cancelled" />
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
    >
      <el-table-column prop="product_code" label="产品编码" width="120" />
      <el-table-column prop="product_name" label="产品名称" width="180" />
      <el-table-column prop="specification" label="规格" width="150" />
      <el-table-column prop="unit" label="单位" width="80" />
      <el-table-column prop="unit_price" label="单价" width="100" align="right">
        <template #default="{ row }">
          ¥{{ parseFloat(row.unit_price)?.toFixed(2) || '0.00' }}
        </template>
      </el-table-column>
      <el-table-column prop="total_planned_quantity" label="计划数量" width="100" align="right" />
      <el-table-column prop="total_completed_quantity" label="完成数量" width="100" align="right" />
      <el-table-column prop="total_planned_amount" label="计划金额" width="120" align="right">
        <template #default="{ row }">
          ¥{{ parseFloat(row.total_planned_amount)?.toFixed(2) || '0.00' }}
        </template>
      </el-table-column>
      <el-table-column prop="total_completed_amount" label="完成金额" width="120" align="right">
        <template #default="{ row }">
          ¥{{ parseFloat(row.total_completed_amount)?.toFixed(2) || '0.00' }}
        </template>
      </el-table-column>
      <el-table-column prop="plan_count" label="计划数" width="80" align="right" />
      <el-table-column prop="completion_rate" label="完成率" width="100" align="right">
        <template #default="{ row }">
          <el-tag :type="getCompletionRateType(row.completion_rate)">
            {{ row.completion_rate }}%
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="latest_plan_date" label="最新计划日期" width="160" >
        <template #default="{ row }">
          {{ formatDate(row.latest_plan_date) }}
        </template>
      </el-table-column>
     
    </el-table>

    <div class="pagination-wrapper">
      <el-pagination
        :current-page="pagination.page"
        :page-size="pagination.pageSize"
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
import { formatDate, formatDateTime} from '@/utils/formatters';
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
  specification: '',
  status: ''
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

    // 过滤空值参数
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })

    const response = await productionApi.getPlanDetail(params)
    tableData.value = response.data?.data.items || []
    pagination.total = response.data?.data.total || 0
  } catch (error) {
    console.error('加载生产计划明细失败:', error)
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
  searchForm.specification = ''
  searchForm.status = ''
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

    const response = await productionApi.exportPlanDetail(params)
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `生产计划明细_${new Date().toISOString().split('T')[0]}.xlsx`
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

const handleViewDetail = (row) => {
  ElMessage.info('查看详情功能开发中...')
}

const getCompletionRateType = (rate) => {
  if (rate >= 90) return 'success'
  if (rate >= 70) return 'warning'
  return 'danger'
}

const getStatusType = (status) => {
  const typeMap = {
    'pending': 'info',
    'preparing': 'info',
    'material_issued': 'warning',
    'in_progress': 'warning',
    'completed': 'success',
    'paused': 'warning',
    'cancelled': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    'pending': '待开始',
    'preparing': '准备中',
    'material_issued': '物料已发放',
    'in_progress': '进行中',
    'completed': '已完成',
    'paused': '已暂停',
    'cancelled': '已取消'
  }
  return textMap[status] || status
}

const getPriorityType = (priority) => {
  const typeMap = {
    'low': 'info',
    'medium': 'warning',
    'high': 'danger'
  }
  return typeMap[priority] || 'info'
}

const getPriorityText = (priority) => {
  const textMap = {
    'low': '低',
    'medium': '中',
    'high': '高'
  }
  return textMap[priority] || priority
}

defineExpose({
  loadData
})

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.plan-detail {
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
</style>