<template>
  <div class="production-statistics">
    <el-page-header @back="goBack" title="返回">
      <template #content>
        <span class="page-header-content">生产数据报表统计</span>
      </template>
    </el-page-header>

    <!-- 查询条件 -->
    <el-card class="filter-card" style="margin: 20px 0;">
      <el-form :model="searchForm" inline label-width="80px">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="产品">
          <el-select v-model="searchForm.productId" placeholder="全部产品" clearable style="width: 180px">
            <el-option
              v-for="item in productOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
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

    <!-- 统计概览 -->
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">生产计划</div>
              <div class="stat-value">{{ overviewData.total_plans || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><List /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">生产任务</div>
              <div class="stat-value">{{ overviewData.total_tasks || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><Operation /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">生产过程</div>
              <div class="stat-value">{{ overviewData.total_processes || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">完成率</div>
              <div class="stat-value">{{ overviewData.completion_rate || 0 }}%</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据展示区域 -->
    <el-card>
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <!-- 生产计划明细表 -->
        <!-- <el-tab-pane label="生产计划明细表" name="planDetail">
          <PlanDetail ref="planDetailRef" :searchParams="searchForm" />
        </el-tab-pane> -->
        
        <!-- 生产计划汇总表 -->
        <el-tab-pane label="生产计划汇总表" name="planSummary">
          <PlanSummary ref="planSummaryRef" :searchParams="searchForm" />
        </el-tab-pane>
        
        <!-- 生产任务明细表 -->
        <!-- <el-tab-pane label="生产任务明细表" name="taskDetail">
          <TaskDetail ref="taskDetailRef" :searchParams="searchForm" />
        </el-tab-pane> -->
        
        <!-- 生产任务汇总表 -->
        <el-tab-pane label="生产任务汇总表" name="taskSummary">
          <TaskSummary ref="taskSummaryRef" :searchParams="searchForm" />
        </el-tab-pane>
        
        <!-- 生产过程明细表 -->
        <el-tab-pane label="生产过程明细表" name="processDetail">
          <ProcessDetail ref="processDetailRef" :searchParams="searchForm" />
        </el-tab-pane>
        
        <!-- 生产过程汇总表 -->
        <el-tab-pane label="生产过程汇总表" name="processSummary">
          <ProcessSummary ref="processSummaryRef" :searchParams="searchForm" />
        </el-tab-pane>
        
        <!-- 生产率分析 -->
        <!-- <el-tab-pane label="生产率分析" name="productivityAnalysis">
          <ProductivityAnalysis ref="productivityAnalysisRef" :searchParams="searchForm" />
        </el-tab-pane> -->
        
        <!-- 生产趋势分析 -->
        <el-tab-pane label="生产趋势分析" name="trendAnalysis">
          <TrendAnalysis ref="trendAnalysisRef" :searchParams="searchForm" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Search,
  Refresh,
  Calendar,
  List,
  Operation,
  TrendCharts
} from '@element-plus/icons-vue'
import { productionApi, baseDataApi } from '@/services/api'

// 引入子组件
import PlanDetail from './components/PlanDetail.vue'
import PlanSummary from './components/PlanSummary.vue'
import TaskDetail from './components/TaskDetail.vue'
import TaskSummary from './components/TaskSummary.vue'
import ProcessDetail from './components/ProcessDetail.vue'
import ProcessSummary from './components/ProcessSummary.vue'
import ProductivityAnalysis from './components/ProductivityAnalysis.vue'
import TrendAnalysis from './components/TrendAnalysis.vue'

const router = useRouter()
const activeTab = ref('taskSummary')
const productOptions = ref([])
const overviewData = ref({})

const searchForm = reactive({
  dateRange: [],
  productId: '',
  status: ''
})

const componentRefs = {
  planDetailRef: ref(null),
  planSummaryRef: ref(null),
  taskDetailRef: ref(null),
  taskSummaryRef: ref(null),
  processDetailRef: ref(null),
  processSummaryRef: ref(null),
  productivityAnalysisRef: ref(null),
  trendAnalysisRef: ref(null)
}

const goBack = () => {
  router.back()
}

const loadProducts = async () => {
  try {
    const response = await baseDataApi.getMaterials()
    productOptions.value = response.data || []
  } catch (error) {
    console.error('加载产品列表失败:', error)
  }
}

const loadOverviewData = async () => {
  try {
    const params = {}
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    if (searchForm.productId) params.productId = searchForm.productId
    if (searchForm.status) params.status = searchForm.status

    const response = await productionApi.getProductionStatistics(params)
    overviewData.value = response.data?.data || response.data || {}
  } catch (error) {
    console.error('加载概览数据失败:', error)
  }
}

const handleSearch = () => {
  loadOverviewData()
  // 通知当前活跃的子组件重新加载数据
  const currentRef = componentRefs[activeTab.value + 'Ref']
  if (currentRef.value && currentRef.value.loadData) {
    currentRef.value.loadData()
  }
}

const handleReset = () => {
  searchForm.dateRange = []
  searchForm.productId = ''
  searchForm.status = ''
  handleSearch()
}

const handleTabChange = (tabName) => {
  const currentRef = componentRefs[tabName + 'Ref']
  if (currentRef.value && currentRef.value.loadData) {
    currentRef.value.loadData()
  }
}

onMounted(() => {
  loadProducts()
  loadOverviewData()
})
</script>

<style scoped>
.production-statistics {
  padding: 20px;
  background: #f5f5f5;
  min-height: calc(100vh - 140px);
}

.page-header-content {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.filter-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-card {
  height: 120px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  margin-right: 15px;
  color: #409eff;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
}

:deep(.el-tabs__content) {
  padding: 20px 0;
}
</style>