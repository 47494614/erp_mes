<template>
  <div class="departments-container">
    <div class="page-header">
      <h2>员工管理</h2>
      <div class="header-buttons">
        <el-button type="success" @click="handleImport">
          <el-icon><Upload /></el-icon>导入Excel
        </el-button>
        <el-button type="warning" @click="handleDownloadTemplate">
          <el-icon><Download /></el-icon>下载模板
        </el-button>
        <el-button type="info" @click="handleExport">
          <el-icon><Download /></el-icon>导出Excel
        </el-button>
        <el-button type="primary" @click="showAddDialog">新增员工</el-button>
      </div>
    </div>
    
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="工号" prop="workerNum">
          <el-input
            v-model="searchForm.workerNum"
            placeholder="请输入工号"
            clearable
          />
        </el-form-item>
        <el-form-item label="姓名" prop="userName">
          <el-input
            v-model="searchForm.userName"
            placeholder="请输入姓名"
            clearable
            
          />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="searchForm.phone"
            placeholder="请输入手机号"
            clearable
          />
        </el-form-item>
        <el-form-item label="身份证号" prop="idCard">
          <el-input
            v-model="searchForm.idCard"
            placeholder="请输入身份证号"
            clearable
          />
        </el-form-item>
        
        
        <el-form-item>
          <el-button type="primary" @click="searchDepartments">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 表格区域 -->
    <el-card class="data-card">
      <el-table
        :data="departmentList"
        style="width: 100%"
        border
        row-key="id"
        v-loading="loading"
        empty-text="暂无数据"
      >
      <el-table-column width="90px" label="工号" align="center" prop="workerNum" />
      <el-table-column label="姓名" align="center" prop="userName" />
      <el-table-column width="120px" label="联系方式"  align="center" prop="phone" />
      <el-table-column label="性别" align="center" prop="sex">
        <template #default="scope">
          <el-tag v-if="scope.row.sex === 1" size="small">男</el-tag>
          <el-tag v-else size="small">女</el-tag>
        </template>
      </el-table-column>
      <el-table-column width="100px" label="生日" align="center" prop="birthday" :formatter="dateFormatter2" />
      <el-table-column width="60px" label="年龄" align="center" prop="birthday" :formatter="dateFormatter2" >
        <template #default="scope">
          {{ scope.row && scope.row.birthday ? (getDaysBetween(scope.row.birthday, new Date())/365).toFixed(0) : '' }}
        </template>
      </el-table-column>
      <el-table-column width="150px" label="身份证号" align="center" prop="idCard" />
      <el-table-column width="100px"  label="入职时间" align="center" prop="workDate" :formatter="dateFormatter2" />
      <el-table-column width="100px"  label="离职时间" align="center" prop="leave_date" :formatter="dateFormatter2" />
      <el-table-column width="180px" label="部门/岗位" align="center" prop="deptName">
        <template #default="scope">
              {{ scope.row.deptName +'/'+scope.row.jobName }}
          </template>
      </el-table-column>  
      <el-table-column width="80px" label="学历" align="center" prop="education" >
        <template #default="scope">
          <el-tag  size="small">{{getEducationText(scope.row.education)}}</el-tag>
          
        </template>
      </el-table-column>
      <el-table-column width="160px" label="地址" align="center" prop="addr" />
     
      
      
      
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row && scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row && scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">
            {{ scope.row && scope.row.createTime ? new Date(scope.row.createTime).toLocaleString() : '' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
            <el-button
              :type="scope.row && scope.row.status === 1 ? 'danger' : 'success'"
              size="small"
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row && scope.row.status === 1 ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :page-size="pageSize"
          :current-page="currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>
    </el-card>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="departmentForm" :rules="departmentRules" ref="departmentFormRef" label-width="100px">
        <el-row >
          <el-col :span="12">
            <el-form-item label="工号" prop="workerNum">
              <el-input v-model="departmentForm.workerNum" placeholder="请输入工号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="userName">
              <el-input v-model="departmentForm.userName" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row >
            <el-col :span="12">
              <el-form-item label="联系方式" prop="phone">
                <el-input v-model="departmentForm.phone" placeholder="请输入手机号" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="性别" prop="sex">
                <el-select style="width: 120px" v-model="departmentForm.sex" placeholder="请选择性别" clearable>
                  <el-option :value="1" label="男"></el-option>
                  <el-option :value="2" label="女"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
        </el-row>  
        <el-row>
          <el-col :span="12">
            <el-form-item label="部门" prop="deptId">
              <el-tree-select
                    v-model="departmentForm.deptId"
                    :data="departmentTree"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请选择归属部门"
                  />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位" prop="job">
              <el-select v-model="departmentForm.job" placeholder="请选择岗位">
                <el-option
                    v-for="item in jobList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row >
            <el-col :span="12">
              <el-form-item label="身份证号" prop="idCard">
                <el-input v-model="departmentForm.idCard" placeholder="请输入身份证号" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="生日" prop="birthday">
                <el-date-picker
                  v-model="departmentForm.birthday"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="选择生日"
                />
              </el-form-item>
            </el-col>
        </el-row>
        <el-row >
            <el-col :span="12">
              <el-form-item label="入职时间" prop="workDate">
                <el-date-picker
                  v-model="departmentForm.workDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="选择入职时间"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="离职时间" prop="leave_date">
                <el-date-picker
                  v-model="departmentForm.leave_date"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="选择离职时间"
                />
              </el-form-item>
            </el-col>
           
        </el-row>
        <el-row >
            <el-col :span="12">
              <el-form-item label="基本工资" prop="baseWage">
                <el-input v-model="departmentForm.baseWage" placeholder="请输入基本工资" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="学历" prop="education">
                <el-select style="width: 120px" v-model="departmentForm.education" placeholder="请选择学历" clearable>
                  <el-option :value="1" label="小学"></el-option>
                  <el-option :value="2" label="初中"></el-option>
                  <el-option :value="3" label="高中"></el-option>
                  <el-option :value="4" label="专科"></el-option>
                  <el-option :value="5" label="本科"></el-option>
                  <el-option :value="6" label="研究生"></el-option>
                  <el-option :value="7" label="博士"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
        </el-row>
        <el-form-item label="地址" prop="addr">
          <el-input v-model="departmentForm.addr" placeholder="" />
        </el-form-item>
        
        <el-form-item label="熟悉的工序" prop="stages">
          
          <el-select
            v-model="departmentForm.stages"
            clearable
            multiple
            placeholder=""
          >
            <el-option
              v-for="item in stageList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="departmentForm.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveDepartment" :loading="saveLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Upload, Download } from '@element-plus/icons-vue';
import { staffApi,api,systemPostApi,stageApi } from '../../services/api';
import { handleTree } from '../../utils/tree';
import { formatDate,formatDateTime,getDaysBetween } from '@/utils/date';
import dayjs from 'dayjs'
// 数据加载状态
const loading = ref(false);
const saveLoading = ref(false);

// 分页相关
const total = ref(0);
const pageSize = ref(10);
const currentPage = ref(1);

// 表单相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增员工');
const departmentFormRef = ref(null);

// 数据列表
const departmentList = ref([]);
const departmentTree = ref([]);
const jobList = ref([]);
const stageList = ref([]);
// 搜索表单
const searchForm = reactive({
  userName: '',
  phone: '',
  idCard: '',
  workerNum: '',
});
/*<el-option :value="1" label="小学"></el-option>
                  <el-option :value="2" label="初中"></el-option>
                  <el-option :value="3" label="高中"></el-option>
                  <el-option :value="4" label="专科"></el-option>
                  <el-option :value="5" label="本科"></el-option>
                  <el-option :value="6" label="研究生"></el-option>
                  <el-option :value="7" label="博士"></el-option> */

const getEducationText = (edu) => { 
  const eduMap = { 
    1: '小学', 
    2: '初中', 
    3: '高中', 
    4: '专科', 
    5: '本科', 
    6: '研究生', 
    7: '博士' 
  };

  return eduMap[edu] || '';
}
// 部门表单
const departmentForm = reactive({
  id: null,
  userName: '',
  phone: '',
  age: null,
  sex: 1,
  birthday: null,
  idCard: null,
  workDate: dayjs().format('YYYY-MM-DD'),
  status: 1,
  remark: '',
  deptId: null,
  workerNum: null,
  wxId: null,
  baseWage: null,
  stages:[],
  job:null,
  addr:"",
  education: null,
  leave_date: null
});

// 表单验证规则
const departmentRules = {
  workerNum: [{ required: true, message: '编号不能为空', trigger: 'blur' }],
  userName: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  //idCard: [{ required: true, message: '身份证号不能为空', trigger: 'blur' }],
  deptId: [{ required: true, message: '部门没有选择', trigger: 'blur' }],
  workDate: [{ required: true, message: '上岗日期不能为空', trigger: 'blur' }],
  job: [{ required: true, message: '岗位不能为空', trigger: 'change' }],
};

const loadSystemPost = async () => {
  loading.value = true;
  try {
    
    const response = await systemPostApi.getSimpleList();
    
    // 确保我们处理的是数组数据
    jobList.value = response.data.items;
    
    const resp = await stageApi.getList();
    stageList.value = resp.data.items;
    
  } catch (error) {
    console.error('加载岗位列表失败:', error);
    jobList.value = []; // 确保错误时也是空数组
  } finally {
    loading.value = false;
  }
};
const loadStaff = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      userName: searchForm.userName,
      phone: searchForm.phone,
      idCard: searchForm.idCard,
      workerNum: searchForm.workerNum,
    };
    
    const response = await staffApi.getList(params);
    
    // 确保我们处理的是数组数据
    let responseData = response.data.items;
    total.value = response.data.total;
    console.log('staff response:', responseData);
    departmentList.value = responseData.map(item=>({
      id:item.id,
      userName:item.user_name,
      phone:item.phone,
      age:item.age,
      sex:item.sex,
      birthday: formatDate(item.birthday),
      idCard:item.id_card,
      workDate:formatDate(item.work_date),
      status:item.status,
      remark:item.remark,
      deptName:item.deptName||"",
      deptId:item.dept_id,
      workerNum:item.worker_num,
      wxId:item.wx_id,
      baseWage:item.base_wage,
      job:item.job,
      stages:item.stages,
      jobName:item.jobName||"",
      isBind:item.is_bind,
      createTime : formatDateTime(item.create_time),
      education:item.education,
      leave_date:item.leave_date?formatDate(item.leave_date):"",
      addr:item.addr
    }));
   
    console.log('Set staff:', departmentList.value);
    
    
  } catch (error) {
    console.error('加载员工列表失败:', error);
    departmentList.value = []; // 确保错误时也是空数组
    ElMessage.error(`加载员工列表失败: ${error.response?.data?.message || error.message}`);
  } finally {
    loading.value = false;
  }
};

