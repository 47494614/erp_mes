<template>
  <div class="quick-trace-query">
    <div class="query-header">
      <h3>快速追溯查询</h3>
      <div class="query-modes">
        <el-radio-group v-model="queryMode" size="small">
          <el-radio-button label="batch">批次追溯</el-radio-button>
          <el-radio-button label="product">产品追溯</el-radio-button>
          <el-radio-button label="material">原材料追溯</el-radio-button>
          <el-radio-button label="quality">质量追溯</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 查询表单 -->
    <div class="query-form">
      <el-form :model="queryForm" :rules="queryRules" ref="queryFormRef" inline>
        <!-- 批次追溯 -->
        <div v-if="queryMode === 'batch'" class="batch-query">
          <el-form-item label="批次号" prop="batchNumber">
            <el-input
              v-model="queryForm.batchNumber"
              placeholder="请输入批次号"
              style="width: 200px"
              clearable
              @keyup.enter="handleQuery"
            >
              <template #append>
                <el-button @click="showBatchScanner" :icon="Scan" />
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item label="产品类型" prop="productType">
            <el-select
              v-model="queryForm.productType"
              placeholder="选择产品类型"
              style="width: 150px"
              clearable
            >
              <el-option label="成品" value="finished" />
              <el-option label="半成品" value="semi_finished" />
              <el-option label="原材料" value="raw_material" />
            </el-select>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleQuery" :loading="loading">
              <el-icon><Search /></el-icon>
              查询追溯
            </el-button>
          </el-form-item>
        </div>

        <!-- 产品追溯 -->
        <div v-else-if="queryMode === 'product'" class="product-query">
          <el-form-item label="产品编码" prop="productCode">
            <el-input
              v-model="queryForm.productCode"
              placeholder="请输入产品编码"
              style="width: 200px"
              clearable
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          
          <el-form-item label="生产日期" prop="productionDate">
            <el-date-picker
              v-model="queryForm.productionDate"
              type="date"
              placeholder="选择生产日期"
              style="width: 150px"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          
          <el-form-item label="生产线" prop="productionLine">
            <el-select
              v-model="queryForm.productionLine"
              placeholder="选择生产线"
              style="width: 150px"
              clearable
            >
              <el-option
                v-for="line in productionLines"
                :key="line.id"
                :label="line.name"
                :value="line.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleQuery" :loading="loading">
              <el-icon><Search /></el-icon>
              查询追溯
            </el-button>
          </el-form-item>
        </div>

        <!-- 原材料追溯 -->
        <div v-else-if="queryMode === 'material'" class="material-query">
          <el-form-item label="物料编码" prop="materialCode">
            <el-input
              v-model="queryForm.materialCode"
              placeholder="请输入物料编码"
              style="width: 200px"
              clearable
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          
          <el-form-item label="供应商" prop="supplier">
            <el-select
              v-model="queryForm.supplier"
              placeholder="选择供应商"
              style="width: 150px"
              clearable
              filterable
            >
              <el-option
                v-for="supplier in suppliers"
                :key="supplier.id"
                :label="supplier.name"
                :value="supplier.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="入库日期" prop="stockDate">
            <el-date-picker
              v-model="queryForm.stockDate"
              type="date"
              placeholder="选择入库日期"
              style="width: 150px"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleQuery" :loading="loading">
              <el-icon><Search /></el-icon>
              查询追溯
            </el-button>
          </el-form-item>
        </div>

        <!-- 质量追溯 -->
        <div v-else-if="queryMode === 'quality'" class="quality-query">
          <el-form-item label="检验单号" prop="inspectionNumber">
            <el-input
              v-model="queryForm.inspectionNumber"
              placeholder="请输入检验单号"
              style="width: 200px"
              clearable
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          
          <el-form-item label="检验类型" prop="inspectionType">
            <el-select
              v-model="queryForm.inspectionType"
              placeholder="选择检验类型"
              style="width: 150px"
              clearable
            >
              <el-option label="来料检验" value="incoming" />
              <el-option label="过程检验" value="process" />
              <el-option label="成品检验" value="final" />
              <el-option label="出货检验" value="outgoing" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="检验结果" prop="inspectionResult">
            <el-select
              v-model="queryForm.inspectionResult"
              placeholder="选择检验结果"
              style="width: 120px"
              clearable
            >
              <el-option label="合格" value="qualified" />
              <el-option label="不合格" value="unqualified" />
              <el-option label="特采" value="special" />
            </el-select>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="handleQuery" :loading="loading">
              <el-icon><Search /></el-icon>
              查询追溯
            </el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>

    <!-- 查询结果 -->
    <div v-if="queryResult" class="query-result">
      <div class="result-header">
        <h4>追溯结果</h4>
        <div class="result-actions">
          <el-button size="small" @click="exportResult" :icon="Download">
            导出结果
          </el-button>
          <el-button size="small" @click="printResult" :icon="Printer">
            打印
          </el-button>
        </div>
      </div>

      <!-- 结果统计 -->
      <div class="result-stats">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="追溯节点" :value="queryResult.nodeCount" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="涉及批次" :value="queryResult.batchCount" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="质量异常" :value="queryResult.exceptionCount" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="追溯深度" :value="queryResult.depth" suffix="级" />
          </el-col>
        </el-row>
      </div>

      <!-- 追溯链路 -->
      <div class="trace-chain">
        <h5>追溯链路</h5>
        <el-timeline>
          <el-timeline-item
            v-for="(item, index) in queryResult.traceChain"
            :key="item.id"
            :timestamp="item.time"
            :type="getTimelineType(item.type)"
            :icon="getTimelineIcon(item.type)"
          >
            <el-card class="chain-item">
              <div class="chain-header">
                <span class="chain-title">{{ item.title }}</span>
                <el-tag :type="getNodeTypeTag(item.type)" size="small">
                  {{ getNodeTypeLabel(item.type) }}
                </el-tag>
              </div>
              <div class="chain-content">
                <p>{{ item.description }}</p>
                <div class="chain-details">
                  <span v-for="(value, key) in item.details" :key="key" class="detail-item">
                    {{ key }}: <strong>{{ value }}</strong>
                  </span>
                </div>
              </div>
              <div class="chain-actions">
                <el-button 
                  v-for="action in item.actions" 
                  :key="action.type"
                  :type="action.type"
                  size="small"
                  link
                  @click="handleChainAction(action, item)"
                >
                  {{ action.label }}
                </el-button>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>

      <!-- 相关文档 -->
      <div v-if="queryResult.documents && queryResult.documents.length > 0" class="related-documents">
        <h5>相关文档</h5>
        <el-table :data="queryResult.documents" size="small">
          <el-table-column prop="name" label="文档名称" />
          <el-table-column prop="type" label="文档类型">
            <template #default="{ row }">
              <el-tag size="small">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button 
                type="primary" 
                size="small" 
                link
                @click="viewDocument(row)"
              >
                查看
              </el-button>
              <el-button 
                type="success" 
                size="small" 
                link
                @click="downloadDocument(row)"
              >
                下载
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 批次扫码对话框 -->
    <el-dialog v-model="scannerVisible" title="批次扫码" width="600px">
      <div class="scanner-content">
        <div class="scanner-area">
          <video ref="scannerVideo" class="scanner-video" autoplay></video>
          <canvas ref="scannerCanvas" class="scanner-canvas" style="display: none;"></canvas>
        </div>
        <div class="scanner-result">
          <el-input
            v-model="scanResult"
            placeholder="扫码结果"
            readonly
          />
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="stopScanner">取消</el-button>
          <el-button type="primary" @click="confirmScan">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Search, 
  Scan, 
  Download, 
  Printer,
  Box,
  Operation,
  Document,
  Warning,
  Truck,
  View
} from '@element-plus/icons-vue'
import * as traceabilityApi from '@/api/quality/traceability'

