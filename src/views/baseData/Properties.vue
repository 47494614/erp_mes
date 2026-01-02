<template>
  <div class="property-management">
    <div class="page-header">
      <h2>属性管理</h2>
      <div>
        <el-button type="primary" @click="showPropertyNameModal">
          <el-icon><Plus /></el-icon>新建属性
        </el-button>
      </div>
    </div>
    
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="属性名称">
          <el-input v-model="searchForm.search" placeholder="搜索属性名称或编码" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select style="width: 120px;" v-model="searchForm.status" placeholder="状态" clearable>
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 数据表格 -->
    <div class="table-container">
      <el-table 
        :data="propertyList" 
        v-loading="loading" 
        stripe 
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="属性名称" width="150" />
        <el-table-column prop="code" label="属性编码" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="data_type" label="数据类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getDataTypeColor(row.data_type)">
              {{ getDataTypeLabel(row.data_type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="is_required" label="必填" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.is_required ? 'danger' : 'info'" size="small">
              {{ row.is_required ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="is_multiple" label="多选" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.is_multiple ? 'success' : 'info'" size="small">
              {{ row.is_multiple ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="value_count" label="属性值数量" width="120" align="center" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'danger'" size="small">
              {{ row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="80" align="center" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              <el-icon><View /></el-icon>查看详情
            </el-button>
            <el-button link type="info" size="small" @click="handleManageValues(row)">
              <el-icon><Setting /></el-icon>管理属性值
            </el-button>
            <el-button link type="warning" size="small" @click="handleEditProperty(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDeleteProperty(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 创建/编辑属性对话框 -->
    <el-dialog 
      v-model="propertyDialogVisible" 
      :title="propertyDialogTitle" 
      width="600px"
      @close="resetPropertyForm"
    >
      <el-form 
        ref="propertyFormRef" 
        :model="propertyForm" 
        :rules="propertyRules" 
        label-width="120px"
      >
        <el-form-item label="属性名称" prop="name">
          <el-input v-model="propertyForm.name" placeholder="请输入属性名称" />
        </el-form-item>
        <el-form-item label="属性编码" prop="code">
          <el-input v-model="propertyForm.code" placeholder="请输入属性编码" />
        </el-form-item>
        <el-form-item label="数据类型" prop="data_type">
          <el-select v-model="propertyForm.data_type" placeholder="选择数据类型" style="width: 100%">
            <el-option label="文本" value="text" />
            <el-option label="数字" value="number" />
            <el-option label="日期" value="date" />
            <el-option label="布尔值" value="boolean" />
            <el-option label="选择项" value="select" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input 
            v-model="propertyForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入属性描述"
          />
        </el-form-item>
        <el-form-item label="是否必填">
          <el-switch v-model="propertyForm.is_required" />
        </el-form-item>
        <el-form-item label="是否支持多选">
          <el-switch v-model="propertyForm.is_multiple" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="propertyForm.sort_order" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch 
            v-model="propertyForm.status" 
            active-text="启用" 
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="propertyDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handlePropertySubmit" :loading="saveLoading">
            {{ propertyForm.id ? '更新' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 属性详情对话框 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="属性详情" 
      width="800px"
    >
      <div v-if="propertyDetail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="属性名称">{{ propertyDetail.name }}</el-descriptions-item>
          <el-descriptions-item label="属性编码">{{ propertyDetail.code }}</el-descriptions-item>
          <el-descriptions-item label="数据类型">
            <el-tag :type="getDataTypeColor(propertyDetail.data_type)">
              {{ getDataTypeLabel(propertyDetail.data_type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="propertyDetail.status ? 'success' : 'danger'">
              {{ propertyDetail.status ? '启用' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="是否必填">
            {{ propertyDetail.is_required ? '是' : '否' }}
          </el-descriptions-item>
          <el-descriptions-item label="是否支持多选">
            {{ propertyDetail.is_multiple ? '是' : '否' }}
          </el-descriptions-item>
          <el-descriptions-item label="排序">{{ propertyDetail.sort_order }}</el-descriptions-item>
          <el-descriptions-item label="属性值数量">{{ propertyDetail.values?.length || 0 }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">{{ propertyDetail.description || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <!-- 属性值列表 -->
        <div v-if="propertyDetail.values && propertyDetail.values.length > 0" style="margin-top: 20px;">
          <h4>属性值列表</h4>
          <el-table :data="propertyDetail.values" border>
            <el-table-column prop="value" label="属性值" width="200" />
            <el-table-column prop="display_name" label="显示名称" width="200" />
            <el-table-column prop="sort_order" label="排序" width="80" align="center" />
            <el-table-column prop="status" label="状态" width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status ? 'success' : 'danger'" size="small">
                  {{ row.status ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>
    
    <!-- 属性值管理对话框 -->
    <el-dialog 
      v-model="valueDialogVisible" 
      :title="valueDialogTitle" 
      width="790px" height="600px"
      @close="resetValueForm"
    >
      <div class="value-management">
        <!-- 工具栏 -->
        <div class="value-toolbar">
          <el-button type="primary" size="small" @click="showAddValueModal">
            <el-icon><Plus /></el-icon>添加属性值
          </el-button>
        </div>
        
        <!-- 属性值表格 -->
        <el-table :data="valueList" border style="width: 100%; margin-top: 10px;">
          <el-table-column prop="value" label="属性值" width="150" >
            <template #default="{ row }">
              <el-input
                v-if="row.editing"
                v-model="row.value"
                placeholder="请输入属性值"
                size="small"
              />
              <span v-else>{{ row.value }}</span>
            </template>
          </el-table-column>  
          <el-table-column prop="display_name" label="显示名称" width="200" >
            <template #default="{ row }">
              <el-input
                v-if="row.editing"
                v-model="row.display_name"
                placeholder="请输入显示名称"
                size="small"
              />
              <span v-else>{{ row.display_name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="sort_order" label="排序" width="140" align="center" >
            <template #default="{ row }">
              <el-input-number
                v-if="row.editing"
                v-model="row.sort_order"
                :min="0"
                size="small"
              />
              <span v-else>{{ row.sort_order }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="120" align="center">
            <template #default="{ row }">
                <el-switch v-if="row.editing"
                    v-model="row.status" 
                  />
              <el-tag v-else :type="row.status ? 'success' : 'danger'" size="small">
                {{ row.status ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="150" fixed="right">
            <template  #default="{ row,$index }">
              <template v-if="!row.editing">
                <el-button link type="warning" size="small" @click="handleEditValue(row,$index)">
                  <el-icon><Edit /></el-icon>编辑
                </el-button>
                <el-button link type="danger" size="small" @click="handleDeleteValue(row)">
                  <el-icon><Delete /></el-icon>删除
                </el-button>
              </template>
              <template v-else> 
                  <el-button link type="primary" size="small" @click="handleUpdateValue(row,$index)">
                    <el-icon><Check /></el-icon>保存
                  </el-button>
                  <el-button v-if="row.id" link type="danger" size="small" @click="handleCancelEdit(row,$index)">
                    <el-icon><Close /></el-icon>取消
                  </el-button>
                  <el-button v-if="!row.id" type="danger" size="small" @click="handleRemoveItem(row,$index)">
                    <el-icon><Close /></el-icon>移除
                  </el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Plus, Search, Refresh, View, Edit, Delete, Setting 
} from '@element-plus/icons-vue';
import { propertyApi } from '../../services/api';

// 数据状态
const loading = ref(false);
const saveLoading = ref(false);
const propertyList = ref([]);
const propertyDetail = ref(null);
const valueList = ref([]);
const currentProperty = ref(null);

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 搜索表单
const searchForm = reactive({
  search: '',
  status: ''
});

// 对话框状态
const propertyDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const valueDialogVisible = ref(false);
const propertyDialogTitle = ref('新建属性');
const valueDialogTitle = ref('管理属性值');

// 表单引用
const propertyFormRef = ref(null);
const valueFormRef = ref(null);

// 属性表单数据
const propertyForm = reactive({
  id: null,
  name: '',
  code: '',
  description: '',
  data_type: 'text',
  is_required: false,
  is_multiple: false,
  sort_order: 0,
  status: true
});

// 属性表单验证规则
const propertyRules = {
  name: [{ required: true, message: '请输入属性名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入属性编码', trigger: 'blur' }],
  data_type: [{ required: true, message: '请选择数据类型', trigger: 'change' }]
};

// 属性值表单数据
const valueForm = reactive({
  id: null,
  property_id: null,
  value: '',
  display_name: '',
  sort_order: 0,
  status: true
});

// 属性值表单验证规则
const valueRules = {
  value: [{ required: true, message: '请输入属性值', trigger: 'blur' }],
  display_name: [{ required: true, message: '请输入显示名称', trigger: 'blur' }]
};

// 获取数据类型标签
const getDataTypeLabel = (type) => {
  const labels = {
    text: '文本',
    number: '数字',
    date: '日期',
    boolean: '布尔值',
    select: '选择项'
  };
  return labels[type] || type;
};

// 获取数据类型颜色
const getDataTypeColor = (type) => {
  const colors = {
    text: '',
    number: 'success',
    date: 'warning',
    boolean: 'info',
    select: 'primary'
  };
  return colors[type] || '';
};

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '';
  return new Date(dateTime).toLocaleString('zh-CN');
};

// 获取属性值列表
const fetchValueList = async (propertyId) => {
  try {
    const response = await propertyApi.getPropertyValuesByPropertyId(propertyId);
    valueList.value = response.data || [];
  } catch (error) {
    console.error('获取属性值列表失败:', error);
    ElMessage.error('获取属性值列表失败');
  }
};

// 获取属性列表
const fetchPropertyList = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      search: searchForm.search,
      status: searchForm.status
    };
    
    const response = await propertyApi.getPropertyNames(params);
    const data = response.data;
    propertyList.value = data.items || [];
    total.value = data.total || 0;
  } catch (error) {
    console.error('获取属性列表失败:', error);
    ElMessage.error('获取属性列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchPropertyList();
};

// 重置搜索
const resetSearch = () => {
  searchForm.search = '';
  searchForm.status = '';
  currentPage.value = 1;
  fetchPropertyList();
};

// 显示新建属性对话框
const showPropertyNameModal = () => {
  propertyDialogTitle.value = '新建属性';
  resetPropertyForm();
  propertyDialogVisible.value = true;
};

// 重置属性表单
const resetPropertyForm = () => {
  Object.assign(propertyForm, {
    id: null,
    name: '',
    code: '',
    description: '',
    data_type: 'text',
    is_required: false,
    is_multiple: false,
    sort_order: 0,
    status: true
  });
  if (propertyFormRef.value) {
    propertyFormRef.value.resetFields();
  }
};

// 编辑属性
const handleEditProperty = (row) => {
  propertyDialogTitle.value = '编辑属性';
  Object.assign(propertyForm, {
    ...row,
    is_required: Boolean(row.is_required),
    is_multiple: Boolean(row.is_multiple),
    status: Boolean(row.status)
  });
  propertyDialogVisible.value = true;
};

// 提交属性表单
const handlePropertySubmit = async () => {
  if (!propertyFormRef.value) return;
  
  await propertyFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        const formData = {
          ...propertyForm,
          is_required: propertyForm.is_required ? 1 : 0,
          is_multiple: propertyForm.is_multiple ? 1 : 0,
          status: propertyForm.status ? 1 : 0
        };
        
        if (formData.id) {
          await propertyApi.updatePropertyName(formData);
          ElMessage.success('属性更新成功');
        } else {
          await propertyApi.createPropertyName(formData);
          ElMessage.success('属性创建成功');
        }
        
        propertyDialogVisible.value = false;
        fetchPropertyList();
      } catch (error) {
        console.error('保存属性失败:', error);
        ElMessage.error(error.response?.data?.error || '保存失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 查看属性详情
const handleViewDetail = async (row) => {
  try {
    const response = await propertyApi.getPropertyDetail(row.id);
    propertyDetail.value = response.data;
    detailDialogVisible.value = true;
  } catch (error) {
    console.error('获取属性详情失败:', error);
    ElMessage.error('获取属性详情失败');
  }
};

// 管理属性值
const handleManageValues = async (row) => {
  currentProperty.value = row;
  valueDialogTitle.value = `管理"${row.name}"的属性值`;
  await fetchValueList(row.id);
  valueDialogVisible.value = true;
};

// 删除属性
const handleDeleteProperty = (row) => {
  ElMessageBox.confirm(
    `确认删除属性"${row.name}"吗？删除后相关的属性值也会被删除。`,
    '确认删除',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await propertyApi.deletePropertyName({ id: row.id });
      ElMessage.success('属性删除成功');
      fetchPropertyList();
    } catch (error) {
      console.error('删除属性失败:', error);
      ElMessage.error(error.response?.data?.error || '删除失败');
    }
  });
};

// 属性值管理相关方法
const resetValueForm = () => {
  Object.assign(valueForm, {
    id: null,
    property_id: currentProperty.value?.id || null,
    value: '',
    display_name: '',
    sort_order: 0,
    status: true
  });
  if (valueFormRef.value) {
    valueFormRef.value.resetFields();
  }
};

const showAddValueModal = () => {
    if(valueList.value.length == 0)  valueList.value=[];
    valueList.value.push({
      id: null,
      editing: true,
      property_id: currentProperty.value?.id || null,
      value: '',
      display_name: '',
      sort_order: 0,
      status: true
    });
};

const handleEditValue = (row,index) => {
  //if(valueList.value.length == 0)  valueList.value=[];
  if(valueList.value[index]){
    valueList.value[index].editing = true;
  }
};
const handleCancelEdit = (row,index) => {
  if(valueList.value[index]){
    valueList.value[index].editing = false;
  }
};
const handleRemoveItem = (row,index) => {
  valueList.value.splice(index,1);
  
};
const handleUpdateValue = async (row,index) => {
  
  let data = valueList.value[index];
  if(data.value == '' || data.display_name == ''){
    ElMessage.error('请填写完整');
    return;
  }
    try {
       
        data.property_id=currentProperty.value.id;
        if (data.id) {
          await propertyApi.updatePropertyValue(data);
          ElMessage.success('属性值更新成功');
        } else {
          await propertyApi.createPropertyValue(data);
          ElMessage.success('属性值创建成功');
        }
       
        await fetchValueList(currentProperty.value.id);
      } catch (error) {
        console.error('保存属性值失败:', error);
        ElMessage.error(error.response?.data?.error || '保存失败');
      } finally {
        
      }
 
};
const handleValueSubmit = async () => {
  if (!valueFormRef.value) return;
  
  await valueFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        const formData = {
          ...valueForm,
          property_id: currentProperty.value.id,
          status: valueForm.status ? 1 : 0
        };
        
        if (formData.id) {
          await propertyApi.updatePropertyValue(formData);
          ElMessage.success('属性值更新成功');
        } else {
          await propertyApi.createPropertyValue(formData);
          ElMessage.success('属性值创建成功');
        }
        
        resetValueForm();
        await fetchValueList(currentProperty.value.id);
      } catch (error) {
        console.error('保存属性值失败:', error);
        ElMessage.error(error.response?.data?.error || '保存失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

const handleDeleteValue = (row) => {
  ElMessageBox.confirm(
    `确认删除属性值"${row.display_name}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await propertyApi.deletePropertyValue({ id: row.id });
      ElMessage.success('属性值删除成功');
      await fetchValueList(currentProperty.value.id);
    } catch (error) {
      console.error('删除属性值失败:', error);
      ElMessage.error(error.response?.data?.error || '删除失败');
    }
  });
};

// 分页相关
const handleSizeChange = (size) => {
  pageSize.value = size;
  fetchPropertyList();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  fetchPropertyList();
};

// 页面加载时执行
onMounted(() => {
  fetchPropertyList();
});
</script>

<style scoped>
.property-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.search-bar {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.search-form {
  margin: 0;
}

.table-container {
  background: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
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

.value-management {
  max-height: 600px;
  overflow-y: auto;
}

.value-toolbar {
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>