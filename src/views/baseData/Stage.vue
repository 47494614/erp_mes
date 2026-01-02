<template>
  <div class="units-container">
    <div class="page-header">
      <h2>工序管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增工序
      </el-button>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="工序编码">
          <el-input v-model="searchForm.code" placeholder="请输入工序编码" clearable></el-input>
        </el-form-item>
        <el-form-item label="工序名称">
          <el-input v-model="searchForm.name" placeholder="请输入工序名称" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon> 导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    
    <!-- 表格区域 -->
    <el-card class="data-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
        :max-height="tableHeight"
      >
        <el-table-column prop="code" label="工序编码" width="100"></el-table-column>
        <el-table-column  prop="name" label="工序名称" width="150"></el-table-column>
        <el-table-column  prop="cate_name" label="工序分类" width="150"></el-table-column>
        <el-table-column width="100px" label="工序类型" align="center" prop="stage_type" >
          <template #default="scope">
            <el-tag v-if="scope.row.stage_type === 0">计时</el-tag>
            <el-tag v-else>计件</el-tag>
          </template>
        </el-table-column>
        <el-table-column width="110px" label="工序价格" align="center" prop="price" />
        <el-table-column width="120px" label="工序设备" align="center" prop="equipment_name" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注"></el-table-column>
        <el-table-column prop="create_time" label="创建时间" width="180">
          <template #default="scope">
            {{ scope.row && scope.row.create_time ? new Date(scope.row.create_time).toLocaleString() : '' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button size="small" type="primary" @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="工序编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入工序编码"></el-input>
        </el-form-item>
        <el-form-item label="工序名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入工序名称"></el-input>
        </el-form-item>
        <el-form-item label="工序分类" prop="cate_id">
              <el-tree-select
                    v-model="form.cate_id"
                    :data="cateTreeList"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请工序分类"
                  />
        </el-form-item>
        <el-form-item label="工序类型" prop="stageType">
        <el-select v-model="form.stageType" placeholder="请选择工序类型">
          <el-option label="计时" :value="0" />
          <el-option label="计件" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="工序价格" prop="price">
        <el-input-number style="width: 180px;" v-model="form.price" :precision="2" :step="0.01" :min="0"></el-input-number>
      </el-form-item>
      <el-form-item label="工序设备" prop="equipment_id">
        <el-select v-model="form.equipment_id" placeholder="请选择工序设备">
          <el-option v-for="item in equipmentList" :key="item.id" :value="item.id" :label="item.equipment_name" >{{ item.equipment_name }}</el-option>
        </el-select>
        
      </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { baseDataApi,stageApi,stageCateApi } from '@/services/api';
import { Plus, Edit, Delete, Search, Refresh, Download } from '@element-plus/icons-vue';
import { handleTree } from '../../utils/tree';
import { equipmentApi } from '@/api/equipment'
const cateTreeList = ref([]) // 树形结构
const equipmentList = ref([])
// 数据加载状态
const loading = ref(false);

// 表格数据
const tableData = ref([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const tableHeight = ref('calc(100vh - 350px)');

// 统计数据
const stats = reactive({
  total: 0,
  active: 0,
  inactive: 0
});

// 搜索表单
const searchForm = reactive({
  name: '',
  code: ''
});

// 新增/编辑表单
const formRef = ref(null);
const form = reactive({
  id: '',
  name: '',
  code: '',
  stageType:0,
  cate_id: '',
  price: 0,
  status: 1,
  remark: '',
  equipment_id: null,
});

// 表单校验规则
const rules = {
  name: [{ required: true, message: '请输入工序名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入工序编码', trigger: 'blur' }],
  stageType: [{ required: true, message: '请输入工序类型', trigger: 'blur' }],
  price: [{ required: true, message: '请输入工序价格', trigger: 'blur' }],
  cate_id: [{ required: true, message: '请选择工序类型', trigger: 'blur' }]
};

// 对话框控制
const dialogVisible = ref(false);
const dialogTitle = ref('新增工序');
const isEdit = ref(false);

const getCateTree = async () => {
  
  const response = await stageCateApi.getSimpleList();
    // 确保我们处理的是数组数据
  let responseData = handleTree(response.data.list||response.data.items||[]);
  
  cateTreeList.value = responseData;
  //deptList.value.push(...handleTree(res))
}
const loadEquipmentList = async () => { 
  try {
    const response = await equipmentApi.getEquipmentList()
    
    if (response.data.success) {
      equipmentList.value = response.data.data || []
      total.value = response.data.total || 0
    } else {
      //ElMessage.error(response.message || '获取设备列表失败')
    }
  } catch (error) {
    
  }
}
// 初始化
onMounted(() => {
  loadEquipmentList();
  getCateTree();
  fetchData();
});

// 导出数据
const handleExport = async () => {
  try {
    const response = await baseDataApi.exportUnits({
      name: searchForm.name,
      status: searchForm.status
    });
    // 处理文件下载
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', '工序列表.xlsx');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    ElMessage.success('导出成功');
  } catch (error) {
    ElMessage.error('导出失败');
  }
};

// 计算统计数据
const calculateStats = () => {
  stats.total = tableData.value.length;
  stats.active = tableData.value.filter(item => item.status === 1).length;
  stats.inactive = tableData.value.filter(item => item.status === 0).length;
};

// 获取工序列表
const fetchData = async () => {
  loading.value = true;
  try {
    // 构建查询参数，将前端参数名映射到后端参数名
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      name: searchForm.name, // 映射工序名称
      code: searchForm.code   // 状态保持不变
    };
    
    // 移除空值参数
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key];
      }
    });
    
    const response = await stageApi.getList(params);
    tableData.value = response.data.items.map(item=>({
      ...item,
      stageType: item.stage_type
    }));
    total.value = response.data.total;
    
   
  } catch (error) {
    console.error('获取工序列表失败:', error);
    ElMessage.error('获取工序列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchData();
};

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = '';
  });
  currentPage.value = 1;
  fetchData();
};

