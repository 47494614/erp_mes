<template>
  <div class="departments-container">
    <div class="page-header">
      <h2>岗位管理</h2>
      <el-button type="primary" @click="showAddDialog">新增岗位</el-button>
    </div>
    
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="岗位名称">
          <el-input v-model="searchForm.name" placeholder="输入岗位名称" clearable></el-input>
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
        <el-table-column prop="code" label="岗位编码" width="120"></el-table-column>
        <el-table-column prop="name" label="岗位名称" width="120"></el-table-column>
        <el-table-column prop="deptName" label="部门" width="150"></el-table-column>
        <el-table-column prop="duty" label="岗位职责" width="150"></el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row && scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row && scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" width="180">
          <template #default="scope">
            {{ scope.row && scope.row.create_time ? new Date(scope.row.create_time).toLocaleString() : '' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="success" size="small" @click="handleDelete(scope.row)">删除</el-button>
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
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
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
        <el-form-item label="岗位编码" prop="code">
          <el-input v-model="departmentForm.code" placeholder="请输入岗位编码"></el-input>
        </el-form-item>
        <el-form-item label="岗位名称" prop="name">
          <el-input v-model="departmentForm.name" placeholder="请输入岗位名称"></el-input>
        </el-form-item>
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
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="departmentForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="职责" prop="duty">
          <el-input
            v-model="departmentForm.duty"
            type="textarea"
            :rows="3"
            placeholder="请输入职位描述"
          ></el-input>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="departmentForm.remark"
            type="text"
            placeholder="请输入备注信息"
          ></el-input>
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
import { systemPostApi,api } from '../../services/api';
import { handleTree } from '../../utils/tree';
// 数据加载状态
const loading = ref(false);
const saveLoading = ref(false);

// 表单相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增岗位');
const departmentFormRef = ref(null);

// 数据列表
const departmentList = ref([]);
const departmentTree = ref([]);

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
});

// 搜索表单
const searchForm = reactive({
  name: '',
  status: ''
});

// 岗位表单
const departmentForm = reactive({
  id: null,
  name: '',
  code: '',
  status: 1,
  deptId: null,
  duty: '',
  remark: ''
});

// 表单验证规则
const departmentRules = {
  name: [
    { required: true, message: '请输入岗位名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入岗位编码', trigger: 'blur' }
  ],
  deptId: [
    { required: true, message: '请选择部门', trigger: 'blur' }
  ]
};
// 加载部门树结构
const loadDepartmentTree = async () => {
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
// 加载岗位树结构
const loadSystemPost = async () => {
  loading.value = true;
  try {
    const params = {
      name: searchForm.name,
      status: searchForm.status,
      page: pagination.current,
      pageSize: pagination.size
    };
    
    console.log('Fetching departments with params:', params);
    const response = await systemPostApi.getList(params);
    
    // 确保我们处理的是数组数据
    let responseData = response.data;
    console.log('Department response:', responseData);
    
    // 处理分页响应数据
    if (responseData && responseData.items && Array.isArray(responseData.items)) {
      departmentList.value = responseData.items;
      pagination.total = responseData.total || 0;
    } else if (responseData && responseData.data && Array.isArray(responseData.data)) {
      departmentList.value = responseData.data;
      pagination.total = responseData.total || 0;
    } else if (Array.isArray(responseData)) {
      departmentList.value = responseData;
      pagination.total = responseData.length;
    } else {
      console.error('Expected array but got:', typeof responseData, responseData);
      departmentList.value = [];
      pagination.total = 0;
    }
    
    console.log('Set departmentList:', departmentList.value);
    
  } catch (error) {
    console.error('加载岗位列表失败:', error);
    departmentList.value = [];
    pagination.total = 0;
    
    ElMessage.error(`加载岗位列表失败: ${error.response?.data?.message || error.message}`);
  } finally {
    loading.value = false;
  }
};

// 搜索岗位
const searchDepartments = () => {
  pagination.current = 1;
  loadSystemPost();
};

// 重置搜索条件
const resetSearch = () => {
  searchForm.name = '';
  searchForm.status = '';
  pagination.current = 1;
  searchDepartments();
};

// 每页条数变化
const handleSizeChange = (size) => {
  pagination.size = size;
  pagination.current = 1;
  loadSystemPost();
};

// 当前页变化
const handleCurrentChange = (current) => {
  pagination.current = current;
  loadSystemPost();
};

// 新增岗位
const showAddDialog = () => {
  dialogTitle.value = '新增岗位';
  resetDepartmentForm();
  dialogVisible.value = true;
};

// 添加子岗位
const handleAddChild = (row) => {
  dialogTitle.value = '新增子岗位';
  resetDepartmentForm();
  departmentForm.parent_id = row.id;
  dialogVisible.value = true;
};

// 编辑岗位
const handleEdit = (row) => {
  dialogTitle.value = '编辑岗位';
  resetDepartmentForm();
  
  // 填充表单数据
  departmentForm.id = row.id;
  departmentForm.name = row.name;
  departmentForm.code = row.code;
  departmentForm.status = row.status;
  departmentForm.remark = row.remark;
  
  dialogVisible.value = true;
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
      await systemPostApi.deleteSystemPost(row.id);
      ElMessage.success(`操作成功`);
      loadSystemPost();
    } catch (error) {
      console.error(`删除失败:`, error);
      ElMessage.error(`删除失败`);
    }
  }).catch(() => {});
};
// 切换岗位状态
const handleToggleStatus = (row) => {
  const statusText = row.status === 0 ? '禁用' : '启用';
  const newStatus = row.status === 1 ? 0 : 1;
  
  ElMessageBox.confirm(
    `确认要${statusText}该岗位吗？`, 
    '提示', 
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await systemPostApi.switchStatusSystemPost(row.id,  newStatus);
      ElMessage.success(`${statusText}成功`);
      loadSystemPost();
    } catch (error) {
      console.error(`${statusText}失败:`, error);
      ElMessage.error(`${statusText}失败`);
    }
  }).catch(() => {});
};

// 保存岗位
const saveDepartment = async () => {
  if (!departmentFormRef.value) return;
  
  await departmentFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        if (departmentForm.id) {
          // 更新
          await systemPostApi.updateSystemPost(departmentForm.id, departmentForm);
          ElMessage.success('更新成功');
        } else {
          // 新增
          await systemPostApi.createSystemPost(departmentForm);
          ElMessage.success('添加成功');
        }
        dialogVisible.value = false;
        loadSystemPost();
      } catch (error) {
        console.error('保存岗位失败:', error);
        ElMessage.error('保存岗位失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 重置岗位表单
const resetDepartmentForm = () => {
  departmentForm.id = null;
  departmentForm.name = '';
  departmentForm.code = '';
  departmentForm.status = 1;
  departmentForm.remark = '';
  
  // 清除校验
  if (departmentFormRef.value) {
    departmentFormRef.value.resetFields();
  }
};

// 页面加载时执行
onMounted(() => {
  loadDepartmentTree();
  loadSystemPost();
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style> 