// 加载部门树结构
const loadDepartments = async () => {
  loading.value = true;
  try {
    
    const response = await api.get('/system/departments', {  });
    
    // 确保我们处理的是数组数据
    let responseData = handleTree(response.data);
    console.log('Department response:', responseData);
    
    // 处理不同的响应数据格式
    if (Array.isArray(responseData)) {
      departmentTree.value = responseData;
    } else if (responseData && responseData.data && Array.isArray(responseData.data)) {
      // 如果数据在data字段中
      departmentTree.value = responseData.data;
    } else if (responseData && responseData.list && Array.isArray(responseData.list)) {
      // 如果数据在list字段中
      departmentTree.value = responseData.list;
    } else {
      console.error('Expected array but got:', typeof responseData, responseData);
      departmentTree.value = []; // 确保是空数组而不是null或undefined
    }
    
    console.log('Set departmentTree:', departmentTree.value);
  } catch (error) {
    console.error('加载部门列表失败:', error);
    departmentTree.value = [{ id: 0, name: '顶级部门', children: [] }];
    ElMessage.error(`加载部门列表失败: ${error.response?.data?.message || error.message}`);
  } finally {
    loading.value = false;
  }
};
// 分页相关方法
const handleSizeChange = (size) => {
  pageSize.value = size;
  loadStaff();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  loadStaff();
};
// 搜索部门
const searchDepartments = () => {
  currentPage.value = 1;
  loadStaff();
};

