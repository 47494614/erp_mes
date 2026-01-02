<template>
  <div class="attendance-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>考勤管理</span>
          <div>
            <el-button type="primary" @click="handleShowWorkTimeDlg">
              <el-icon><Clock /></el-icon>上班时间设置
            </el-button>
            <el-button v-if="hasPermission('hr:attendance:add')" type="primary" @click="handleCheckIn">
              <el-icon><Clock /></el-icon>签到打卡
            </el-button>
            <el-button v-if="hasPermission('hr:attendance:add')" type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>添加考勤记录
            </el-button>
            <el-button v-if="hasPermission('hr:attendance:add')" type="success" @click="handleBatchImport">
              <el-icon><Upload /></el-icon>批量导入
            </el-button>
            <el-button type="warning" @click="handleExport">
              <el-icon><Download /></el-icon>导出报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="员工姓名">
            <el-input placeholder="选择员工" readonly v-model="searchForm.staff_name" @click="openChoiceStaffDlg(seachStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(seachStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
          </el-form-item>
          
          <el-form-item label="部门">
            
            <el-tree-select style="width: 120px;"
                    v-model="searchForm.deptId"
                    :data="departmentTree"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请选择部门"
                  />
          </el-form-item>
          <el-form-item label="开始日期">
            <el-date-picker
              v-model="searchForm.start_date"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item label="结束日期">
            <el-date-picker
              v-model="searchForm.end_date"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item label="考勤状态">
            <el-select style="width: 120px;" v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="正常" value="1" />
              <el-option label="迟到" value="2" />
              <el-option label="早退" value="3" />
              <el-option label="缺勤" value="4" />
              <el-option label="请假" value="5" />
            </el-select>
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
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalEmployees }}</div>
              <div class="stat-label">应出勤人数</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.normalCount }}</div>
              <div class="stat-label">正常出勤</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.lateCount }}</div>
              <div class="stat-label">迟到人数</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.absentCount }}</div>
              <div class="stat-label">缺勤人数</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 数据表格 -->
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="employeeCode" label="员工编号" width="120" />
        <el-table-column prop="staff_name" label="姓名" width="100" />
        <el-table-column prop="department_name" label="部门" width="120" />
        <el-table-column prop="attendance_date" label="日期" width="120" >
          <template #default="{ row }">
                {{ formatDate(row.attendance_date) }}
              </template>
        </el-table-column>
        <el-table-column prop="check_in_time" label="上班时间" width="120" />
        <el-table-column prop="check_out_time" label="下班时间" width="120" />
        <el-table-column prop="workHours" label="工作时长" width="100">
          <template #default="{ row }">
            <span v-if="row.work_hours>0">{{ row.work_hours }} 小时</span>
            <span v-else>-</span>
            
          </template>
        </el-table-column>
        <el-table-column prop="status" label="考勤状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remarks" label="备注" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button v-if="hasPermission('hr:attendance:edit')" type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="hasPermission('hr:attendance:delete')" type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="员工姓名" prop="staff_name">
          <el-input placeholder="选择员工" readonly v-model="form.staff_name" @click="openChoiceStaffDlg(editStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(editStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        <el-form-item label="日期" prop="attendance_date">
          <el-date-picker
            v-model="form.attendance_date"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="上班时间" prop="check_in_time">
          <el-time-picker
            v-model="form.check_in_time"
            placeholder="选择上班时间"
            format="HH:mm:ss"
            value-format="HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="下班时间" prop="check_out_time">
          <el-time-picker
            v-model="form.check_out_time"
            placeholder="选择下班时间"
            format="HH:mm:ss"
            value-format="HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="考勤状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态">
            <el-option label="正常" value="1" />
            <el-option label="迟到" value="2" />
            <el-option label="早退" value="3" />
            <el-option label="缺勤" value="4" />
            <el-option label="请假" value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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

    <!-- 打卡对话框 -->
    <el-dialog
      v-model="checkInDialogVisible"
      title="签到打卡"
      width="400px"
    >
      <div class="check-in-content">
        <el-form :model="checkInForm" label-width="80px">
          <el-form-item label="员工姓名">
            <el-input placeholder="选择员工" readonly v-model="checkInForm.staff_name" @click="openChoiceStaffDlg(choiceStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(choiceStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
          </el-form-item>
          <el-form-item label="打卡类型">
            <el-radio-group v-model="checkInForm.type">
              <el-radio label="in">上班打卡</el-radio>
              <el-radio label="out">下班打卡</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="checkInDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCheckInSubmit" :loading="checkInSubmitting">
            确认打卡
          </el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="workTimeDialogVisible"
      title="上班时间设置"
      width="600px"
      
    >
      <el-form
        ref="workFormRef"
        :model="workForm"
        :rules="rules"
        label-width="100px"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="早上上班时间" prop="morning_start">
              <el-time-picker
                v-model="workForm.morning_start"
                placeholder="早上上班时间"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
              />
            </el-form-item>
           </el-col>
           <el-col :span="12">
            <el-form-item label="中午下班时间" prop="morning_end">
              <el-time-picker
                v-model="workForm.morning_end"
                placeholder="中午下班时间"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row>
          <el-col :span="12">
            <el-form-item label="下午上班时间" prop="afternoon_start">
              <el-time-picker
                v-model="workForm.afternoon_start"
                placeholder="下午上班时间"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
              />
            </el-form-item>
           </el-col>
           <el-col :span="12">
            <el-form-item label="下午下班时间" prop="afternoon_end">
              <el-time-picker
                v-model="workForm.afternoon_end"
                placeholder="选择下班时间"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="workTimeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleWorkTimeSetupSubmit" :loading="submitting">
            设置
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog
      v-model="importDialogVisible"
      title="导入考勤"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form label-width="80px">
        <el-form-item label="导入方式">
          <el-radio-group v-model="importMethod">
            <el-radio label="template">使用模板</el-radio>
            <el-radio label="manual">手动输入</el-radio>
          </el-radio-group>
        </el-form-item>

        <div v-if="importMethod === 'template'">
          <el-form-item label="模板">
            <div>
              <el-button type="primary" @click="downloadTemplate">
                <el-icon><Download /></el-icon> 下载模板
              </el-button>
            </div>
            <div class="import-tips">
              <p>请按照模板格式填写数据，必须包含员工姓名、考勤日期</p>
              <p>考勤状态支持：正常、迟到、早退、缺勤、请假</p>
            </div>
          </el-form-item>

          <el-form-item label="文件">
            <el-upload
              ref="uploadRef"
              action=""
              :auto-upload="false"
              :on-change="handleFileChange"
              :limit="1"
              accept=".xlsx,.xls"
            >
              <el-button type="primary">
                <el-icon><Upload /></el-icon> 选择文件
              </el-button>
            </el-upload>
          </el-form-item>
        </div>

        <div v-else>
          <el-form-item label="数据">
            <el-input
              v-model="importJsonData"
              type="textarea"
              rows="10"
              placeholder="请输入JSON格式的考勤数据"
            ></el-input>
            <div class="import-tips">
              <p>格式示例：[{"staff_name":"张三","attendance_date":"2024-01-15","status_text":"正常","check_in_time":"08:55:00"}]</p>
            </div>
          </el-form-item>
        </div>

        <el-form-item>
          <el-button type="primary" @click="submitImport" :loading="importing">
            <el-icon><Upload /></el-icon> 导入
          </el-button>
          <el-button @click="importDialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>

      <!-- 导入结果 -->
      <div v-if="importResult" class="import-result">
        <h3>导入结果</h3>
        <p>总数: {{ importResult.total }}，成功: {{ importResult.success }}，失败: {{ importResult.failed }}</p>
        
        <template v-if="importResult.failed > 0">
          <h4>失败记录:</h4>
          <el-table :data="importResult.data.errors" border size="small" max-height="200">
            <el-table-column label="员工姓名" width="120">
              <template #default="scope">
                {{ scope.row.data.staff_name }}
              </template>
            </el-table-column>
            <el-table-column label="考勤日期" width="120">
              <template #default="scope">
                {{ scope.row.data.attendance_date }}
              </template>
            </el-table-column>
            <el-table-column label="失败原因">
              <template #default="scope">
                {{ scope.row.error }}
              </template>
            </el-table-column>
          </el-table>
        </template>
      </div>
    </el-dialog>

    <!-- 导出对话框 -->
    <el-dialog
      v-model="exportDialogVisible"
      title="导出考勤报表"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form label-width="100px">
        <el-form-item label="导出范围">
          <el-radio-group v-model="exportForm.export_type">
            <el-radio label="all">全部数据</el-radio>
            <el-radio label="current">当前页</el-radio>
            <el-radio label="selected">选中数据</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="开始日期">
          <el-date-picker
            v-model="exportForm.start_date"
            type="date"
            placeholder="选择开始日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束日期">
          <el-date-picker
            v-model="exportForm.end_date"
            type="date"
            placeholder="选择结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="部门">
          <el-tree-select
            v-model="exportForm.department"
            :data="departmentTree"
            :props="defaultProps"
            check-strictly
            node-key="name"
            placeholder="请选择部门"
            filterable
            clearable
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="员工姓名">
          <el-input
            v-model="exportForm.staff_name"
            placeholder="请输入员工姓名"
            clearable
            readonly
            @click="openChoiceStaffDlg((data) => { 
              exportForm.staff_id = data.id; 
              exportForm.staff_name = data.user_name; 
            })"
          >
            <template #suffix>
              <el-button circle @click="openChoiceStaffDlg((data) => { 
                exportForm.staff_id = data.id; 
                exportForm.staff_name = data.user_name; 
              })">
                <el-icon><MoreFilled /></el-icon>
              </el-button>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="考勤状态">
          <el-select v-model="exportForm.status" placeholder="请选择状态" clearable style="width: 100%">
            <el-option label="正常" value="1" />
            <el-option label="迟到" value="2" />
            <el-option label="早退" value="3" />
            <el-option label="缺勤" value="4" />
            <el-option label="请假" value="5" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <div class="export-tips">
            <p>💡 提示：</p>
            <p>• 全部数据：导出符合筛选条件的所有考勤记录</p>
            <p>• 当前页：仅导出当前页面显示的考勤记录</p>
            <p>• 选中数据：导出表格中勾选的考勤记录</p>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="exportDialogVisible = false">取消</el-button>
          <el-button @click="resetExportForm">重置</el-button>
          <el-button type="primary" @click="confirmExport" :loading="exportLoading">
            <el-icon><Download /></el-icon> 导出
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
  Clock, Plus,
  Upload, 
  Download, 
  Search, 
  Refresh, 
  User, 
  CircleCheck, 
  Warning,
  MoreFilled 
} from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import {api, hrApi, baseDataApi } from '@/services/api';
import { formatDate} from '@/utils/formatters';
import { usePermission } from '@/composables/usePermission';
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
import { handleTree } from '../../utils/tree';
const refStaffChoiceDlg = ref();

