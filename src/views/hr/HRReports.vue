<template>
  <div class="hr-reports">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>人事报表</span>
          <div>
            <el-button  type="success" @click="handleExportReport">
              <el-icon><Download /></el-icon>导出报表
            </el-button>
            <el-button  type="primary" @click="handleGenerateReport">
              <el-icon><Document /></el-icon>生成报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 报表类型选择 -->
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="人员统计" name="personnel">
          <PersonnelStats ref="personnelStatsRef" />
        </el-tab-pane>
        <el-tab-pane label="考勤统计" name="attendance">
          <AttendanceStats ref="attendanceStatsRef" />
        </el-tab-pane>
        <el-tab-pane label="薪酬统计" name="salary">
          <SalaryStats ref="salaryStatsRef" />
        </el-tab-pane>
        <el-tab-pane label="绩效统计" name="performance">
          <PerformanceStats ref="performanceStatsRef" />
        </el-tab-pane>
        <el-tab-pane label="招聘统计" name="recruitment">
          <RecruitmentStats ref="recruitmentStatsRef" />
        </el-tab-pane>
        <el-tab-pane label="培训统计" name="training">
          <TrainingStats ref="trainingStatsRef" />
        </el-tab-pane>
        <el-tab-pane label="离职统计" name="turnover">
          <TurnoverStats ref="turnoverStatsRef" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 生成报表对话框 -->
    <el-dialog v-model="generateDialogVisible" title="生成报表" width="600px">
      <el-form
        ref="generateFormRef"
        :model="generateForm"
        :rules="generateRules"
        label-width="120px"
      >
        <el-form-item label="报表类型" prop="reportType">
          <el-select v-model="generateForm.reportType" placeholder="请选择报表类型">
            <el-option label="人员统计报表" value="personnel" />
            <el-option label="考勤统计报表" value="attendance" />
            <el-option label="薪酬统计报表" value="salary" />
            <el-option label="绩效统计报表" value="performance" />
            <el-option label="招聘统计报表" value="recruitment" />
            <el-option label="培训统计报表" value="training" />
            <el-option label="离职统计报表" value="turnover" />
            <el-option label="综合人事报表" value="comprehensive" />
          </el-select>
        </el-form-item>

        <el-form-item label="统计周期" prop="period">
          <el-radio-group v-model="generateForm.period">
            <el-radio label="daily">日报</el-radio>
            <el-radio label="weekly">周报</el-radio>
            <el-radio label="monthly">月报</el-radio>
            <el-radio label="quarterly">季报</el-radio>
            <el-radio label="yearly">年报</el-radio>
            <el-radio label="custom">自定义</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="generateForm.period === 'custom'" label="时间范围" prop="dateRange">
          <el-date-picker
            v-model="generateForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item v-else label="统计时间" prop="reportDate">
          <el-date-picker
            v-model="generateForm.reportDate"
            :type="getDatePickerType()"
            placeholder="选择时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="输出格式" prop="format">
          <el-checkbox-group v-model="generateForm.format">
            <el-checkbox label="excel">Excel</el-checkbox>
            <el-checkbox label="pdf">PDF</el-checkbox>
            <el-checkbox label="word">Word</el-checkbox>
            <el-checkbox label="html">HTML</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="包含图表">
          <el-switch v-model="generateForm.includeCharts" />
        </el-form-item>

        <el-form-item label="邮件发送">
          <el-switch v-model="generateForm.sendEmail" />
        </el-form-item>

        <el-form-item v-if="generateForm.sendEmail" label="收件人" prop="recipients">
          <el-select
            v-model="generateForm.recipients"
            multiple
            filterable
            allow-create
            placeholder="请选择或输入邮箱地址"
          >
            <el-option
              v-for="email in commonEmails"
              :key="email"
              :label="email"
              :value="email"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="报表描述">
          <el-input
            v-model="generateForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入报表描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="generateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleGenerateSubmit" :loading="generating">
            生成报表
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导出报表对话框 -->
    <el-dialog v-model="exportDialogVisible" title="导出报表" width="500px">
      <el-form
        ref="exportFormRef"
        :model="exportForm"
        :rules="exportRules"
        label-width="100px"
      >
        <el-form-item label="当前报表" prop="currentReport">
          <el-input :value="getCurrentReportName()" readonly />
        </el-form-item>

        <el-form-item label="导出格式" prop="format">
          <el-radio-group v-model="exportForm.format">
            <el-radio label="excel">Excel (.xlsx)</el-radio>
            <el-radio label="csv">CSV (.csv)</el-radio>
            <el-radio label="pdf">PDF (.pdf)</el-radio>
            <el-radio label="word">Word (.docx)</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="文件名" prop="filename">
          <el-input
            v-model="exportForm.filename"
            placeholder="请输入文件名（不含扩展名）"
          />
        </el-form-item>

        <el-form-item label="包含内容">
          <el-checkbox-group v-model="exportForm.content">
            <el-checkbox label="data">数据表格</el-checkbox>
            <el-checkbox label="charts">图表</el-checkbox>
            <el-checkbox label="summary">汇总信息</el-checkbox>
            <el-checkbox label="metadata">元数据</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="exportDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleExportSubmit" :loading="exporting">
            导出
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Document } from '@element-plus/icons-vue'
import { usePermission } from '@/composables/usePermission'
import PersonnelStats from './components/PersonnelStats.vue'
import AttendanceStats from './components/AttendanceStats.vue'
import SalaryStats from './components/SalaryStats.vue'
import PerformanceStats from './components/PerformanceStats.vue'
import RecruitmentStats from './components/RecruitmentStats.vue'
import TrainingStats from './components/TrainingStats.vue'
import TurnoverStats from './components/TurnoverStats.vue'