// 重置搜索条件
const resetSearch = () => {
  searchForm.userName= '';
  searchForm.phone= '';
  searchForm.idCard= '';
  searchForm.workerNum= '';
  searchDepartments();
};

// 新增部门
const showAddDialog = () => {
  dialogTitle.value = '新增员工';
  resetDepartmentForm();
  departmentForm.parent_id = 0; // 默认顶级部门
  dialogVisible.value = true;
};

// 添加子部门
const handleAddChild = (row) => {
  dialogTitle.value = '新增子部门';
  resetDepartmentForm();
  departmentForm.parent_id = row.id;
  dialogVisible.value = true;
};

// 编辑部门
const handleEdit = (row) => {
  dialogTitle.value = '编辑员工';
  resetDepartmentForm();
  
  departmentForm.id=row.id;
  departmentForm.userName=row.userName;
  departmentForm.phone=row.phone;
  departmentForm.age=row.age;
  departmentForm.sex=row.sex;
  departmentForm.birthday=row.birthday;
  departmentForm.idCard=row.idCard;
  departmentForm.workDate=row.workDate;
  departmentForm.status=row.status;
  departmentForm.remark=row.remark;
  departmentForm.deptId=row.deptId;
  departmentForm.workerNum=row.workerNum;
  departmentForm.wxId=row.wxId;
  departmentForm.baseWage=row.baseWage;
  departmentForm.job=row.job;
  departmentForm.education=row.education;
  departmentForm.leave_date=row.leave_date?row.leave_date:null;
  departmentForm.addr=row.addr;
  departmentForm.remark=row.remark;
  departmentForm.stages=row.stages?row.stages.split(',').map(item =>  parseInt(item.trim())):[];
  dialogVisible.value = true;
};

