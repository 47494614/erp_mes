<template>
  <el-dialog
    v-model="dialogVisible"
    title="保养记录"
    width="600px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="保养类型" prop="maintenance_type">
        <el-select v-model="form.maintenance_type" placeholder="请选择保养类型" style="width: 100%">
          <el-option label="日常保养" value="日常保养" />
          <el-option label="定期保养" value="定期保养" />
          <el-option label="故障维修" value="故障维修" />
          <el-option label="大修" value="大修" />
        </el-select>
      </el-form-item>

      <el-form-item label="保养日期" prop="maintenance_date">
        <el-date-picker
          v-model="form.maintenance_date"
          type="date"
          placeholder="选择保养日期"
          style="width: 100%"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开始时间" prop="start_time">
            <el-time-picker
              v-model="form.start_time"
              placeholder="选择开始时间"
              style="width: 100%"
              format="HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间" prop="end_time">
            <el-time-picker
              v-model="form.end_time"
              placeholder="选择结束时间"
              style="width: 100%"
              format="HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="保养时长" prop="duration_hours">
        <el-input-number
          v-model="form.duration_hours"
          :precision="2"
          :step="0.5"
          :min="0"
          style="width: 200px"
        />
        <span style="margin-left: 8px; color: #909399;">小时</span>
      </el-form-item>

      <el-form-item label="保养人员" prop="maintenance_person">
        <el-input v-model="form.maintenance_person" placeholder="请输入保养人员姓名" />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="保养费用" prop="cost">
            <el-input-number
              v-model="form.cost"
              :precision="2"
              :step="0.01"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="下次保养" prop="next_maintenance_date">
            <el-date-picker
              v-model="form.next_maintenance_date"
              type="date"
              placeholder="选择下次保养日期"
              style="width: 100%"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="保养内容" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入保养内容描述"
        />
      </el-form-item>

      <el-form-item label="保养结果" prop="result">
        <el-input
          v-model="form.result"
          type="textarea"
          :rows="2"
          placeholder="请输入保养结果说明"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
          <el-option label="计划中" value="计划中" />
          <el-option label="进行中" value="进行中" />
          <el-option label="已完成" value="已完成" />
          <el-option label="已取消" value="已取消" />
        </el-select>
      </el-form-item>

      <el-form-item label="备注" prop="notes">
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
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { equipmentApi } from '@/api/equipment'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  equipmentId: {
    type: Number,
    required: true
  },
  maintenance: {
    type: Object,
    default: null
  },
  isEdit: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'success'])

// 响应式数据
const formRef = ref()
const submitting = ref(false)

// 表单数据
const form = reactive({
  equipment_id: props.equipmentId,
  maintenance_type: '',
  maintenance_date: '',
  start_time: '',
  end_time: '',
  duration_hours: null,
  maintenance_person: '',
  cost: 0,
  description: '',
  result: '',
  next_maintenance_date: '',
  status: '计划中',
  notes: ''
})

// 表单验证规则
const rules = {
  maintenance_type: [
    { required: true, message: '请选择保养类型', trigger: 'change' }
  ],
  maintenance_date: [
    { required: true, message: '请选择保养日期', trigger: 'change' }
  ],
  maintenance_person: [
    { required: true, message: '请输入保养人员', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 计算属性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})
// 重置表单
const resetForm = () => {
  Object.assign(form, {
    equipment_id: props.equipmentId,
    maintenance_type: '',
    maintenance_date: '',
    start_time: '',
    end_time: '',
    duration_hours: null,
    maintenance_person: '',
    cost: 0,
    description: '',
    result: '',
    next_maintenance_date: '',
    status: '计划中',
    notes: ''
  })
}
// 监听保养数据变化
watch(() => props.maintenance, (newVal) => {
  if (newVal && props.isEdit) {
    Object.assign(form, newVal)
  } else {
    resetForm()
  }
}, { immediate: true })



// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    submitting.value = true
    
    const response = await equipmentApi.createMaintenanceRecord(form)
    
    if (response.data.success) {
      ElMessage.success('保养记录创建成功')
      emit('success')
    } else {
      ElMessage.error(response.message || '创建失败')
    }
  } catch (error) {
    if (error.message) {
      ElMessage.error(error.message)
    }
  } finally {
    submitting.value = false
  }
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>