export default {
  name: 'QuickTraceQuery',
  components: {
    Search,
    Scan,
    Download,
    Printer,
    Box,
    Operation,
    Document,
    Warning,
    Truck,
    View
  },
  setup() {
    // 数据状态
    const queryFormRef = ref()
    const queryMode = ref('batch')
    const loading = ref(false)
    const scannerVisible = ref(false)
    const scanResult = ref('')
    const scannerVideo = ref()
    const scannerCanvas = ref()
    
    const queryResult = ref(null)
    const productionLines = ref([])
    const suppliers = ref([])

    // 查询表单
    const queryForm = reactive({
      batchNumber: '',
      productType: '',
      productCode: '',
      productionDate: '',
      productionLine: '',
      materialCode: '',
      supplier: '',
      stockDate: '',
      inspectionNumber: '',
      inspectionType: '',
      inspectionResult: ''
    })

    // 表单验证规则
    const queryRules = {
      batchNumber: [
        { required: true, message: '请输入批次号', trigger: 'blur' }
      ],
      productCode: [
        { required: true, message: '请输入产品编码', trigger: 'blur' }
      ],
      materialCode: [
        { required: true, message: '请输入物料编码', trigger: 'blur' }
      ],
      inspectionNumber: [
        { required: true, message: '请输入检验单号', trigger: 'blur' }
      ]
    }

    // 扫码相关变量
    let scanStream = null

    // 方法
    const loadProductionLines = async () => {
      try {
        const response = await traceabilityApi.getProductionLines()
        productionLines.value = response.data || []
      } catch (error) {
        console.error('加载生产线失败:', error)
      }
    }

    const loadSuppliers = async () => {
      try {
        const response = await traceabilityApi.getSuppliers()
        suppliers.value = response.data || []
      } catch (error) {
        console.error('加载供应商失败:', error)
      }
    }

    const handleQuery = async () => {
      try {
        // 根据查询模式验证不同字段
        const rules = {}
        if (queryMode.value === 'batch') {
          rules.batchNumber = queryRules.batchNumber
        } else if (queryMode.value === 'product') {
          rules.productCode = queryRules.productCode
        } else if (queryMode.value === 'material') {
          rules.materialCode = queryRules.materialCode
        } else if (queryMode.value === 'quality') {
          rules.inspectionNumber = queryRules.inspectionNumber
        }

        await queryFormRef.value.validate(rules)

        loading.value = true

        const params = {
          mode: queryMode.value,
          ...queryForm
        }

        const response = await traceabilityApi.quickTraceQuery(params)
        
        if (response.data.success) {
          queryResult.value = response.data.result
          ElMessage.success('追溯查询成功')
        } else {
          ElMessage.error(response.data.message || '追溯查询失败')
        }

      } catch (error) {
        if (error !== 'validation failed') {
          console.error('追溯查询失败:', error)
          ElMessage.error('追溯查询失败')
        }
      } finally {
        loading.value = false
      }
    }

    const showBatchScanner = async () => {
      scannerVisible.value = true
      await startScanner()
    }

    const startScanner = async () => {
      try {
        scanStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        })
        
        if (scannerVideo.value) {
          scannerVideo.value.srcObject = scanStream
        }
      } catch (error) {
        console.error('启动摄像头失败:', error)
        ElMessage.error('无法访问摄像头，请检查权限设置')
      }
    }

    const stopScanner = () => {
      if (scanStream) {
        scanStream.getTracks().forEach(track => track.stop())
        scanStream = null
      }
      scannerVisible.value = false
      scanResult.value = ''
    }

    const confirmScan = () => {
      if (scanResult.value) {
        queryForm.batchNumber = scanResult.value
        stopScanner()
      }
    }

    const getTimelineType = (type) => {
      const typeMap = {
        raw_material: 'success',
        production: 'primary',
        quality: 'warning',
        exception: 'danger',
        logistics: 'info'
      }
      return typeMap[type] || 'primary'
    }

    const getTimelineIcon = (type) => {
      const iconMap = {
        raw_material: Box,
        production: Operation,
        quality: Document,
        exception: Warning,
        logistics: Truck
      }
      return iconMap[type] || Document
    }

    const getNodeTypeTag = (type) => {
      const tagMap = {
        raw_material: 'success',
        production: 'primary',
        quality: 'warning',
        exception: 'danger',
        logistics: 'info'
      }
      return tagMap[type] || 'info'
    }

    const getNodeTypeLabel = (type) => {
      const labelMap = {
        raw_material: '原材料',
        production: '生产过程',
        quality: '质量检验',
        exception: '异常问题',
        logistics: '仓储物流'
      }
      return labelMap[type] || type
    }

    const handleChainAction = (action, item) => {
      ElMessage.info(`执行操作: ${action.label} - ${item.title}`)
    }

    const exportResult = () => {
      // 导出追溯结果
      ElMessage.success('追溯结果导出功能开发中')
    }

    const printResult = () => {
      // 打印追溯结果
      window.print()
    }

    const viewDocument = (document) => {
      // 查看文档
      ElMessage.info(`查看文档: ${document.name}`)
    }

    const downloadDocument = (document) => {
      // 下载文档
      ElMessage.success(`下载文档: ${document.name}`)
    }

    // 生命周期
    onMounted(() => {
      loadProductionLines()
      loadSuppliers()
    })

    onUnmounted(() => {
      if (scanStream) {
        scanStream.getTracks().forEach(track => track.stop())
      }
    })

    return {
      // 引用
      queryFormRef,
      scannerVideo,
      scannerCanvas,
      
      // 数据
      queryMode,
      loading,
      scannerVisible,
      scanResult,
      queryResult,
      productionLines,
      suppliers,
      queryForm,
      queryRules,
      
      // 方法
      handleQuery,
      showBatchScanner,
      stopScanner,
      confirmScan,
      getTimelineType,
      getTimelineIcon,
      getNodeTypeTag,
      getNodeTypeLabel,
      handleChainAction,
      exportResult,
      printResult,
      viewDocument,
      downloadDocument
    }
  }
}
</script>