// 使用权限管理
const { hasPermission } = usePermission()
const departmentTree=ref([]);
const defaultProps = {
  children: 'children',
  label: 'name',
  value: 'id'
};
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
const openChoiceStaffDlg = async (callback) => {
  await refStaffChoiceDlg.value.openDlg(callback,false);
}
// 加载部门树结构
const loadDepartments = async () => {
  loading.value = true;
  try {
    
    const response = await api.get('/system/departments', {  });
    
    // 确保我们处理的是数组数据
    let responseData = handleTree(response.data);
    console.log('Department response:', responseData);
    departmentTree.value = responseData;
    
  } catch (error) {
    console.error('加载部门列表失败:', error);
    departmentTree.value = [{ id: 0, name: '顶级部门', children: [] }];
  } finally {
    loading.value = false;
  }
};
// 响应式数据
const loading = ref(false)
const workTimeDialogVisible=ref(false);

const dialogVisible = ref(false)
const checkInDialogVisible = ref(false)
const submitting = ref(false)
const checkInSubmitting = ref(false)
const dialogTitle = ref('新增考勤记录');
// 表单引用
const formRef = ref(null)
const workFormRef = ref(null)
// 搜索表单
const searchForm = reactive({
  staff_id: '',
  staff_name: '',
  deptId: '',
  start_date: '',
  end_date: '',
  status: ''
})
const workForm=reactive({
  morning_start:'',
  morning_end:'',
  afternoon_start:'',
  afternoon_end:''
});
// 编辑表单
const form = reactive({
  id: '',
  staff_id: '',
  staff_name: '',
  attendance_date: '',
  check_in_time: '',
  check_out_time: '',
  status: '',
  remark: ''
})

