<template>
  <el-dialog
    v-model="dialogVisible"
    title="维修记录"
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
      <el-form-item label="故障时间" prop="fault_date">
        <el-date-picker
          v-model="form.fault_date"
          type="datetime"
          placeholder="选择故障时间"
          style="width: 100%"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="故障描述" prop="fault_description">
        <el-input
          v-model="form.fault_description"
          type="textarea"
          :rows="3"
          placeholder="请详细描述故障情况"
        />
      </el-form-item>

      <el-form-item label="维修类型" prop="repair_type">
        <el-select v-model="form.repair_type" placeholder="请选择维修类型" style="width: 100%">
          <el-option label="紧急维修" value="紧急维修" />
          <el-option label="计划维修" value="计划维修" />
          <el-option label="外委维修" value="外委维修" />
        </el-select>
      </el-form-item>

      <el-form-item label="维修人员" prop="repair_person">
        <el-input v-model="form.repair_person" placeholder="请输入维修人员姓名" />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="维修时间" prop="repair_date">
            <el-date-picker
              v-model="form.repair_date"
              type="datetime"
              placeholder="选择维修时间"
              style="width: 100%"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维修时长" prop="repair_duration">
            <el-input-number
              v-model="form.repair_duration"
              :precision="2"
              :step="0.5"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="维修费用" prop="repair_cost">
            <el-input-number
              v-model="form.repair_cost"
              :precision="2"
              :step="0.01"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备件费用" prop="spare_parts_cost">
            <el-input-number
              v-model="form.spare_parts_cost"
              :precision="2"
              :step="0.01"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="停机时间" prop="downtime_hours">
        <el-input-number
          v-model="form.downtime_hours"
          :precision="2"
          :step="0.5"
          :min="0"
          style="width: 200px"
        />
        <span style="margin-left: 8px; color: #909399;">小时</span>
      </el-form-item>

      <el-form-item label="维修过程" prop="repair_description">
        <el-input
          v-model="form.repair_description"
          type="textarea"
          :rows="3"
          placeholder="请描述维修过程"
        />
      </el-form-item>

      <el-form-item label="维修结果" prop="result">
        <el-input
          v-model="form.result"
          type="textarea"
          :rows="2"
          placeholder="请描述维修结果"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
          <el-option label="待维修" value="待维修" />
          <el-option label="维修中" value="维修中" />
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
  repair: {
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
  fault_date: '',
  fault_description: '',
  repair_type: '',
  repair_person: '',
  repair_date: '',
  repair_duration: null,
  repair_cost: 0,
  spare_parts_cost: 0,
  repair_description: '',
  result: '',
  status: '待维修',
  downtime_hours: null,
  notes: ''
})

// 表单验证规则
const rules = {
  fault_date: [
    { required: true, message: '请选择故障时间', trigger: 'change' }
  ],
  fault_description: [
    { required: true, message: '请输入故障描述', trigger: 'blur' }
  ],
  repair_type: [
    { required: true, message: '请选择维修类型', trigger: 'change' }
  ],
  repair_person: [
    { required: true, message: '请输入维修人员', trigger: 'blur' }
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
    fault_date: '',
    fault_description: '',
    repair_type: '',
    repair_person: '',
    repair_date: '',
    repair_duration: null,
    repair_cost: 0,
    spare_parts_cost: 0,
    repair_description: '',
    result: '',
    status: '待维修',
    downtime_hours: null,
    notes: ''
  })
}
// 监听维修数据变化
watch(() => props.repair, (newVal) => {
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
    
    const response = await equipmentApi.createRepairRecord(form)
    
    if (response.data.success) {
      ElMessage.success('维修记录创建成功')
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