// 分页相关
const handleSizeChange = (val) => {
  pageSize.value = val;
  fetchData();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  fetchData();
};

// 新增工序
const handleAdd = () => {
  dialogTitle.value = '新增工序';
  isEdit.value = false;
  resetForm();
  dialogVisible.value = true;
};

// 编辑工序
const handleEdit = (row) => {
  dialogTitle.value = '编辑工序';
  isEdit.value = true;
  resetForm();
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 删除工序
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该工序吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await stageApi.deleteStage(row.id);
      ElMessage.success('删除成功');
      fetchData();
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中');
          return;
        }
      }
      console.error('删除工序失败:', error);
      ElMessage.error('删除工序失败');
    }
  }).catch(() => {});
};

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  
  form.id = '';
  form.name = '';
  form.code = '';
  form.cate_id = '';
  form.stageType = 0;
  form.price=0;
  form.status = 1;
  form.remark = '';
  form.equipment_id = null;
};

// 提交表单
const submitForm = () => {
  if(parseFloat(form.price)<=0){
    ElMessage.error('工序价格必须大于0');
    return;
  }
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 创建提交数据对象，移除不需要的字段
        const submitData = { ...form };
      
        if (isEdit.value) {
          // 编辑
          await stageApi.updateStage(form.id, submitData);
          ElMessage.success('编辑成功');
        } else {
          // 新增
          await stageApi.createStage(submitData);
          ElMessage.success('新增成功');
        }
        dialogVisible.value = false;
        fetchData();
      } catch (error) {
        console.error('保存工序失败:', error);
        ElMessage.error(error.response?.data?.message || '保存工序失败');
      }
    }
  });
};
</script>

<style scoped>
.units-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #303133;
}

.search-card {
  margin-bottom: 16px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
}

.statistics-row {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 15px;
}

.stat-card {
  flex: 0 0 180px;
  min-width: 150px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.data-card {
  margin-bottom: 20px;
  border-radius: 4px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
</style>