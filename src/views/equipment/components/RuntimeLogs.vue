<template>
  <div class="runtime-logs">
    <!-- 搜索区域 -->
    <div class="search-header">
      <el-form :inline="true" :model="searchForm" size="small">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
      
      <el-button type="primary" size="small" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增运行日志
      </el-button>
    </div>

    <el-table
      :data="runtimeList"
      v-loading="loading"
      stripe
      size="small"
      style="width: 100%"
    >
      <el-table-column prop="log_date" label="记录日期" width="110">
        <template #default="scope">
          {{ formatDate(scope.row.log_date) }}
        </template>
      </el-table-column>
      <el-table-column prop="start_time" label="开始时间" width="140">
        <template #default="scope">
          {{ formatDateTime(scope.row.start_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="end_time" label="结束时间" width="140">
        <template #default="scope">
          {{ formatDateTime(scope.row.end_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="runtime_hours" label="运行时间" width="90">
        <template #default="scope">
          {{ scope.row.runtime_hours ? `${scope.row.runtime_hours}h` : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="output_quantity" label="产量" width="90">
        <template #default="scope">
          {{ scope.row.output_quantity || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="operator" label="操作员" width="100" />
      <el-table-column prop="status" label="运行状态" width="80">
        <template #default="scope">
          <el-tag size="small" :type="getStatusType(scope.row.status)">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="scope">
          <el-button size="small" @click="handleView(scope.row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 运行日志表单对话框 -->
    <RuntimeLogForm
      v-model="formVisible"
      :equipment-id="equipmentId"
      :runtime-log="currentRuntimeLog"
      :is-edit="isEdit"
      @success="handleFormSuccess"
    />

    <!-- 运行日志详情对话框 -->
    <RuntimeLogDetail
      v-model="detailVisible"
      :runtime-log="currentRuntimeLog"
    />
  </div>
</template>

<script setup>
import { ref, onMounted,reactive } from 'vue'
import { Plus, Search } from '@element-plus/icons-vue'
import { equipmentApi } from '@/api/equipment'
import RuntimeLogForm from './RuntimeLogForm.vue'
import RuntimeLogDetail from './RuntimeLogDetail.vue'

const props = defineProps({
  equipmentId: {
    type: Number,
    required: true
  }
})

// 响应式数据
const loading = ref(false)
const formVisible = ref(false)
const detailVisible = ref(false)
const isEdit = ref(false)
const currentRuntimeLog = ref(null)
const runtimeList = ref([])
const dateRange = ref([])

// 搜索表单
const searchForm = reactive({
  startDate: '',
  endDate: ''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 获取运行日志列表
const getRuntimeLogs = async () => {
  loading.value = true
  try {
    const params = {
      equipment_id: props.equipmentId,
      page: currentPage.value,
      limit: pageSize.value,
      ...searchForm
    }
    
    const response = await equipmentApi.getRuntimeLogs(params)
    
    if (response.data.success) {
      runtimeList.value = response.data.data || []
      total.value = response.data.total || 0
    }
  } catch (error) {
    console.error('获取运行日志失败:', error)
  } finally {
    loading.value = false
  }
}

// 日期范围变化
const handleDateChange = (dates) => {
  if (dates && dates.length === 2) {
    searchForm.startDate = dates[0]
    searchForm.endDate = dates[1]
  } else {
    searchForm.startDate = ''
    searchForm.endDate = ''
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getRuntimeLogs()
}

// 重置搜索
const resetSearch = () => {
  dateRange.value = []
  searchForm.startDate = ''
  searchForm.endDate = ''
  handleSearch()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getRuntimeLogs()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getRuntimeLogs()
}

// 新增运行日志
const handleAdd = () => {
  currentRuntimeLog.value = null
  isEdit.value = false
  formVisible.value = true
}

// 查看运行日志详情
const handleView = (row) => {
  currentRuntimeLog.value = row
  detailVisible.value = true
}

// 表单提交成功
const handleFormSuccess = () => {
  formVisible.value = false
  getRuntimeLogs()
}

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    '正常': 'success',
    '异常': 'warning',
    '停机': 'danger'
  }
  return typeMap[status] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

// 初始化
onMounted(async () => {
  await getRuntimeLogs()
})
</script>

<style scoped>
.runtime-logs {
  padding: 0;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 15px;
}
</style>