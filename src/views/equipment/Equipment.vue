<template>
  <div class="equipment-container">
    <div class="page-header">
      <h2>设备管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增设备
      </el-button>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="设备编码">
          <el-input v-model="searchForm.equipmentCode" placeholder="请输入设备编码" clearable></el-input>
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="searchForm.equipmentName" placeholder="请输入设备名称" clearable></el-input>
        </el-form-item>
        <el-form-item label="设备类型">
          <el-select v-model="searchForm.equipmentType" placeholder="请选择设备类型" clearable style="width: 150px;">
            <el-option label="生产设备" value="生产设备"></el-option>
            <el-option label="辅助设备" value="辅助设备"></el-option>
            <el-option label="检测设备" value="检测设备"></el-option>
            <el-option label="运输设备" value="运输设备"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="设备状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px;">
            <el-option label="正常" value="正常"></el-option>
            <el-option label="运行" value="运行"></el-option>
            <el-option label="停机" value="停机"></el-option>
            <el-option label="维修" value="维修"></el-option>
            <el-option label="故障" value="故障"></el-option>
            <el-option label="报废" value="报废"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="所属部门">
          <el-select v-model="searchForm.departmentId" placeholder="请选择部门" clearable style="width: 150px;">
            <el-option 
              v-for="item in departmentOptions" 
              :key="item.id" 
              :label="item.name" 
              :value="item.id">
            </el-option>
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

    <!-- 统计信息 -->
    <div class="statistics-row">
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">设备总数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ stats.running }}</div>
          <div class="stat-label">运行中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ stats.maintenance }}</div>
          <div class="stat-label">维修中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ stats.fault }}</div>
          <div class="stat-label">故障</div>
        </div>
      </el-card>
    </div>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table 
        :data="equipmentList" 
        v-loading="loading"
        stripe border
        style="width: 100%">
        <el-table-column  prop="equipment_code" label="设备编码" width="160" />
        <el-table-column prop="equipment_name" label="设备名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="equipment_type" label="设备类型" width="100" />
        <el-table-column prop="model" label="型号规格" width="120" show-overflow-tooltip />
        <el-table-column prop="manufacturer" label="制造商" width="120" show-overflow-tooltip />
        <el-table-column prop="location_name" label="存放位置" width="120" />
        <el-table-column prop="department_name" label="所属部门" width="120" />
        <el-table-column prop="responsible_person" label="责任人" width="100" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag 
              :type="getStatusType(scope.row.status)"
              size="small">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="last_maintenance_date" label="上次保养" width="110">
          <template #default="scope">
            {{ formatDate(scope.row.last_maintenance_date) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-dropdown @command="(command) => handleCommand(command, scope.row)">
              <el-button size="small" type="info">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="maintenance">保养记录</el-dropdown-item>
                  <el-dropdown-item command="repair">维修记录</el-dropdown-item>
                  <!-- <el-dropdown-item command="runtime">运行日志</el-dropdown-item> -->
                  <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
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

    <!-- 设备表单对话框 -->
    <EquipmentForm 
      v-model="dialogVisible"
      :equipment="currentEquipment"
      :is-edit="isEdit"
      @success="handleFormSuccess"
    />

    <!-- 设备详情对话框 -->
    <EquipmentDetail 
      v-model="detailVisible"
      :equipment="currentEquipment"
    />

    <!-- 保养记录对话框 -->
    <el-dialog 
      v-model="maintenanceVisible" 
      :title="`保养记录 - ${currentEquipment?.equipment_name || ''}`" 
      width="900px"
      top="5vh"
    >
      <MaintenanceRecords 
        v-if="maintenanceVisible && currentEquipment"
        :equipment-id="currentEquipment.id"
      />
    </el-dialog>

    <!-- 维修记录对话框 -->
    <el-dialog 
      v-model="repairVisible" 
      :title="`维修记录 - ${currentEquipment?.equipment_name || ''}`" 
      width="900px"
      top="5vh"
    >
      <RepairRecords 
        v-if="repairVisible && currentEquipment"
        :equipment-id="currentEquipment.id"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted,reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import EquipmentForm from './components/EquipmentForm.vue'
import EquipmentDetail from './components/EquipmentDetail.vue'
import MaintenanceRecords from './components/MaintenanceRecords.vue'
import RepairRecords from './components/RepairRecords.vue'
import { equipmentApi } from '@/api/equipment'
import { api } from '@/services/api'
import { handleTree } from '@/utils/tree'

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const maintenanceVisible = ref(false)
const repairVisible = ref(false)
const isEdit = ref(false)
const currentEquipment = ref(null)
const equipmentList = ref([])
const departmentOptions = ref([])

// 搜索表单
const searchForm = reactive({
  equipmentCode: '',
  equipmentName: '',
  equipmentType: '',
  status: '',
  departmentId: null
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 统计数据
const stats = reactive({
  total: 0,
  running: 0,
  maintenance: 0,
  fault: 0
})

// 获取设备列表
const getEquipmentList = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      ...searchForm
    }
    
    // 清理空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null) {
        delete params[key]
      }
    })
    
    const response = await equipmentApi.getEquipment(params)
    
    if (response.data.success) {
      equipmentList.value = response.data.data || []
      total.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取设备列表失败')
    }
  } catch (error) {
    console.error('获取设备列表失败:', error)
    ElMessage.error('获取设备列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计信息
const getStats = async () => {
  try {
    const response = await equipmentApi.getEquipmentStatistics()
    if (response.data.success) {
      Object.assign(stats, response.data.data)
    }
  } catch (error) {
    console.error('获取统计信息失败:', error)
  }
}

// 获取部门列表
const getDepartmentOptions = async () => {
  try {
    const response = await api.get('/system/departments', { params: { status: 1 } })
    let departmentData = handleTree(response.data)
    
    // 扁平化部门数据用于下拉选择
    const flattenDepartments = (departments) => {
      const result = []
      departments.forEach(dept => {
        result.push({
          id: dept.id,
          name: dept.name,
          code: dept.code
        })
        if (dept.children && dept.children.length > 0) {
          result.push(...flattenDepartments(dept.children))
        }
      })
      return result
    }
    
    departmentOptions.value = flattenDepartments(departmentData)
  } catch (error) {
    console.error('获取部门列表失败:', error)
    departmentOptions.value = []
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getEquipmentList()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    equipmentCode: '',
    equipmentName: '',
    equipmentType: '',
    status: '',
    departmentId: null
  })
  handleSearch()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  getEquipmentList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getEquipmentList()
}

// 新增设备
const handleAdd = () => {
  currentEquipment.value = null
  isEdit.value = false
  dialogVisible.value = true
}

// 编辑设备
const handleEdit = (row) => {
  currentEquipment.value = { ...row }
  isEdit.value = true
  dialogVisible.value = true
}

// 查看设备详情
const handleView = (row) => {
  currentEquipment.value = { ...row }
  detailVisible.value = true
}

// 处理更多操作
const handleCommand = (command, row) => {
  currentEquipment.value = row
  
  switch (command) {
    case 'maintenance':
      // 打开保养记录弹窗
      maintenanceVisible.value = true
      break
    case 'repair':
      // 打开维修记录弹窗
      repairVisible.value = true
      break
    case 'runtime':
      // 跳转到运行日志页面（待开发）
      ElMessage.info('运行日志功能开发中')
      break
    case 'delete':
      handleDelete(row)
      break
  }
}

// 删除设备
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除设备"${row.equipment_name}"吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await equipmentApi.deleteEquipment(row.id)
    if (response.data.success) {
      ElMessage.success('删除成功')
      getEquipmentList()
      getStats()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除设备失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 表单提交成功
const handleFormSuccess = () => {
  dialogVisible.value = false
  getEquipmentList()
  getStats()
}

// 获取状态标签类型
const getStatusType = (status) => {
  const typeMap = {
    '正常': 'success',
    '运行': 'primary',
    '停机': 'info',
    '维修': 'warning',
    '故障': 'danger',
    '报废': 'info'
  }
  return typeMap[status] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 初始化
onMounted(() => {
  getEquipmentList()
  getStats()
  getDepartmentOptions()
})
</script>

<style scoped>
.equipment-container {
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
  padding: 20px;
  text-align: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.table-card {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>