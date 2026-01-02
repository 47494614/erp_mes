<template>
  <div class="inspection-container">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.total }}</div>
        <div class="stat-label">全部检验单</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.pending }}</div>
        <div class="stat-label">待检验</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.passed }}</div>
        <div class="stat-label">合格</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.failed }}</div>
        <div class="stat-label">不合格</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.review }}</div>
        <div class="stat-label">复检</div>
      </div>
    </div>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>成品检验管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <div class="search-container">
        <el-row :gutter="16">
          <el-col :span="5">
            <el-input
              v-model="searchKeyword"
              placeholder="请输入检验单号/工单号/产品名称"
              @keyup.enter="handleSearch"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          
          <el-col :span="4">
            <el-select v-model="statusFilter" placeholder="检验状态" clearable @change="handleSearch" style="width: 100%">
              <el-option label="待检验" value="pending" />
              <el-option label="合格" value="passed" />
              <el-option label="不合格" value="failed" />
              <el-option label="复检" value="review" />
            </el-select>
          </el-col>
          
          <el-col :span="8">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="handleSearch"
              style="width: 100%"
            />
          </el-col>
          
          <el-col :span="6">
            <div class="search-buttons">
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>查询
              </el-button>
              <el-button @click="handleRefresh">
                <el-icon><Refresh /></el-icon>重置
              </el-button>
              <el-button v-permission="'quality:final:add'" type="primary" @click="handleCreate">
                <el-icon><Plus /></el-icon>新增
              </el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 检验单列表 -->
      <el-table
        :data="inspectionList"
        border
        style="width: 100%; margin-top: 16px;"
        v-loading="loading"
        :max-height="tableHeight"
      >
        <el-table-column prop="inspection_no" label="检验单号" min-width="150" />
        <el-table-column prop="item_name" label="产品名称" min-width="180" />
        <el-table-column prop="item_code" label="产品型号" min-width="150" />
        <el-table-column prop="reference_no" label="工单号" min-width="150" />
        <el-table-column prop="batch_no" label="批次号" min-width="120" />
        <el-table-column prop="quantity" label="检验数量" min-width="100">
          <template #default="scope">
            {{ scope.row.quantity }} {{ scope.row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="inspection_date" label="检验日期" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.inspection_date || scope.row.planned_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="inspector_name" label="检验员" min-width="120" />
        <el-table-column prop="status" label="检验状态" min-width="100">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status)"
            >
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button v-permission="'quality:final:audit'"
              v-if="scope.row.status === 'pending'"
              link
              type="primary"
              size="small"
              @click="handleInspect(scope.row)"
            >
              <el-icon><Check /></el-icon>检验
            </el-button>
            <el-button v-permission="'quality:final:delete'"
              v-if="scope.row.status === 'pending'"
              link
              type="primary"
              size="small"
              @click="handleDelete(scope.row)"
            >
              <el-icon><Delete /></el-icon>删除
            </el-button>
            <el-dropdown v-if="scope.row.status !== 'pending'" @command="command => handleDropdownCommand(command, scope.row)">
              <el-button link type="success" size="small" style="vertical-align: middle; padding: 2px 4px; margin: 0;">
                <el-icon style="vertical-align: middle;"><arrow-down /></el-icon>更多
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="report">查看报告</el-dropdown-item>
                  <el-dropdown-item v-if="scope.row.status === 'failed'" command="review">复检</el-dropdown-item>
                  <el-dropdown-item command="certificate">合格证书</el-dropdown-item>
                  <el-dropdown-item command="print">打印报告</el-dropdown-item>
                  <!-- <el-dropdown-item command="delete" divided>删除</el-dropdown-item> -->
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 新建检验单弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="新建成品检验单"
      width="650px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="工单号" prop="productionOrderNo">
          <el-select 
            v-model="form.productionOrderNo" 
            @change="handleOrderChange"
            placeholder="选择工单号"
            filterable
          >
            <el-option 
              v-for="order in productionOrderOptions" 
              :key="order.id" 
              :label="order.orderNo" 
              :value="order.orderNo" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="产品名称" prop="productName">
          <el-input v-model="form.productName" disabled />
        </el-form-item>
        
        <el-form-item label="产品型号" prop="productCode">
          <el-input v-model="form.productCode" disabled />
        </el-form-item>
        
        <el-form-item label="批次号" prop="batchNo">
          <el-input v-model="form.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        
        <el-form-item label="检验数量" prop="quantity">
          <el-input-number v-model="form.quantity" :min="1" />
          <span class="unit-text">{{ form.unit }}</span>
        </el-form-item>
        <el-form-item label="检验模板" prop="template_id">
          <el-select 
            v-model="form.template_id" 
            placeholder="选择检验模板"
            filterable
           
          >
            <el-option 
              v-for="material in templatesOptions" 
              :key="material.id" 
              :label="material.template_name + '-' + material.product_names" 
              :value="material.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标准类型" prop="standardType">
          <el-select v-model="form.standardType" placeholder="选择标准类型">
            <el-option label="出厂标准" value="factory" />
            <el-option label="客户标准" value="customer" />
            <el-option label="行业标准" value="industry" />
            <el-option label="国家标准" value="national" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标准编号" prop="standardNo">
          <el-input v-model="form.standardNo" placeholder="请输入标准编号" />
        </el-form-item>
        
        <el-form-item label="计划检验日期" prop="plannedDate">
          <el-date-picker 
            v-model="form.plannedDate"
            type="date"
            placeholder="选择计划检验日期"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="note">
          <el-input
            v-model="form.note"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 检验弹窗 -->
    <el-dialog
      v-model="inspectDialogVisible"
      title="成品检验"
      width="800px"
      destroy-on-close
    >
      <el-form ref="inspectFormRef" :model="inspectForm" :rules="inspectRules" label-width="100px">
        <el-descriptions :column="2" border style="margin-bottom: 20px;">
          <el-descriptions-item label="检验单号">{{ currentInspection.inspection_no }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentInspection.item_name }}</el-descriptions-item>
          <el-descriptions-item label="工单号">{{ currentInspection.reference_no }}</el-descriptions-item>
          <el-descriptions-item label="批次号">{{ currentInspection.batch_no }}</el-descriptions-item>
          <el-descriptions-item label="检验数量">{{ currentInspection.quantity }} {{ currentInspection.unit }}</el-descriptions-item>
          <el-descriptions-item label="检验状态">
            <el-tag :type="getStatusType(currentInspection.status)">
              {{ getStatusText(currentInspection.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="标准类型">{{ currentInspection.standard_type }}</el-descriptions-item>
          <el-descriptions-item label="标准编号">{{ currentInspection.standard_no }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentInspection.note }}</el-descriptions-item>
        </el-descriptions>
        <el-form-item label="检验员" prop="inspector">
          
          <el-input readonly placeholder="请选择检验员" v-model="inspectForm.inspector" @click="openChoiceStaffDlg()" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        
        <el-form-item label="检验日期" prop="inspectionDate">
          <el-date-picker
            v-model="inspectForm.inspectionDate"
            type="date"
            placeholder="选择检验日期"
          />
        </el-form-item>
        
        <el-form-item label="检验项目" prop="items">
          <el-table
            :data="inspectForm.materials.inspection_items"
            border
            style="width: 100%; margin-top: 16px;"
          >
            <el-table-column prop="item_name" label="项目名称" min-width="180" />
            <el-table-column prop="standard" label="标准" min-width="180" />
            <el-table-column prop="type" label="类型" min-width="100">
              <template #default="scope">
                {{ getTypeText(scope.row.type) }}
              </template>
            </el-table-column>
            <el-table-column prop="actual_value" label="实际值" min-width="100">
              <template #default="scope">
                <el-input v-model="scope.row.actual_value" />
              </template>
            </el-table-column>
            <el-table-column prop="result" label="结果" min-width="100">
              <template #default="scope">
                <el-select v-model="scope.row.result" placeholder="选择结果">
                  <el-option label="合格" value="passed" />
                  <el-option label="不合格" value="failed" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="remarks" label="备注" min-width="180">
              <template #default="scope">
                <el-input v-model="scope.row.remarks" />
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        
        <el-form-item label="备注" prop="note">
          <el-input
            v-model="inspectForm.note"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="inspectDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitInspection">确认</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 查看检验单弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="检验单详情"
      width="800px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="检验单号">{{ currentInspection.inspection_no }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentInspection.item_name }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentInspection.reference_no }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentInspection.batch_no }}</el-descriptions-item>
        <el-descriptions-item label="检验数量">{{ currentInspection.quantity }} {{ currentInspection.unit }}</el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ formatDate(currentInspection.actual_date) }}</el-descriptions-item>
        <el-descriptions-item label="检验员">{{ currentInspection.inspector_name }}</el-descriptions-item>
        <el-descriptions-item label="检验状态">
          <el-tag :type="getStatusType(currentInspection.status)">
            {{ getStatusText(currentInspection.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="标准类型">{{ currentInspection.standard_type }}</el-descriptions-item>
        <el-descriptions-item label="标准编号">{{ currentInspection.standard_no }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentInspection.note }}</el-descriptions-item>
      </el-descriptions>

      <div class="inspection-items" style="margin-top: 20px;" v-if="currentInspection.items && currentInspection.items.length > 0">
        <h4>检验项目</h4>
        <el-table :data="currentInspection.items" border style="width: 100%">
          <el-table-column prop="item_name" label="项目名称" min-width="180" />
          <el-table-column prop="standard" label="标准" min-width="180" />
          <el-table-column prop="type" label="类型" min-width="100">
            <template #default="scope">
              {{ getTypeText(scope.row.type) }}
            </template>
          </el-table-column>
          <el-table-column prop="actual_value" label="实际值" min-width="100" />
          <el-table-column prop="result" label="结果" min-width="100">
            <template #default="scope">
              <el-tag :type="scope.row.result === 'passed' ? 'success' : 'danger'">
                {{ scope.row.result === 'passed' ? '合格' : (scope.row.result === 'failed' ? '不合格' : (scope.row.result || '-')) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" min-width="180">
            <template #default="scope">
              {{ scope.row.remarks || scope.row.remark || '' }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="inspection-items" style="margin-top: 20px;" v-else>
        <h4>检验项目</h4>
        <p style="text-align: center; color: #666; padding: 20px;">暂无检验项目数据</p>
      </div>
    </el-dialog>
    
    <!-- 检验报告弹窗 -->
    <el-dialog
      v-model="reportDialogVisible"
      title="检验报告"
      width="800px"
    >
      <div class="report-container">
        <div class="report-header">
          <h2 class="text-center">成品检验报告</h2>
          <p class="text-center">FINAL QUALITY INSPECTION REPORT</p>
        </div>
        
        <el-divider />
        
        <el-descriptions :column="2" border>
        <el-descriptions-item label="检验单号">{{ currentInspection.inspection_no }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentInspection.item_name }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentInspection.reference_no }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentInspection.batch_no }}</el-descriptions-item>
        <el-descriptions-item label="检验数量">{{ currentInspection.quantity }} {{ currentInspection.unit }}</el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ formatDate(currentInspection.actual_date) }}</el-descriptions-item>
        <el-descriptions-item label="检验员">{{ currentInspection.inspector_name }}</el-descriptions-item>
        <el-descriptions-item label="检验状态">
          <el-tag :type="getStatusType(currentInspection.status)">
            {{ getStatusText(currentInspection.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="标准类型">{{ currentInspection.standard_type }}</el-descriptions-item>
        <el-descriptions-item label="标准编号">{{ currentInspection.standard_no }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentInspection.note }}</el-descriptions-item>
      </el-descriptions>
        
          <div class="report-items" v-if="currentInspection.items && currentInspection.items.length > 0">
            <h3>检验项目：</h3>
            <el-table :data="currentInspection.items" border style="width: 100%">
              <el-table-column type="index" width="50" label="序号" />
              <el-table-column prop="item_name" label="检验项目" width="150" />
              <el-table-column prop="standard" label="检验标准" min-width="180" />
              <el-table-column prop="type" label="检验类型" width="100">
                <template #default="scope">
                  {{ getTypeText(scope.row.type) }}
                </template>
              </el-table-column>
              <el-table-column prop="actual_value" label="实际值" width="120" />
              <el-table-column prop="result" label="检验结果" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.result === 'passed' ? 'success' : 'danger'">
                    {{ scope.row.result === 'passed' ? '合格' : (scope.row.result === 'failed' ? '不合格' : (scope.row.result || '-')) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="remarks" label="备注" min-width="150">
                <template #default="scope">
                  {{ scope.row.remarks || scope.row.remark || '' }}
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="report-items" v-else>
            <h3>检验项目：</h3>
            <p style="text-align: center; color: #666; padding: 20px;">暂无检验项目数据</p>
          </div>
        
        <div class="report-note" v-if="currentInspection.note">
          <h3>检验备注：</h3>
          {{ currentInspection.note }}
        </div>
        
        <div class="report-signatures">
          <div class="signature-item">
            <p>检验员签名：___________________</p>
            <p>日期：{{ formatDate(new Date()) }}</p>
          </div>
          <div class="signature-item">
            <p>质检主管签名：___________________</p>
            <p>日期：{{ formatDate(new Date()) }}</p>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handlePrintReport">打印报告</el-button>
          <el-button @click="reportDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 合格证书弹窗 -->
    <el-dialog
      v-model="certificateDialogVisible"
      title="合格证书"
      width="800px"
    >
      <div class="certificate-container">
        <div class="certificate-header">
          <h2 class="text-center">产品合格证书</h2>
          <p class="text-center">CERTIFICATE OF CONFORMITY</p>
        </div>
        
        <el-divider />
        
        <div class="certificate-content">
          <p>兹证明，以下产品经过质量检验，符合相关标准要求，特发此证。</p>
          
          <div class="info-row">
            <span class="info-label">产品名称：</span>
            <span class="info-value">{{ currentInspection.item_name }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">产品型号：</span>
            <span class="info-value">{{ currentInspection.item_code }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">批次号：</span>
            <span class="info-value">{{ currentInspection.batch_no }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">生产日期：</span>
            <span class="info-value">{{ formatDate(currentInspection.planned_date) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">检验日期：</span>
            <span class="info-value">{{ formatDate(currentInspection.actual_date) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">检验标准：</span>
            <span class="info-value">{{ currentInspection.standard_type === 'factory' ? '工厂标准' : 
                                   currentInspection.standard_type === 'customer' ? '客户标准' :
                                   currentInspection.standard_type === 'industry' ? '行业标准' :
                                   currentInspection.standard_type === 'national' ? '国家标准' : '未知' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">标准编号：</span>
            <span class="info-value">{{ currentInspection.standard_no }}</span>
          </div>
          
          <div class="certificate-declaration">
            <p>本产品的质量符合相关质量标准，特此证明。</p>
          </div>
        </div>
        
        <div class="certificate-seal">
          <div class="seal-item">
            <p>检验员：{{ currentInspection.inspector_name }}</p>
            <p>日期：{{ formatDate(currentInspection.actual_date) }}</p>
          </div>
          <div class="seal-item text-center">
            <div class="company-seal">
              <p>（公司盖章）</p>
            </div>
            <p>生效日期：{{ formatDate(new Date()) }}</p>
          </div>
          <div class="seal-item">
            <p>质量负责人：_________________</p>
            <p>日期：{{ formatDate(new Date()) }}</p>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handlePrintCertificate">打印证书</el-button>
          <el-button @click="certificateDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    <StaffChoiceDlg ref="refStaffChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import { Delete,Search, View, Check, Plus, Refresh, ArrowDown,MoreFilled } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { qualityApi, inventoryApi,productionApi } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
const refStaffChoiceDlg = ref();

const choiceStaffCallback = (data) => {
  console.log(data);
  inspectForm.inspector = data.user_name;
  inspectForm.inspector_id = data.id;
}

const openChoiceStaffDlg = async () => {
  await refStaffChoiceDlg.value.openDlg(choiceStaffCallback,false);
}
// API基础路径配置，可以根据环境变量设置
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'
const templatesOptions = ref([])
// 搜索相关
const searchKeyword = ref('')
const statusFilter = ref('')
const dateRange = ref([])

// 表格数据相关
const loading = ref(false)
const inspectionList = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 创建检验单相关
const createDialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({
  productionOrderNo: '',
  productId: null,
  material_id: null,
  productName: '',
  productCode: '',
  batchNo: '',
  quantity: 1,
  unit: '',
  template_id: null,
  standardType: 'factory',
  standardNo: '',
  plannedDate: new Date(),
  note: ''
})

// 表单验证规则
const rules = {
  productionOrderNo: [{ required: true, message: '请选择工单号', trigger: 'change' }],
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入检验数量', trigger: 'blur' }],
  template_id: [{ required: true, message: '请选择检验模板', trigger: 'blur' }],
  plannedDate: [{ required: true, message: '请选择计划检验日期', trigger: 'change' }]
}

// 工单选项
const productionOrderOptions = ref([])

// 添加表格高度自适应
const tableHeight = ref('calc(100vh - 280px)')

// 添加检验单统计数据
const inspectionStats = ref({
  total: 0,
  pending: 0,
  passed: 0,
  failed: 0,
  review: 0
})

// 添加检验模板相关数据
const inspectionTemplates = ref([])
const currentTemplateItems = ref([])

// 在script setup部分添加
const viewDialogVisible = ref(false)
const currentInspection = ref({})

// 添加报告和证书对话框的ref
const reportDialogVisible = ref(false)
const certificateDialogVisible = ref(false)

const router = useRouter()
const authStore = useAuthStore()

const loadTemplate = async (material_id,material_name) => {
  try {
    loading.value = true;
    const response = await qualityApi.getTemplatesByMaterial(material_id,{
      inspection_type: 'final'
    });
    templatesOptions.value = response.data.data;
    if(response.data.data.length ==0){
      ElMessage.warning(`${material_name} 未找到检验模板,请去检验模板进行配置`);
    }
    return response.data.data;
  } catch (error) {
    console.error('获取采购单列表失败:', error);
   
    templatesOptions.value = [];
  } finally {
    loading.value = false;
  }
};
// 获取工单选项
const fetchProductionOrders = async () => {
  try{
    const params = {
      page: 1,
      pageSize: 100,
      status: 'completed'
    }
    const response = await productionApi.getProductionTasks(params);
    productionOrderOptions.value = response.data.items
          .map(task => ({
            id: task.id,
            material_id: task.product_id,
            orderNo: task.code,
            productName: task.productName || task.product_name || '未知产品',
            productCode: task.specs || task.productCode || task.product_code || '未知型号',
            unit: task.unit || '个'
          }));
    return;

  }catch(error){
    console.error('获取工单选项失败:', error);  
  }
  return;
  
}

// 在创建检验单时，添加获取检验模板的方法


// 计算统计数据的方法
const calculateInspectionStats = () => {
  const stats = {
    total: inspectionList.value.length,
    pending: 0,
    passed: 0,
    failed: 0,
    review: 0
  }
  
  inspectionList.value.forEach(inspection => {
    if (inspection.status === 'pending') stats.pending++
    else if (inspection.status === 'passed') stats.passed++
    else if (inspection.status === 'failed') stats.failed++
    else if (inspection.status === 'review') stats.review++
  })
  
  inspectionStats.value = stats
}

// 添加统一的日期格式化方法
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

// 修改工单选择方法，添加获取检验模板的调用
const handleOrderChange = (orderNo) => {
  console.log('选择了工单:', orderNo);
  const order = productionOrderOptions.value.find(item => item.orderNo === orderNo)
  console.log('找到的工单信息:', order);
  
  if (order) {
    // 保存产品ID和产品信息
    form.productId = order.id;
    form.productName = order.productName
    form.productCode = order.productCode
    form.material_id = order.material_id;
    form.unit = order.unit
    loadTemplate(order.material_id,form.productName)
    console.log('填充后的表单数据:', {
      productId: form.productId,
      productName: form.productName,
      productCode: form.productCode,
      unit: form.unit
    });
    
    // 获取对应产品的检验模板
    //fetchInspectionTemplate(order.id)
    
    // 生成标准编号
    form.standardNo = orderNo.replace('PD', 'STD') + '-FQC'
  }
}

// 初始化
onMounted(() => {
  //fetchData(),
  getFinalInspections(),
  fetchProductionOrders()
})

async function getFinalInspections() {
  try {
    let startDate, endDate; 
    if (dateRange.value && dateRange.value.length === 2) {
      startDate = formatDate(dateRange.value[0]);
      endDate = formatDate(dateRange.value[1]);
      
    }
   
    const params = {
      page: currentPage.value|| 1,
      limit: pageSize.value|| 10,
      keyword: searchKeyword.value || '',
      status: statusFilter.value || undefined,
      startDate: startDate,
      endDate: endDate
    };
   
    
    const response = await qualityApi.getFinalInspections(params);
    inspectionList.value = response.data.data;
    total.value = response.data.total || 0;
    Object.assign(inspectionStats.value, response.data.static);
    
    console.log('获取的检验单列表:', inspectionList.value);

  } catch (error) {
    console.error('获取成品检验单列表:', error);
    ElMessage.error('获取成品检验单列表', 'error');
  }
}
// 获取检验单列表
const fetchData = async () => {
  loading.value = true;
  
  try {
    // 构建查询参数
    const params = new URLSearchParams();
    params.append('page', currentPage.value);
    params.append('limit', pageSize.value);
    
    if (searchKeyword.value) {
      params.append('keyword', searchKeyword.value);
    }
    
    if (statusFilter.value) {
      params.append('status', statusFilter.value);
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      const startDate = formatDate(dateRange.value[0]);
      const endDate = formatDate(dateRange.value[1]);
      params.append('startDate', startDate);
      params.append('endDate', endDate);
    }
    
    // 获取认证令牌
    const token = localStorage.getItem('token');
    if (!token) {
      ElMessage.error('未找到认证令牌，请先登录');
      return;
    }
    
    console.log('开始请求成品检验列表，参数:', params.toString());
    
    // 从API获取数据
    const response = await fetch(`${apiBaseUrl}/quality/inspections/final?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.status === 401) {
      ElMessage.error('认证已过期，请重新登录');
      return;
    }
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => '无错误详情');
      console.error('获取检验单列表HTTP错误:', response.status, errorText);
      ElMessage.error(`获取检验单列表失败: ${response.status} ${response.statusText}`);
      return;
    }
    
    // 检查响应是否为空
    const text = await response.text();
    if (!text) {
      console.error('服务器返回空响应');
      ElMessage.error('服务器返回空响应');
      return;
    }
    
    // 解析JSON
    try {
      const result = JSON.parse(text);
      
      if (result.success) {
        console.log('成功获取检验单列表:', result);
        inspectionList.value = result.data || [];
        total.value = result.total || 0;
        //calculateInspectionStats();
      } else {
        console.error('API返回错误:', result);
        ElMessage.error(result.message || '获取检验单列表失败');
      }
    } catch (jsonError) {
      console.error('JSON解析错误:', jsonError, '原始响应:', text);
      ElMessage.error('解析服务器响应失败');
    }
  } catch (error) {
    console.error('获取检验单列表失败:', error);
    ElMessage.error(`获取检验单列表失败: ${error.message}`);
  } finally {
    loading.value = false;
  }
}

// 获取状态类型（用于tag颜色）
const getStatusType = (status) => {
  const statusMap = {
    'pending': 'info',
    'passed': 'success',
    'failed': 'danger',
    'review': 'warning'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'pending': '待检验',
    'passed': '合格',
    'failed': '不合格',
    'review': '复检'
  }
  return statusMap[status] || '未知'
}

// 添加获取检验类型的中文文本函数
const getTypeText = (type) => {
  const typeMap = {
    'visual': '外观',
    'dimension': '尺寸',
    'function': '功能',
    'performance': '性能',
    'safety': '安全',
    'other': '其他'
  }
  return typeMap[type] || type
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getFinalInspections()
}

// 刷新
const handleRefresh = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  pageSize.value = 20
  getFinalInspections()
}

// 分页相关
const handleSizeChange = (val) => {
  pageSize.value = val
  getFinalInspections()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getFinalInspections()
}

// 新建检验单
const handleCreate = () => {
  // 重置表单
  Object.keys(form).forEach(key => {
    if (key === 'quantity') {
      form[key] = 1
    } else if (key === 'plannedDate') {
      form[key] = new Date()
    } else if (key === 'standardType') {
      form[key] = 'factory'
    } else {
      form[key] = ''
    }
  })
  
  createDialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    // 获取选中的工单信息
    const selectedOrder = productionOrderOptions.value.find(
      order => order.orderNo === form.productionOrderNo
    );

    // 准备数据
    const formData = {
      inspection_type: 'final',
      reference_id: form.productId,  // 使用productId作为reference_id
      reference_no: form.productionOrderNo,
      material_id: form.material_id,
      product_id: form.material_id,
      product_name: form.productName,
      product_code: form.productCode,
      template_ids: form.template_id,
      product_ids: form.material_id,
      batch_no: form.batchNo,
      quantity: form.quantity,
      unit: form.unit,
      standard_type: form.standardType,
      standard_no: form.standardNo,
      planned_date: formatDate(form.plannedDate),
      note: form.note,
      status: 'pending'
    }
    
    loading.value = true
    
    // 获取认证令牌
    const token = localStorage.getItem('token');
    
    // 调用API创建检验单
    const response = await fetch(`${apiBaseUrl}/quality/inspections/final`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    })
    
    if (response.status === 401) {
      ElMessage.error('认证已过期，请重新登录');
      loading.value = false;
      return;
    }
    
    const result = await response.json()
    
    if (result.success) {
      ElMessage.success('检验单创建成功')
      createDialogVisible.value = false
      getFinalInspections()
    } else {
      ElMessage.error(result.message || '创建检验单失败')
    }
  } catch (error) {
    console.error('表单验证或提交失败:', error)
    ElMessage.error('创建检验单失败')
  } finally {
    loading.value = false
  }
}



// 修改检验弹窗相关功能
const inspectDialogVisible = ref(false)
const inspectFormRef = ref(null)
const inspectForm = reactive({
  id: '',
  inspection_no: '',
  materials:{inspection_items:[]},
  items: [],
  inspector: '',
  inspector_id: '',
  inspectionDate: new Date(),
  note: ''
})

// 检验表单验证规则
const inspectRules = {
  inspector: [
    { required: true, message: '请输入检验员姓名', trigger: 'blur' }
  ],
  inspectionDate: [
    { required: true, message: '请选择检验日期', trigger: 'change' }
  ],
  items: [
    {
      validator: (rule, value, callback) => {
        if (value.some(item => !item.actual_value)) {
          callback(new Error('请填写所有检验项的实际值'))
        } else if (value.some(item => !item.result)) {
          callback(new Error('请选择所有检验项的结果'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}
// 查看详情
const handleView = async (row) => {
  try{
    await handleGetInspectionDetail(row.id);
    viewDialogVisible.value = true;
  }catch(error){
    console.error('获取检验单详情失败:', error);
    ElMessage.error('获取检验单详情失败: ' + error.message);
  }
}
// 进行检验
const handleInspect = async (row) => {
  try {
    console.log('开始处理检验操作，检验单ID:', row.id);
    
    // 从API获取检验单详情
    const response = await qualityApi.getIncomingInspection(row.id);
    
    if (!response.data || !response.data.success) {
      throw new Error(response.data?.message || '获取检验单详情失败');
    }
    
    const inspectionData = response.data.data;
    console.log('获取到的检验单数据:', inspectionData);
    
    // 设置当前检验单信息 - 确保基本字段正确显示
    let baseInfo = {
      ...inspectionData,
      items: []
    };
    
    // 从materials中提取产品基本信息，如果当前信息为空的话
    if (inspectionData.materials && inspectionData.materials.length > 0) {
      
      const material = inspectionData.materials[0];
      inspectForm.materials = {
          ...material,
          inspection_items: material.inspection_items.map(item=>({...item,actual_value:material.quantity,result:'passed'})) || []
      };
      baseInfo.item_name = baseInfo.item_name || material.material_name || material.product_name || inspectionData.product_name;
      baseInfo.item_code = baseInfo.item_code || material.material_code || material.product_code || inspectionData.product_code;
      baseInfo.quantity = baseInfo.quantity || material.quantity;
      baseInfo.unit = baseInfo.unit || material.unit;
    }
    
    currentInspection.value = baseInfo;
    
    // 初始化表单数据
    inspectForm.id = inspectionData.id;
    inspectForm.inspection_no = inspectionData.inspection_no;
    inspectForm.inspector = '';
    inspectForm.inspector_id = '';
    inspectForm.inspectionDate = new Date();
    inspectForm.note = inspectionData.note || '';
    inspectForm.location_id = inspectionData.location_id;
    
    // 打开检验对话框
    inspectDialogVisible.value = true;
    
  } catch (error) {
    console.error('获取检验单详情失败:', error);
    ElMessage.error('获取检验单详情失败: ' + (error.message || '未知错误'));
  }
}
 

// 提交检验结果
const submitInspection = async () => {
  if (!inspectFormRef.value) return
  
  try {
    await inspectFormRef.value.validate()
    for (const item of inspectForm.materials.inspection_items) {
           if( !item.result ){
              console.log(item);
              ElMessage.error(`${inspectForm.materials.material_name}的检验项${item.item_name}没有填写结果！请检查！`);
              return;
           }
    }
    // 计算检验结果状态
    const allPassed = inspectForm.materials.inspection_items.every(item => item.result === 'passed')
    const status = allPassed ? 'passed' : 'failed'
    
    // 准备提交的数据
    const submitData = {
      id: inspectForm.id,
      inspector_id: inspectForm.inspector_id,
      inspection_no: inspectForm.inspection_no,
      inspector_name: inspectForm.inspector,
      actual_date: formatDate(inspectForm.inspectionDate),
      note: inspectForm.note,
      status: status,
      materials: [{
        material_id: inspectForm.materials.material_id,
        material_name: inspectForm.materials.material_name,
        specification: inspectForm.materials.specification,
        quantity: inspectForm.materials.quantity,
        unit: inspectForm.materials.unit,
        template_id: inspectForm.materials.template_id,
        inspection_items: inspectForm.materials.inspection_items.map(item => ({
          item_id: item.id || item.item_id,
          item_name: item.item_name,
          standard: item.standard,
          type: item.type,
          is_critical: item.is_critical,
          actual_value: item.actual_value,
          result: item.result,
          remarks: item.remarks,
          inspection_item_id: item.inspection_item_id
        }))
      }]
    }
    
    console.log('提交检验结果:',inspectForm.location_id, submitData)
    
    // 提交检验结果
    const response = await qualityApi.updateFinalInspection(submitData)
    
    if (response.data.success) {
      ElMessage.success('检验结果提交成功')
      inspectDialogVisible.value = false // 关闭检验对话框
      
      // 如果质检合格，自动创建入库单
      if (status === 'passed') {
        try {
          // 获取合适的仓库ID
          let locationId = 2; // 默认产品仓库ID
          
          // 尝试从检验单中获取仓库ID
          if (inspectForm.location_id) {
            locationId = inspectForm.location_id;
          } else {
            try {
              // 尝试获取默认产品仓库
              const locationsResponse = await inventoryApi.getLocations({
                type: 'product',
                status: 'active'
              });
              
              if (locationsResponse.data && Array.isArray(locationsResponse.data) && locationsResponse.data.length > 0) {
                // 使用第一个产品仓库
                locationId = locationsResponse.data[0].id;
                console.log('使用产品仓库:', locationId);
              } else if (locationsResponse.data && locationsResponse.data.items && 
                       Array.isArray(locationsResponse.data.items) && locationsResponse.data.items.length > 0) {
                // 另一种响应结构
                locationId = locationsResponse.data.items[0].id;
                console.log('使用产品仓库 (items):', locationId);
              }
            } catch (warehouseError) {
              console.error('获取仓库列表失败，使用默认仓库ID:', warehouseError);
            }
          }
          
          // 准备创建入库单的数据
          const inboundData = {
            inbound_date: formatDate(new Date()), // 使用当前日期作为入库日期
            location_id: locationId, // 使用动态获取的产品仓库ID
            operator: authStore.user?.username || authStore.user?.name || localStorage.getItem('username') || '系统',
            remark: `从质检单 ${inspectForm.inspection_no} 自动生成入库单`,
            inspection_id: inspectForm.id,
            inspection_no: inspectForm.inspection_no,
            items: inspectForm.items
              .filter(item => {
                // 只使用有效的检验项
                const isValid = item && 
                  (item.material_id || item.item_id) && 
                  (item.quantity > 0 || inspectForm.quantity > 0);
                
                if (!isValid) {
                  console.warn('跳过无效的物料项:', item);
                }
                return isValid;
              })
              .map(item => {
                // 获取商品ID
                const materialId = item.material_id || item.item_id;
                // 获取单位ID
                const unitId = item.unit_id || 1; // 默认使用1作为单位ID
                // 获取数量
                const quantity = Number(item.quantity || inspectForm.quantity || 1);
                
                return {
                  material_id: materialId,
                  quantity: quantity,
                  unit_id: unitId,
                  batch_no: item.batch_no || null,
                  remark: item.remarks || item.remark || null
                };
              })
          }

          // 如果物料项为空，则使用检验单的产品作为入库项
          if (!inboundData.items.length) {
            console.warn('检验项目中没有有效的物料项，使用检验单产品作为入库项');
            inboundData.items = [{
              material_id: inspectForm.product_id || 1, // 假设产品ID
              quantity: inspectForm.quantity || 1,
              unit_id: inspectForm.unit_id || 1,
            }];
          }
          
          console.log('创建入库单数据:', inboundData)
          
          // 调用创建入库单的API
          const inboundResponse = await inventoryApi.createInboundFromQuality(inboundData)
          
          if (inboundResponse.data.success) {
            ElMessage.success(`质检合格，自动创建入库单成功：${inboundResponse.data.data.inbound_no}`)
          } else {
            ElMessage.warning(`质检合格，但自动创建入库单失败：${inboundResponse.data.message}`)
          }
        } catch (inboundError) {
          console.error('自动创建入库单失败:', inboundError)
          ElMessage.error(`自动创建入库单失败: ${inboundError.message || '未知错误'}`)
        }
      }
      
      // 重新加载列表
      getFinalInspections()
    } else {
      ElMessage.error(response.data.message || '提交检验结果失败')
    }
  } catch (error) {
    console.error('提交检验结果出错:', error)
    ElMessage.error('提交检验结果失败: ' + (error.message || '未知错误'))
  }
}

// 从质检单创建入库单
const createInboundFromQualityInspection = async (inspectionId) => {
  try {
    // 获取完整的检验单详情，确保有所有需要的数据
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('未找到认证令牌，请先登录');
    }
    
    // 从API获取检验单详情
    const response = await fetch(`${apiBaseUrl}/quality/inspections/${inspectionId}?with_details=true`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.status === 401) {
      throw new Error('认证已过期，请重新登录');
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP错误: ${response.status} ${errorText}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '获取检验单详情失败');
    }
    
    const inspectionData = result.data;
    console.log('获取到的检验单完整数据:', inspectionData);
    
    // 检查是否有关联的工单和产品信息
    if (!inspectionData.reference_id || !inspectionData.product_id) {
      throw new Error('检验单缺少关联工单或产品信息，无法自动创建入库单');
    }
    
    // 获取可用仓库
    const warehouseResponse = await fetch(`${apiBaseUrl}/inventory/locations`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!warehouseResponse.ok) {
      throw new Error('获取仓库信息失败');
    }
    
    const warehouseResult = await warehouseResponse.json();
    let warehouseData = warehouseResult.data || warehouseResult;
    if (!Array.isArray(warehouseData) && warehouseData.items) {
      warehouseData = warehouseData.items;
    }
    
    if (!warehouseData || warehouseData.length === 0) {
      throw new Error('没有可用的仓库，无法创建入库单');
    }
    
    // 使用第一个可用仓库
    const warehouseId = Number(warehouseData[0].id);
    console.log('使用仓库ID:', warehouseId);
    
    // 准备入库产品数据
    const today = new Date();
    const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    // 准备入库单数据
    const inboundData = {
      inbound_date: formattedDate,
      location_id: warehouseId,
      status: 'draft',
      operator: inspectForm.inspector || '系统自动',
      remark: `由成品质检单${inspectionData.inspection_no}自动生成，检验合格的产品`,
      items: [{
        material_id: inspectionData.product_id,
        material_code: inspectionData.product_code || '',
        material_name: inspectionData.product_name || inspectionData.item_name,
        specification: inspectionData.specification || '',
        quantity: Number(inspectionData.quantity) || 0,
        unit_id: inspectionData.unit_id || 1,
        unit_name: inspectionData.unit || '个',
        batch_no: inspectionData.batch_no || '',
        production_date: formattedDate,
        remarks: `来自质检单${inspectionData.inspection_no}的合格产品`
      }],
      // 额外信息
      from_inspection: true,
      inspection_id: inspectionData.id,
      inspection_no: inspectionData.inspection_no,
      reference_id: inspectionData.reference_id,
      reference_no: inspectionData.reference_no
    };
    
    console.log('提交入库单数据:', inboundData);
    
    // 调用API创建入库单
    const inboundResponse = await fetch(`${apiBaseUrl}/inventory/inbound`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(inboundData)
    });
    
    if (!inboundResponse.ok) {
      const errorText = await inboundResponse.text();
      throw new Error(`创建入库单失败: ${inboundResponse.status} ${errorText}`);
    }
    
    const inboundResult = await inboundResponse.json();
    
    if (inboundResult.success) {
      const inboundNo = inboundResult.data?.inbound_no || '未知单号';
      ElMessage.success(`检验合格！已自动创建入库单：${inboundNo}`);
      // 打开入库单页面
      window.open(`/inventory/inbound?inbound_no=${inboundNo}`, '_blank');
    } else {
      throw new Error(inboundResult.message || '创建入库单失败');
    }
  } catch (error) {
    console.error('创建入库单失败:', error);
    throw error;
  }
}

// 处理下拉菜单命令
const handleDropdownCommand = (command, row) => {
  if (command === 'report') {
    handleReport(row)
  } else if (command === 'review') {
    handleReview(row)
  } else if (command === 'certificate') {
    handleGenerateCertificate(row)
  } else if (command === 'print') {
    handlePrint(row)
  } else if (command === 'delete') {
    handleDelete(row)
  }
}

// 查看报告
const handleReport = (row) => {
  // 先获取检验单详情，确保数据完整
  handleGetInspectionDetail(row.id).then(() => {
    reportDialogVisible.value = true;
  }).catch(error => {
    ElMessage.error('获取检验报告数据失败: ' + error.message);
  });
}

// 复检
const handleReview = (row) => {
  ElMessageBox.confirm('确定要对该检验单进行复检吗?', '复检确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 先获取检验单详情
    handleGetInspectionDetail(row.id).then(() => {
      // 复制当前检验单信息作为新的检验，状态改为review
      inspectForm.id = currentInspection.value.id;
      inspectForm.inspection_no = currentInspection.value.inspection_no;
      inspectForm.items = currentInspection.value.items.map(item => ({
        ...item,
        actual_value: item.actual_value || '',
        result: '',
        remarks: ''
      }));
      inspectForm.inspector = '';
      inspectForm.inspectionDate = new Date();
      inspectForm.note = currentInspection.value.note + ' (复检)';
      
      inspectDialogVisible.value = true;
    }).catch(error => {
      ElMessage.error('准备复检失败: ' + error.message);
    });
  }).catch(() => {
    // 用户取消操作
  });
}

// 获取检验单详情的通用方法
const handleGetInspectionDetail = async (id) => {
  try {
    const response = await qualityApi.getInspectionDetail(id, {with_details: true});
    const inspectionData = response.data.data;
    
    console.log('获取到的检验单原始数据:', inspectionData);
    
    // 处理检验项目数据 - 使用多层回退策略
    let items = [];
    
    // 策略1: 优先从materials.inspection_items获取（实际检验结果）
    if (inspectionData.materials && Array.isArray(inspectionData.materials) && inspectionData.materials.length > 0) {
      const material = inspectionData.materials[0];
      if (material.inspection_items && Array.isArray(material.inspection_items) && material.inspection_items.length > 0) {
        items = material.inspection_items.map(item => ({
          ...item,
          item_name: item.item_name || '',
          standard: item.standard || '',
          type: item.type || 'visual',
          is_critical: item.is_critical || false,
          actual_value: item.actual_value || '',
          result: item.result || '',
          remarks: item.remarks || ''
        }));
        console.log('使用materials.inspection_items数据:', items);
      }
    }
    
    // 策略2: 如果materials中没有数据，使用全局inspectionItems
    if (items.length === 0 && inspectionData.inspectionItems && Array.isArray(inspectionData.inspectionItems)) {
      items = inspectionData.inspectionItems.map(item => ({
        ...item,
        item_name: item.item_name || '',
        standard: item.standard || '',
        type: item.type || 'visual',
        is_critical: item.is_critical || false,
        actual_value: item.actual_value || '',
        result: item.result || '',
        remarks: item.remarks || ''
      }));
      console.log('使用inspectionItems数据:', items);
    }
    
    // 策略3: 如果都没有，使用空数组但确保结构正确
    if (items.length === 0) {
      console.log('未找到检验项目数据，使用空数组');
    }
    
    // 设置当前检验单信息
    currentInspection.value = {
      ...inspectionData,
      items: items,
      item_name: inspectionData.product_name || inspectionData.item_name || '',
      item_code: inspectionData.product_code || inspectionData.item_code || '',
      quantity: inspectionData.quantity || 0,
      unit: inspectionData.unit || '个'
    };
    
    console.log('处理后的检验单详情:', currentInspection.value);
    console.log('检验项目数量:', currentInspection.value.items.length);
    
    return currentInspection.value;
  } catch (error) {
    console.error('获取检验单详情失败:', error);
    ElMessage.error('获取检验单详情失败: ' + error.message);
    throw error;
  }
}

// 生成合格证
const handleGenerateCertificate = (row) => {
  // 检查检验单是否合格
  if (row.status !== 'passed') {
    ElMessage.warning('只能为合格的检验单生成合格证书');
    return;
  }
  
  // 获取检验单详情并显示合格证书
  handleGetInspectionDetail(row.id).then(() => {
    certificateDialogVisible.value = true;
  }).catch(error => {
    ElMessage.error('获取合格证书数据失败: ' + error.message);
  });
}

// 打印报告
const handlePrint = (row) => {
  // 获取检验单详情并显示打印预览
  handleGetInspectionDetail(row.id).then(() => {
    reportDialogVisible.value = true;
    // 延迟一下再执行打印，确保内容已经渲染
    setTimeout(() => {
      handlePrintReport();
    }, 500);
  }).catch(error => {
    ElMessage.error('获取打印数据失败: ' + error.message);
  });
}

// 删除检验单
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除检验单 ${row.inspection_no || row.id} 吗？删除后无法恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    );
    
    // 显示加载状态
    const loadingInstance = ElLoading.service({
      lock: true,
      text: '正在删除...',
      background: 'rgba(0, 0, 0, 0.7)'
    });
    
    try {
      // 调用删除API
      const response = await qualityApi.deleteInspection(row.id);
      
      if (response.data && response.data.success) {
        ElMessage.success('检验单删除成功');
        
        // 重新加载数据
        await getFinalInspections();
        
      } else {
        ElMessage.error(response.data?.message || '删除失败');
      }
    } catch (apiError) {
      console.error('删除API调用失败:', apiError);
      ElMessage.error('删除失败: ' + (apiError.response?.data?.message || apiError.message));
    } finally {
      loadingInstance.close();
    }
    
  } catch (error) {
    // 用户取消删除
    console.log('用户取消删除操作');
  }
}

// 打印报告实现
const handlePrintReport = () => {
  if (currentInspection.value) {
    const reportContent = generateReportContent(currentInspection.value);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(reportContent);
      printWindow.document.close();
      
      // 等待内容加载完成后再打印
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      };
    }
  }
}

// 生成打印报告内容
const generateReportContent = (inspectionData) => {
  if (!inspectionData) return '';
  
  // 从items数组获取检验项目数据
  const items = inspectionData.items || [];
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.item_name || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.standard || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${getTypeText(item.type) || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${item.is_critical ? '是' : '否'}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.actual_value || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">
        <span style="padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold; 
          background-color: ${item.result === 'passed' ? '#d4edda' : '#f8d7da'}; 
          color: ${item.result === 'passed' ? '#155724' : '#721c24'};">
          ${item.result === 'passed' ? '合格' : (item.result === 'failed' ? '不合格' : (item.result || '-'))}
        </span>
      </td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.remarks || item.remark || ''}</td>
    </tr>
  `).join('');
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>成品检验报告 - ${inspectionData.inspection_no}</title>
      <style>
        * { box-sizing: border-box; }
        body { 
          font-family: 'Microsoft YaHei', 'SimSun', Arial, sans-serif; 
          margin: 20px; 
          font-size: 14px;
          line-height: 1.6;
          color: #333;
          background: white;
        }
        
        .header { 
          text-align: center; 
          margin-bottom: 30px; 
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
        }
        
        .header h1 { 
          font-size: 24px; 
          margin: 0 0 10px 0; 
          color: #333; 
          font-weight: bold;
        }
        
        .header .subtitle { 
          font-size: 16px; 
          color: #666; 
          margin: 5px 0;
        }
        
        .info-section { 
          margin-bottom: 25px;
          border: 1px solid #ddd;
          border-radius: 5px;
          overflow: hidden;
        }
        
        .info-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 0;
        }
        
        .info-table td { 
          border: 1px solid #ddd; 
          padding: 12px 15px; 
          vertical-align: middle;
          font-size: 14px;
        }
        
        .info-table .label { 
          font-weight: bold; 
          background-color: #f8f9fa; 
          width: 120px;
          text-align: right;
        }
        
        .items-section { 
          margin-bottom: 25px;
          border: 1px solid #ddd;
          border-radius: 5px;
          overflow: hidden;
        }
        
        .items-section h3 {
          margin: 0;
          padding: 15px 20px;
          background-color: #f8f9fa;
          border-bottom: 1px solid #ddd;
          font-size: 16px;
          font-weight: bold;
        }
        
        .items-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 0;
        }
        
        .items-table th { 
          background-color: #f8f9fa; 
          font-weight: bold;
          font-size: 14px;
          padding: 12px 15px;
          border: 1px solid #ddd;
          text-align: center;
          white-space: nowrap;
        }
        
        .items-table td { 
          padding: 8px 15px; 
          border: 1px solid #ddd; 
          text-align: left;
          vertical-align: top;
          font-size: 13px;
        }
        
        .items-table td:nth-child(3),
        .items-table td:nth-child(4),
        .items-table td:nth-child(6) {
          text-align: center;
        }
        
        .conclusion { 
          margin: 25px 0; 
          padding: 20px; 
          border: 2px solid #ddd; 
          border-radius: 5px;
          background-color: #f8f9fa;
        }
        
        .conclusion h3 {
          margin: 0 0 15px 0;
          font-size: 16px;
          font-weight: bold;
          color: #333;
        }
        
        .conclusion p {
          margin: 10px 0;
          font-size: 14px;
          line-height: 1.6;
        }
        
        .signatures { 
          margin-top: 50px; 
          display: flex; 
          justify-content: space-between;
          border-top: 1px solid #ddd;
          padding-top: 30px;
        }
        
        .signature-box { 
          width: 45%; 
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 5px;
          background-color: #fafafa;
        }
        
        .signature-box p { 
          margin: 10px 0; 
          font-size: 14px;
        }
        
        .signature-box strong {
          display: inline-block;
          min-width: 80px;
          font-weight: bold;
        }
        
        .signature-line { 
          display: inline-block;
          width: 150px;
          border-bottom: 1px solid #333; 
          height: 20px; 
          margin-left: 10px;
        }
        
        .footer { 
          text-align: center; 
          margin-top: 40px; 
          font-size: 12px; 
          color: #666;
          border-top: 1px solid #ddd;
          padding-top: 20px;
        }
        
        .status-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          display: inline-block;
        }
        
        .status-passed { background-color: #d4edda; color: #155724; }
        .status-failed { background-color: #f8d7da; color: #721c24; }
        
        @media print {
          body { margin: 15px; font-size: 12px; }
          .header h1 { font-size: 20px; }
          .header .subtitle { font-size: 14px; }
          .info-table td { padding: 8px 10px; font-size: 12px; }
          .items-table th { padding: 8px 10px; font-size: 12px; }
          .items-table td { padding: 6px 10px; font-size: 11px; }
          .conclusion { margin: 20px 0; padding: 15px; }
          .signatures { margin-top: 30px; }
          .signature-box { padding: 15px; }
          .footer { margin-top: 30px; }
          
          @page {
            margin: 15mm;
            size: A4;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>成品检验报告</h1>
        <div class="subtitle">报告编号：${inspectionData.inspection_no || ''}</div>
        <div class="subtitle">检验日期：${formatDate(inspectionData.actual_date) || ''}</div>
      </div>
      
      <div class="info-section">
        <table class="info-table">
          <tr>
            <td class="label">产品名称</td>
            <td>${inspectionData.product_name || inspectionData.productName || '-'}</td>
            <td class="label">产品型号</td>
            <td>${inspectionData.product_code || inspectionData.specs || '-'}</td>
          </tr>
          <tr>
            <td class="label">工单号</td>
            <td>${inspectionData.work_order_no || inspectionData.workOrderNo || '-'}</td>
            <td class="label">批次号</td>
            <td>${inspectionData.batch_no || inspectionData.batchNo || '-'}</td>
          </tr>
          <tr>
            <td class="label">检验数量</td>
            <td>${inspectionData.quantity || 0} ${inspectionData.unit || ''}</td>
            <td class="label">检验员</td>
            <td>${inspectionData.inspector_name || inspectionData.inspector || '-'}</td>
          </tr>
          <tr>
            <td class="label">检验结果</td>
            <td>
              <span class="status-badge status-${inspectionData.status}">
                ${getStatusText(inspectionData.status)}
              </span>
            </td>
            <td class="label">检验日期</td>
            <td>${formatDate(inspectionData.actual_date)}</td>
          </tr>
        </table>
      </div>
      
      <div class="items-section">
        <h3>检验项目详情</h3>
        <table class="items-table">
          <thead>
            <tr>
              <th style="width: 15%;">检验项目</th>
              <th style="width: 20%;">检验标准</th>
              <th style="width: 10%;">检验类型</th>
              <th style="width: 8%;">关键项</th>
              <th style="width: 17%;">实际值</th>
              <th style="width: 10%;">结果</th>
              <th style="width: 20%;">备注</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
      </div>
      
      <div class="conclusion">
        <h3>检验结论</h3>
        <p>根据检验结果，本批次产品<span class="status-badge status-${inspectionData.status}">${getStatusText(inspectionData.status)}</span></p>
        ${inspectionData.note ? `<p><strong>备注：</strong>${inspectionData.note}</p>` : ''}
      </div>
      
      <div class="signatures">
        <div class="signature-box">
          <p><strong>检验员：</strong><span class="signature-line"></span></p>
          <p><strong>姓名：</strong>${inspectionData.inspector_name || inspectionData.inspector || '____________'}</p>
          <p><strong>日期：</strong>${formatDate(inspectionData.inspectionDate)}</p>
        </div>
        <div class="signature-box">
          <p><strong>审核人：</strong><span class="signature-line"></span></p>
          <p><strong>姓名：</strong>____________</p>
          <p><strong>日期：</strong>____________</p>
        </div>
      </div>
      
      <div class="footer">
        <p>此报告为系统自动生成，具有同等法律效力 | 生成时间：${new Date().toLocaleString()}</p>
      </div>
    </body>
    </html>
  `;
}

// 打印合格证书
const handlePrintCertificate = () => {
  // 获取证书内容
  const certificateContent = document.querySelector('.certificate-container');
  if (!certificateContent) {
    ElMessage.error('无法获取证书内容');
    return;
  }
  
  // 创建打印窗口
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    ElMessage.error('无法创建打印窗口，请检查浏览器是否阻止了弹出窗口');
    return;
  }
  
  // 添加样式
  const style = printWindow.document.createElement('style');
  style.textContent = `
    body { font-family: Arial, sans-serif; margin: 20px; }
    .text-center { text-align: center; }
    .certificate-header { margin-bottom: 20px; }
    .info-row { margin: 12px 0; }
    .info-label { font-weight: bold; display: inline-block; width: 120px; }
    .certificate-declaration { margin: 30px 0; }
    .certificate-seal { margin-top: 80px; display: flex; justify-content: space-between; }
    .seal-item { width: 30%; }
    .company-seal { margin: 20px 0; height: 100px; border: 2px dashed #999; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    @media print { button { display: none; } }
  `;
  
  // 设置标题
  printWindow.document.title = `合格证书 - ${currentInspection.value.inspection_no}`;
  
  // 添加内容
  printWindow.document.body.innerHTML = certificateContent.innerHTML;
  printWindow.document.head.appendChild(style);
  
  // 添加打印脚本
  const script = printWindow.document.createElement('script');
  script.textContent = 'window.onload = function() { window.print(); }';
  printWindow.document.body.appendChild(script);
}

// 创建入库单
const createInventoryInbound = async () => {
  try {
    // 准备入库单数据
    const inboundData = {
      inbound_date: formatDate(new Date()),
      location_id: defaultLocationId.value,
      operator: authStore.user?.username || authStore.user?.name || localStorage.getItem('username') || '系统',
      remark: `由质检单 ${inspectForm.inspection_no} 自动生成`,
      inspection_id: inspectForm.id,
      inspection_no: inspectForm.inspection_no,
      items: inspectForm.items.map(item => ({
        material_id: item.material_id,
        quantity: item.quantity,
        unit_id: item.unit_id,
        remark: item.note
      }))
    }
    
    console.log('准备创建入库单数据:', inboundData)
    
    // 调用API创建入库单
    const response = await inventoryApi.createInboundFromQuality(inboundData)
    
    if (response && response.data && response.data.success) {
      ElMessage.success('质检合格，入库单已自动创建')
      // 刷新数据
      getFinalInspections()
    } else {
      ElMessage.warning('入库单创建失败，请手动创建入库单')
      console.error('创建入库单失败:', response)
    }
  } catch (error) {
    console.error('创建入库单异常:', error)
    ElMessage.error('创建入库单时发生错误')
  }
}
</script>

<style scoped>
.inspection-container {
  padding: 16px;
}

.search-container {
  margin-bottom: 16px;
}

.search-buttons {
  display: flex;
  gap: 8px;
}

.stat-cards {
  display: flex;
  margin-bottom: 16px;
  gap: 16px;
}

.stat-card {
  background-color: #fff;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  flex: 1;
  text-align: center;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.unit-text {
  margin-left: 8px;
}

.inspection-criteria {
  margin-top: 16px;
}

.criteria-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.criteria-item {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #eee;
}

.criteria-item:last-child {
  border-bottom: none;
}

.certificate-container {
  padding: 20px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #f7f7f7;
}

.certificate-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 2px solid #409EFF;
}

.certificate-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
}

/* 添加表格操作按钮的统一样式 */
:deep(.el-table .el-button) {
  vertical-align: middle !important;
}

:deep(.el-table .el-dropdown .el-button) {
  vertical-align: middle !important;
  padding: 2px 4px !important;
  line-height: 1.5 !important;
  height: 24px !important;
}

/* 确保所有按钮图标垂直对齐 */
:deep(.el-button .el-icon) {
  vertical-align: middle !important;
}
</style> 