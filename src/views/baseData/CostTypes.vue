<template>
  <div class="cost-types-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>费用类型配置</h2>
      <div class="header-actions">
       
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增费用类型
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="费用类型名称">
          <el-input v-model="searchForm.name" placeholder="请输入费用类型名称" clearable style="width: 200px"></el-input>
        </el-form-item>
        <el-form-item label="费用分类" prop="category">
              <el-select style="width: 140px;" v-model="searchForm.category" placeholder="请选择费用分类" >
                <el-option value="production" label="生产费用"></el-option>
                <el-option value="purchase" label="采购费用"></el-option>
                <el-option value="sales" label="销售费用"></el-option>
                <el-option value="admin" label="管理费用"></el-option>
                <el-option value="finance" label="财务费用"></el-option>
              </el-select>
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

    
    <!-- 数据表格 -->
    <el-card class="data-card">
      <el-table 
        v-loading="loading" 
        :data="tableData" 
        border 
        stripe 
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="code" label="费用类型编码" width="160" sortable></el-table-column>
        <el-table-column prop="name" label="费用类型名称" width="200" show-overflow-tooltip></el-table-column>
        <el-table-column prop="category" label="费用分类" width="120">
          <template #default="scope">
            <el-tag :type="getCategoryTagType(scope.row.category)">
              {{ getCategoryName(scope.row.category) }}
            </el-tag>
          </template>
        </el-table-column>
       
       
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" width="160" show-overflow-tooltip></el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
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

      <!-- 分页组件 -->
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
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px" :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-row :gutter="20">
          
          <el-col :span="12">
            <el-form-item label="费用类型编码" prop="code">
              <el-input v-model="form.code" placeholder="请输入费用类型编码" :disabled="isEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="费用类型名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入费用类型名称"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="费用分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择费用分类" style="width: 100%">
                <el-option value="production" label="生产费用"></el-option>
                <el-option value="purchase" label="采购费用"></el-option>
                <el-option value="sales" label="销售费用"></el-option>
                <el-option value="admin" label="管理费用"></el-option>
                <el-option value="finance" label="财务费用"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :label="1">启用</el-radio>
                <el-radio :label="0">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- <el-form-item label="计算类型" prop="calculation_type">
              <el-select v-model="form.calculation_type" placeholder="请选择计算类型" style="width: 100%">
                <el-option value="fixed" label="固定金额"></el-option>
                <el-option value="percentage" label="比例计算"></el-option>
                <el-option value="tiered" label="阶梯计算"></el-option>
              </el-select>
            </el-form-item> -->
          </el-col>
        </el-row>

        <!-- <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计费单位" prop="unit">
              <el-input v-model="form.unit" placeholder="请输入计费单位"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="默认费率" prop="default_rate">
              <el-input-number 
                v-model="form.default_rate" 
                :precision="2" 
                :step="0.01" 
                :min="0" 
                style="width: 100%"
                placeholder="请输入默认费率"
              ></el-input-number>
            </el-form-item>
          </el-col>
        </el-row> -->

       

        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注信息"></el-input>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Search, Refresh, Download } from '@element-plus/icons-vue'
import { baseDataApi } from '@/services/api'

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const tableData = ref([])
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)

// 搜索表单
const searchForm = reactive({
  name: '',
  code: '',
  category: '',
  calculation_type: '',
  status: ''
})

// 表单数据
const form = reactive({
  id: '',
  name: '',
  code: '',
  category: '',
  calculation_type: '',
  unit: '',
  default_rate: 0,
  status: 1,
  remark: ''
})

