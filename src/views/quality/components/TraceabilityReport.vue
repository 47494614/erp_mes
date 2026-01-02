<template>
  <div class="traceability-report">
    <div class="report-header">
      <h2>追溯报告生成</h2>
      <div class="report-types">
        <el-radio-group v-model="reportType" @change="onReportTypeChange">
          <el-radio-button label="product">产品追溯报告</el-radio-button>
          <el-radio-button label="batch">批次追溯报告</el-radio-button>
          <el-radio-button label="quality">质量追溯报告</el-radio-button>
          <el-radio-button label="process">工艺追溯报告</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="report-form">
      <el-form :model="reportForm" :rules="reportRules" ref="reportFormRef" label-width="120px">
        <!-- 基本信息 -->
        <el-card class="form-section">
          <template #header>
            <span>基本信息</span>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="产品选择" prop="productId">
                <el-select
                  v-model="reportForm.productId"
                  placeholder="选择产品"
                  style="width: 100%"
                  @change="onProductChange"
                  :disabled="reportType === 'batch'"
                >
                  <el-option
                    v-for="product in products"
                    :key="product.id"
                    :label="product.name"
                    :value="product.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            
            <el-col :span="8" v-if="reportType === 'batch'">
              <el-form-item label="批次号" prop="batchNumber">
                <el-input
                  v-model="reportForm.batchNumber"
                  placeholder="输入批次号"
                  clearable
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="8">
              <el-form-item label="追溯范围" prop="traceScope">
                <el-select
                  v-model="reportForm.traceScope"
                  placeholder="选择追溯范围"
                  style="width: 100%"
                  multiple
                >
                  <el-option label="原材料" value="raw_materials" />
                  <el-option label="生产过程" value="production" />
                  <el-option label="质量检验" value="quality" />
                  <el-option label="包装入库" value="packaging" />
                  <el-option label="物流发货" value="logistics" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="时间范围" prop="dateRange">
                <el-date-picker
                  v-model="reportForm.dateRange"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  format="YYYY-MM-DD HH:mm:ss"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="12">
              <el-form-item label="追溯深度" prop="traceDepth">
                <el-slider
                  v-model="reportForm.traceDepth"
                  :min="1"
                  :max="5"
                  :marks="depthMarks"
                  show-stops
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 质量信息 -->
        <el-card class="form-section" v-if="reportType === 'quality'">
          <template #header>
            <span>质量信息</span>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="检验类型" prop="inspectionType">
                <el-select
                  v-model="reportForm.inspectionType"
                  placeholder="选择检验类型"
                  style="width: 100%"
                >
                  <el-option label="来料检验" value="incoming" />
                  <el-option label="过程检验" value="process" />
                  <el-option label="成品检验" value="final" />
                  <el-option label="出货检验" value="outgoing" />
                </el-select>
              </el-form-item>
            </el-col>
            
            <el-col :span="8">
              <el-form-item label="质量状态" prop="qualityStatus">
                <el-select
                  v-model="reportForm.qualityStatus"
                  placeholder="选择质量状态"
                  style="width: 100%"
                >
                  <el-option label="合格" value="qualified" />
                  <el-option label="不合格" value="unqualified" />
                  <el-option label="待定" value="pending" />
                  <el-option label="特采" value="special" />
                </el-select>
              </el-form-item>
            </el-col>
            
            <el-col :span="8">
              <el-form-item label="缺陷等级" prop="defectLevel">
                <el-select
                  v-model="reportForm.defectLevel"
                  placeholder="选择缺陷等级"
                  style="width: 100%"
                >
                  <el-option label="致命缺陷" value="critical" />
                  <el-option label="主要缺陷" value="major" />
                  <el-option label="次要缺陷" value="minor" />
                  <el-option label="轻微缺陷" value="slight" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 报告选项 -->
        <el-card class="form-section">
          <template #header>
            <span>报告选项</span>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item label="包含图片" prop="includeImages">
                <el-switch
                  v-model="reportForm.includeImages"
                  active-text="包含"
                  inactive-text="不包含"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="6">
              <el-form-item label="包含签名" prop="includeSignatures">
                <el-switch
                  v-model="reportForm.includeSignatures"
                  active-text="包含"
                  inactive-text="不包含"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="6">
              <el-form-item label="二维码生成" prop="generateQR">
                <el-switch
                  v-model="reportForm.generateQR"
                  active-text="生成"
                  inactive-text="不生成"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="6">
              <el-form-item label="报告格式" prop="reportFormat">
                <el-select
                  v-model="reportForm.reportFormat"
                  placeholder="选择报告格式"
                  style="width: 100%"
                >
                  <el-option label="PDF" value="pdf" />
                  <el-option label="Excel" value="excel" />
                  <el-option label="Word" value="word" />
                  <el-option label="HTML" value="html" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row>
            <el-col :span="24">
              <el-form-item label="备注说明" prop="remarks">
                <el-input
                  v-model="reportForm.remarks"
                  type="textarea"
                  :rows="3"
                  placeholder="输入报告备注说明"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 操作按钮 -->
        <div class="form-actions">
          <el-button type="primary" @click="previewReport" :loading="previewLoading">
            <el-icon><View /></el-icon>
            预览报告
          </el-button>
          <el-button type="success" @click="generateReport" :loading="generateLoading">
            <el-icon><Document /></el-icon>
            生成报告
          </el-button>
          <el-button @click="resetForm">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </el-form>
    </div>

    <!-- 报告预览 -->
    <el-dialog
      v-model="previewDialogVisible"
      title="追溯报告预览"
      width="80%"
      top="5vh"
    >
      <div class="report-preview" v-loading="previewLoading">
        <div id="reportContent" class="report-content">
          <!-- 报告内容将在这里渲染 -->
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="previewDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="downloadReport" :loading="downloadLoading">
            <el-icon><Download /></el-icon>
            下载报告
          </el-button>
          <el-button type="success" @click="printReport">
            <el-icon><Printer /></el-icon>
            打印报告
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Document, Refresh, Download, Printer } from '@element-plus/icons-vue'
import * as traceabilityApi from '@/api/quality/traceability'