<style scoped>
.quick-trace-query {
  padding: 20px;
  background: white;
  border-radius: 6px;
}

.query-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.query-header h3 {
  margin: 0;
  color: #2c3e50;
}

.query-form {
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 4px;
}

.query-result {
  margin-top: 20px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.result-header h4 {
  margin: 0;
  color: #2c3e50;
}

.result-stats {
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 4px;
}

.trace-chain {
  margin-bottom: 20px;
}

.trace-chain h5 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.chain-item {
  margin-bottom: 10px;
}

.chain-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.chain-title {
  font-weight: bold;
  color: #2c3e50;
}

.chain-content {
  margin-bottom: 10px;
}

.chain-content p {
  margin: 0 0 8px 0;
  color: #666;
}

.chain-details {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.detail-item {
  font-size: 12px;
  color: #909399;
}

.chain-actions {
  display: flex;
  gap: 10px;
}

.related-documents {
  margin-top: 20px;
}

.related-documents h5 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.scanner-content {
  text-align: center;
}

.scanner-area {
  margin-bottom: 15px;
}

.scanner-video {
  width: 100%;
  max-width: 400px;
  height: 300px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.scanner-canvas {
  width: 100%;
  max-width: 400px;
}

.scanner-result {
  margin-top: 15px;
}

.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 10px;
}

@media print {
  .query-form,
  .result-actions {
    display: none;
  }
}
</style>