// 切换部门状态
const handleToggleStatus = (row) => {
  const statusText = row.status === 1 ? '禁用' : '启用';
  const newStatus = row.status === 1 ? 0 : 1;
  
  ElMessageBox.confirm(
    `确认要${statusText}该员工吗？`, 
    '提示', 
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await staffApi.switchStatusStaff(row.id,newStatus);
      ElMessage.success(`${statusText}成功`);
      loadStaff();
    } catch (error) {
      console.error(`${statusText}失败:`, error);
      ElMessage.error(`${statusText}失败`);
    }
  }).catch(() => {});
};
const handleDelete = (row) => {
  
  ElMessageBox.confirm(
    `确认要删除该员工吗？`, 
    '提示', 
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await staffApi.deleteStaff(row.id);
      ElMessage.success(`操作成功`);
      loadStaff();
    } catch (error) {
      console.error(`删除失败:`, error);
      ElMessage.error(`删除失败`);
    }
  }).catch(() => {});
};
// 保存部门
const saveDepartment = async () => {
  if (!departmentFormRef.value) return;
  
  await departmentFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        if (departmentForm.id) {
          // 更新
          await staffApi.updateStaff(departmentForm.id, departmentForm);
          ElMessage.success('更新成功');
        } else {
          // 新增
          await staffApi.createStaff(departmentForm);
          ElMessage.success('添加成功');
        }
        dialogVisible.value = false;
        loadStaff();
      } catch (error) {
        console.error('保存失败:', error);
        ElMessage.error('保存失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 重置部门表单
const resetDepartmentForm = () => {
  departmentForm.userName='';
  departmentForm.phone='';
  departmentForm.age=null;
  departmentForm.sex=1;
  departmentForm.birthday=null;
  departmentForm.idCard=null;
  departmentForm.workDate=dayjs().format('YYYY-MM-DD');
  departmentForm.status=1;
  departmentForm.remark='';
  departmentForm.deptId=null;
  departmentForm.workerNum=null;
  departmentForm.wxId=null;
  departmentForm.baseWage=null;
  departmentForm.job=null
  departmentForm.stages=[];
  // 清除校验
  if (departmentFormRef.value) {
    departmentFormRef.value.resetFields();
  }
};

// 导入Excel - 前端解析文件内容
const handleImport = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.xlsx,.xls';
  input.onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    try {
      loading.value = true;
      
      // 使用前端库解析Excel文件
      const XLSX = await import('xlsx');
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      
      console.log('解析到的Excel数据:', jsonData);
      
      // 验证数据格式
      if (!jsonData || jsonData.length === 0) {
        ElMessage.error('Excel文件中没有数据');
        return;
      }
      
      // 将数据发送到服务端
      const response = await staffApi.importExcel({ data: jsonData });
      let errmsg = "";
      if(response.data.errorCount>0){
        errmsg = ` ${response.data.errorCount} 条失败，请检查数据 `;
        errmsg += response.data.errors.join('\n');
        ElMessageBox(`共处理 ${response.data.count || jsonData.length} 条记录,${errmsg}`);
      }else{
        ElMessage.success(`共处理 ${response.data.count || jsonData.length} 条记录,${errmsg}`);
        loadStaff();
      }
      
    } catch (error) {
      ElMessage.error('导入失败：' + (error.response?.data?.message || error.message));
      console.error('导入失败:', error);
    } finally {
      loading.value = false;
    }
  };
  input.click();
};

