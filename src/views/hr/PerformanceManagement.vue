<template>
  <div class="performance-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>绩效管理</span>
          <div>
            <el-button v-if="hasPermission('hr:performance:add')" type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>新建考核
            </el-button>
            <!-- <el-button type="success" @click="handleBatchImport">
              <el-icon><Upload /></el-icon>批量导入
            </el-button> -->
            <el-button  type="warning" @click="handleExport">
              <el-icon><Download /></el-icon>导出报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="员工姓名">
            <el-input v-model="searchForm.name" placeholder="请输入员工姓名" clearable />
          </el-form-item>
         
          <el-form-item label="考核周期">
            <el-select style="width: 120px;" v-model="searchForm.period" placeholder="请选择周期" clearable>
              <el-option label="月度" value="monthly" />
              <el-option label="季度" value="quarterly" />
              <el-option label="半年度" value="semiannual" />
              <el-option label="年度" value="yearly" />
            </el-select>
          </el-form-item>
          <el-form-item label="考核等级">
            <el-select style="width: 120px;" v-model="searchForm.grade" placeholder="请选择等级" clearable>
              <el-option label="优秀" value="A" />
              <el-option label="良好" value="B" />
              <el-option label="合格" value="C" />
              <el-option label="需改进" value="D" />
              <el-option label="不合格" value="E" />
            </el-select>
          </el-form-item>
          <el-form-item label="考核时间">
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
              <el-icon><Search /></el-icon>搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon><Trophy /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalAssessments }}</div>
              <div class="stat-label">考核计划</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalEmployees }}</div>
              <div class="stat-label">参评人数</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.ongoingCount }}</div>
              <div class="stat-label">进行中</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.completedCount }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 数据表格 -->
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="employeeCode" label="员工编号" width="120" />
        <el-table-column prop="staff_name" label="员工姓名" width="100" />
        <el-table-column prop="department_name" label="部门" width="120" />
        <el-table-column prop="position" label="职位" width="120" />
        <el-table-column prop="period" label="考核周期" width="100">
          <template #default="{ row }">
            {{ getPeriodText(row.period) }}
          </template>
        </el-table-column>
        <el-table-column prop="assessment_date" label="考核时间" width="120" />
        <el-table-column prop="total_score" label="总分" width="80">
          <template #default="{ row }">
            <span :class="getScoreClass(row.total_score)">{{ row.total_score }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="grade" label="等级" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.grade" :type="getLevelType(row.grade)">
              {{ getLevelTypeText(row.grade) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="assessor" label="考核人" width="100" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="warning" size="small" @click="handleEdit(row)" v-if="hasPermission('hr:performance:edit') && row.status !== 'completed'">编辑</el-button>
            <el-button type="success" size="small" @click="handleAssess(row)" v-if="hasPermission('hr:performance:edit')&& (row.status === 'ongoing'|| row.status === 'completed')">评分</el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button type="info" size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="feedback" v-if="hasPermission('hr:performance:edit')&&row.status === 'completed'">反馈</el-dropdown-item>
                  <el-dropdown-item command="archive" v-if="hasPermission('hr:performance:edit')&&row.status === 'completed'">归档</el-dropdown-item>
                  <el-dropdown-item command="report">报告</el-dropdown-item>
                  <el-dropdown-item v-if="hasPermission('hr:performance:delete')" command="delete" divided>删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="pagination.page"
          :page-size="pagination.size"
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
      v-model="dialogVisible"
      :title="dialogTitle"
      width="900px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="员工编号" prop="employeeCode">
              <el-input placeholder="请选择员工" readonly v-model="form.employeeCode" @click="openChoiceStaffDlg(editStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(editStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="员工姓名" prop="staff_name">
              <el-input disabled  v-model="form.staff_name" placeholder="请选择员工姓名" />
            </el-form-item>
          </el-col>
          
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门" prop="departmentName">
              <el-input disabled  v-model="form.departmentName" placeholder="" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职位" prop="position">
              <el-input disabled v-model="form.position" placeholder="" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="考核周期" prop="period">
              <el-select v-model="form.period" placeholder="请选择考核周期">
                <el-option label="月度" value="monthly" />
                <el-option label="季度" value="quarterly" />
                <el-option label="半年度" value="semiannual" />
                <el-option label="年度" value="yearly" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="考核时间" prop="assessmentDate">
              <el-date-picker
                v-model="form.assessmentDate"
                type="date"
                placeholder="选择考核时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="考核人" prop="assessor">
              <el-input placeholder="请选择考核人" readonly v-model="form.assessor" @click="openChoiceStaffDlg(seachStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(seachStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="考核状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择状态">
                <el-option label="计划中" value="planned" />
                <el-option label="进行中" value="ongoing" />
                <el-option label="已完成" value="completed" />
                <el-option label="已归档" value="archived" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 考核指标 -->
        <el-form-item v-if="form.indicators.length > 0" label="考核指标">
          <div class="indicators-section">
            <div v-for="(indicator, index) in form.indicators" :key="index" class="indicator-item">
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-input v-model="indicator.name" placeholder="指标名称" />
                </el-col>
                <el-col :span="4">
                  <el-input-number v-model="indicator.weight" :min="0" :max="100" placeholder="权重" />
                </el-col>
                <el-col :span="4">
                  <el-input-number v-model="indicator.score" :min="0" :max="100" placeholder="得分" />
                </el-col>
                <el-col :span="8">
                  <el-input v-model="indicator.description" placeholder="描述" />
                </el-col>
               
              </el-row>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="总体评价" prop="comment">
          <el-input v-model="form.comment" type="textarea" :rows="4" placeholder="请输入总体评价" />
        </el-form-item>
        <el-form-item label="改进建议" prop="suggestions">
          <el-input v-model="form.suggestions" type="textarea" :rows="3" placeholder="请输入改进建议" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 评分对话框 -->
    <el-dialog
      v-model="assessDialogVisible"
      title="绩效评分"
      width="700px"
    >
      <div v-if="currentAssessment" class="assess-content">
        <div class="assessment-info">
          <h3>{{ currentAssessment.staff_name }} - {{ getPeriodText(currentAssessment.period) }}绩效考核</h3>
          <p>部门：{{ currentAssessment.department_name }} | 职位：{{ currentAssessment.position }}</p>
        </div>
        
        <el-form :model="assessForm" label-width="80px">
          <el-form-item label="考核指标">
            <div class="indicators-list">
              <div v-for="(indicator, index) in assessForm.indicators" :key="index" class="indicator-row">
                <div class="indicator-info">
                  <span class="indicator-name">{{ indicator.name }}</span>
                  <span class="indicator-weight">权重：{{ indicator.weight }}%</span>
                </div>
                <div class="indicator-score">
                  <el-input-number style="width: 120px;"
                    v-model="indicator.score" 
                    :min="0" 
                    :max="100" 
                    placeholder="得分"
                    @change="calculateTotalScore"
                  />
                </div>
              </div>
            </div>
          </el-form-item>
          
          <el-form-item label="总分">
            <el-input v-model="assessForm.totalScore" readonly>
              <template #suffix>分</template>
            </el-input>
          </el-form-item>
          
          <el-form-item label="等级">
            <el-select v-model="assessForm.level" placeholder="请选择等级">
              <el-option label="优秀" value="A" />
              <el-option label="良好" value="B" />
              <el-option label="合格" value="C" />
              <el-option label="需改进" value="D" />
              <el-option label="不合格" value="E" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="评价意见">
            <el-input v-model="assessForm.comment" type="textarea" :rows="4" placeholder="请输入评价意见" />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="assessDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAssessSubmit" :loading="assessSubmitting">
            提交评分
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="绩效考核详情"
      width="800px"
    >
      <div v-if="currentAssessment" class="view-content">
        <div class="basic-info">
          <h3>基本信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="员工姓名">{{ currentAssessment.staff_name }}</el-descriptions-item>
            <el-descriptions-item label="员工编号">{{ currentAssessment.employee_code }}</el-descriptions-item>
            <el-descriptions-item label="部门">{{ currentAssessment.department_name }}</el-descriptions-item>
            <el-descriptions-item label="职位">{{ currentAssessment.position }}</el-descriptions-item>
            <el-descriptions-item label="考核周期">{{ getPeriodText(currentAssessment.period) }}</el-descriptions-item>
            <el-descriptions-item label="考核日期">{{ currentAssessment.assessment_date }}</el-descriptions-item>
            <el-descriptions-item label="考核人">{{ currentAssessment.assessor }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentAssessment.status)">
                {{ getStatusText(currentAssessment.status) }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="score-info" style="margin-top: 20px;">
          <h3>评分详情</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="工作得分">
              <span :class="getScoreClass(currentAssessment.work_score)">{{ currentAssessment.work_score || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="能力得分">
              <span :class="getScoreClass(currentAssessment.ability_score)">{{ currentAssessment.ability_score || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="态度得分">
              <span :class="getScoreClass(currentAssessment.attitude_score)">{{ currentAssessment.attitude_score || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="学习得分">
              <span :class="getScoreClass(currentAssessment.learning_score)">{{ currentAssessment.learning_score || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="创新能力">
              <span :class="getScoreClass(currentAssessment.innovation_score)">{{ currentAssessment.innovation_score || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="总分">
              <span :class="getScoreClass(currentAssessment.total_score)">{{ currentAssessment.total_score || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="等级">
              <el-tag v-if="currentAssessment.grade" :type="getLevelType(currentAssessment.grade)">
                {{ getLevelTypeText(currentAssessment.grade) }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="comment-info" style="margin-top: 20px;">
          <h3>评价信息</h3>
          <el-descriptions :column="1" border >
            <el-descriptions-item label="优点" label-width="80px">
              {{ currentAssessment.strengths || '无' }}
            </el-descriptions-item>
            <el-descriptions-item label="改进点" label-width="80px">
              {{ currentAssessment.improvements || '无' }}
            </el-descriptions-item>
            <el-descriptions-item label="建议" label-width="80px">
              {{ currentAssessment.suggestions || '无' }}
            </el-descriptions-item>
            <el-descriptions-item label="备注" label-width="80px">
              {{ currentAssessment.remarks || '无' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handlePrint">打印</el-button>
        </span>
      </template>
    </el-dialog>

    <StaffChoiceDlg ref="refStaffChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Upload, 
  Download, 
  Search, 
  Refresh, 
  Trophy, 
  User, 
  Clock, 
  CircleCheck, 
  ArrowDown,MoreFilled 
} from '@element-plus/icons-vue'
import { hrApi } from '@/services/api'
import { formatDate, formatDateTime} from '@/utils/formatters';
import { usePermission } from '@/composables/usePermission';
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';

const refStaffChoiceDlg = ref();

// 使用权限管理
const { hasPermission } = usePermission()

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const assessDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const submitting = ref(false)
const assessSubmitting = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

// 表单引用
const formRef = ref(null)

// 搜索表单
const searchForm = reactive({
  name: '',
  departmentId: '',
  period: '',
  status: '',
  dateRange: []
})

// 新增/编辑表单
const form = reactive({
  id: '',
  employeeCode: '',
  staff_id: '',
  staff_name: '',
  departmentName: '',
  position: '',
  period: '',
  assessmentDate: '',
  assessor_id: '',
  assessor: '',
  status: 'planned',
  indicators: [
    
  ],
  totalScore: 0,
  level: '',
  comment: '',
  suggestions: ''
})

// 评分表单
const assessForm = reactive({
  indicators: [],
  totalScore: 0,
  level: '',
  comment: ''
})

// 当前考核
const currentAssessment = ref(null)

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 表格数据
const tableData = ref([])

// 部门数据
const departments = ref([
  { id: 1, name: '生产部' },
  { id: 2, name: '销售部' },
  { id: 3, name: '技术部' },
  { id: 4, name: '人事部' },
  { id: 5, name: '财务部' }
])

// 统计数据
const stats = ref({
  totalAssessments: 0,
  totalEmployees: 0,
  ongoingCount: 0,
  completedCount: 0
})

// 表单验证规则
const rules = {
  
  period: [
    { required: true, message: '请选择考核周期', trigger: 'change' }
  ],
  assessmentDate: [
    { required: true, message: '请选择考核时间', trigger: 'change' }
  ],
  assessor: [
    { required: true, message: '请输入考核人', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}
const editStaffCallback = (data) => {
  console.log(data);
  form.staff_id = data.id;
  form.staff_name = data.user_name;
  form.departmentName = data.deptName;
  form.employeeCode = data.worker_num;
  form.position = data.jobName;
}

const seachStaffCallback = (data) => {
  form.assessor_id = data.id;
  form.assessor = data.user_name;
}
const openChoiceStaffDlg = async (callback) => {
  await refStaffChoiceDlg.value.openDlg(callback,false);
}
// 方法
const getPeriodText = (period) => {
  const texts = {
    monthly: '月度',
    quarterly: '季度',
    semiannual: '半年度',
    yearly: '年度'
  }
  return texts[period] || '未知'
}

const getStatusType = (status) => {
  const types = {
    planned: 'info',
    ongoing: 'primary',
    completed: 'success',
    archived: 'warning'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    planned: '计划中',
    ongoing: '进行中',
    completed: '已完成',
    archived: '已归档'
  }
  return texts[status] || '未知'
}

const getLevelType = (level) => {
  // const types = {
  //   '优秀': 'success',
  //   '良好': 'primary',
  //   '合格': 'warning',
  //   '需改进': 'danger',
  //   '不合格': 'danger'
  // }
  const types = {
    'A': 'success',
    'B': 'primary',
    'C': 'warning',
    'D': 'danger',
    'E': 'danger'
  }
  return types[level] || 'info'
}
const getLevelTypeText = (level) => {

  const types = {
    'A': '优秀',
    'B': '良好',
    'C': '合格',
    'D': '需改进',
    'E': '不合格'
  }
  return types[level] || '';
}
const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 70) return 'score-pass'
  if (score >= 60) return 'score-fair'
  return 'score-poor'
}

const addIndicator = () => {
  form.indicators.push({
    name: '',
    weight: 0,
    score: 0,
    description: ''
  })
}

const removeIndicator = (index) => {
  if (form.indicators.length > 1) {
    form.indicators.splice(index, 1)
  }
}

const calculateTotalScore = () => {
  let total = 0
  let totalWeight = 0
  
  assessForm.indicators.forEach(indicator => {
    total += indicator.score * (indicator.weight / 100)
    totalWeight += indicator.weight
  })
  
  assessForm.totalScore = totalWeight > 0 ? Math.round(total) : 0
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      name: searchForm.name || '',
      staff_id: searchForm.employeeId || '',
      period: searchForm.period || '',
      grade: searchForm.grade || '',
      department: searchForm.departmentId || ''
    }
    
    const response = await hrApi.getPerformanceList(params)
    
    if (response.data.success) {
      tableData.value = response.data.data.items || []
      pagination.total = response.data.data.total || 0
      
      // 获取统计数据
      try {
        const statsResponse = await hrApi.getPerformanceStatistics()
        if (statsResponse.data.success) {
          stats.value = statsResponse.data.data
        }
      } catch (statsError) {
        console.warn('获取统计数据失败:', statsError)
      }
    } else {
      ElMessage.error(response.data.message || '获取数据失败')
    }
  } catch (error) {
    ElMessage.error('获取数据失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新建绩效考核'
  Object.keys(form).forEach(key => {
    if (key === 'indicators') {
      form[key] = [
        
      ]
    } else if (key === 'totalScore') {
      form[key] = 0
    } else if (key === 'status') {
      form[key] = 'planned'
    } else {
      form[key] = ''
    }
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑绩效考核'
  Object.keys(form).forEach(key => {
    form[key] = row[key] || ''
  });
  form.assessmentDate = formatDate(row.assessment_date);
  form.departmentName = row.department_name;
  form.comment = row.strengths;
  form['indicators'] = [
        // { name: '工作质量', weight: 30, score: row.work_score, description: '工作完成质量' },
        // { name: '工作效率', weight: 25, score: row.ability_score, description: '工作效率和速度' },
        // { name: '团队协作', weight: 20, score: row.attitude_score, description: '团队合作精神' },
        // { name: '创新能力', weight: 15, score: 0, description: '创新思维和改进' },
        // { name: '学习成长', weight: 10, score: 0, description: '学习能力和成长' }
      ];

  dialogVisible.value = true
}

const handleView = async (row) => {
  try {
    loading.value = true
    const response = await hrApi.getPerformanceById(row.id)
    
    if (response.data.success) {
      const data = response.data.data
      
      // 设置查看数据
      currentAssessment.value = {
        ...data,
        period: data.period,
        assessment_date: data.assessment_date,
        work_score: data.work_score || 0,
        ability_score: data.ability_score || 0,
        attitude_score: data.attitude_score || 0,
        total_score: data.total_score || 0,
        grade: data.grade || '',
        strengths: data.strengths || '',
        improvements: data.improvements || '',
        suggestions: data.suggestions || '',
        remarks: data.remarks || '',
        assessor: data.assessor || '',
        status: data.status || ''
      }
      
      viewDialogVisible.value = true
    } else {
      ElMessage.error(response.data.message || '获取详情失败')
    }
  } catch (error) {
    ElMessage.error('获取详情失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleAssess = (row) => {
  currentAssessment.value = row
  
  // 初始化评分表单
  assessForm.indicators = [
    { name: '工作质量', weight: 30, score: row.workQuality || 0 },
    { name: '工作效率', weight: 25, score: row.workEfficiency || 0 },
    { name: '团队协作', weight: 20, score: row.teamwork || 0 },
    { name: '创新能力', weight: 15, score: row.innovation || 0 },
    { name: '学习成长', weight: 10, score: row.learning || 0 }
  ]
  
  assessForm.totalScore = row.totalScore || 0
  assessForm.level = row.level || ''
  assessForm.comment = row.comment || ''
  
  assessDialogVisible.value = true
}

const handleAssessSubmit = async () => {
  // 验证评分数据
  const isValid = assessForm.indicators.every(indicator => 
    indicator.score >= 0 && indicator.score <= 100
  )
  
  if (!isValid) {
    ElMessage.error('评分必须在0-100之间')
    return
  }
  
  if (!assessForm.level) {
    ElMessage.error('请选择考核等级')
    return
  }
  
  assessSubmitting.value = true
  try {
    const submitData = {
      work_score: assessForm.indicators.find(i => i.name === '工作质量')?.score || 0,
      ability_score: assessForm.indicators.find(i => i.name === '工作效率')?.score || 0,
      attitude_score: assessForm.indicators.find(i => i.name === '团队协作')?.score || 0,
      innovation_score: assessForm.indicators.find(i => i.name === '创新能力')?.score || 0,
      learning_score: assessForm.indicators.find(i => i.name === '学习成长')?.score || 0,
      total_score: assessForm.totalScore,
      grade: assessForm.level,
      comment: assessForm.comment,
      assessor: currentAssessment.value.assessor || '',
      assessor_id: currentAssessment.value.assessor_id || ''
    }
    
    const response = await hrApi.submitPerformanceAssessment(currentAssessment.value.id, submitData)
    
    if (response.data.success) {
      ElMessage.success('评分提交成功')
      assessDialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(response.data.message || '评分提交失败')
    }
  } catch (error) {
    ElMessage.error('评分提交失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    assessSubmitting.value = false
  }
}

const handleBatchImport = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.xlsx,.xls'
  input.onchange = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    try {
      loading.value = true
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await hrApi.importPerformance(formData)
      
      if (response.data.success) {
        ElMessage.success(`导入成功，共处理 ${response.data.data.count} 条记录`)
        fetchData()
      } else {
        ElMessage.error(response.data.message || '导入失败')
      }
    } catch (error) {
      ElMessage.error('导入失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    } finally {
      loading.value = false
    }
  }
  input.click()
}

const handleExport = async () => {
  try {
    loading.value = true
    
    const params = {
      staff_id: searchForm.employeeId || '',
      period: searchForm.period || '',
      grade: searchForm.grade || '',
      department: searchForm.department || '',
      startDate: searchForm.dateRange ? searchForm.dateRange[0] : '',
      endDate: searchForm.dateRange ? searchForm.dateRange[1] : ''
    }
    
    const response = await hrApi.exportPerformanceReport(params)
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `绩效考核报表_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功！')
  } catch (error) {
    ElMessage.error('导出失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleMoreAction = async (command, row) => {
  switch (command) {
    case 'feedback':
      try {
        const { value: feedback } = await ElMessageBox.prompt(`请输入对${row.staff_name || row.name}的反馈意见`, '反馈', {
          confirmButtonText: '提交',
          cancelButtonText: '取消',
          inputType: 'textarea'
        })
        
        if (feedback) {
          await hrApi.submitPerformanceFeedback(row.id, { 
            feedback
          })
          ElMessage.success('反馈已提交')
          fetchData()
        }
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('提交失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'archive':
      try {
        await ElMessageBox.confirm(`确定要归档"${row.staff_name || row.name}"的考核记录吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.archivePerformance(row.id)
        ElMessage.success('归档成功')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('归档失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'report':
      try {
        // 生成个人绩效报告
        const response = await hrApi.exportPerformanceReport({
          staff_id: row.staff_id,
          period: row.period
        })
        
        const filename = `绩效报告_${row.staff_name || row.name}_${row.period}.xlsx`
        const blob = new Blob([response.data], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
        
        ElMessage.success('报告导出成功！')
      } catch (error) {
        ElMessage.error('导出失败：' + (error.response?.data?.message || error.message))
      }
      break
    case 'delete':
      try {
        await ElMessageBox.confirm(`确定要删除"${row.staff_name || row.name}"的考核记录吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.deletePerformance(row.id)
        ElMessage.success('删除成功')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  if( !form.staff_id) {
    ElMessage.error('请选择员工');
    return;
  } 
  try {
    await formRef.value.validate()
    submitting.value = true
    
    // 计算总分
    const totalScore = form.indicators.reduce((total, indicator) => {
      return total + (indicator.score * (indicator.weight / 100))
    }, 0)
    
    const submitData = {
      staff_id: form.staff_id,
      period: form.period,
      assessment_date: form.assessmentDate,
      work_score: form.indicators.find(i => i.name === '工作质量')?.score || 0,
      ability_score: form.indicators.find(i => i.name === '工作效率')?.score || 0,
      attitude_score: form.indicators.find(i => i.name === '团队协作')?.score || 0,
      grade: form.level || '',
      status: form.status,
      assessor_id: form.assessor_id,
      assessor: form.assessor,
      strengths: form.comment || '',
      improvements: form.suggestions || '',
      suggestions: form.suggestions || '',
      remarks: form.remark || ''
    }
    
    if (isEdit.value) {
      await hrApi.updatePerformance(form.id, submitData)
      ElMessage.success('编辑成功')
    } else {
      await hrApi.createPerformance(submitData)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

const handleDialogClose = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const handleSizeChange = (val) => {
  pagination.size = val
  fetchData()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  fetchData()
}

const handlePrint = () => {
  window.print()
}

// 生命周期
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.performance-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 10px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 20px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.score-excellent {
  color: #67c23a;
  font-weight: bold;
}

.score-good {
  color: #409eff;
  font-weight: bold;
}

.score-pass {
  color: #e6a23c;
  font-weight: bold;
}

.score-fair {
  color: #f56c6c;
  font-weight: bold;
}

.score-poor {
  color: #f56c6c;
  font-weight: bold;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.indicators-section {
  width: 100%;
}

.indicator-item {
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.assess-content {
  padding: 20px;
}

.assessment-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.assessment-info h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.assessment-info p {
  margin: 5px 0;
  color: #606266;
}

.indicators-list {
  width: 100%;
}

.indicator-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.indicator-info {
  flex: 1;
}

.indicator-name {
  font-weight: bold;
  margin-right: 10px;
}

.indicator-weight {
  color: #909399;
}

.indicator-score {
  width: 120px;
}

.view-content {
  padding: 20px;
}

.basic-info h3,
.score-info h3,
.comment-info h3 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  font-weight: bold;
}

@media print {
  .el-dialog__footer,
  .el-header,
  .el-pagination {
    display: none !important;
  }
  
  .view-content {
    padding: 0;
  }
}
</style>