<template>
  <div class="traceability-detail">
    <el-tabs v-model="activeTab" type="border-card">
      <!-- 基本信息 -->
      <el-tab-pane label="基本信息" name="basic">
        <el-form
          ref="basicFormRef"
          :model="basicForm"
          :rules="basicRules"
          label-width="120px"
          :disabled="viewMode"
        >
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="产品编码" prop="productCode">
                <el-input v-model="basicForm.productCode" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="产品名称" prop="productName">
                <el-input v-model="basicForm.productName" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="批次号" prop="batchNumber">
                <el-input v-model="basicForm.batchNumber" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="生产日期" prop="productionDate">
                <el-date-picker
                  v-model="basicForm.productionDate"
                  type="date"
                  placeholder="选择生产日期"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="数量" prop="quantity">
                <el-input-number v-model="basicForm.quantity" :min="0" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="单位" prop="unit">
                <el-select v-model="basicForm.unit" style="width: 100%">
                  <el-option label="件" value="件" />
                  <el-option label="千克" value="千克" />
                  <el-option label="米" value="米" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="供应商" prop="supplier">
                <el-select v-model="basicForm.supplier" style="width: 100%">
                  <el-option
                    v-for="supplier in supplierOptions"
                    :key="supplier.id"
                    :label="supplier.name"
                    :value="supplier.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态" prop="status">
                <el-select v-model="basicForm.status" style="width: 100%">
                  <el-option label="在产" value="in_production" />
                  <el-option label="完成" value="completed" />
                  <el-option label="已出库" value="shipped" />
                  <el-option label="已售出" value="sold" />
                  <el-option label="异常" value="exception" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="备注" prop="remarks">
                <el-input
                  v-model="basicForm.remarks"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入备注信息"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-tab-pane>
      
      <!-- 工序记录 -->
      <el-tab-pane label="工序记录" name="process">
        <div class="tab-actions" v-if="!viewMode">
          <el-button type="primary" @click="addProcessRecord">
            <el-icon><Plus /></el-icon>新增工序
          </el-button>
        </div>
        <el-table :data="processRecords" border stripe>
          <el-table-column prop="processName" label="工序名称" width="150" />
          <el-table-column prop="operator" label="操作员" width="120" />
          <el-table-column prop="startTime" label="开始时间" width="160">
            <template #default="{ row }">
              {{ formatDateTime(row.startTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="endTime" label="结束时间" width="160">
            <template #default="{ row }">
              {{ formatDateTime(row.endTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="持续时间(分钟)" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getProcessStatusType(row.status)">
                {{ getProcessStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" v-if="!viewMode">
            <template #default="{ row, $index }">
              <el-button size="small" @click="editProcessRecord(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteProcessRecord($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      
      <!-- 物料记录 -->
      <el-tab-pane label="物料记录" name="material">
        <div class="tab-actions" v-if="!viewMode">
          <el-button type="primary" @click="addMaterialRecord">
            <el-icon><Plus /></el-icon>新增物料
          </el-button>
        </div>
        <el-table :data="materialRecords" border stripe>
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" width="150" />
          <el-table-column prop="batchNumber" label="批次号" width="120" />
          <el-table-column prop="quantity" label="数量" width="100" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="supplierName" label="供应商" width="150" />
          <el-table-column prop="usageTime" label="使用时间" width="160">
            <template #default="{ row }">
              {{ formatDateTime(row.usageTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" v-if="!viewMode">
            <template #default="{ row, $index }">
              <el-button size="small" @click="editMaterialRecord(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteMaterialRecord($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      
      <!-- 质检记录 -->
      <el-tab-pane label="质检记录" name="quality">
        <div class="tab-actions" v-if="!viewMode">
          <el-button type="primary" @click="addQualityRecord">
            <el-icon><Plus /></el-icon>新增质检
          </el-button>
        </div>
        <el-table :data="qualityRecords" border stripe>
          <el-table-column prop="checkPoint" label="检验点" width="120" />
          <el-table-column prop="inspector" label="检验员" width="120" />
          <el-table-column prop="checkTime" label="检验时间" width="160">
            <template #default="{ row }">
              {{ formatDateTime(row.checkTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="result" label="检验结果" width="100">
            <template #default="{ row }">
              <el-tag :type="row.result === 'pass' ? 'success' : 'danger'">
                {{ row.result === 'pass' ? '合格' : '不合格' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getQualityStatusType(row.status)">
                {{ getQualityStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" v-if="!viewMode">
            <template #default="{ row, $index }">
              <el-button size="small" @click="editQualityRecord(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteQualityRecord($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      
      <!-- 追溯图谱 -->
      <el-tab-pane label="追溯图谱" name="graph">
        <div class="graph-actions">
          <el-button @click="refreshGraph">刷新</el-button>
          <el-button @click="exportGraph">导出</el-button>
        </div>
        <div ref="graphRef" class="graph-container"></div>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 底部操作按钮 -->
    <div class="dialog-footer" v-if="!viewMode">
      <el-button @click="$emit('close')">取消</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </div>
    
    <!-- 工序记录对话框 -->
    <el-dialog
      v-model="processDialogVisible"
      :title="processDialogTitle"
      width="600px"
    >
      <el-form
        ref="processFormRef"
        :model="processForm"
        :rules="processRules"
        label-width="100px"
      >
        <el-form-item label="工序名称" prop="processName">
          <el-input v-model="processForm.processName" placeholder="请输入工序名称" />
        </el-form-item>
        <el-form-item label="操作员" prop="operator">
          <el-input v-model="processForm.operator" placeholder="请输入操作员姓名" />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="processForm.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="processForm.endTime"
            type="datetime"
            placeholder="请选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="processForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="待处理" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="失败" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="processForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="processDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProcessRecord">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 物料记录对话框 -->
    <el-dialog
      v-model="materialDialogVisible"
      :title="materialDialogTitle"
      width="600px"
    >
      <el-form
        ref="materialFormRef"
        :model="materialForm"
        :rules="materialRules"
        label-width="100px"
      >
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="materialForm.materialCode" placeholder="请输入物料编码" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="materialForm.materialName" placeholder="请输入物料名称" />
        </el-form-item>
        <el-form-item label="批次号" prop="batchNumber">
          <el-input v-model="materialForm.batchNumber" placeholder="请输入批次号" />
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input-number 
            v-model="materialForm.quantity" 
            placeholder="请输入数量" 
            style="width: 100%" 
            :min="0" 
          />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-select v-model="materialForm.unit" placeholder="请选择单位" style="width: 100%">
            <el-option label="个" value="个" />
            <el-option label="件" value="件" />
            <el-option label="箱" value="箱" />
            <el-option label="千克" value="千克" />
            <el-option label="克" value="克" />
            <el-option label="升" value="升" />
            <el-option label="毫升" value="毫升" />
            <el-option label="米" value="米" />
            <el-option label="厘米" value="厘米" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商" prop="supplierName">
          <el-input v-model="materialForm.supplierName" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="使用时间" prop="usageTime">
          <el-date-picker
            v-model="materialForm.usageTime"
            type="datetime"
            placeholder="请选择使用时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="materialDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveMaterialRecord">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 质检记录对话框 -->
    <el-dialog
      v-model="qualityDialogVisible"
      :title="qualityDialogTitle"
      width="600px"
    >
      <el-form
        :model="qualityForm"
        :rules="qualityRules"
        ref="qualityFormRef"
        label-width="100px"
      >
        <el-form-item label="检验点" prop="checkPoint">
          <el-input v-model="qualityForm.checkPoint" />
        </el-form-item>
        <el-form-item label="检验员" prop="inspector">
          <el-input v-model="qualityForm.inspector" placeholder="请输入检验员姓名" />
        </el-form-item>
        <el-form-item label="检验时间" prop="checkTime">
          <el-date-picker
            v-model="qualityForm.checkTime"
            type="datetime"
            placeholder="请选择检验时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="检验结果" prop="result">
          <el-radio-group v-model="qualityForm.result">
            <el-radio value="pass">通过</el-radio>
            <el-radio value="fail">不通过</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="qualityForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="待检验" value="pending" />
            <el-option label="检验中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="异常" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="qualityForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="qualityDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveQualityRecord">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { createTraceability, updateTraceability } from '@/api/quality/traceability'

// Props
const props = defineProps({
  record: {
    type: Object,
    default: () => null
  },
  viewMode: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['refresh', 'close'])

// Tabs
const activeTab = ref('basic')

// 表单引用
const basicFormRef = ref()
const processFormRef = ref()
const materialFormRef = ref()
const qualityFormRef = ref()

// 基本信息表单
const basicForm = reactive({
  id: undefined,
  productCode: '',
  productName: '',
  batchNumber: '',
  productionDate: '',
  quantity: 0,
  unit: '件',
  supplier: '',
  status: 'in_production',
  remarks: ''
})

// 表单验证规则
const basicRules = {
  productCode: [
    { required: true, message: '请输入产品编码', trigger: 'blur' }
  ],
  productName: [
    { required: true, message: '请输入产品名称', trigger: 'blur' }
  ],
  batchNumber: [
    { required: true, message: '请输入批次号', trigger: 'blur' }
  ],
  productionDate: [
    { required: true, message: '请选择生产日期', trigger: 'change' }
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: 'blur' }
  ],
  unit: [
    { required: true, message: '请选择单位', trigger: 'change' }
  ]
}

const processRules = {
  processName: [
    { required: true, message: '请输入工序名称', trigger: 'blur' }
  ],
  operator: [
    { required: true, message: '请输入操作员姓名', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

const materialRules = {
  materialCode: [
    { required: true, message: '请输入物料编码', trigger: 'blur' }
  ],
  materialName: [
    { required: true, message: '请输入物料名称', trigger: 'blur' }
  ],
  batchNumber: [
    { required: true, message: '请输入批次号', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: 'blur' }
  ],
  unit: [
    { required: true, message: '请选择单位', trigger: 'change' }
  ],
  usageTime: [
    { required: true, message: '请选择使用时间', trigger: 'change' }
  ]
}

const qualityRules = {
  checkPoint: [
    { required: true, message: '请输入检验点', trigger: 'blur' }
  ],
  inspector: [
    { required: true, message: '请输入检验员姓名', trigger: 'blur' }
  ],
  checkTime: [
    { required: true, message: '请选择检验时间', trigger: 'change' }
  ],
  result: [
    { required: true, message: '请选择检验结果', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 供应商选项
const supplierOptions = ref([
  { id: 1, name: '供应商A' },
  { id: 2, name: '供应商B' },
  { id: 3, name: '供应商C' }
])

// 工序记录
const processRecords = ref([])

// 物料记录
const materialRecords = ref([])

// 质检记录
const qualityRecords = ref([])

// 工序对话框
const processDialogVisible = ref(false)
const processDialogTitle = ref('')
const processEditingIndex = ref(-1)
const processForm = reactive({
  id: undefined,
  processName: '',
  operator: '',
  startTime: '',
  endTime: '',
  status: 'pending',
  remarks: ''
})

// 物料对话框
const materialDialogVisible = ref(false)
const materialDialogTitle = ref('')
const materialEditingIndex = ref(-1)
const materialForm = reactive({
  id: undefined,
  materialCode: '',
  materialName: '',
  batchNumber: '',
  quantity: 0,
  unit: '',
  supplierName: '',
  usageTime: ''
})

// 质检对话框
const qualityDialogVisible = ref(false)
const qualityDialogTitle = ref('')
const qualityEditingIndex = ref(-1)
const qualityForm = reactive({
  id: undefined,
  checkPoint: '',
  inspector: '',
  checkTime: '',
  result: 'pass',
  status: 'completed',
  remarks: ''
})

// 追溯图谱
const graphRef = ref(null)
let graphChart = null

// 生命周期钩子
onMounted(() => {
  initData()
  initGraph()
})

onBeforeUnmount(() => {
  if (graphChart) {
    graphChart.dispose()
  }
})

// 初始化数据
const initData = () => {
  if (props.record) {
    // 填充基本表单数据
    Object.assign(basicForm, {
      ...props.record,
      productionDate: props.record.productionDate ? dayjs(props.record.productionDate).toDate() : null
    })
    
    // 初始化记录数据
    processRecords.value = (props.record.processRecords || []).map(record => ({
      ...record,
      startTime: record.startTime ? dayjs(record.startTime).toDate() : null,
      endTime: record.endTime ? dayjs(record.endTime).toDate() : null
    }))
    
    materialRecords.value = (props.record.materialRecords || []).map(record => ({
      ...record,
      usageTime: record.usageTime ? dayjs(record.usageTime).toDate() : null
    }))
    
    qualityRecords.value = (props.record.qualityRecords || []).map(record => ({
      ...record,
      checkTime: record.checkTime ? dayjs(record.checkTime).toDate() : null
    }))
  } else {
    // 新增模式下的默认值
    Object.assign(basicForm, {
      productCode: '',
      productName: '',
      batchNumber: '',
      productionDate: null,
      quantity: 0,
      unit: '件',
      supplier: '',
      status: 'in_production',
      remarks: ''
    });
    
    // 清空记录数据
    processRecords.value = [];
    materialRecords.value = [];
    qualityRecords.value = [];
  }
}

// 初始化追溯图谱
const initGraph = async () => {
  await nextTick()
  if (graphRef.value) {
    if (graphChart) {
      graphChart.dispose()
    }
    
    graphChart = echarts.init(graphRef.value)
    renderGraph()
  }
}

// 渲染追溯图谱
const renderGraph = () => {
  if (!graphChart) return
  
  const option = {
    title: {
      text: '产品追溯图谱',
      left: 'center'
    },
    tooltip: {},
    legend: {
      top: 'bottom'
    },
    series: [{
      type: 'graph',
      layout: 'force',
      animation: false,
      label: {
        position: 'right',
        formatter: '{b}'
      },
      draggable: true,
      roam: true,
      focusNodeAdjacency: true,
      edgeSymbol: ['circle', 'arrow'],
      edgeSymbolSize: [4, 10],
      data: [{
        name: '原材料',
        symbolSize: 50,
        itemStyle: {
          color: '#91cc75'
        }
      }, {
        name: '加工',
        symbolSize: 50,
        itemStyle: {
          color: '#fac858'
        }
      }, {
        name: '质检',
        symbolSize: 50,
        itemStyle: {
          color: '#ee6666'
        }
      }, {
        name: '包装',
        symbolSize: 50,
        itemStyle: {
          color: '#5470c6'
        }
      }, {
        name: '成品',
        symbolSize: 60,
        itemStyle: {
          color: '#73c0de'
        }
      }],
      links: [{
        source: '原材料',
        target: '加工'
      }, {
        source: '加工',
        target: '质检'
      }, {
        source: '质检',
        target: '包装'
      }, {
        source: '包装',
        target: '成品'
      }],
      lineStyle: {
        color: 'source',
        curveness: 0
      },
      force: {
        repulsion: 100,
        gravity: 0.1,
        edgeLength: 200,
        layoutAnimation: true
      }
    }]
  }
  
  graphChart.setOption(option)
}

// 刷新图谱
const refreshGraph = () => {
  renderGraph()
  ElMessage.success('图谱已刷新')
}

// 导出图谱
const exportGraph = () => {
  ElMessage.info('导出功能开发中')
}

// 工序记录操作
const addProcessRecord = () => {
  processDialogTitle.value = '新增工序记录'
  processEditingIndex.value = -1
  resetProcessForm()
  processDialogVisible.value = true
}

const editProcessRecord = (row) => {
  processDialogTitle.value = '编辑工序记录'
  processEditingIndex.value = processRecords.value.indexOf(row)
  Object.assign(processForm, row)
  processDialogVisible.value = true
}

const deleteProcessRecord = (index) => {
  processRecords.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const saveProcessRecord = async () => {
  const valid = await processFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  if (processEditingIndex.value === -1) {
    // 新增
    processRecords.value.push({ ...processForm })
    ElMessage.success('新增成功')
  } else {
    // 编辑
    processRecords.value[processEditingIndex.value] = { ...processForm }
    ElMessage.success('更新成功')
  }
  
  processDialogVisible.value = false
}

const resetProcessForm = () => {
  Object.keys(processForm).forEach(key => {
    if (key === 'status') {
      processForm[key] = 'pending'
    } else if (key === 'quantity' || key === 'duration') {
      processForm[key] = 0
    } else if (key === 'startTime' || key === 'endTime') {
      processForm[key] = null
    } else {
      processForm[key] = ''
    }
  })
}

// 物料记录操作
const addMaterialRecord = () => {
  materialDialogTitle.value = '新增物料记录'
  materialEditingIndex.value = -1
  resetMaterialForm()
  materialDialogVisible.value = true
}

const editMaterialRecord = (row) => {
  materialDialogTitle.value = '编辑物料记录'
  materialEditingIndex.value = materialRecords.value.indexOf(row)
  Object.assign(materialForm, row)
  materialDialogVisible.value = true
}

const deleteMaterialRecord = (index) => {
  materialRecords.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const saveMaterialRecord = async () => {
  const valid = await materialFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  if (materialEditingIndex.value === -1) {
    // 新增
    materialRecords.value.push({ ...materialForm })
    ElMessage.success('新增成功')
  } else {
    // 编辑
    materialRecords.value[materialEditingIndex.value] = { ...materialForm }
    ElMessage.success('更新成功')
  }
  
  materialDialogVisible.value = false
}

const resetMaterialForm = () => {
  Object.keys(materialForm).forEach(key => {
    if (key === 'quantity') {
      materialForm[key] = 0
    } else if (key === 'usageTime') {
      materialForm[key] = null
    } else {
      materialForm[key] = ''
    }
  })
}

// 质检记录操作
const addQualityRecord = () => {
  qualityDialogTitle.value = '新增质检记录'
  qualityEditingIndex.value = -1
  resetQualityForm()
  qualityDialogVisible.value = true
}

const editQualityRecord = (row) => {
  qualityDialogTitle.value = '编辑质检记录'
  qualityEditingIndex.value = qualityRecords.value.indexOf(row)
  Object.assign(qualityForm, row)
  qualityDialogVisible.value = true
}

const deleteQualityRecord = (index) => {
  qualityRecords.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const saveQualityRecord = async () => {
  const valid = await qualityFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  if (qualityEditingIndex.value === -1) {
    // 新增
    qualityRecords.value.push({ ...qualityForm })
    ElMessage.success('新增成功')
  } else {
    // 编辑
    qualityRecords.value[qualityEditingIndex.value] = { ...qualityForm }
    ElMessage.success('更新成功')
  }
  
  qualityDialogVisible.value = false
}

const resetQualityForm = () => {
  Object.keys(qualityForm).forEach(key => {
    if (key === 'result') {
      qualityForm[key] = 'pass'
    } else if (key === 'status') {
      qualityForm[key] = 'completed'
    } else if (key === 'checkTime') {
      qualityForm[key] = null
    } else {
      qualityForm[key] = ''
    }
  })
}

// 保存基本信息
const saveBasicInfo = async () => {
  try {
    const valid = await basicFormRef.value.validate()
    return valid
  } catch (error) {
    return false
  }
}

// 保存所有数据
const save = async () => {
  const valid = await saveBasicInfo()
  if (!valid) {
    ElMessage.warning('请正确填写基本信息')
    return
  }
  
  try {
    // 准备要提交的数据
    const submitData = {
      ...basicForm,
      productionDate: basicForm.productionDate ? dayjs(basicForm.productionDate).format('YYYY-MM-DD') : null,
      processRecords: processRecords.value.map(record => ({
        ...record,
        startTime: record.startTime ? dayjs(record.startTime).format('YYYY-MM-DD HH:mm:ss') : null,
        endTime: record.endTime ? dayjs(record.endTime).format('YYYY-MM-DD HH:mm:ss') : null
      })),
      materialRecords: materialRecords.value.map(record => ({
        ...record,
        usageTime: record.usageTime ? dayjs(record.usageTime).format('YYYY-MM-DD HH:mm:ss') : null
      })),
      qualityRecords: qualityRecords.value.map(record => ({
        ...record,
        checkTime: record.checkTime ? dayjs(record.checkTime).format('YYYY-MM-DD HH:mm:ss') : null
      }))
    }
    
    // 如果是新增模式且没有ID，则调用创建接口
    if (!props.record || !props.record.id) {
      const response = await createTraceability(submitData)
      ElMessage.success(response.message || '创建追溯记录成功')
    } else {
      // 如果是编辑模式，则调用更新接口
      const response = await updateTraceability(props.record.id, submitData)
      ElMessage.success(response.message || '更新追溯记录成功')
    }
    
    emit('refresh')
    emit('close')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败: ' + (error.response?.data?.message || error.message || '未知错误'))
  }
}

// 取消操作
const cancel = () => {
  emit('close')
}

// 工具函数
const formatDateTime = (datetime) => {
  return datetime ? dayjs(datetime).format('YYYY-MM-DD HH:mm:ss') : ''
}

const getProcessStatusType = (status) => {
  const map = {
    'pending': 'info',
    'in_progress': 'primary',
    'completed': 'success',
    'failed': 'danger'
  }
  return map[status] || 'info'
}

const getProcessStatusText = (status) => {
  const map = {
    'pending': '待处理',
    'in_progress': '进行中',
    'completed': '已完成',
    'failed': '失败'
  }
  return map[status] || '未知'
}

const getQualityStatusType = (status) => {
  const map = {
    'pending': 'info',
    'in_progress': 'primary',
    'completed': 'success',
    'failed': 'danger'
  }
  return map[status] || 'info'
}

const getQualityStatusText = (status) => {
  const map = {
    'pending': '待检验',
    'in_progress': '检验中',
    'completed': '已完成',
    'failed': '异常'
  }
  return map[status] || '未知'
}

// 监听窗口大小变化
watch(() => activeTab.value, (newTab) => {
  if (newTab === 'graph') {
    nextTick(() => {
      if (graphChart) {
        graphChart.resize()
      }
    })
  }
})

// 监听 record 属性变化，重新初始化数据
watch(() => props.record, () => {
  initData()
}, { deep: true })
</script>

<style scoped>
.traceability-detail {
  padding: 20px 0;
}

.tab-actions {
  margin-bottom: 20px;
  text-align: right;
}

.graph-container {
  height: 500px;
  position: relative;
}

.graph-actions {
  margin-bottom: 20px;
  text-align: right;
}

.dialog-footer {
  margin-top: 20px;
  text-align: right;
}
</style>