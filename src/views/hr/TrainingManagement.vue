<template>
  <div class="training-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>培训管理</span>
          <div>
            <el-button v-if="hasPermission('hr:training:add')" type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>新建培训
            </el-button>
           
            <el-button  type="warning" @click="handleExport">
              <el-icon><Download /></el-icon>导出报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="培训名称">
            <el-input v-model="searchForm.title" placeholder="请输入培训名称" clearable />
          </el-form-item>
          <el-form-item label="培训类型">
            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
              <el-option label="新员工培训" value="newbie" />
              <el-option label="技能培训" value="skill" />
              <el-option label="管理培训" value="management" />
              <el-option label="安全培训" value="safety" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="培训状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="计划中" value="planned" />
              <el-option label="进行中" value="ongoing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
          </el-form-item>
          <el-form-item label="培训日期">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD "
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
              <el-icon><Reading /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalTrainings }}</div>
              <div class="stat-label">培训计划</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalParticipants }}</div>
              <div class="stat-label">参训人数</div>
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
        <el-table-column prop="title" label="培训名称" width="120" />
        <el-table-column prop="type" label="培训类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="instructor" label="讲师" width="120" />
        <el-table-column prop="startDate" label="开始日期" width="120" >
          <template #default="{ row }">
            {{ formatDateTime(row.startDate)}}
          </template>
        </el-table-column>
        <el-table-column prop="endDate" label="结束日期" width="120" >
          <template #default="{ row }">
            {{ formatDateTime(row.endDate)  }}
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="培训时长" width="100">
          <template #default="{ row }">
            {{ row.duration }}小时
          </template>
        </el-table-column>
        <el-table-column prop="enrolled_count" label="参训人数" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <!-- <el-button type="primary" size="small" @click="handleView(row)">查看</el-button> -->
            <el-button type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" size="small" @click="handleParticipants(row)">学员</el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button type="info" size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="start" v-if="hasPermission('hr:training:edit')&&row.status === 'planned'">开始培训</el-dropdown-item>
                  <el-dropdown-item command="complete" v-if="hasPermission('hr:training:edit')&&row.status === 'ongoing'">完成培训</el-dropdown-item>
                  <el-dropdown-item command="cancel" v-if="hasPermission('hr:training:edit')&&row.status !== 'completed' && row.status !== 'cancelled'">取消培训</el-dropdown-item>
                  <el-dropdown-item command="certificate" v-if="hasPermission('hr:training:edit')&&row.status === 'completed'">发放证书</el-dropdown-item>
                  <el-dropdown-item command="delete" v-if="hasPermission('hr:training:delete')" divided>删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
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
      width="800px"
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
            <el-form-item label="培训名称" prop="title">
              <el-input v-model="form.title" placeholder="请输入培训名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择培训类型">
                <el-option label="新员工培训" value="newbie" />
                <el-option label="技能培训" value="skill" />
                <el-option label="管理培训" value="management" />
                <el-option label="安全培训" value="safety" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="讲师" prop="instructor">
              <el-input v-model="form.instructor" placeholder="请输入讲师姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训地点" prop="location">
              <el-input v-model="form.location" placeholder="请输入培训地点" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="form.startDate"
                type="datetime"
                placeholder="选择开始日期"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker
                v-model="form.endDate"
                type="datetime"
                placeholder="选择结束日期"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="培训时长" prop="duration">
              <el-input-number v-model="form.duration" :min="1" placeholder="培训时长（小时）" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大人数" prop="maxParticipants">
              <el-input-number v-model="form.maxParticipants" :min="1" placeholder="最大参训人数" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="培训目标" prop="objectives">
          <el-input v-model="form.objectives" type="textarea" :rows="3" placeholder="请输入培训目标" />
        </el-form-item>
        <el-form-item label="培训内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="请输入培训内容" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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

    <!-- 学员管理对话框 -->
    <el-dialog
      v-model="participantsDialogVisible"
      title="学员管理"
      width="1200px"
    >
      <div v-if="currentTraining" class="participants-content">
        <div class="training-info">
          <h3>{{ currentTraining.title }}</h3>
          <p>讲师：{{ currentTraining.instructor }} | 时间：{{ formatDateTime(currentTraining.startDate) }} 至 {{ formatDateTime(currentTraining.endDate) }}</p>
          <p>参训人数：{{ currentTraining.participantsCount }}/{{ currentTraining.maxParticipants }}</p>
        </div>
        
        <div class="participants-actions">
          <el-button type="primary" @click="openChoiceStaffDlg()">
            <el-icon><Plus /></el-icon>添加学员
          </el-button>
          <el-button type="success" @click="handleBatchAdd">
            <el-icon><Upload /></el-icon>批量添加
          </el-button>
          <el-button type="warning" @click="handleBatchGenerateCertificates">
            <el-icon><Document /></el-icon>批量生成证书
          </el-button>
        </div>
        
        <el-table :data="participantsData" border stripe>
          <el-table-column type="selection" width="55" />
          <el-table-column prop="employeeCode" label="员工编号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="departmentName" label="部门" width="120" />
          <el-table-column prop="position" label="职位" width="120" />
          <el-table-column prop="joinDate" label="报名时间" width="120" >
            <template #default="{ row }">
              {{ formatDateTime(row.joinDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getParticipantStatusType(row.status)">
                {{ getParticipantStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="培训成绩" width="100" />
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleSetScore(row)">评分</el-button>
              <el-button type="success" size="small" @click="handleGenerateCertificate(row)" v-if="row.status === 'completed'">证书</el-button>
              <el-button type="danger" size="small" @click="handleRemoveParticipant(row)">移除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="participantsDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加学员对话框 -->
    <el-dialog
      v-model="addParticipantDialogVisible"
      title="添加学员"
      width="1000px"
    >
      <div class="add-participant-content">
        <!-- 搜索员工 -->
        <div class="employee-search">
          <el-form :model="employeeSearchForm" inline>
            <el-form-item label="员工姓名">
              <el-input v-model="employeeSearchForm.name" placeholder="请输入员工姓名" clearable />
            </el-form-item>
            <el-form-item label="员工编号">
              <el-input v-model="employeeSearchForm.employeeCode" placeholder="请输入员工编号" clearable />
            </el-form-item>
            <el-form-item label="部门">
              <el-select v-model="employeeSearchForm.departmentId" placeholder="请选择部门" clearable>
                <el-option 
                  v-for="dept in departmentList" 
                  :key="dept.id" 
                  :label="dept.name" 
                  :value="dept.id" 
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchEmployees">
                <el-icon><Search /></el-icon>搜索
              </el-button>
              <el-button @click="resetEmployeeSearch">
                <el-icon><Refresh /></el-icon>重置
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 员工列表 -->
        <div class="employee-list">
          <el-table 
            :data="availableEmployees" 
            border 
            stripe 
            @selection-change="handleEmployeeSelectionChange"
            max-height="400"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="employeeCode" label="员工编号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="departmentName" label="部门" width="120" />
            <el-table-column prop="position" label="职位" width="120" />
            <el-table-column prop="phone" label="联系电话" width="130" />
            <el-table-column prop="email" label="邮箱" width="180" />
            <el-table-column prop="status" label="员工状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
                  {{ row.status === 'active' ? '在职' : '离职' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 已选择的员工 -->
        <div v-if="selectedEmployees.length > 0" class="selected-employees">
          <h4>已选择 {{ selectedEmployees.length }} 名员工：</h4>
          <el-tag 
            v-for="employee in selectedEmployees" 
            :key="employee.id"
            closable
            @close="removeSelectedEmployee(employee)"
            style="margin: 2px;"
          >
            {{ employee.name }} ({{ employee.employeeCode }})
          </el-tag>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addParticipantDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="confirmAddParticipants" 
            :loading="addingParticipants"
            :disabled="selectedEmployees.length === 0"
          >
            确定添加 ({{ selectedEmployees.length }})
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量添加学员对话框 -->
    <el-dialog
      v-model="batchAddDialogVisible"
      title="批量添加学员"
      width="600px"
    >
      <div class="batch-add-content">
        <el-alert
          title="批量添加说明"
          type="info"
          description="支持Excel文件导入，请确保文件包含以下列：员工编号、姓名、部门、联系电话"
          show-icon
          :closable="false"
        />
        
        <div class="upload-area">
          <el-upload
            class="upload-demo"
            drag
            accept=".xlsx,.xls,.csv"
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                只能上传 xlsx/xls/csv 文件，且不超过 10MB
              </div>
            </template>
          </el-upload>
        </div>

        <div v-if="batchPreview.length > 0" class="batch-preview">
          <h4>预览数据 (前10条)：</h4>
          <el-table :data="batchPreview.slice(0, 10)" border size="small">
            <el-table-column prop="employeeCode" label="员工编号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="departmentName" label="部门" width="120" />
            <el-table-column prop="phone" label="联系电话" width="130" />
          </el-table>
          <p v-if="batchPreview.length > 10" style="color: #909399; margin-top: 10px;">
            还有 {{ batchPreview.length - 10 }} 条数据...
          </p>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchAddDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="confirmBatchAdd" 
            :loading="batchAdding"
            :disabled="batchPreview.length === 0"
          >
            确定批量添加 ({{ batchPreview.length }})
          </el-button>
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
  Reading, 
  User, 
  Clock, 
  CircleCheck, 
  ArrowDown,
  Document,
  UploadFilled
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
const participantsDialogVisible = ref(false)
const addParticipantDialogVisible = ref(false)
const batchAddDialogVisible = ref(false)
const submitting = ref(false)
const addingParticipants = ref(false)
const batchAdding = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

// 表单引用
const formRef = ref(null)

// 搜索表单
const searchForm = reactive({
  title: '',
  type: '',
  status: '',
  dateRange: []
})

// 新增/编辑表单
const form = reactive({
  id: '',
  title: '',
  type: '',
  instructor: '',
  location: '',
  startDate: '',
  endDate: '',
  duration: 8,
  maxParticipants: 20,
  objectives: '',
  content: '',
  remark: '',
  status: 'planned'
})

const choiceStaffCallback = (data) => {
  checkInForm.staff_id = data.id;
  checkInForm.staff_name = data.user_name;
}
const editStaffCallback = (data) => {
  form.staff_id = data.id;
  form.staff_name = data.user_name;
}
const seachStaffCallback = (data) => {
  searchForm.staff_id = data.id;
  searchForm.staff_name = data.user_name;
}
const openChoiceStaffDlg = async () => {
  await refStaffChoiceDlg.value.openDlg(confirmAddParticipants,true);
}

// 当前培训
const currentTraining = ref(null)

// 分页数据
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 表格数据
const tableData = ref([])
const participantsData = ref([])
const availableEmployees = ref([])
const selectedEmployees = ref([])
const departmentList = ref([])

// 搜索表单
const employeeSearchForm = reactive({
  name: '',
  employeeCode: '',
  departmentId: ''
})

// 文件上传相关
const fileList = ref([])
const batchPreview = ref([])

// 统计数据
const stats = ref({
  totalTrainings: 0,
  totalParticipants: 0,
  ongoingCount: 0,
  completedCount: 0
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入培训名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择培训类型', trigger: 'change' }
  ],
  instructor: [
    { required: true, message: '请输入讲师姓名', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入培训地点', trigger: 'blur' }
  ],
  startDate: [
    { required: true, message: '请选择开始日期', trigger: 'change' }
  ],
  endDate: [
    { required: true, message: '请选择结束日期', trigger: 'change' }
  ],
  duration: [
    { required: true, message: '请输入培训时长', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入培训内容', trigger: 'blur' }
  ]
}

// 方法
const getTypeText = (type) => {
  const types = {
    newbie: '新员工培训',
    skill: '技能培训',
    management: '管理培训',
    safety: '安全培训',
    other: '其他'
  }
  return types[type] || '未知'
}

const getStatusType = (status) => {
  const types = {
    planned: 'info',
    ongoing: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    planned: '计划中',
    ongoing: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

const getParticipantStatusType = (status) => {
  const types = {
    registered: 'info',
    attending: 'primary',
    completed: 'success',
    absent: 'danger'
  }
  return types[status] || 'info'
}

const getParticipantStatusText = (status) => {
  const texts = {
    registered: '已报名',
    attending: '参训中',
    completed: '已完成',
    absent: '缺席'
  }
  return texts[status] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      title: searchForm.title || '',
      type: searchForm.type || '',
      status: searchForm.status || '',
      startDate: searchForm.dateRange ? searchForm.dateRange[0] : '',
      endDate: searchForm.dateRange ? searchForm.dateRange[1] : ''
    }
    
    const response = await hrApi.getTrainingList(params)
    
    if (response.data.success) {
      tableData.value = response.data.data.items || []
      total.value = response.data.data.total || 0
      
      // 获取统计数据
      const statsResponse = await hrApi.getTrainingStatistics()
      if (statsResponse.data.success) {
        stats.value = statsResponse.data.data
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
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    if (key === 'dateRange') {
      searchForm[key] = []
    } else {
      searchForm[key] = ''
    }
  })
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新建培训'
  Object.keys(form).forEach(key => {
    if (key === 'duration') {
      form[key] = 8
    } else if (key === 'maxParticipants') {
      form[key] = 20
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
  dialogTitle.value = '编辑培训'
  Object.keys(form).forEach(key => {
    form[key] = row[key] || ''
  })
  dialogVisible.value = true
}

const handleView = (row) => {
  ElMessage.info('查看功能待开发')
}

const handleParticipants = async (row) => {
  try {
    currentTraining.value = row
    const response = await hrApi.getTrainingParticipants(row.id)
    
    if (response.data.success) {
      participantsData.value = response.data.data || []
    } else {
      ElMessage.error(response.data.message || '获取学员列表失败')
    }
    
    participantsDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取学员列表失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  }
}

const handleAddParticipant = async () => {
  addParticipantDialogVisible.value = true
  await loadDepartments()
  await loadAvailableEmployees()
}

const handleBatchAdd = () => {
  batchAddDialogVisible.value = true
  fileList.value = []
  batchPreview.value = []
}

const handleSetScore = async (row) => {
  try {
    const { value: score } = await ElMessageBox.prompt(`请为${row.name}评分`, '评分', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^\d{1,3}$/,
      inputErrorMessage: '请输入0-100之间的数字'
    })
    
    if (score !== null && score !== '') {
      await hrApi.updateParticipantStatus(currentTraining.value.id, row.id, {
        status: 'completed',
        score: parseInt(score)
      })
      ElMessage.success('评分成功')
      handleParticipants(currentTraining.value) // 刷新学员列表
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('评分失败：' + (error.response?.data?.message || error.message))
    }
  }
}

const handleRemoveParticipant = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要移除学员"${row.name}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    try {
      await hrApi.removeTrainingParticipant(currentTraining.value.id, row.id)
      ElMessage.success('已移除学员')
      handleParticipants(currentTraining.value) // 刷新学员列表
    } catch (error) {
      ElMessage.error('移除学员失败：' + (error.response?.data?.message || error.message))
    }
  } catch (error) {
    // 用户取消
  }
}

const handleGenerateCertificate = async (row) => {
  try {
    const response = await hrApi.generateTrainingCertificate(currentTraining.value.id, row.staffId)
    
    // 在新窗口中打开证书
    const newWindow = window.open('', '_blank')
    newWindow.document.write(response.data)
    newWindow.document.close()
    
    // 提示打印
    ElMessage({
      message: '证书已生成，请在新窗口中查看并打印',
      type: 'success',
      duration: 5000,
      showClose: true
    })
  } catch (error) {
    ElMessage.error('生成证书失败：' + (error.response?.data?.message || error.message))
  }
}

const handleBatchGenerateCertificates = async () => {
  const completedParticipants = participantsData.value.filter(p => p.status === 'completed')
  
  if (completedParticipants.length === 0) {
    ElMessage.warning('没有已完成的学员可以生成证书')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要为 ${completedParticipants.length} 名已完成培训的学员批量生成证书吗？`,
      '批量生成证书',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage({
      message: '正在批量生成证书，请稍候...',
      type: 'info',
      duration: 2000
    })
    
    // 逐个生成证书
    for (const participant of completedParticipants) {
      try {
        await hrApi.generateTrainingCertificate(currentTraining.value.id, participant.staffId)
      } catch (error) {
        console.warn(`为学员 ${participant.name} 生成证书失败:`, error)
      }
    }
    
    ElMessage.success(`已完成批量生成证书，共 ${completedParticipants.length} 名学员`)
    
    // 可以选择打开第一个证书作为示例
    if (completedParticipants.length > 0) {
      const firstParticipant = completedParticipants[0]
      const response = await hrApi.generateTrainingCertificate(currentTraining.value.id, firstParticipant.staffId)
      const newWindow = window.open('', '_blank')
      newWindow.document.write(response.data)
      newWindow.document.close()
    }
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量生成证书失败：' + (error.response?.data?.message || error.message))
    }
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
      
      const response = await hrApi.importTraining(formData)
      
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
      title: searchForm.title || '',
      type: searchForm.type || '',
      status: searchForm.status || '',
      startDate: searchForm.dateRange ? searchForm.dateRange[0] : '',
      endDate: searchForm.dateRange ? searchForm.dateRange[1] : ''
    }
    
    const response = await hrApi.exportTrainingReport(params)
    
    // 从响应头获取文件名
    const contentDisposition = response.headers['content-disposition']
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : `培训报表_${new Date().toISOString().split('T')[0]}.xlsx`
    
    // 创建下载链接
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
    
    ElMessage.success('导出成功！')
  } catch (error) {
    ElMessage.error('导出失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 加载部门列表
const loadDepartments = async () => {
  try {
    const response = await hrApi.getDepartmentList()
    if (response.data.success) {
      departmentList.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取部门列表失败:', error)
  }
}

// 加载可用员工列表
const loadAvailableEmployees = async () => {
  try {
    const params = {
      name: employeeSearchForm.name,
      employeeCode: employeeSearchForm.employeeCode,
      departmentId: employeeSearchForm.departmentId,
      status: 'active'
    }
    
    const response = await hrApi.getEmployeeList(params)
    
    if (response.data.success) {
      // 过滤掉已经参加该培训的员工
      const participantIds = participantsData.value.map(p => p.staffId)
      availableEmployees.value = (response.data.data.items || []).filter(
        employee => !participantIds.includes(employee.id)
      )
    }
  } catch (error) {
    ElMessage.error('获取员工列表失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  }
}

// 搜索员工
const searchEmployees = () => {
  loadAvailableEmployees()
}

// 重置员工搜索
const resetEmployeeSearch = () => {
  employeeSearchForm.name = ''
  employeeSearchForm.employeeCode = ''
  employeeSearchForm.departmentId = ''
  loadAvailableEmployees()
}

// 处理员工选择变化
const handleEmployeeSelectionChange = (selection) => {
  selectedEmployees.value = selection
}

// 移除已选择的员工
const removeSelectedEmployee = (employee) => {
  selectedEmployees.value = selectedEmployees.value.filter(emp => emp.id !== employee.id)
}

// 确认添加学员
const confirmAddParticipants = async (row) => {
 
  // 检查是否超过最大人数
  const totalParticipants = currentTraining.value.participantsCount + 1
  if (totalParticipants > currentTraining.value.maxParticipants) {
    ElMessage.warning(`添加后参训人数将超过限制 (${totalParticipants}/${currentTraining.value.maxParticipants})`)
    return
  }
  
  try {
    addingParticipants.value = true
    
    const participants = [{
      staffId: row.id,
      status: 'registered',
      joinDate: new Date().toISOString().split('T')[0]
    }]
    
    await hrApi.addTrainingParticipants(currentTraining.value.id, { participants })
    
    ElMessage.success(`成功添加 ${selectedEmployees.value.length} 名学员`)
    addParticipantDialogVisible.value = false
    selectedEmployees.value = []
    
    // 刷新学员列表
    handleParticipants(currentTraining.value)
    
  } catch (error) {
    ElMessage.error('添加学员失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    addingParticipants.value = false
  }
}

// 处理文件变化
const handleFileChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      // 这里简单解析CSV格式的数据
      // 实际项目中应该使用专门的Excel解析库
      const text = e.target.result
      const lines = text.split('\n')
      const headers = lines[0].split(',')
      
      const data = []
      for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
          const values = lines[i].split(',')
          const row = {}
          headers.forEach((header, index) => {
            row[header.trim()] = values[index] ? values[index].trim() : ''
          })
          data.push(row)
        }
      }
      
      batchPreview.value = data
    } catch (error) {
      ElMessage.error('文件解析失败，请检查文件格式')
      console.error(error)
    }
  }
  reader.readAsText(file.raw)
}

// 确认批量添加
const confirmBatchAdd = async () => {
  if (batchPreview.value.length === 0) {
    ElMessage.warning('没有可添加的数据')
    return
  }
  
  try {
    batchAdding.value = true
    
    const participants = batchPreview.value.map(row => ({
      staffId: row.employeeCode, // 简化处理，实际应该查询员工ID
      employeeCode: row.employeeCode || '',
      name: row.name || '',
      departmentName: row.departmentName || '',
      position: row.position || '',
      status: 'registered',
      joinDate: new Date().toISOString().split('T')[0]
    }))
    
    await hrApi.addTrainingParticipants(currentTraining.value.id, { participants })
    
    ElMessage.success(`成功批量添加 ${batchPreview.value.length} 名学员`)
    batchAddDialogVisible.value = false
    fileList.value = []
    batchPreview.value = []
    
    // 刷新学员列表
    handleParticipants(currentTraining.value)
    
  } catch (error) {
    ElMessage.error('批量添加失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    batchAdding.value = false
  }
}

const handleMoreAction = async (command, row) => {
  switch (command) {
    case 'start':
      try {
        await ElMessageBox.confirm(`确定要开始"${row.title}"培训吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.updateTrainingStatus(row.id, 'ongoing')
        ElMessage.success('培训已开始')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'complete':
      try {
        await ElMessageBox.confirm(`确定要完成"${row.title}"培训吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.updateTrainingStatus(row.id, 'completed')
        ElMessage.success('培训已完成')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'cancel':
      try {
        await ElMessageBox.confirm(`确定要取消"${row.title}"培训吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.updateTrainingStatus(row.id, 'cancelled')
        ElMessage.success('培训已取消')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'certificate':
      try {
        const response = await hrApi.exportTrainingCertificates(row.id)
        
        const filename = `培训证书_${row.title}_${new Date().toISOString().split('T')[0]}.xlsx`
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
        
        ElMessage.success('证书导出成功！')
      } catch (error) {
        ElMessage.error('导出失败：' + (error.response?.data?.message || error.message))
      }
      break
    case 'delete':
      try {
        await ElMessageBox.confirm(`确定要删除培训"${row.title}"吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.deleteTraining(row.id)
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
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    const submitData = {
      title: form.title,
      type: form.type,
      instructor: form.instructor,
      location: form.location,
      startDate: formatDateTime(form.startDate),
      endDate: formatDateTime(form.endDate),
      duration: form.duration,
      maxParticipants: form.maxParticipants,
      objectives: form.objectives,
      content: form.content,
      remark: form.remark,
      status: form.status
    }
    
    if (isEdit.value) {
      await hrApi.updateTraining(form.id, submitData)
      ElMessage.success('编辑成功')
    } else {
      await hrApi.createTraining(submitData)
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
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 生命周期
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.training-management {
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

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.participants-content {
  padding: 20px;
}

.training-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.training-info h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.training-info p {
  margin: 5px 0;
  color: #606266;
}

.participants-actions {
  margin-bottom: 15px;
}

.add-participant-content {
  padding: 20px;
}

.employee-search {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.employee-list {
  margin-bottom: 20px;
}

.selected-employees {
  padding: 15px;
  background-color: #f0f9ff;
  border: 1px solid #bfdbfe;
  border-radius: 4px;
}

.selected-employees h4 {
  margin: 0 0 10px 0;
  color: #1e40af;
}

.batch-add-content {
  padding: 20px;
}

.upload-area {
  margin: 20px 0;
  text-align: center;
}

.batch-preview {
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.batch-preview h4 {
  margin: 0 0 10px 0;
  color: #303133;
}
</style>