export default {
  name: 'TraceabilityReport',
  components: {
    View,
    Document,
    Refresh,
    Download,
    Printer
  },
  setup() {
    // 数据状态
    const reportFormRef = ref()
    const reportType = ref('product')
    const previewDialogVisible = ref(false)
    const previewLoading = ref(false)
    const generateLoading = ref(false)
    const downloadLoading = ref(false)
    
    const products = ref([])
    
    // 深度标记
    const depthMarks = {
      1: '1级',
      2: '2级',
      3: '3级',
      4: '4级',
      5: '5级'
    }

    // 报告表单
    const reportForm = reactive({
      productId: '',
      batchNumber: '',
      traceScope: ['raw_materials', 'production', 'quality'],
      dateRange: [],
      traceDepth: 3,
      inspectionType: '',
      qualityStatus: '',
      defectLevel: '',
      includeImages: true,
      includeSignatures: true,
      generateQR: true,
      reportFormat: 'pdf',
      remarks: ''
    })

    // 表单验证规则
    const reportRules = {
      productId: [
        { required: true, message: '请选择产品', trigger: 'change' }
      ],
      batchNumber: [
        { required: true, message: '请输入批次号', trigger: 'blur' }
      ],
      traceScope: [
        { required: true, message: '请选择追溯范围', trigger: 'change' }
      ],
      dateRange: [
        { required: true, message: '请选择时间范围', trigger: 'change' }
      ],
      reportFormat: [
        { required: true, message: '请选择报告格式', trigger: 'change' }
      ]
    }

    // 计算属性
    const currentProduct = computed(() => {
      return products.value.find(p => p.id === reportForm.productId)
    })

    // 方法
    const loadProducts = async () => {
      try {
        const response = await traceabilityApi.getProducts()
        products.value = response.data || []
      } catch (error) {
        console.error('加载产品列表失败:', error)
        ElMessage.error('加载产品列表失败')
      }
    }

    const onReportTypeChange = () => {
      // 重置表单
      reportFormRef.value?.resetFields()
      
      // 根据报告类型调整表单
      if (reportType.value === 'batch') {
        reportForm.productId = ''
      } else {
        reportForm.batchNumber = ''
      }
      
      if (reportType.value === 'quality') {
        reportForm.traceScope = ['quality']
      }
    }

    const onProductChange = () => {
      // 可以在这里根据产品类型调整其他选项
    }

    const previewReport = async () => {
      try {
        await reportFormRef.value.validate()
        
        previewLoading.value = true
        previewDialogVisible.value = true
        
        const params = {
          ...reportForm,
          type: reportType.value,
          action: 'preview'
        }
        
        const response = await traceabilityApi.generateTraceabilityReport(params)
        
        // 渲染预览内容
        document.getElementById('reportContent').innerHTML = response.data.html
        
      } catch (error) {
        if (error !== 'validation failed') {
          console.error('预览报告失败:', error)
          ElMessage.error('预览报告失败')
        }
      } finally {
        previewLoading.value = false
      }
    }

    const generateReport = async () => {
      try {
        await reportFormRef.value.validate()
        
        generateLoading.value = true
        
        const params = {
          ...reportForm,
          type: reportType.value,
          action: 'generate'
        }
        
        const response = await traceabilityApi.generateTraceabilityReport(params)
        
        if (response.data.success) {
          ElMessage.success('报告生成成功')
          
          // 自动下载
          const link = document.createElement('a')
          link.href = response.data.downloadUrl
          link.download = response.data.fileName
          link.click()
        } else {
          ElMessage.error(response.data.message || '报告生成失败')
        }
        
      } catch (error) {
        console.error('生成报告失败:', error)
        ElMessage.error('生成报告失败')
      } finally {
        generateLoading.value = false
      }
    }

    const downloadReport = async () => {
      try {
        downloadLoading.value = true
        
        const params = {
          ...reportForm,
          type: reportType.value,
          action: 'download'
        }
        
        const response = await traceabilityApi.downloadTraceabilityReport(params)
        
        const blob = new Blob([response.data])
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `追溯报告_${reportType.value}_${new Date().getTime()}.${reportForm.reportFormat}`
        link.click()
        window.URL.revokeObjectURL(url)
        
        ElMessage.success('报告下载成功')
        
      } catch (error) {
        console.error('下载报告失败:', error)
        ElMessage.error('下载报告失败')
      } finally {
        downloadLoading.value = false
      }
    }

    const printReport = () => {
      const printContent = document.getElementById('reportContent').innerHTML
      const printWindow = window.open('', '_blank')
      printWindow.document.write(`
        <html>
          <head>
            <title>追溯报告</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }

    const resetForm = () => {
      reportFormRef.value?.resetFields()
      reportForm.traceScope = ['raw_materials', 'production', 'quality']
      reportForm.traceDepth = 3
      reportForm.includeImages = true
      reportForm.includeSignatures = true
      reportForm.generateQR = true
      reportForm.reportFormat = 'pdf'
    }

    // 生命周期
    onMounted(() => {
      loadProducts()
    })

    return {
      // 数据
      reportFormRef,
      reportType,
      previewDialogVisible,
      previewLoading,
      generateLoading,
      downloadLoading,
      products,
      depthMarks,
      reportForm,
      reportRules,
      currentProduct,
      
      // 方法
      loadProducts,
      onReportTypeChange,
      onProductChange,
      previewReport,
      generateReport,
      downloadReport,
      printReport,
      resetForm
    }
  }
}
</script>

<style scoped>
.traceability-report {
  padding: 20px;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.report-header h2 {
  margin: 0;
  color: #2c3e50;
}

.report-form {
  max-width: 1200px;
}

.form-section {
  margin-bottom: 20px;
}

.form-section .el-card__header {
  background-color: #f8f9fa;
  font-weight: bold;
}

.form-actions {
  text-align: center;
  margin-top: 30px;
}

.form-actions .el-button {
  margin: 0 10px;
  min-width: 120px;
}

.report-preview {
  min-height: 500px;
  max-height: 70vh;
  overflow-y: auto;
}

.report-content {
  padding: 20px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 10px;
}

:deep(.el-slider__marks-text) {
  font-size: 12px;
}

:deep(.el-radio-group .el-radio-button__inner) {
  padding: 8px 20px;
}
</style>