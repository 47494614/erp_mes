<template>
  <div class="process-detail">
    <!-- 快速查询区域 -->
    <el-card class="search-card" style="margin-bottom: 16px;">
      <el-form :model="searchForm" inline label-width="80px" size="small">
        <el-form-item label="工序编号">
          <el-input v-model="searchForm.processCode" placeholder="请输入工序编号" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="工序名称">
          <el-input v-model="searchForm.processName" placeholder="请输入工序名称" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="任务编号">
          <el-input v-model="searchForm.taskCode" placeholder="请输入任务编号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入产品名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="操作员">
          <el-input v-model="searchForm.operator" placeholder="请输入操作员" clearable style="width: 120px" />
        </el-form-item>
        <el-form-item label="设备/工位">
          <el-input v-model="searchForm.workstation" placeholder="请输入设备/工位" clearable style="width: 120px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待开始" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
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
      <el-table-column prop="process_code" label="工序ID" width="100" />
      <el-table-column prop="process_name" label="工序名称" width="120" />
      <el-table-column prop="task_code" label="任务编号" width="150" />
      <el-table-column prop="product_name" label="产品名称" width="180" />
      <el-table-column prop="planned_quantity" label="计划数量" width="100" align="right" />
      <el-table-column prop="completed_quantity" label="完成数量" width="100" align="right" />
      <el-table-column prop="progress" label="进度" width="100" align="right">
        <template #default="{ row }">
          <el-progress :percentage="row.progress || 0" :stroke-width="6" />
        </template>
      </el-table-column>
      <el-table-column prop="start_time" label="计划开始时间" width="160" >
        <template #default="{ row }">
          {{ formatDateTime(row.start_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="end_time" label="计划结束时间" width="160" >
        <template #default="{ row }">
          {{ formatDateTime(row.end_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="actual_start_time" label="实际开始时间" width="160" >
        <template #default="{ row }">
          {{ formatDateTime(row.actual_start_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="actual_end_time" label="实际结束时间" width="160" >
        <template #default="{ row }">
          {{ formatDateTime(row.actual_end_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="计划时长" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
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
import { formatDate,formatDateTime} from '@/utils/formatters';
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
  processCode: '',
  processName: '',
  taskCode: '',
  productName: '',
  operator: '',
  workstation: '',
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

    const response = await productionApi.getProcessDetail(params)
    tableData.value = response.data?.data?.items || []
    pagination.total = response.data?.data?.total || 0
  } catch (error) {
    console.error('加载生产过程明细失败:', error)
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
  searchForm.processCode = ''
  searchForm.processName = ''
  searchForm.taskCode = ''
  searchForm.productName = ''
  searchForm.operator = ''
  searchForm.workstation = ''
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

    const response = await productionApi.exportProcessDetail(params)
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `生产过程明细_${new Date().toISOString().split('T')[0]}.xlsx`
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

const getStatusType = (status) => {
  const typeMap = {
    'pending': 'info',
    'inProgress': 'warning',
    'completed': 'success',
    'cancelled': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    'pending': '待处理',
    'inProgress': '进行中',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return textMap[status] || status
}

defineExpose({
  loadData
})

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.process-detail {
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