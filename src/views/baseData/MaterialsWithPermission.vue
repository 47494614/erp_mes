<template>
  <div class="materials-management">
    <el-card class="materials-card">
      <template #header>
        <div class="card-header">
          <span>物料管理（权限控制示例）</span>
          <div class="header-actions">
            <!-- 使用 v-permission 指令控制按钮显示 -->
            <el-button 
              type="primary" 
              v-permission="'basedata:materials:add'"
              @click="handleAdd"
            >
              <el-icon><Plus /></el-icon>
              新增物料
            </el-button>
            <el-button 
              type="success" 
              v-permission="'basedata:materials:import'"
              @click="handleImport"
            >
              <el-icon><Upload /></el-icon>
              导入
            </el-button>
            <el-button 
              type="warning" 
              v-permission="'basedata:materials:export'"
              @click="handleExport"
            >
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-button 
              type="info" 
              v-permission="'basedata:materials:print'"
              @click="handlePrint"
            >
              <el-icon><Printer /></el-icon>
              打印
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="物料编码">
          <el-input 
            v-model="searchForm.code" 
            placeholder="请输入物料编码" 
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input 
            v-model="searchForm.name" 
            placeholder="请输入物料名称" 
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table 
        :data="tableData" 
        border 
        stripe
        v-loading="loading"
        class="materials-table"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="code" label="物料编码" width="120" />
        <el-table-column prop="name" label="物料名称" width="150" />
        <el-table-column prop="category" label="物料分类" width="120" />
        <el-table-column prop="specification" label="规格型号" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="price" label="单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.price?.toFixed(2) || '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存数量" width="100" align="right" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag 
              :type="row.status === 'active' ? 'success' : 'danger'"
              size="small"
            >
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <!-- 操作列 - 使用权限控制每个按钮 -->
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row, $index }">
            <el-button 
              type="primary" 
              size="small" 
              v-permission="'basedata:materials:view'"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button 
              type="success" 
              size="small" 
              v-permission="'basedata:materials:edit'"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              v-permission="'basedata:materials:delete'"
              @click="handleDelete(row, $index)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="formRules" 
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料编码" prop="code">
              <el-input 
                v-model="form.code" 
                placeholder="请输入物料编码"
                :disabled="isEditMode"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入物料名称" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择物料分类" style="width: 100%">
                <el-option label="原材料" value="raw" />
                <el-option label="半成品" value="semi" />
                <el-option label="成品" value="finished" />
                <el-option label="辅料" value="auxiliary" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="form.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="form.unit" placeholder="请选择单位" style="width: 100%">
                <el-option label="个" value="个" />
                <el-option label="件" value="件" />
                <el-option label="箱" value="箱" />
                <el-option label="千克" value="千克" />
                <el-option label="米" value="米" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单价" prop="price">
              <el-input-number 
                v-model="form.price" 
                :min="0" 
                :precision="2"
                style="width: 100%"
                placeholder="请输入单价"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="安全库存" prop="safetyStock">
              <el-input-number 
                v-model="form.safetyStock" 
                :min="0"
                style="width: 100%"
                placeholder="请输入安全库存"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="active">启用</el-radio>
                <el-radio value="inactive">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注" prop="remark">
          <el-input 
            v-model="form.remark" 
            type="textarea" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleSubmit"
            :loading="submitLoading"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 权限提示 -->
    <div v-if="!hasViewPermission" class="no-permission">
      <el-result
        icon="warning"
        title="权限不足"
        sub-title="您没有访问物料管理的权限，请联系管理员"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Upload, Download, Printer } from '@element-plus/icons-vue'
import { usePermission } from '../../composables/usePermission'

// 权限控制
const { hasPermission, hasMenuPermission, getCrudPermissions } = usePermission()
const materialPermissions = computed(() => getCrudPermissions('basedata:materials'))

