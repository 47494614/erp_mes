<template>
  <div class="profit-report-container">
    <div class="page-header">
      <h2>盘盈报表</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleExport">
          <el-icon><Download /></el-icon> 导出报表
        </el-button>
      </div>
    </div>
    
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.locationId" placeholder="请选择仓库" clearable style="width: 180px">
            <el-option 
              v-for="location in locations" 
              :key="location.id" 
              :label="location.name" 
              :value="location.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="物料编码">
          <el-input v-model="searchForm.materialCode" placeholder="请输入物料编码" clearable style="width: 180px"></el-input>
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
    </el-card>
    
    <!-- 统计信息 -->
    <div class="statistics-row">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ summary.profitItemCount || 0 }}</div>
        <div class="stat-label">盘盈项数</div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ summary.totalProfitQuantity || 0 }}</div>
        <div class="stat-label">总盘盈数量</div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">¥{{ formatMoney(summary.totalProfitAmount) }}</div>
        <div class="stat-label">总盘盈金额</div>
      </el-card>
    </div>
    
    <!-- 数据表格 -->
    <el-card class="data-card">
      <el-table
        v-loading="loading"
        :data="profitList"
        border
        style="width: 100%"
        :default-sort="{ prop: '盘点日期', order: 'descending' }"
      >
        <el-table-column prop="盘点单号" label="盘点单号" min-width="160" show-overflow-tooltip></el-table-column>
        <el-table-column prop="盘点日期" label="盘点日期" min-width="160" sortable>
          <template #default="scope">
            {{ formatDateTime(scope.row['盘点日期']) }}
          </template>
        </el-table-column>
        <el-table-column prop="仓库名称" label="仓库名称" min-width="150" show-overflow-tooltip></el-table-column>
        <el-table-column prop="物料编码" label="物料编码" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="物料名称" label="物料名称" min-width="200" show-overflow-tooltip></el-table-column>
        <el-table-column prop="规格型号" label="规格型号" min-width="150" show-overflow-tooltip></el-table-column>
        <el-table-column prop="账面数量" label="账面数量" min-width="100" align="right"></el-table-column>
        <el-table-column prop="实际数量" label="实际数量" min-width="100" align="right"></el-table-column>
        <el-table-column prop="盘盈数量" label="盘盈数量" min-width="100" align="right">
          <template #default="scope">
            <span class="profit-text">{{ scope.row['盘盈数量'] }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="单位" label="单位" min-width="80" align="center"></el-table-column>
        <el-table-column prop="盘盈金额" label="盘盈金额" min-width="120" align="right">
          <template #default="scope">
            <span class="profit-text">¥{{ formatMoney(scope.row['盘盈金额']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="备注" label="备注" min-width="150" show-overflow-tooltip></el-table-column>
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
        ></el-pagination>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { inventoryApi } from '../../services/api'
import { formatDateTime} from '@/utils/formatters';
// 响应式数据
const loading = ref(false)
const profitList = ref([])
const locations = ref([])
const summary = reactive({
  profitItemCount: 0,
  totalProfitQuantity: 0,
  totalProfitAmount: 0
})

// 搜索表单
const searchForm = reactive({
  dateRange: [],
  locationId: '',
  materialCode: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 获取仓库列表
const getLocations = async () => {
  try {
    const response = await inventoryApi.getLocations()
    locations.value = response.data.items || []
  } catch (error) {
    console.error('获取仓库列表失败:', error)
  }
}

// 获取盘盈报表数据
const getProfitReport = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      locationId: searchForm.locationId,
      materialCode: searchForm.materialCode
    }
    
    const response = await inventoryApi.getProfitReport(params)
    profitList.value = response.data.items || []
    pagination.total = response.data.total || 0
    
    // 更新汇总信息
    Object.assign(summary, response.data.summary || {})
    
  } catch (error) {
    console.error('获取盘盈报表失败:', error)
    ElMessage.error('获取盘盈报表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getProfitReport()
}

// 重置搜索
const resetSearch = () => {
  searchForm.dateRange = []
  searchForm.locationId = ''
  searchForm.materialCode = ''
  pagination.page = 1
  getProfitReport()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getProfitReport()
}

// 当前页改变
const handleCurrentChange = (val) => {
  pagination.page = val
  getProfitReport()
}

// 导出报表
const handleExport = async () => {
  try {
    const params = {
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      locationId: searchForm.locationId,
      materialCode: searchForm.materialCode
    }
    
    const response = await inventoryApi.exportProfitReport(params)
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `盘盈报表_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 格式化金额
const formatMoney = (amount) => {
  if (!amount) return '0.00'
  return parseFloat(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 生命周期
onMounted(() => {
  getLocations()
  getProfitReport()
})
</script>

<style scoped>
.profit-report-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.page-header h2 {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.search-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-form {
  margin: 0;
}

.statistics-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease-in-out;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #67C23A;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.data-card {
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding: 0 20px 20px;
}

.profit-text {
  color: #67C23A;
  font-weight: bold;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table th) {
  background-color: #fafafa;
  font-weight: 600;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>