// 统计数据
const stats = reactive({
  total: 0,
  enabled: 0,
  disabled: 0,
  categories: 0
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入费用类型名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入费用类型编码', trigger: 'blur' },
    { pattern: /^[A-Z0-9_]+$/, message: '编码只能包含大写字母、数字和下划线', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择费用分类', trigger: 'change' }
  ],
  // calculation_type: [
  //   { required: true, message: '请选择计算类型', trigger: 'change' }
  // ],
  // unit: [
  //   { required: true, message: '请输入计费单位', trigger: 'blur' }
  // ]
}

// 计算属性
const dialogTitle = computed(() => isEdit.value ? '编辑费用类型' : '新增费用类型')

// 获取费用分类标签类型
const getCategoryTagType = (category) => {
  const types = {
    production: 'primary',
    purchase: 'success',
    sales: 'warning',
    admin: 'info',
    finance: 'danger'
  }
  return types[category] || ''
}

// 获取费用分类名称
const getCategoryName = (category) => {
  const names = {
    production: '生产费用',
    purchase: '采购费用',
    sales: '销售费用',
    admin: '管理费用',
    finance: '财务费用'
  }
  return names[category] || category
}

// 获取计算类型标签类型
const getCalculationTagType = (type) => {
  const types = {
    fixed: 'success',
    percentage: 'warning',
    tiered: 'info'
  }
  return types[type] || ''
}

// 获取计算类型名称
const getCalculationTypeName = (type) => {
  const names = {
    fixed: '固定金额',
    percentage: '比例计算',
    tiered: '阶梯计算'
  }
  return names[type] || type
}

// 格式化货币
const formatCurrency = (value) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(value)
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  return new Date(dateTime).toLocaleString('zh-CN')
}

// 获取费用类型列表
const getCostTypes = async () => {
  try {
    loading.value = true
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    
    const response = await baseDataApi.getCostTypes(params)
    if (response.data.success) {
      tableData.value = response.data.data.list || []
      total.value = response.data.data.total || 0
      
      // 更新统计数据
      updateStats()
    }
  } catch (error) {
    console.error('获取费用类型列表失败:', error)
    ElMessage.error('获取费用类型列表失败')
  } finally {
    loading.value = false
  }
}

// 更新统计数据
const updateStats = () => {
  stats.total = total.value
  stats.enabled = tableData.value.filter(item => item.status === 1).length
  stats.disabled = tableData.value.filter(item => item.status === 0).length
  
  const categories = new Set(tableData.value.map(item => item.category))
  stats.categories = categories.size
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getCostTypes()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  dialogVisible.value = true
  resetForm()
}

// 编辑
const handleEdit = (row) => {
  isEdit.value = true
  dialogVisible.value = true
  Object.keys(form).forEach(key => {
    form[key] = row[key] || (key === 'status' ? 1 : key === 'default_rate' ? 0 : '')
  })
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除费用类型"${row.name}"吗？`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await baseDataApi.deleteCostType(row.id)
      if (response.data.success) {
        ElMessage.success('删除成功')
        getCostTypes()
      } else {
        ElMessage.error(response.data.message || '删除失败')
      }
    } catch (error) {
      console.error('删除费用类型失败:', error)
      ElMessage.error('删除费用类型失败')
    }
  })
}

// 提交表单
const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        submitting.value = true
        let response
        
        if (isEdit.value) {
          response = await baseDataApi.updateCostType(form.id, form)
        } else {
          response = await baseDataApi.createCostType(form)
        }
        
        if (response.data.success) {
          ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
          dialogVisible.value = false
          getCostTypes()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        if(error.response?.data && error.response.data?.message){
          console.error('提交失败:', error)
          ElMessage.error(error.response.data?.message)
        }else{
          console.error('提交失败:', error)
          ElMessage.error('提交失败')
        }
       
      } finally {
        submitting.value = false
      }
    }
  })
}

// 重置表单
const resetForm = () => {
  Object.keys(form).forEach(key => {
    form[key] = key === 'status' ? 1 : key === 'default_rate' ? 0 : ''
  })
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 导出
const handleExport = async () => {
  try {
    const response = await baseDataApi.exportCostTypes(searchForm)
    // 创建下载链接
    const blob = new Blob([response.data])
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = `费用类型配置_${new Date().toLocaleDateString('zh-CN')}.xlsx`
    link.click()
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 表格选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 分页大小变化
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  getCostTypes()
}

// 当前页变化
const handleCurrentChange = (val) => {
  currentPage.value = val
  getCostTypes()
}

// 组件挂载
onMounted(() => {
  getCostTypes()
})
</script>

<style scoped>
.cost-types-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 60px);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.page-header h2 {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-card {
  margin-bottom: 20px;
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
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.data-card {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.dialog-footer {
  text-align: right;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table .el-table__header-wrapper) {
  background-color: #f8f9fa;
}

:deep(.el-tag) {
  border-radius: 4px;
}

:deep(.el-button--small) {
  padding: 5px 8px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .statistics-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>