// 检查是否有查看权限
const hasViewPermission = computed(() => hasMenuPermission('basedata:materials'))

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const submitLoading = ref(false)
const isEditMode = ref(false)
const formRef = ref()

// 搜索表单
const searchForm = ref({
  code: '',
  name: ''
})

// 分页
const pagination = ref({
  page: 1,
  size: 20,
  total: 0
})

// 表单数据
const form = ref({
  id: null,
  code: '',
  name: '',
  category: '',
  specification: '',
  unit: '',
  price: 0,
  safetyStock: 0,
  status: 'active',
  remark: ''
})

// 表单验证规则
const formRules = {
  code: [
    { required: true, message: '请输入物料编码', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入物料名称', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择物料分类', trigger: 'change' }
  ],
  unit: [
    { required: true, message: '请选择单位', trigger: 'change' }
  ]
}

// 对话框标题
const dialogTitle = computed(() => {
  return isEditMode.value ? '编辑物料' : '新增物料'
})

// 表格数据（模拟数据）
const tableData = ref([
  {
    id: 1,
    code: 'MAT001',
    name: '钢材A',
    category: 'raw',
    specification: 'φ10mm',
    unit: '千克',
    price: 5.50,
    stock: 1000,
    status: 'active'
  },
  {
    id: 2,
    code: 'MAT002',
    name: '螺丝B',
    category: 'auxiliary',
    specification: 'M6*20mm',
    unit: '个',
    price: 0.15,
    stock: 5000,
    status: 'active'
  },
  {
    id: 3,
    code: 'MAT003',
    name: '产品C',
    category: 'finished',
    specification: '标准型',
    unit: '件',
    price: 125.00,
    stock: 200,
    status: 'active'
  }
])

// 方法
const handleAdd = () => {
  isEditMode.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEditMode.value = true
  Object.assign(form.value, row)
  dialogVisible.value = true
}

const handleView = (row) => {
  ElMessage.info(`查看物料：${row.name}`)
}

const handleDelete = async (row, index) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除物料 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    tableData.value.splice(index, 1)
    ElMessage.success('删除成功')
  } catch (error) {
    // 用户取消删除
  }
}

const handleImport = () => {
  ElMessage.info('导入功能待实现')
}

const handleExport = () => {
  ElMessage.info('导出功能待实现')
}

const handlePrint = () => {
  ElMessage.info('打印功能待实现')
}

const handleSearch = () => {
  ElMessage.info('搜索功能待实现')
}

const handleReset = () => {
  searchForm.value = {
    code: '',
    name: ''
  }
}

const handleSizeChange = (size) => {
  pagination.value.size = size
  fetchData()
}

const handlePageChange = (page) => {
  pagination.value.page = page
  fetchData()
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitLoading.value = true
    
    // 模拟提交
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (isEditMode.value) {
      const index = tableData.value.findIndex(item => item.id === form.value.id)
      if (index !== -1) {
        tableData.value[index] = { ...form.value }
      }
      ElMessage.success('更新成功')
    } else {
      const newId = Math.max(...tableData.value.map(item => item.id)) + 1
      tableData.value.unshift({ ...form.value, id: newId, stock: 0 })
      ElMessage.success('新增成功')
    }
    
    dialogVisible.value = false
    resetForm()
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    submitLoading.value = false
  }
}

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  form.value = {
    id: null,
    code: '',
    name: '',
    category: '',
    specification: '',
    unit: '',
    price: 0,
    safetyStock: 0,
    status: 'active',
    remark: ''
  }
}

const fetchData = () => {
  // 模拟获取数据
  loading.value = true
  setTimeout(() => {
    pagination.value.total = tableData.value.length
    loading.value = false
  }, 500)
}

onMounted(() => {
  if (hasViewPermission.value) {
    fetchData()
  }
})
</script>

<style scoped>
.materials-management {
  padding: 20px;
}

.materials-card {
  max-width: 1400px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
}

.materials-table {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.no-permission {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}
</style>