// 打卡表单
const checkInForm = reactive({
  employeeCode: '',
  type: 'in',
  staff_id:'',
  staff_name:''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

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
  totalEmployees: 0,
  normalCount: 0,
  lateCount: 0,
  absentCount: 0
})

// 表单验证规则
const rules = {
  staff_name: [
    { required: true, message: '请选择员工', trigger: 'blur' }
  ],
  
  date: [
    { required: true, message: '请选择日期', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择考勤状态', trigger: 'change' }
  ]
}

// 方法
const getStatusType = (status) => {
  const types = {
    1: 'success',
    2: 'warning',
    3: 'warning',
    4: 'danger',
    5: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    1: '正常',
    2: '迟到',
    3: '早退',
    4: '缺勤',
    5: '请假'
  }
  return texts[status] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      staff_id: searchForm.staff_id, // 确保与后端过滤参数名称一致
      deptId: searchForm.deptId,
      start_date: searchForm.start_date?formatDate(searchForm.start_date,'YYYY-MM-DD'):"",
      end_date: searchForm.end_date?formatDate(searchForm.end_date,'YYYY-MM-DD'):""
    };
    // 模拟API调用
    const respone = await hrApi.getAttendanceList(params);
    tableData.value = respone.data.data.items || []
    total.value = respone.data.data.total;
    loading.value = false;
    stats.value = {
      totalEmployees: respone.data.data.static.staffCount,
      normalCount: respone.data.data.static.normal,
      lateCount: respone.data.data.static.late,
      absentCount: respone.data.data.static.staffCount-respone.data.data.static.normal-respone.data.data.static.late
    }
    return;
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟数据
    const mockData = [
      {
        id: 1,
        employeeCode: 'EMP001',
        name: '张三',
        departmentName: '生产部',
        date: '2024-01-15',
        checkInTime: '08:55:00',
        checkOutTime: '18:05:00',
        workHours: 9.17,
        status: 'normal',
        remark: ''
      },
      {
        id: 2,
        employeeCode: 'EMP002',
        name: '李四',
        departmentName: '销售部',
        date: '2024-01-15',
        checkInTime: '09:15:00',
        checkOutTime: '18:30:00',
        workHours: 9.25,
        status: 'late',
        remark: '迟到15分钟'
      },
      {
        id: 3,
        employeeCode: 'EMP003',
        name: '王五',
        departmentName: '技术部',
        date: '2024-01-15',
        checkInTime: '08:45:00',
        checkOutTime: '17:30:00',
        workHours: 8.75,
        status: 'early',
        remark: '早退30分钟'
      }
    ]
    
    tableData.value = mockData
    total.value = mockData.length
    
    // 更新统计数据
    stats.value = {
      totalEmployees: mockData.length,
      normalCount: mockData.filter(item => item.status === 'normal').length,
      lateCount: mockData.filter(item => item.status === 'late').length,
      absentCount: mockData.filter(item => item.status === 'absent').length
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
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

const handleCheckIn = () => {
  checkInForm.staff_id = ''
  checkInForm.staff_name = ''
  checkInForm.type = 'in'
  checkInDialogVisible.value = true
}
const handleShowWorkTimeDlg = async () => {
  
  workTimeDialogVisible.value = true;
  try {
    const response = await hrApi.getWorkTimes();
    const data = response.data.data;
    workForm.afternoon_start=data.afternoon_start;
    workForm.afternoon_end=data.afternoon_end;
    workForm.morning_start=data.morning_start;
    workForm.morning_end=data.morning_end;
    console.log(workForm)
  } catch (error) {
    if (error?.response?.data?.message) {
      ElMessage.error(error?.response?.data?.message)
    }else{
      ElMessage.error('打卡失败')
    }
    console.error(error)
  } finally {
    checkInSubmitting.value = false
  }
}
const handleCheckInSubmit = async () => {
  if (!checkInForm.staff_name) {
    ElMessage.warning('请选择员工')
    return
  }
  
  checkInSubmitting.value = true
  try {
    // 模拟API调用
    if( checkInForm.type==='in'){
      const response = await hrApi.checkIn(checkInForm);
      if (response.data.success) {
        ElMessage.success('打卡成功')
      }
      else ElMessage.success(response.data.message)
    }else{
      const response = await hrApi.checkOut(checkInForm);
      if (response.data.success) {
        ElMessage.success('打卡成功')
      }
      else ElMessage.success(response.data.message)
    }
    
    checkInDialogVisible.value = false
    fetchData()
  } catch (error) {
    if (error?.response?.data?.message) {
      ElMessage.error(error?.response?.data?.message)
    }else{
      ElMessage.error('打卡失败')
    }
    console.error(error)
  } finally {
    checkInSubmitting.value = false
  }
}

// 文件对象
let importFile = null

// 导入对话框控制
const importDialogVisible = ref(false)
const importMethod = ref('template')
const uploadRef = ref(null)
const importJsonData = ref('')
const importing = ref(false)
const importResult = ref(null)

// 解析Excel文件
const parseExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // 获取第一个工作表
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // 转换为JSON格式
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        // 映射数据字段
        const mappedData = jsonData.map(item => ({
          staff_name: item['员工姓名'] || '',
          attendance_date: item['考勤日期'] || '',
          check_in_time: item['签到时间'] || '',
          check_out_time: item['签退时间'] || '',
          work_hours: item['工作时长'] ? Number(item['工作时长']) : 0,
          overtime_hours: item['加班时长'] ? Number(item['加班时长']) : 0,
          status_text: item['考勤状态'] || '正常',
          remarks: item['备注'] || ''
        }));
        
        resolve(mappedData);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

// 状态映射
const getStatusValue = (statusText) => {
  const statusMap = {
    '正常': 1,
    '迟到': 2,
    '早退': 3,
    '缺勤': 4,
    '请假': 5
  };
  return statusMap[statusText] || 1;
};

// 导入相关逻辑
const handleBatchImport = () => {
  importDialogVisible.value = true
  importMethod.value = 'template'
  importJsonData.value = ''
  importResult.value = null
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}

const downloadTemplate = () => {
  // 准备模板数据
  const templateData = [
    {
      '员工姓名': '张三',
      '考勤日期': '2024-01-15',
      '签到时间': '08:55:00',
      '签退时间': '18:05:00',
      '工作时长': 9.17,
      '加班时长': 0,
      '考勤状态': '正常',
      '备注': ''
    },
    {
      '员工姓名': '李四',
      '考勤日期': '2024-01-15',
      '签到时间': '09:15:00',
      '签退时间': '18:30:00',
      '工作时长': 9.25,
      '加班时长': 0,
      '考勤状态': '迟到',
      '备注': '迟到15分钟'
    }
  ];

  // 创建工作簿
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(templateData);

  // 添加工作表
  XLSX.utils.book_append_sheet(workbook, worksheet, '考勤导入模板');

  // 下载文件
  XLSX.writeFile(workbook, '考勤导入模板.xlsx');
};

const handleFileChange = (file) => {
  // 保存上传的文件
  importFile = file.raw;
};

const submitImport = async () => {
  try {
    importing.value = true;
    importResult.value = null;
    
    let attendanceData = [];
    
    if (importMethod.value === 'template') {
      // 检查是否选择了文件
      if (!importFile) {
        ElMessage.warning('请先选择Excel文件');
        importing.value = false;
        return;
      }
      
      // 解析Excel文件
      attendanceData = await parseExcelFile(importFile);
    } else {
      // 解析手动输入的JSON数据
      try {
        attendanceData = JSON.parse(importJsonData.value);
        if (!Array.isArray(attendanceData)) {
          ElMessage.warning('输入的JSON格式不正确，应该是数组格式');
          importing.value = false;
          return;
        }
      } catch (error) {
        ElMessage.error('JSON格式错误: ' + error.message);
        importing.value = false;
        return;
      }
    }
    
    // 检查数据有效性
    if (attendanceData.length === 0) {
      ElMessage.warning('没有可导入的数据');
      importing.value = false;
      return;
    }
    
    // 验证必要字段并转换状态
    const validationErrors = []
    const validData = []
    
    for (let i = 0; i < attendanceData.length; i++) {
      const item = attendanceData[i]
      const rowNumber = i + 2 // Excel行号从2开始
      
      if (!item.staff_name) {
        validationErrors.push({
          row: rowNumber,
          name: '未知',
          date: item.attendance_date || '未知',
          success: false,
          error: '员工姓名不能为空'
        })
        continue
      }
      
      if (!item.attendance_date) {
        validationErrors.push({
          row: rowNumber,
          name: item.staff_name,
          date: '未知',
          success: false,
          error: '考勤日期不能为空'
        })
        continue
      }
      
      // 转换状态
      item.status = getStatusValue(item.status_text)
      delete item.status_text // 删除文本状态
      
      validData.push({
        ...item,
        row: rowNumber
      })
    }
    
    if (validData.length === 0) {
      importResult.value = {
        total: attendanceData.length,
        success: 0,
        failed: validationErrors.length,
        data: {
          errors: validationErrors.map(err => ({
            data: { staff_name: err.name, attendance_date: err.date },
            error: err.error
          }))
        }
      }
      importing.value = false;
      return
    }
    
    // 发送导入请求到后端
    const response = await hrApi.importAttendance(validData)
    
    // 展示导入结果
    importResult.value = response.data
    
    // 刷新数据
    if (response.data.success > 0) {
      fetchData()
    }
    
    // 显示导入结果提示
    if (response.data.success > 0) {
      ElMessage.success(`成功导入 ${response.data.success} 条考勤数据`)
    }
    if (response.data.failed > 0) {
      ElMessage.warning(`${response.data.failed} 条考勤数据导入失败，请查看详情`)
    }
  } catch (error) {
    console.error('导入考勤失败:', error)
    ElMessage.error('导入考勤失败: ' + (error.message || '未知错误'))
  } finally {
    importing.value = false
  }
};



// 导出对话框控制
const exportDialogVisible = ref(false)
const exportForm = reactive({
  start_date: '',
  end_date: '',
  department: '',
  staff_id: '',
  staff_name: '',
  status: '',
  export_type: 'all' // all: 全部数据, current: 当前页, selected: 选中数据
})
const exportLoading = ref(false)

// 打开导出对话框
const handleExport = () => {
  // 初始化导出表单，使用搜索条件的值
  exportForm.start_date = searchForm.start_date
  exportForm.end_date = searchForm.end_date
  exportForm.department = searchForm.deptId ? departmentTree.value.find(d => d.id === searchForm.deptId)?.name : ''
  exportForm.staff_id = searchForm.staff_id
  exportForm.status = searchForm.status
  exportForm.export_type = 'all'
  exportDialogVisible.value = true
}

// 确认导出
const confirmExport = async () => {
  try {
    exportLoading.value = true
    
    // 构建导出参数
    const exportParams = {
      start_date: exportForm.start_date,
      end_date: exportForm.end_date,
      department: exportForm.department,
      staff_id: exportForm.staff_id,
      status: exportForm.status
    }
    
    // 根据导出类型设置参数
    if (exportForm.export_type === 'current') {
      exportParams.page = currentPage.value
      exportParams.pageSize = pageSize.value
    } else if (exportForm.export_type === 'selected') {
      // TODO: 实现选中数据的导出
      ElMessage.warning('请先选择要导出的数据')
      exportLoading.value = false
      return
    }
    
    const response = await hrApi.exportAttendanceReport(exportParams)
    
    // 从响应头获取文件名
    const contentDisposition = response.headers['content-disposition']
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : `考勤报表_${new Date().toISOString().split('T')[0]}.xlsx`
    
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
    exportDialogVisible.value = false
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败：' + (error.response?.data?.message || error.message || '未知错误'))
  } finally {
    exportLoading.value = false
  }
}

// 重置导出表单
const resetExportForm = () => {
  exportForm.start_date = ''
  exportForm.end_date = ''
  exportForm.department = ''
  exportForm.staff_id = ''
  exportForm.staff_name = ''
  exportForm.status = ''
  exportForm.export_type = 'all'
}



const handleEdit = (row) => {
  dialogTitle.value='编辑考勤记录';
  Object.keys(form).forEach(key => {
    form[key] = row[key] || ''
  });
  form.status=''+row.status;
  form.remark=row.remarks;
  console.log(form)
  dialogVisible.value = true
}
const handleAdd = () => {
  dialogTitle.value='新增考勤记录';
 
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.keys(form).forEach(key => {
    form[key] = ''
  });
  console.log(form)
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除"${row.staff_name}"的考勤记录吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await hrApi.deleteAttendance(row.id);
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    // 用户取消删除
  }
}

const handleWorkTimeSetupSubmit = async () => {
  if (!workFormRef.value) return
  
  try {
    if( !workForm.morning_start || !workForm.morning_end || !workForm.afternoon_start || !workForm.afternoon_end){
      ElMessage.error('请填写完整工作时间')
      return
    }
    submitting.value = true
    const response = await hrApi.updateWorkTimes(workForm);
    // 模拟API调用
    //await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('设置成功')
    workTimeDialogVisible.value = false
    
  } catch (error) {
    if (error !== false) {
      if (error?.response?.data?.message) {
        ElMessage.error(error?.response?.data?.message)
      }else{
        ElMessage.error('打卡失败')
      }
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    form.attendance_date=formatDate(form.attendance_date);
    if(form.id){
      await hrApi.updateAttendance(form.id,form);
    }else{
      await hrApi.createAttendance(form);
    }
    // 模拟API调用
    //await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('操作成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    if (error !== false) {
      if (error?.response?.data?.message) {
        ElMessage.error(error?.response?.data?.message)
      }else{
        ElMessage.error('打卡失败')
      }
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
  loadDepartments();
  fetchData()
})
</script>

<style scoped>
.attendance-management {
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

.check-in-content {
  padding: 20px 0;
}

.import-tips {
  margin-top: 10px;
  margin-bottom: 10px;
  font-size: 12px;
  color: #909399;
}

.import-result {
  margin-top: 20px;
  padding: 10px;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.import-result h3 {
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.import-result p {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.export-tips {
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border-left: 3px solid #409eff;
}

.export-tips p {
  margin: 4px 0;
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
}
</style>