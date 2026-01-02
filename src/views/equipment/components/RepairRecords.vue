<template>
  <div class="repair-records">
    <!-- 头部操作栏 -->
    <div class="header-actions">
      <el-button  @click="showAddModal">
        <el-icon><Plus /></el-icon>
        新增
      </el-button>
      <el-button @click="refreshData">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>

    <!-- 维修记录列表 -->
    <el-table 
      :data="repairList" 
      v-loading="loading" 
      stripe 
      border
      style="width: 100%"
    >
      <el-table-column prop="repair_code" label="维修单号" width="150" />
      <el-table-column prop="fault_date" label="故障日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.fault_date) }}
        </template>
      </el-table-column>
      <el-table-column prop="repair_type" label="维修类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getRepairTypeColor(row.repair_type)">
            {{ row.repair_type }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="repair_date" label="维修日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.repair_date) }}
        </template>
      </el-table-column>
      <el-table-column prop="repair_person" label="维修人员" width="120" />
      <el-table-column prop="downtime_hours" label="停机时间" width="100" align="center">
        <template #default="{ row }">
          {{ row.downtime_hours || '-' }}小时
        </template>
      </el-table-column>
      <el-table-column prop="repair_cost" label="维修费用" width="100" align="right">
        <template #default="{ row }">
          ¥{{ (row.repair_cost || 0) + (row.spare_parts_cost || 0) }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusColor(row.status)">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="fault_description" label="故障描述" min-width="200" show-overflow-tooltip />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="handleView(row)">查看</el-button>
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

    <!-- 添加/编辑维修记录对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle" 
      width="900px"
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
            <el-form-item label="故障日期" prop="fault_date">
              <el-date-picker
                v-model="form.fault_date"
                type="date"
                placeholder="选择故障日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维修类型" prop="repair_type">
              <el-select v-model="form.repair_type" placeholder="请选择维修类型" style="width: 100%">
                <el-option label="故障维修" value="故障维修" />
                <el-option label="预防维修" value="预防维修" />
                <el-option label="改进维修" value="改进维修" />
                <el-option label="紧急维修" value="紧急维修" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="故障描述" prop="fault_description">
          <el-input 
            v-model="form.fault_description" 
            type="textarea" 
            :rows="3"
            placeholder="请详细描述故障情况"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维修日期" prop="repair_date">
              <el-date-picker
                v-model="form.repair_date"
                type="date"
                placeholder="选择维修日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维修人员" prop="repair_person">
              <el-input v-model="form.repair_person" placeholder="请输入维修人员" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="维修工时">
              <el-input-number 
                v-model="form.repair_duration" 
                :min="0" 
                :precision="1"
                placeholder="工时"
                style="width: 100%"
              />
              <span style="margin-left: 8px; color: #999;">小时</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="维修费用">
              <el-input-number 
                v-model="form.repair_cost" 
                :min="0" 
                :precision="2"
                placeholder="费用"
                style="width: 100%"
              />
              <span style="margin-left: 8px; color: #999;">元</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备件费用">
              <el-input-number 
                v-model="form.spare_parts_cost" 
                :min="0" 
                :precision="2"
                placeholder="费用"
                style="width: 100%"
              />
              <span style="margin-left: 8px; color: #999;">元</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="停机时间">
              <el-input-number 
                v-model="form.downtime_hours" 
                :min="0" 
                :precision="1"
                placeholder="停机时间"
                style="width: 100%"
              />
              <span style="margin-left: 8px; color: #999;">小时</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
                <el-option label="待维修" value="待维修" />
                <el-option label="维修中" value="维修中" />
                <el-option label="已完成" value="已完成" />
                <el-option label="已取消" value="已取消" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="维修内容">
          <el-input 
            v-model="form.repair_description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入维修内容"
          />
        </el-form-item>

        <el-form-item label="更换零件">
          <el-input 
            v-model="form.spare_parts" 
            type="textarea" 
            :rows="2"
            placeholder="请输入更换的零件信息"
          />
        </el-form-item>

        <el-form-item label="维修结果">
          <el-input 
            v-model="form.result" 
            type="textarea" 
            :rows="3"
            placeholder="请输入维修结果"
          />
        </el-form-item>

        <el-form-item label="故障原因分析">
          <el-input 
            v-model="form.fault_cause" 
            type="textarea" 
            :rows="2"
            placeholder="请分析故障原因"
          />
        </el-form-item>

        <el-form-item label="预防措施">
          <el-input 
            v-model="form.preventive_measures" 
            type="textarea" 
            :rows="2"
            placeholder="请输入预防措施"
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
      title="维修记录详情" 
      width="900px"
    >
      <div v-if="currentRecord">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="维修单号">{{ currentRecord.repair_code }}</el-descriptions-item>
          <el-descriptions-item label="维修类型">{{ currentRecord.repair_type }}</el-descriptions-item>
          <el-descriptions-item label="故障日期">{{ formatDate(currentRecord.fault_date) }}</el-descriptions-item>
          <el-descriptions-item label="维修日期">{{ formatDate(currentRecord.repair_date) }}</el-descriptions-item>
          <el-descriptions-item label="维修人员">{{ currentRecord.repair_person }}</el-descriptions-item>
          <el-descriptions-item label="维修工时">{{ currentRecord.repair_duration || '-' }}小时</el-descriptions-item>
          <el-descriptions-item label="维修费用">¥{{ currentRecord.repair_cost || 0 }}</el-descriptions-item>
          <el-descriptions-item label="备件费用">¥{{ currentRecord.spare_parts_cost || 0 }}</el-descriptions-item>
          <el-descriptions-item label="停机时间">{{ currentRecord.downtime_hours || '-' }}小时</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusColor(currentRecord.status)">
              {{ currentRecord.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="故障描述" :span="2">{{ currentRecord.fault_description }}</el-descriptions-item>
          <el-descriptions-item label="维修内容" :span="2">{{ currentRecord.repair_description || '-' }}</el-descriptions-item>
          <el-descriptions-item label="更换零件" :span="2">{{ currentRecord.spare_parts || '-' }}</el-descriptions-item>
          <el-descriptions-item label="维修结果" :span="2">{{ currentRecord.result || '-' }}</el-descriptions-item>
          <el-descriptions-item label="故障原因分析" :span="2">{{ currentRecord.fault_cause || '-' }}</el-descriptions-item>
          <el-descriptions-item label="预防措施" :span="2">{{ currentRecord.preventive_measures || '-' }}</el-descriptions-item>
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
  }
});

// 数据状态
const loading = ref(false);
const saveLoading = ref(false);
const repairList = ref([]);
const currentRecord = ref(null);

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 对话框状态
const dialogVisible = ref(false);
const detailDialogVisible = ref(false);
const dialogTitle = ref('添加维修记录');
const isEdit = ref(false);

// 表单引用
const formRef = ref(null);

// 表单数据
const form = reactive({
  id: null,
  equipment_id: props.equipmentId,
  fault_date: '',
  fault_description: '',
  repair_type: '',
  repair_date: '',
  repair_person: '',
  repair_duration: null,
  repair_cost: null,
  spare_parts_cost: null,
  repair_description: '',
  spare_parts: '',
  result: '',
  status: '待维修',
  downtime_hours: null,
  fault_cause: '',
  preventive_measures: '',
  notes: ''
});

// 表单验证规则
const rules = {
  fault_date: [{ required: true, message: '请选择故障日期', trigger: 'change' }],
  fault_description: [{ required: true, message: '请输入故障描述', trigger: 'blur' }],
  repair_type: [{ required: true, message: '请选择维修类型', trigger: 'change' }],
  repair_date: [{ required: true, message: '请选择维修日期', trigger: 'change' }],
  repair_person: [{ required: true, message: '请输入维修人员', trigger: 'blur' }]
};

// 获取维修记录列表
const fetchRepairRecords = async () => {
  loading.value = true;
  try {
    const response = await equipmentApi.getRepairRecords({
      equipment_id: props.equipmentId,
      page: currentPage.value,
      limit: pageSize.value
    });
    
    if (response.data.success) {
      repairList.value = response.data.data || [];
      total.value = response.data.pagination?.total || 0;
    } else {
      ElMessage.error(response.message || '获取维修记录失败');
    }
  } catch (error) {
    console.error('获取维修记录失败:', error);
    ElMessage.error('获取维修记录失败');
  } finally {
    loading.value = false;
  }
};

// 显示添加对话框
const showAddModal = () => {
  dialogTitle.value = '添加维修记录';
  isEdit.value = false;
  resetForm();
  dialogVisible.value = true;
};

// 重置表单
const resetForm = () => {
  Object.assign(form, {
    id: null,
    equipment_id: props.equipmentId,
    fault_date: '',
    fault_description: '',
    repair_type: '',
    repair_date: '',
    repair_person: '',
    repair_duration: null,
    repair_cost: null,
    spare_parts_cost: null,
    repair_description: '',
    spare_parts: '',
    result: '',
    status: '待维修',
    downtime_hours: null,
    fault_cause: '',
    preventive_measures: '',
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
        if (formData.fault_date) {
          formData.fault_date = formData.fault_date.toISOString().split('T')[0];
        }
        if (formData.repair_date) {
          formData.repair_date = formData.repair_date.toISOString().split('T')[0];
        }
        
        if (isEdit.value) {
          // TODO: 添加更新API
          ElMessage.info('更新功能开发中');
        } else {
          await equipmentApi.createRepairRecord(formData);
          ElMessage.success('维修记录创建成功');
        }
        
        dialogVisible.value = false;
        fetchRepairRecords();
      } catch (error) {
        console.error('保存维修记录失败:', error);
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
    `确认删除维修记录"${row.repair_code}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      // TODO: 添加删除API
      ElMessage.info('删除功能开发中');
    } catch (error) {
      console.error('删除维修记录失败:', error);
      ElMessage.error('删除失败');
    }
  });
};

// 刷新数据
const refreshData = () => {
  fetchRepairRecords();
};

// 分页相关
const handleSizeChange = (size) => {
  pageSize.value = size;
  fetchRepairRecords();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  fetchRepairRecords();
};

// 获取维修类型颜色
const getRepairTypeColor = (type) => {
  const colors = {
    '故障维修': 'danger',
    '预防维修': 'success',
    '改进维修': 'warning',
    '紧急维修': 'danger'
  };
  return colors[type] || '';
};

// 获取状态颜色
const getStatusColor = (status) => {
  const colors = {
    '待维修': 'warning',
    '维修中': '',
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
  fetchRepairRecords();
});
</script>

<style scoped>
.repair-records {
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