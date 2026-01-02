<template>
  <div class="maintenance-records">
    <!-- 头部操作栏 -->
    <div class="header-actions">
      <el-button v-if="!props.visiabled" @click="showAddModal">
        <el-icon><Plus /></el-icon>
        新增
      </el-button>
      <el-button @click="refreshData">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>

    <!-- 保养记录列表 -->
    <el-table 
      :data="maintenanceList" 
      v-loading="loading" 
      stripe 
      border
      style="width: 100%"
    >
      <el-table-column prop="maintenance_code" label="保养单号" width="150" />
      <el-table-column prop="maintenance_type" label="保养类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getMaintenanceTypeColor(row.maintenance_type)">
            {{ row.maintenance_type }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="maintenance_date" label="保养日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.maintenance_date) }}
        </template>
      </el-table-column>
      <el-table-column prop="duration_hours" label="保养工时" width="100" align="center">
        <template #default="{ row }">
          {{ row.duration_hours || '-' }}小时
        </template>
      </el-table-column>
      <el-table-column prop="maintenance_person" label="保养人员" width="120" />
      <el-table-column prop="cost" label="保养费用" width="100" align="right">
        <template #default="{ row }">
          ¥{{ row.cost || 0 }}
        </template>
      </el-table-column>
      <el-table-column prop="next_maintenance_date" label="下次保养" width="120">
        <template #default="{ row }">
          {{ formatDate(row.next_maintenance_date) || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusColor(row.status)">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="保养内容" min-width="200" show-overflow-tooltip />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="handleView(row)">查看</el-button>
          <el-button v-if="row.status == '计划中'" size="small" type="primary" @click="handleUpdateStatus(row,'进行中')">开始保养</el-button>
          <el-button v-if="row.status == '进行中'" size="small" type="primary" @click="handleUpdateStatus(row,'已完成')">完成保养</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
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

    <!-- 添加/编辑保养记录对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle" 
      width="800px"
      @close="resetForm"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="rules" 
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保养类型" prop="maintenance_type">
              <el-select v-model="form.maintenance_type" placeholder="请选择保养类型" style="width: 100%">
                <el-option label="日常保养" value="日常保养" />
                <el-option label="定期保养" value="定期保养" />
                <el-option label="专项保养" value="专项保养" />
                <el-option label="预防保养" value="预防保养" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保养日期" prop="maintenance_date">
              <el-date-picker
                v-model="form.maintenance_date"
                type="date"
                placeholder="选择保养日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保养人员" prop="maintenance_person">
              <el-input v-model="form.maintenance_person" placeholder="请输入保养人员" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保养工时">
              <el-input-number 
                v-model="form.duration_hours" 
                :min="0" 
                :precision="1"
                placeholder="工时"
                style="width: 100%"
              />
              <span style="margin-left: 8px; color: #999;">小时</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保养费用">
              <el-input-number 
                v-model="form.cost" 
                :min="0" 
                :precision="2"
                placeholder="费用"
                style="width: 100%"
              />
              <span style="margin-left: 8px; color: #999;">元</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次保养日期">
              <el-date-picker
                v-model="form.next_maintenance_date"
                type="date"
                placeholder="选择下次保养日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="保养内容">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入保养内容"
          />
        </el-form-item>

        <el-form-item label="保养结果">
          <el-input 
            v-model="form.result" 
            type="textarea" 
            :rows="3"
            placeholder="请输入保养结果"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input 
            v-model="form.notes" 
            type="textarea" 
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="saveLoading">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="保养记录详情" 
      width="800px"
    >
      <div v-if="currentRecord">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="保养单号">{{ currentRecord.maintenance_code }}</el-descriptions-item>
          <el-descriptions-item label="保养类型">{{ currentRecord.maintenance_type }}</el-descriptions-item>
          <el-descriptions-item label="保养日期">{{ formatDate(currentRecord.maintenance_date) }}</el-descriptions-item>
          <el-descriptions-item label="保养人员">{{ currentRecord.maintenance_person }}</el-descriptions-item>
          <el-descriptions-item label="保养工时">{{ currentRecord.duration_hours || '-' }}小时</el-descriptions-item>
          <el-descriptions-item label="保养费用">¥{{ currentRecord.cost || 0 }}</el-descriptions-item>
          <el-descriptions-item label="下次保养">{{ formatDate(currentRecord.next_maintenance_date) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusColor(currentRecord.status)">
              {{ currentRecord.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="保养内容" :span="2">{{ currentRecord.description || '-' }}</el-descriptions-item>
          <el-descriptions-item label="保养结果" :span="2">{{ currentRecord.result || '-' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentRecord.notes || '-' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(currentRecord.created_at) }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Refresh } from '@element-plus/icons-vue';
import { equipmentApi } from '../../../api/equipment';

// Props
const props = defineProps({
  equipmentId: {
    type: Number,
    required: true
  },
  visiabled: {
    type: Boolean,
    default: false
  }
});

// 数据状态
const loading = ref(false);
const saveLoading = ref(false);
const maintenanceList = ref([]);
const currentRecord = ref(null);

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 对话框状态
const dialogVisible = ref(false);
const detailDialogVisible = ref(false);
const dialogTitle = ref('添加保养记录');
const isEdit = ref(false);

// 表单引用
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: null,
  visiable:props.visiabled,
  equipment_id: props.equipmentId,
  maintenance_type: '',
  maintenance_date: '',
  start_time: '',
  end_time: '',
  duration_hours: null,
  maintenance_person: '',
  cost: null,
  description: '',
  result: '',
  next_maintenance_date: '',
  status: '计划中',
  notes: ''
});

// 表单验证规则
const rules = {
  maintenance_type: [{ required: true, message: '请选择保养类型', trigger: 'change' }],
  maintenance_date: [{ required: true, message: '请选择保养日期', trigger: 'change' }],
  maintenance_person: [{ required: true, message: '请输入保养人员', trigger: 'blur' }]
};

// 获取保养记录列表
const fetchMaintenanceRecords = async () => {
  loading.value = true;
  try {
    const response = await equipmentApi.getMaintenanceRecords({
      equipment_id: props.equipmentId,
      page: currentPage.value,
      limit: pageSize.value
    });
    console.log('props.equipmentId:', props.equipmentId,props.visiabled); 
    if (response.data.success) {
      maintenanceList.value = response.data.data|| [];
      total.value = response.data.pagination?.total || 0;
    } else {
      ElMessage.error(response.message || '获取保养记录失败');
    }
  } catch (error) {
    console.error('获取保养记录失败:', error);
    ElMessage.error('获取保养记录失败');
  } finally {
    loading.value = false;
  }
};

// 显示添加对话框
const showAddModal = () => {
  dialogTitle.value = '添加保养记录';
  isEdit.value = false;
  resetForm();
  dialogVisible.value = true;
};

// 重置表单
const resetForm = () => {
  Object.assign(form, {
    id: null,
    visiable:props.visiabled,
    equipment_id: props.equipmentId,
    maintenance_type: '',
    maintenance_date: '',
    start_time: '',
    end_time: '',
    duration_hours: null,
    maintenance_person: '',
    cost: null,
    description: '',
    result: '',
    next_maintenance_date: '',
    status: '计划中',
    notes: ''
  });
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        const formData = { ...form };
        
        // 格式化日期
        if (formData.maintenance_date) {
          formData.maintenance_date = formData.maintenance_date.toISOString().split('T')[0];
        }
        if (formData.next_maintenance_date) {
          formData.next_maintenance_date = formData.next_maintenance_date.toISOString().split('T')[0];
        }
        
        if (isEdit.value) {
          // TODO: 添加更新API
          ElMessage.info('更新功能开发中');
        } else {
          await equipmentApi.createMaintenanceRecord(formData);
          ElMessage.success('保养记录创建成功');
        }
        
        dialogVisible.value = false;
        fetchMaintenanceRecords();
      } catch (error) {
        console.error('保存保养记录失败:', error);
        ElMessage.error(error.response?.data?.error || '保存失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 查看详情
const handleView = (row) => {
  currentRecord.value = row;
  detailDialogVisible.value = true;
};

// 删除记录
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确认删除保养记录"${row.maintenance_code}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await equipmentApi.deleteMaintenanceRecord(row.id);
      fetchMaintenanceRecords();
      ElMessage.success('删除成功');
    } catch (error) {
      console.error('删除保养记录失败:', error);
      ElMessage.error('删除失败');
    }
  });
};
// 删除记录
const handleUpdateStatus = (row,status) => {
  ElMessageBox.confirm(
    `确认操作吗？`,
    '确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await equipmentApi.updateMaintenanceRecordStatus(row.id,status,row.equipment_id);
      fetchMaintenanceRecords();
    } catch (error) {
      console.error('删除保养记录失败:', error);
      ElMessage.error('删除失败');
    }
  });
};
// 刷新数据
const refreshData = () => {
  fetchMaintenanceRecords();
};

// 分页相关
const handleSizeChange = (size) => {
  pageSize.value = size;
  fetchMaintenanceRecords();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  fetchMaintenanceRecords();
};

// 获取保养类型颜色
const getMaintenanceTypeColor = (type) => {
  const colors = {
    '日常保养': '',
    '定期保养': 'success',
    '专项保养': 'warning',
    '预防保养': 'info'
  };
  return colors[type] || '';
};

// 获取状态颜色
const getStatusColor = (status) => {
  const colors = {
    '计划中': 'info',
    '进行中': 'warning',
    '已完成': 'success',
    '已取消': 'danger'
  };
  return colors[status] || '';
};

// 格式化日期
const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN');
};

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '';
  return new Date(dateTime).toLocaleString('zh-CN');
};

// 页面加载时执行
onMounted(() => {
  fetchMaintenanceRecords();
});
</script>

<style scoped>
.maintenance-records {
  padding: 20px;
}

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.dialog-footer {
  text-align: right;
}
</style>