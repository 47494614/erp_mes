<template>
  <el-dialog
    v-model="dialogVisible"
    title="运行日志"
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
      <el-form-item label="记录日期" prop="log_date">
        <el-date-picker
          v-model="form.log_date"
          type="date"
          placeholder="选择记录日期"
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

      <el-form-item label="运行时间" prop="runtime_hours">
        <el-input-number
          v-model="form.runtime_hours"
          :precision="2"
          :step="0.5"
          :min="0"
          style="width: 200px"
        />
        <span style="margin-left: 8px; color: #909399;">小时</span>
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产量" prop="output_quantity">
            <el-input-number
              v-model="form.output_quantity"
              :precision="2"
              :step="1"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="操作员" prop="operator">
            <el-input v-model="form.operator" placeholder="请输入操作员姓名" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="运行状态" prop="status">
        <el-select v-model="form.status" placeholder="请选择运行状态" style="width: 100%">
          <el-option label="正常" value="正常" />
          <el-option label="异常" value="异常" />
          <el-option label="停机" value="停机" />
        </el-select>
      </el-form-item>

      <el-form-item label="备注" prop="notes">
        <el-input
          v-model="form.notes"
          type="textarea"
          :rows="3"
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
  runtimeLog: {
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
  log_date: '',
  start_time: '',
  end_time: '',
  runtime_hours: 0,
  output_quantity: 0,
  operator: '',
  status: '正常',
  notes: ''
})

// 表单验证规则
const rules = {
  log_date: [
    { required: true, message: '请选择记录日期', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择运行状态', trigger: 'change' }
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
    log_date: '',
    start_time: '',
    end_time: '',
    runtime_hours: 0,
    output_quantity: 0,
    operator: '',
    status: '正常',
    notes: ''
  })
}
// 监听运行日志数据变化
watch(() => props.runtimeLog, (newVal) => {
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
    
    const response = await equipmentApi.createRuntimeLog(form)
    
    if (response.data.success) {
      ElMessage.success('运行日志记录成功')
      emit('success')
    } else {
      ElMessage.error(response.message || '记录失败')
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