// 下载导入模板 - 前端生成Excel文件
const handleDownloadTemplate = async () => {
  try {
    loading.value = true;
    
    // 动态导入xlsx库
    const XLSX = await import('xlsx');
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    
    // 定义表头
    const headers = [
      '工号', '姓名', '手机号', '性别', '生日', '身份证号', 
      '入职时间', '离职时间', '部门', '岗位', '基本工资', 
      '学历', '地址', '备注'
    ];
    
    // 创建示例数据
    const data = [
      headers, // 表头
      ['E001', '张三', '13800138000', '男', '1990-01-01', '123456789012345678', '2023-01-01', '', '技术部', '财务会计', '5000', '本科', '北京市朝阳区', '这是备注'],
      ['E002', '李四', '13900139000', '女', '1992-05-15', '987654321098765432', '2023-06-01', '', '采购部', '采购员', '6000', '专科', '上海市浦东新区', '']
    ];
    
    // 创建工作表
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // 设置列宽
    const colWidths = [
      { wch: 10 }, // 工号
      { wch: 12 }, // 姓名
      { wch: 15 }, // 手机号
      { wch: 8 },  // 性别
      { wch: 12 }, // 生日
      { wch: 20 }, // 身份证号
      { wch: 12 }, // 入职时间
      { wch: 12 }, // 离职时间
      { wch: 10 }, // 部门ID
      { wch: 10 }, // 岗位ID
      { wch: 10 }, // 基本工资
      { wch: 8 },  // 学历
      { wch: 30 }, // 地址
      { wch: 20 }  // 备注
    ];
    worksheet['!cols'] = colWidths;
    
    // // 添加说明信息
    // const notes = [
    //   ['说明：'],
    //   ['1. 带*的为必填字段'],
    //   ['2. 性别填写：男/女'],
    //   ['3. 学历填写：1-小学，2-初中，3-高中，4-专科，5-本科，6-研究生，7-博士'],
    //   ['4. 部门ID和岗位ID请从系统管理中查询对应的ID'],
    //   ['5. 日期格式：YYYY-MM-DD'],
    //   ['6. 工号不能重复']
    // ];
    
    // // 将说明信息添加到工作表末尾
    // XLSX.utils.sheet_add_aoa(worksheet, notes, { origin: -1 });
    
    // 将工作表添加到工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, '员工导入模板');
    
    // 生成Excel文件并下载
    XLSX.writeFile(workbook, '员工导入模板.xlsx');
    
    ElMessage.success('模板生成成功！');
  } catch (error) {
    ElMessage.error('模板生成失败：' + error.message);
    console.error('模板生成失败:', error);
  } finally {
    loading.value = false;
  }
};

// 导出Excel
const handleExport = async () => {
  try {
    loading.value = true;
    
    const params = {
      userName: searchForm.userName,
      phone: searchForm.phone,
      idCard: searchForm.idCard,
      workerNum: searchForm.workerNum,
    };
    
    const response = await staffApi.exportExcel(params);
    
    // 从响应头获取文件名
    const contentDisposition = response.headers['content-disposition'];
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : `员工数据_${new Date().toISOString().split('T')[0]}.xlsx`;
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('导出成功！');
  } catch (error) {
    ElMessage.error('导出失败：' + (error.response?.data?.message || error.message));
    console.error('导出失败:', error);
  } finally {
    loading.value = false;
  }
};

// 页面加载时执行
onMounted(() => {
  loadSystemPost();
  loadStaff();
  loadDepartments();
});
</script>

<style scoped>
.departments-container {
  padding: 10px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-buttons {
  display: flex;
  gap: 10px;
}

.search-card {
  margin-bottom: 20px;
}

.data-card {
  margin-bottom: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style> 