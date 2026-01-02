<template>
  <div class="inspection-items-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>检验项管理</span>
          <div class="header-buttons">
            <el-button type="primary" @click="refreshData">
              <el-icon><Refresh /></el-icon>刷新数据
            </el-button>
            <el-button type="success" @click="handleImport">
              <el-icon><Upload /></el-icon>批量导入
            </el-button>
            <el-button type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>新建检验项
            </el-button>
          </div>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <div class="search-container">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="请输入检验项目名称/标准"
              @keyup.enter="handleSearch"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          
          <el-col :span="4">
            <el-select v-model="typeFilter" placeholder="检验类型" clearable @change="handleSearch" style="width: 100%">
              <el-option label="外观" value="visual" />
              <el-option label="尺寸" value="dimension" />
              <el-option label="功能" value="function" />
              <el-option label="性能" value="performance" />
              <el-option label="安全" value="safety" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-col>
          
          <el-col :span="4">
            <el-select v-model="criticalFilter" placeholder="关键项" clearable @change="handleSearch" style="width: 100%">
              <el-option label="是" :value="true" />
              <el-option label="否" :value="false" />
            </el-select>
          </el-col>
          
          <el-col :span="6">
            <div class="search-buttons">
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>查询
              </el-button>
              <el-button @click="handleRefresh">
                <el-icon><Refresh /></el-icon>重置
              </el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 检验项列表 -->
      <el-table
        :data="itemsList"
        border
        style="width: 100%; margin-top: 16px;"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="item_name" label="检验项目" min-width="150" />
        <el-table-column prop="standard" label="检验标准" min-width="300" show-overflow-tooltip />
        <el-table-column prop="type" label="检验类型" width="100">
          <template #default="scope">
            <el-tag size="small" :type="getTypeTagType(scope.row.type)">
              {{ getItemTypeText(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="is_critical" label="关键项" width="80">
          <template #default="scope">
            <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
              {{ scope.row.is_critical ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag size="small" :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="180">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button link type="success" size="small" @click="handleView(scope.row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 工具栏 -->
      <div class="toolbar-container" v-if="selectedItems.length > 0">
        <span>已选择 {{ selectedItems.length }} 项</span>
        <el-button type="danger" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>批量删除
        </el-button>
      </div>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 创建/编辑检验项对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑检验项' : '新建检验项'"
      width="600px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="检验项目" prop="item_name">
          <el-input v-model="form.item_name" placeholder="请输入检验项目名称" />
        </el-form-item>
        
        <el-form-item label="检验标准" prop="standard">
          <el-input
            v-model="form.standard"
            type="textarea"
            :rows="3"
            placeholder="请输入检验标准要求"
          />
        </el-form-item>
        
        <el-form-item label="检验类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择检验类型" style="width: 100%">
            <el-option label="外观" value="visual" />
            <el-option label="尺寸" value="dimension" />
            <el-option label="功能" value="function" />
            <el-option label="性能" value="performance" />
            <el-option label="安全" value="safety" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="关键项" prop="is_critical">
          <el-switch v-model="form.is_critical" />
          <span style="margin-left: 10px; color: #909399;">
            关键项为必须严格控制的检验项
          </span>
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">启用</el-radio>
            <el-radio value="inactive">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="描述说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入检验项的详细描述（可选）"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看检验项详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="检验项详情"
      width="600px"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="检验项目">{{ currentItem?.item_name }}</el-descriptions-item>
        <el-descriptions-item label="检验标准">{{ currentItem?.standard }}</el-descriptions-item>
        <el-descriptions-item label="检验类型">
          <el-tag :type="getTypeTagType(currentItem?.type)">
            {{ getItemTypeText(currentItem?.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="关键项">
          <el-tag :type="currentItem?.is_critical ? 'danger' : 'info'">
            {{ currentItem?.is_critical ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentItem?.status)">
            {{ getStatusText(currentItem?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述说明">{{ currentItem?.description || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(currentItem?.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDate(currentItem?.updated_at) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 批量导入对话框 -->
    <el-dialog
      v-model="importDialogVisible"
      title="批量导入检验项"
      width="800px"
    >
      <div class="import-container">
        <el-alert
          title="导入说明"
          type="info"
          :closable="false"
          style="margin-bottom: 16px"
        >
          <p>请按照以下格式准备数据：</p>
          <ul>
            <li>检验项目名称（必填）</li>
            <li>检验标准（必填）</li>
            <li>检验类型：外观/尺寸/功能/性能/安全/其他（必填）</li>
            <li>是否关键项：是/否（可选，默认否）</li>
            <li>描述说明（可选）</li>
          </ul>
        </el-alert>

        <el-input
          v-model="importText"
          type="textarea"
          :rows="12"
          placeholder="请粘贴要导入的检验项数据，每行一条记录，用制表符或逗号分隔字段"
        />

        <div style="margin-top: 16px;">
          <el-button type="primary" @click="parseImportData">
            <el-icon><Document /></el-icon>解析数据
          </el-button>
          <el-button @click="downloadTemplate">
            <el-icon><Download /></el-icon>下载模板
          </el-button>
        </div>

        <div v-if="parsedItems.length > 0" style="margin-top: 16px;">
          <h3>解析结果（共 {{ parsedItems.length }} 条）</h3>
          <el-table :data="parsedItems" border max-height="300">
            <el-table-column prop="item_name" label="检验项目" width="150" />
            <el-table-column prop="standard" label="检验标准" min-width="200" />
            <el-table-column prop="type" label="类型" width="100" />
            <el-table-column prop="is_critical" label="关键项" width="80" />
            <el-table-column prop="description" label="描述" min-width="150" />
          </el-table>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitImport" :disabled="parsedItems.length === 0">
            确认导入（{{ parsedItems.length }} 条）
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Plus, Edit, Delete, View, Upload, Download, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { qualityApi } from '@/services/api'
import dayjs from 'dayjs'

// 搜索相关
const searchKeyword = ref('')
const typeFilter = ref('')
const criticalFilter = ref('')

// 表格数据相关
const loading = ref(false)
const itemsList = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const selectedItems = ref([])

// 对话框相关
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const importDialogVisible = ref(false)
const isEdit = ref(false)
const currentItem = ref(null)
const formRef = ref(null)

// 表单数据
const form = reactive({
  item_name: '',
  standard: '',
  type: '',
  is_critical: false,
  status: 'active',
  description: ''
})

// 表单验证规则
const rules = {
  item_name: [{ required: true, message: '请输入检验项目名称', trigger: 'blur' }],
  standard: [{ required: true, message: '请输入检验标准', trigger: 'blur' }],
  type: [{ required: true, message: '请选择检验类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 导入相关
const importText = ref('')
const parsedItems = ref([])

// 初始化
onMounted(() => {
  fetchData()
})

// 获取检验项列表
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      type: typeFilter.value,
      is_critical: criticalFilter.value
    }
    
    const response = await qualityApi.getInspectionItems(params)
    
    if (response.data && response.data.success) {
      itemsList.value = response.data.data
      total.value = response.data.total
    } else {
      ElMessage.error('获取检验项列表失败')
      itemsList.value = []
      total.value = 0
    }
  } catch (error) {
    console.error('获取检验项列表失败:', error)
    ElMessage.error(`获取检验项列表失败: ${error.message}`)
    itemsList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取检验项类型文本
const getItemTypeText = (type) => {
  const typeMap = {
    visual: '外观',
    dimension: '尺寸',
    function: '功能',
    performance: '性能',
    safety: '安全',
    other: '其他'
  }
  return typeMap[type] || type
}

// 获取类型标签样式
const getTypeTagType = (type) => {
  const typeMap = {
    visual: '',
    dimension: 'success',
    function: 'warning',
    performance: 'danger',
    safety: 'danger',
    other: 'info'
  }
  return typeMap[type] || ''
}

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    active: 'success',
    inactive: 'info',
    deleted: 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    active: '启用',
    inactive: '停用',
    deleted: '已删除'
  }
  return statusMap[status] || status
}

// 日期格式化
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

// 重置
const handleRefresh = () => {
  searchKeyword.value = ''
  typeFilter.value = ''
  criticalFilter.value = ''
  currentPage.value = 1
  fetchData()
}

// 手动刷新数据
const refreshData = () => {
  fetchData()
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 表格选择变化
const handleSelectionChange = (selection) => {
  selectedItems.value = selection
}

// 新建检验项
const handleCreate = () => {
  isEdit.value = false
  form.item_name = ''
  form.standard = ''
  form.type = ''
  form.is_critical = false
  form.status = 'active'
  form.description = ''
  dialogVisible.value = true
}

// 编辑检验项
const handleEdit = (row) => {
  isEdit.value = true
  form.id = row.id
  form.item_name = row.item_name
  form.standard = row.standard
  form.type = row.type
  form.is_critical = Boolean(row.is_critical)
  form.status = row.status
  form.description = row.description || ''
  dialogVisible.value = true
}

// 查看检验项
const handleView = async (row) => {
  currentItem.value = row
  viewDialogVisible.value = true
}

// 删除检验项
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该检验项吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await qualityApi.deleteInspectionItem(row.id)
      
      if (response.data && response.data.success) {
        ElMessage.success('检验项删除成功')
        fetchData()
      } else {
        ElMessage.error('删除失败')
      }
    } catch (error) {
      console.error('删除检验项失败:', error)
      ElMessage.error(`删除失败: ${error.message}`)
    }
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要删除的检验项')
    return
  }

  ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 个检验项吗？`, '批量删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const ids = selectedItems.value.map(item => item.id)
      const response = await qualityApi.batchDeleteInspectionItems({ ids })
      
      if (response.data && response.data.success) {
        ElMessage.success('批量删除成功')
        fetchData()
        selectedItems.value = []
      } else {
        ElMessage.error('批量删除失败')
      }
    } catch (error) {
      console.error('批量删除检验项失败:', error)
      ElMessage.error(`批量删除失败: ${error.message}`)
    }
  }).catch(() => {})
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const submitData = {
      ...form,
      is_critical: Boolean(form.is_critical)
    }
    
    const response = isEdit.value 
      ? await qualityApi.updateInspectionItem(form.id, submitData)
      : await qualityApi.createInspectionItem(submitData)
    
    if (response.data && response.data.success) {
      ElMessage.success(isEdit.value ? '检验项更新成功' : '检验项创建成功')
      dialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(response.data?.message || (isEdit.value ? '更新失败' : '创建失败'))
    }
  } catch (error) {
    console.error(isEdit.value ? '更新检验项失败:' : '创建检验项失败:', error)
    ElMessage.error(`${isEdit.value ? '更新' : '创建'}失败: ${error.message}`)
  }
}

// 导入相关方法
const handleImport = () => {
  importText.value = ''
  parsedItems.value = []
  importDialogVisible.value = true
}

// 解析导入数据
const parseImportData = () => {
  try {
    const lines = importText.value.trim().split('\n')
    const items = []
    
    lines.forEach((line, index) => {
      line = line.trim()
      if (!line) return
      
      // 尝试用制表符或逗号分割
      const parts = line.split(/\t|,/).map(p => p.trim())
      
      if (parts.length >= 3) {
        const item = {
          item_name: parts[0],
          standard: parts[1],
          type: getTypeValue(parts[2]),
          is_critical: parts[3] === '是' || parts[3] === 'true',
          description: parts[4] || ''
        }
        items.push(item)
      }
    })
    
    if (items.length === 0) {
      ElMessage.warning('未能解析出有效数据，请检查格式')
      return
    }
    
    parsedItems.value = items
    ElMessage.success(`成功解析 ${items.length} 条数据`)
  } catch (error) {
    console.error('解析导入数据失败:', error)
    ElMessage.error('解析数据失败，请检查格式')
  }
}

// 获取类型值
const getTypeValue = (typeText) => {
  const typeMap = {
    '外观': 'visual',
    '尺寸': 'dimension',
    '功能': 'function',
    '性能': 'performance',
    '安全': 'safety',
    '其他': 'other'
  }
  return typeMap[typeText] || typeText.toLowerCase()
}

// 下载模板
const downloadTemplate = () => {
  const template = `检验项目名称	检验标准	检验类型	是否关键项	描述说明
外观检查	表面无明显划痕、凹陷、变形等缺陷	外观	否	对产品外观进行全面检查
长度尺寸	符合图纸要求，公差±0.1mm	尺寸	是	检查产品长度尺寸
装配功能	各部件装配顺利，无卡滞现象	功能	是	检查产品装配功能`
  
  const blob = new Blob([template], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '检验项导入模板.txt'
  link.click()
  URL.revokeObjectURL(url)
}

// 提交导入
const submitImport = async () => {
  if (parsedItems.value.length === 0) {
    ElMessage.warning('没有可导入的数据')
    return
  }

  try {
    const response = await qualityApi.importInspectionItems({
      items: parsedItems.value
    })
    
    if (response.data && response.data.success) {
      const { success, failed, errors } = response.data.data
      ElMessage.success(`导入完成，成功 ${success} 条，失败 ${failed} 条`)
      
      if (errors.length > 0) {
        console.warn('导入错误详情:', errors)
      }
      
      importDialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error('导入失败')
    }
  } catch (error) {
    console.error('导入检验项失败:', error)
    ElMessage.error(`导入失败: ${error.message}`)
  }
}
</script>

<style scoped>
.inspection-items-container {
  padding: 16px;
}

.search-container {
  margin-bottom: 16px;
}

.search-buttons {
  display: flex;
  gap: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-buttons {
  display: flex;
  gap: 8px;
}

.toolbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.import-container {
  max-height: 600px;
  overflow-y: auto;
}
</style>