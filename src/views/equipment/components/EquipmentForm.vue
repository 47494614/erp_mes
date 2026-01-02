<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑设备' : '新增设备'"
    width="800px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      label-position="right"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="设备名称" prop="equipment_name">
            <el-input v-model="form.equipment_name" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备类型" prop="equipment_type">
            <el-select v-model="form.equipment_type" placeholder="请选择设备类型" style="width: 100%">
              <el-option label="生产设备" value="生产设备" />
              <el-option label="辅助设备" value="辅助设备" />
              <el-option label="检测设备" value="检测设备" />
              <el-option label="运输设备" value="运输设备" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="设备型号" prop="model">
            <el-input v-model="form.model" placeholder="请输入设备型号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="制造商" prop="manufacturer">
            <el-input v-model="form.manufacturer" placeholder="请输入制造商" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="序列号" prop="serial_number">
            <el-input v-model="form.serial_number" placeholder="请输入序列号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备状态" prop="status">
            <el-select v-model="form.status" placeholder="请选择设备状态" style="width: 100%">
              <el-option label="正常" value="正常" />
              <el-option label="运行" value="运行" />
              <el-option label="停机" value="停机" />
              <el-option label="维修" value="维修" />
              <el-option label="故障" value="故障" />
              <el-option label="报废" value="报废" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="采购日期" prop="purchase_date">
            <el-date-picker
              v-model="form.purchase_date"
              type="date"
              placeholder="选择采购日期"
              style="width: 100%"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="安装日期" prop="install_date">
            <el-date-picker
              v-model="form.install_date"
              type="date"
              placeholder="选择安装日期"
              style="width: 100%"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属部门" prop="department_id">
            <el-select v-model="form.department_id" placeholder="请选择部门" style="width: 100%">
              <el-option
                v-for="item in departmentOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备尺寸" prop="dimensions">
            <el-input v-model="form.dimensions" placeholder="请输入设备尺寸(长x宽x高)" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="存放位置" prop="dimensions">
        <el-input v-model="form.location_name" placeholder="请输入存放位置" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="责任人" prop="responsible_person">
            <el-input v-model="form.responsible_person" placeholder="请输入责任人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备产能" prop="capacity">
            <el-input-number
              v-model="form.capacity"
              :precision="2"
              :step="0.1"
              :min="0"
              style="width: 70%"
            />
            <el-select v-model="form.unit" placeholder="单位" style="width: 28%; margin-left: 2%">
              <el-option label="个/小时" value="个/小时" />
              <el-option label="公斤/小时" value="公斤/小时" />
              <el-option label="米/小时" value="米/小时" />
              <el-option label="升/小时" value="升/小时" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="功率(kW)" prop="power">
            <el-input-number
              v-model="form.power"
              :precision="2"
              :step="0.1"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="重量(kg)" prop="weight">
            <el-input-number
              v-model="form.weight"
              :precision="2"
              :step="0.1"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="使用年限" prop="useful_life_years">
            <el-input-number
              v-model="form.useful_life_years"
              :min="1"
              :max="50"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="采购成本" prop="purchase_cost">
            <el-input-number
              v-model="form.purchase_cost"
              :precision="2"
              :step="0.01"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当前价值" prop="current_value">
            <el-input-number
              v-model="form.current_value"
              :precision="2"
              :step="0.01"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="保养周期" prop="maintenance_cycle">
            <el-input-number
              v-model="form.maintenance_cycle"
              :min="1"
              style="width: 100%"
            />
            <span style="margin-left: 8px; color: #909399;">天</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上次保养" prop="last_maintenance_date">
            <el-date-picker
              v-model="form.last_maintenance_date"
              type="date"
              placeholder="选择上次保养日期"
              style="width: 100%"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>

      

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
import { api } from '@/services/api'
import { handleTree } from '@/utils/tree'
import { formatDate} from '@/utils/formatters';


const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  equipment: {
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
const departmentOptions = ref([])


// 表单数据
const form = reactive({
  equipment_name: '',
  equipment_type: '',
  model: '',
  manufacturer: '',
  serial_number: '',
  purchase_date: '',
  install_date: '',
  department_id: null,
  location_name: '',
  responsible_person: '',
  status: '正常',
  capacity: null,
  unit: '',
  power: null,
  weight: null,
  dimensions: '',
  purchase_cost: null,
  current_value: null,
  useful_life_years: null,
  maintenance_cycle: null,
  last_maintenance_date: '',
  next_maintenance_date: '',
  notes: ''
})

// 表单验证规则
const rules = {
  equipment_name: [
    { required: true, message: '请输入设备名称', trigger: 'blur' }
  ],
  equipment_type: [
    { required: true, message: '请选择设备类型', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择设备状态', trigger: 'change' }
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
    equipment_name: '',
    equipment_type: '',
    model: '',
    manufacturer: '',
    serial_number: '',
    purchase_date: '',
    install_date: '',
    department_id: null,
    location_name: '',
    responsible_person: '',
    status: '正常',
    capacity: null,
    unit: '',
    power: null,
    weight: null,
    dimensions: '',
    purchase_cost: null,
    current_value: null,
    useful_life_years: null,
    maintenance_cycle: null,
    last_maintenance_date: '',
    next_maintenance_date: '',
    notes: ''
  })
}
// 监听设备数据变化
watch(() => props.equipment, (newVal) => {
  if (newVal && props.isEdit) {
    Object.assign(form, newVal)
  } else {
    resetForm()
  }
}, { immediate: true })

// 监听对话框显示状态
watch(dialogVisible, (val) => {
  if (val) {
    getDepartmentOptions()
  }
})

// 获取部门选项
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





// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    submitting.value = true
    
    let response
    if (props.isEdit) {
      form.purchase_date = formatDate(form.purchase_date);
      form.install_date = formatDate(form.install_date);
      form.last_maintenance_date = formatDate(form.last_maintenance_date);
      response = await equipmentApi.updateEquipment(props.equipment.id, form)
    } else {
     
      response = await equipmentApi.createEquipment(form)
    }
    
    if (response.data.success) {
      ElMessage.success(props.isEdit ? '更新成功' : '创建成功')
      emit('success')
    } else {
      ElMessage.error(response.message || response.data.message || '操作失败')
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