// 使用权限管理
const { hasPermission } = usePermission()

// 响应式数据
const activeTab = ref('personnel')
const generateDialogVisible = ref(false)
const exportDialogVisible = ref(false)
const generating = ref(false)
const exporting = ref(false)

// 子组件引用
const personnelStatsRef = ref(null)
const attendanceStatsRef = ref(null)
const salaryStatsRef = ref(null)
const performanceStatsRef = ref(null)
const recruitmentStatsRef = ref(null)
const trainingStatsRef = ref(null)
const turnoverStatsRef = ref(null)

// 表单引用
const generateFormRef = ref(null)
const exportFormRef = ref(null)

// 生成报表表单
const generateForm = reactive({
  reportType: '',
  period: 'monthly',
  dateRange: [],
  reportDate: '',
  format: ['excel'],
  includeCharts: true,
  sendEmail: false,
  recipients: [],
  description: ''
})

// 导出报表表单
const exportForm = reactive({
  currentReport: '',
  format: 'excel',
  filename: '',
  content: ['data', 'summary']
})

// 常用邮箱
const commonEmails = [
  'hr@company.com',
  'manager@company.com',
  'director@company.com'
]

// 表单验证规则
const generateRules = {
  reportType: [{ required: true, message: '请选择报表类型', trigger: 'change' }],
  period: [{ required: true, message: '请选择统计周期', trigger: 'change' }],
  dateRange: [
    {
      required: true,
      message: '请选择时间范围',
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (generateForm.period === 'custom' && (!value || value.length !== 2)) {
          callback(new Error('请选择完整的时间范围'))
        } else {
          callback()
        }
      }
    }
  ],
  reportDate: [
    {
      required: true,
      message: '请选择统计时间',
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (generateForm.period !== 'custom' && !value) {
          callback(new Error('请选择统计时间'))
        } else {
          callback()
        }
      }
    }
  ],
  format: [
    {
      required: true,
      message: '请选择输出格式',
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一种输出格式'))
        } else {
          callback()
        }
      }
    }
  ],
  recipients: [
    {
      required: true,
      message: '请选择收件人',
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (generateForm.sendEmail && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个收件人'))
        } else {
          callback()
        }
      }
    }
  ]
}

const exportRules = {
  format: [{ required: true, message: '请选择导出格式', trigger: 'change' }],
  filename: [{ required: true, message: '请输入文件名', trigger: 'blur' }],
  content: [
    {
      required: true,
      message: '请选择包含内容',
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一种内容'))
        } else {
          callback()
        }
      }
    }
  ]
}

// 方法
const handleTabChange = (tabName) => {
  activeTab.value = tabName
  // 可以在这里添加切换tab时的逻辑
}

const handleGenerateReport = () => {
  generateForm.reportType = activeTab.value
  generateForm.reportDate = new Date().toISOString().split('T')[0]
  generateDialogVisible.value = true
}

const handleExportReport = () => {
  exportForm.currentReport = activeTab.value
  exportForm.filename = `${getCurrentReportName()}_${new Date().toISOString().split('T')[0]}`
  exportDialogVisible.value = true
}

const handleGenerateSubmit = async () => {
  if (!generateFormRef.value) return
  
  try {
    await generateFormRef.value.validate()
    generating.value = true
    
    // TODO: 调用API生成报表
    // const response = await hrApi.generateReport(generateForm)
    
    // 模拟生成过程
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    ElMessage.success('报表生成成功')
    generateDialogVisible.value = false
    
    // 刷新当前tab的数据
    refreshCurrentTab()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('报表生成失败')
      console.error(error)
    }
  } finally {
    generating.value = false
  }
}

const handleExportSubmit = async () => {
  if (!exportFormRef.value) return
  
  try {
    await exportFormRef.value.validate()
    exporting.value = true
    
    // TODO: 调用API导出报表
    // const response = await hrApi.exportReport(exportForm)
    
    // 模拟导出过程
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 模拟文件下载
    const filename = `${exportForm.filename}.${exportForm.format}`
    downloadMockFile(filename)
    
    ElMessage.success('报表导出成功')
    exportDialogVisible.value = false
  } catch (error) {
    if (error !== false) {
      ElMessage.error('报表导出失败')
      console.error(error)
    }
  } finally {
    exporting.value = false
  }
}

const getDatePickerType = () => {
  const types = {
    daily: 'date',
    weekly: 'week',
    monthly: 'month',
    quarterly: 'month',
    yearly: 'year'
  }
  return types[generateForm.period] || 'date'
}

const getCurrentReportName = () => {
  const names = {
    personnel: '人员统计报表',
    attendance: '考勤统计报表',
    salary: '薪酬统计报表',
    performance: '绩效统计报表',
    recruitment: '招聘统计报表',
    training: '培训统计报表',
    turnover: '离职统计报表'
  }
  return names[activeTab.value] || '人事报表'
}

const refreshCurrentTab = () => {
  const refMap = {
    personnel: personnelStatsRef,
    attendance: attendanceStatsRef,
    salary: salaryStatsRef,
    performance: performanceStatsRef,
    recruitment: recruitmentStatsRef,
    training: trainingStatsRef,
    turnover: turnoverStatsRef
  }
  
  const currentRef = refMap[activeTab.value]
  if (currentRef.value && currentRef.value.refresh) {
    currentRef.value.refresh()
  }
}

const downloadMockFile = (filename) => {
  // 创建模拟的文件内容
  const content = `模拟报表内容 - ${filename}`
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 生命周期
onMounted(() => {
  // 初始化
})
</script>

<style scoped>
.hr-reports {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.el-tabs__content) {
  padding: 20px 0;
}
</style>