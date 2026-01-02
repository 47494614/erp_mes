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
        <div class="stat-value">{{ inspectionStats.partial }}</div>
        <div class="stat-label">部分合格</div>
      </div>
    </div>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>来料检验管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <div class="search-container">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-input
              v-model="searchKeyword"
              placeholder="请输入检验单号/物料名称/供应商"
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
              <el-option label="部分合格" value="partial" />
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
          
          <el-col :span="8">
            <div class="search-buttons">
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>查询
              </el-button>
              
              <el-button v-permission="'quality:incoming:add'" type="primary" @click="handleCreate">
                <el-icon><Plus /></el-icon>新增
              </el-button>
              
              <el-button type="success" @click="handleBatchPrint" :disabled="selectedRows.length === 0">
                <el-icon><Printer /></el-icon>批量打印 {{ selectedRows.length > 0 ? `(${selectedRows.length})` : '' }}
              </el-button>
              
              <!-- <el-dropdown @command="handlePrintSettings" style="margin-left: 8px;">
                <el-button type="info">
                  <el-icon><Setting /></el-icon>打印设置
                  <el-icon class="el-icon--right"><arrow-down /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="settings">打印设置</el-dropdown-item>
                    <el-dropdown-item command="template">模板管理</el-dropdown-item>
                    <el-dropdown-item command="history">打印历史</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown> -->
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
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="inspectionNo" label="检验单号" min-width="120" />
        <el-table-column prop="purchaseOrderNo" label="采购单号" min-width="150" />
        <el-table-column prop="product_name" label="物料名称" min-width="180">
          <template #default="{ row }">
            {{ row.product_name || extractMaterialName(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="product_code" label="产品型号" min-width="120">
          <template #default="{ row }">
            {{ row.product_code || row.specs || row.item_specs || row.material?.specs || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="supplierName" label="供应商" min-width="220" />
        <el-table-column prop="batchNo" label="批次号" min-width="120" />
        <el-table-column prop="quantity" label="数量" min-width="100">
          <template #default="scope">
            {{ scope.row.quantity }} {{ scope.row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="inspectionDate" label="检验日期" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.inspectionDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="inspector" label="检验员" min-width="120" />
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
            <el-button v-permission="'quality:incoming:audit'"
              v-if="scope.row.status === 'pending'"
              link
              type="primary"
              size="small"
              @click="handleInspect(scope.row)"
            >
              <el-icon><Check /></el-icon>检验
            </el-button>
            <el-button v-permission="'quality:incoming:delete'"
              v-if="scope.row.status === 'pending'"
              link
              type="primary"
              size="small"
              @click="handleDelete(scope.row)"
            >
              <el-icon><Delete /></el-icon>删除
            </el-button>
            <el-dropdown v-if="scope.row.status !== 'pending'" @command="command => handleDropdownCommand(command, scope.row)">
              <el-button link type="success" size="small">
                <el-icon><arrow-down /></el-icon>更多
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="report">查看报告</el-dropdown-item>
                  <el-dropdown-item command="preview">打印预览</el-dropdown-item>
                  <el-dropdown-item v-if="scope.row.status === 'failed'" command="review">复检</el-dropdown-item>
                  <el-dropdown-item command="print">打印报告</el-dropdown-item>
                  <el-dropdown-item v-if="scope.row.status === 'passed'" command="certificate">打印合格证</el-dropdown-item>
                  
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:currentPage="currentPage"
          v-model:pageSize="pageSize"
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
      title="新建来料检验单"
      width="800px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="采购单号" prop="purchaseOrderNo">
          <el-input placeholder="选择订单" readonly v-model="form.purchaseOrderNo" @click="openChoiceOrdersDlg()" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceOrdersDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
           <!-- <el-select 
            v-model="form.purchaseOrderNo" 
            placeholder="选择采购单号"
            filterable
            @change="handlePurchaseOrderChange"
            :loading="loading"
            @focus="fetchPurchaseOrders"
          >
            <el-option 
              v-for="order in purchaseOrderOptions" 
              :key="order.id" 
              :label="order.orderNo + '-' + order.supplierName " 
              :value="order.id"
            >
              <span>{{ order.orderNo }} - {{ order.supplierName }}</span>
            </el-option>
            <template #empty>
              <div v-if="loading">加载中...</div>
              <div v-else>暂无数据</div>
            </template>
          </el-select>  -->
        </el-form-item>
        
        <el-form-item label="供应商" prop="supplierName">
          <el-input v-model="form.supplierName" disabled />
        </el-form-item>
        
        <el-divider content-position="center">检查物料列表</el-divider>
        <div class="materials-table-container">
            <el-table 
              :data="form.items||[]" 
              border 
              style="width: 100%" 
              table-layout="fixed"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              empty-text="请选择采购订单"
            >
              <el-table-column label="产品编码" prop="code" width="100" />
              <el-table-column label="产品名称" prop="name" width="200" />
              <el-table-column label="产品规格" prop="specs" width="100" />
              <el-table-column label="检验模板" prop="template_name" width="150" >
                <template #default="scope">
                  {{ scope.row.template_name }}
                </template>
              </el-table-column>
              <el-table-column label="数量" prop="quantity"  width="100">
               
              </el-table-column>
              <el-table-column prop="total_price" label="总价" width="120">
              </el-table-column>
              <el-table-column label="单位" prop="unit" width="70" />
              
            </el-table>
           
          </div>
        <!-- <el-form-item label="检验模板" prop="template_id">
          <el-select 
            v-model="form.template_id" 
            placeholder="选择检验模板"
            filterable
           
          >
            <el-option 
              v-for="material in templatesOptions" 
              :key="material.id" 
              :label="material.template_name-material.product_names" 
              :value="material.id" 
            />
          </el-select>
        </el-form-item> -->
        
        <!-- <el-form-item label="物料型号" prop="specs">
          <el-input v-model="form.specs" placeholder="物料型号" disabled />
        </el-form-item> -->
        
        <el-form-item label="批次号" prop="batchNo">
          <el-input v-model="form.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        
        <el-form-item label="检验数量" prop="quantity">
          <el-input-number v-model="form.quantity" :min="1" />
          <span class="unit-text">{{ form.unit }}</span>
        </el-form-item>
        
        <el-form-item label="到货日期" prop="arrivalDate">
          <el-date-picker 
            v-model="form.arrivalDate"
            type="date"
            placeholder="选择到货日期"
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
    
    <!-- 检验单详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`检验单详情 - ${currentInspection?.inspectionNo}`"
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="检验单号">{{ currentInspection?.inspectionNo }}</el-descriptions-item>
        <el-descriptions-item label="采购单号">{{ currentInspection?.purchaseOrderNo }}</el-descriptions-item>
        <el-descriptions-item label="物料名称">{{ currentInspection?.product_name || currentInspection?.materialName }}</el-descriptions-item>
        <el-descriptions-item label="产品型号">{{ currentInspection?.product_code || currentInspection?.specs || currentInspection?.item_specs || extractMaterialSpecs(currentInspection) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentInspection?.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentInspection?.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ currentInspection?.quantity }} {{ currentInspection?.unit }}</el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ currentInspection?.inspectionDate }}</el-descriptions-item>
        <el-descriptions-item label="检验状态">
          <el-tag :type="getStatusType(currentInspection?.status)">
            {{ getStatusText(currentInspection?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="检验员">{{ currentInspection?.inspector || '-' }}</el-descriptions-item>
        <el-descriptions-item v-if="currentInspection?.is_review" label="复检信息" :span="2">
          <div class="review-info">
            <el-tag type="warning">已复检</el-tag>
            <span class="review-date">复检日期: {{ formatDate(currentInspection?.review_date) }}</span>
            <span class="review-reason">原因: {{ getReviewReasonText(currentInspection?.review_reason) }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentInspection?.note || '-' }}</el-descriptions-item>
      </el-descriptions>
      
      <!-- 物料和检验项列表 - 使用Tab方式 -->
      <div class="inspection-items" v-if="currentInspection?.items?.length">
        <h3>检验项详情</h3>
        
        <!-- 按物料Tab分组显示检验项 -->
        <div v-if="currentInspection?.materials?.length" class="materials-tabs-section">
          <el-tabs v-model="activeMaterialTab" type="card" class="detail-material-tabs">
            <el-tab-pane 
              v-for="(material, index) in currentInspection.materials" 
              :key="material.material_id"
              :label="getMaterialTabLabel(material, index)"
              :name="material.material_id?.toString() || index.toString()"
            >
              <!-- 物料基本信息 -->
              <div class="material-info-card">
                <el-descriptions :column="3" border size="small">
                  <el-descriptions-item label="物料名称">{{ material.material_name || material.product_name }}</el-descriptions-item>
                  
                  <el-descriptions-item label="数量">{{ material.quantity }} {{ material.unit }}</el-descriptions-item>
                  <el-descriptions-item label="检验项数量">{{ material.inspection_items?.length || 0 }}项</el-descriptions-item>
                  <el-descriptions-item label="物料编码">{{ material.material_code || material.product_code }}</el-descriptions-item>
                  <el-descriptions-item label="规格">{{ material.specification || material.specs || '-' }}</el-descriptions-item>
                </el-descriptions>
              </div>
              
              <!-- 检验项表格 -->
              <div class="inspection-items-table">
                <h4>检验项目</h4>
                <el-table :data="material.inspection_items" border>
                  <el-table-column type="index" width="50" label="序号" />
                  <el-table-column prop="item_name" label="检验项目" min-width="120" />
                  <el-table-column prop="standard" label="检验标准" min-width="120" />
                  <el-table-column prop="actual_value" label="实际值" min-width="100">
                   
                  </el-table-column>
                  <el-table-column label="检验结果" width="100">
                    <template #default="scope">
                      <el-tag :type="getResultTagType(scope.row)" size="small">
                        {{ getResultText(scope.row) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="is_critical" label="关键项" width="80">
                    <template #default="scope">
                      <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                        {{ scope.row.is_critical ? '是' : '否' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="remarks" label="备注" min-width="120" />
                </el-table>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        
        <!-- 兼容旧格式，如果没有materials字段则显示items -->
        <div v-else>
          <el-table :data="currentInspection.items" border>
            <el-table-column label="物料信息" min-width="180">
              <template #default="scope">
                <div style="font-weight: bold;">{{ scope.row.material_name || scope.row.product_name || '未知物料' }}</div>
                <div style="font-size: 12px; color: #666;">{{ scope.row.material_code || scope.row.product_code }}</div>
                <div style="font-size: 12px; color: #666;" v-if="scope.row.material_spec">规格: {{ scope.row.material_spec }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="item_name" label="检验项目" min-width="120" />
            <el-table-column prop="standard" label="检验标准" min-width="120" />
            <el-table-column prop="actual_value" label="实际值" min-width="100">
              <template #default="scope">
                <span :style="getActualValueStyle(scope.row)">
                  {{ formatActualValue(scope.row) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="检验结果" width="100">
              <template #default="scope">
                <el-tag :type="getResultTagType(scope.row)" size="small">
                  {{ getResultText(scope.row) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remarks" label="备注" min-width="120" />
          </el-table>
        </div>
      </div>
    </el-dialog>
    
    <!-- 检验操作弹窗 -->
    <el-dialog
      v-model="inspectDialogVisible"
      :title="`检验操作 - ${currentInspection?.inspectionNo}`"
      width="1200px"
      destroy-on-close
    >
      <el-form ref="inspectFormRef" :model="inspectForm" :rules="inspectRules" label-width="100px">
        <!-- 物料和检验项目标签页 -->
        <el-tabs v-model="activeMaterialTab" type="card" class="material-tabs">
          <el-tab-pane 
            v-for="(material, materialIndex) in inspectForm.materials" 
            :key="material.material_id"
            :label="`${material.material_name} (${material.specification || '无规格'})`"
            :name="material.material_id.toString()"
          >
            <div class="material-info">
              <el-descriptions :column="4" border size="small">
                <el-descriptions-item label="物料名称">{{ material.material_name }}</el-descriptions-item>
                <el-descriptions-item label="规格">{{ material.specification || '-' }}</el-descriptions-item>
                <el-descriptions-item label="数量">{{ material.quantity }} {{ material.unit }}</el-descriptions-item>
                <el-descriptions-item label="检验项数量">{{ material.inspection_items?.length || 0 }}项</el-descriptions-item>
              </el-descriptions>
            </div>
            
            <div class="inspection-items-container">
              <h4>检验项目</h4>
              <el-table :data="material.inspection_items" border>
                <el-table-column type="index" width="50" label="序号" />
                <el-table-column prop="item_name" label="检验项目" min-width="150" />
                <el-table-column prop="standard" label="检验标准" min-width="200" />
                <el-table-column prop="type" label="检验类型" width="120">
                  <template #default="scope">
                    {{ getInspectionTypeText(scope.row.type) }}
                  </template>
                </el-table-column>
                <el-table-column prop="is_critical" label="关键项" width="80">
                  <template #default="scope">
                    <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                      {{ scope.row.is_critical ? '是' : '否' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="actual_value" label="实际值" min-width="120">
                  <template #default="scope">
                    <el-input 
                      v-model="scope.row.actual_value" 
                      placeholder="请输入实际值"
                      :disabled="inspectForm.readonly"
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="result" label="结果" min-width="100">
                  <template #default="scope">
                    <el-select 
                      v-model="scope.row.result" 
                      placeholder="选择结果"
                      :disabled="inspectForm.readonly"
                      @change="updateMaterialStatus(materialIndex)"
                    >
                      <el-option label="合格" value="passed" />
                      <el-option label="不合格" value="failed" />
                      <el-option label="免检" value="exempted" />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="remarks" label="备注" min-width="150">
                  <template #default="scope">
                    <el-input 
                      v-model="scope.row.remarks" 
                      placeholder="请输入备注"
                      :disabled="inspectForm.readonly"
                    />
                  </template>
                </el-table-column>
              </el-table>
              
              <!-- 物料检验状态总结 -->
              <div class="material-status" v-if="getMaterialStatus(material)">
                <el-alert 
                  :title="getMaterialStatus(material).text" 
                  :type="getMaterialStatus(material).type"
                  :closable="false"
                  show-icon
                />
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
        
        <!-- 总体检验信息 -->
        <el-divider>总体检验信息</el-divider>
        <el-form-item label="检验员" prop="inspector_name">
          
          <el-input readonly placeholder="请选择检验员" v-model="inspectForm.inspector_name" @click="openChoiceStaffDlg()" clearable>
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
        
        <el-form-item label="总体备注" prop="note">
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
          <el-button type="primary" @click="submitInspection" :loading="submitting">提交检验</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 添加模板选择对话框 -->
    <el-dialog
      v-model="selectTemplateDialogVisible"
      title="选择检验模板"
      width="600px"
    >
      <div class="template-selection">
        <p class="tip">该物料有多个检验模板，请选择一个:</p>
        <el-radio-group v-model="inspectionTemplateId">
          <div v-for="template in inspectionTemplates" :key="template.id" class="template-option">
            <el-radio :label="template.id">
              <div class="template-info">
                <span class="template-name">{{ template.template_name }}</span>
                <span class="template-desc">{{ template.description }}</span>
                <span class="template-items">检验项: {{ template.items?.length || 0 }}项</span>
                <el-tag v-if="template.is_default" type="success" size="small" style="margin-left: 8px;">默认</el-tag>
              </div>
            </el-radio>
          </div>
        </el-radio-group>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="selectTemplateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="selectTemplate(inspectionTemplateId)">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 检验报告对话框 -->
    <el-dialog
      v-model="reportDialogVisible"
      :title="`检验报告 - ${currentInspection?.inspectionNo}`"
      width="800px"
      destroy-on-close
    >
      <div ref="reportRef" class="report-container">
        <div class="report-header">
          <h2 class="text-center">来料检验报告</h2>
          <p class="text-center">No. {{currentInspection?.inspectionNo}}</p>
        </div>
        <el-divider />
        
        <el-descriptions :column="2" border>
        <el-descriptions-item label="物料名称">{{currentInspection?.product_name || currentInspection?.materialName}}</el-descriptions-item>
        <el-descriptions-item label="产品型号">{{currentInspection?.product_code || currentInspection?.specs || currentInspection?.item_specs || extractMaterialSpecs(currentInspection) || '-'}}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{currentInspection?.supplierName}}</el-descriptions-item>
        <el-descriptions-item label="采购单号">{{currentInspection?.purchaseOrderNo}}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{currentInspection?.batchNo}}</el-descriptions-item>
        <el-descriptions-item label="检验数量">{{currentInspection?.quantity}} {{currentInspection?.unit}}</el-descriptions-item>
        <el-descriptions-item label="检验员">{{ currentInspection.inspector }}</el-descriptions-item>
        <el-descriptions-item label="检验日期">{{formatDate(currentInspection?.inspectionDate)}}</el-descriptions-item> 
          
        <el-descriptions-item label="检验员">{{currentInspection?.inspector}}</el-descriptions-item>
        <el-descriptions-item label="检验结果">
          <el-tag :type="getStatusType(currentInspection?.status)">
                {{getStatusText(currentInspection?.status)}}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
        
        
        <!-- 检验项目 - 按物料Tab分组显示 -->
        <div class="report-standards">
          <h3>检验项目</h3>
          
          <!-- 按物料Tab分组显示检验项 -->
          <div v-if="currentInspection?.materials?.length" class="report-materials-tabs">
            <el-tabs v-model="activeReportTab" type="card" class="report-tabs">
              <el-tab-pane 
                v-for="(material, index) in currentInspection.materials" 
                :key="material.material_id"
                :label="getMaterialTabLabel(material, index)"
                :name="material.material_id?.toString() || index.toString()"
              >
                <!-- 物料基本信息 -->
                <div class="report-material-info">
                  <el-descriptions :column="4" border size="small">
                    <el-descriptions-item label="物料名称">{{ material.material_name || material.product_name }}</el-descriptions-item>
                    <el-descriptions-item label="物料编码">{{ material.material_code || material.product_code }}</el-descriptions-item>
                    <el-descriptions-item label="规格">{{ material.specification || material.specs || '-' }}</el-descriptions-item>
                    <el-descriptions-item label="批次号">{{ material.batch_no || '-' }}</el-descriptions-item>
                  </el-descriptions>
                </div>
                
                <!-- 检验项表格 -->
                <el-table :data="material.inspection_items" border style="margin-top: 12px;">
                  <el-table-column type="index" width="50" label="序号" />
                  <el-table-column prop="item_name" label="检验项目" min-width="120" />
                  <el-table-column prop="standard" label="检验标准" min-width="120" />
                  <el-table-column prop="type" label="检验类型" min-width="100">
                    <template #default="scope">
                      {{getInspectionTypeText(scope.row.type)}}
                    </template>
                  </el-table-column>
                  <el-table-column prop="is_critical" label="关键项" width="80">
                    <template #default="scope">
                      <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                        {{scope.row.is_critical ? '是' : '否'}}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="actual_value" label="实际值" min-width="100">
                    <template #default="scope">
                      <span :style="getActualValueStyle(scope.row)">
                        {{ formatActualValue(scope.row) }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="result" label="结果" min-width="100">
                    <template #default="scope">
                      <el-tag :type="getResultTagType(scope.row)" size="small">
                        {{ getResultText(scope.row) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="remarks" label="备注" min-width="120" />
                </el-table>
                
                <!-- 物料检验状态总结 -->
                <div class="material-status-summary" v-if="getMaterialStatus(material)">
                  <el-alert 
                    :title="`物料检验状态: ${getMaterialStatus(material).text}`" 
                    :type="getMaterialStatus(material).type"
                    :closable="false"
                    show-icon
                    style="margin-top: 12px;"
                  />
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
          
          <!-- 兼容旧格式，如果没有materials字段则显示items -->
          <div v-else>
            <el-table :data="currentInspection?.items" border>
              <el-table-column label="物料信息" min-width="150">
                <template #default="scope">
                  <div style="font-weight: bold;">{{ scope.row.material_name || scope.row.product_name || '未知物料' }}</div>
                  <div style="font-size: 12px; color: #666;">{{ scope.row.material_code || scope.row.product_code }}</div>
                </template>
              </el-table-column>
              <el-table-column prop="item_name" label="检验项目" min-width="120" />
              <el-table-column prop="standard" label="检验标准" min-width="120" />
              <el-table-column prop="type" label="检验类型" min-width="100">
                <template #default="scope">
                  {{getInspectionTypeText(scope.row.type)}}
                </template>
              </el-table-column>
              <el-table-column prop="is_critical" label="关键项" width="80">
                <template #default="scope">
                  <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                    {{scope.row.is_critical ? '是' : '否'}}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="actual_value" label="实际值" min-width="100">
                <template #default="scope">
                  <span :style="getActualValueStyle(scope.row)">
                    {{ formatActualValue(scope.row) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="result" label="结果" min-width="100">
                <template #default="scope">
                  <el-tag :type="getResultTagType(scope.row)" size="small">
                    {{ getResultText(scope.row) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="remarks" label="备注" min-width="120" />
            </el-table>
          </div>
        </div>
        
        <div class="report-result">
          <div class="report-conclusion">
            <h3>检验结论</h3>
            <p>根据检验结果，本批次物料
              <el-tag :type="getStatusType(currentInspection?.status)">
                {{getStatusText(currentInspection?.status)}}
              </el-tag>
            </p>
            <p v-if="currentInspection?.note">备注: {{currentInspection?.note}}</p>
          </div>
        </div>
        
        <div class="report-signature">
          <div class="signature-item">
            <p>检验员: {{currentInspection?.inspector}}</p>
            <p>日期: {{formatDate(currentInspection?.inspectionDate)}}</p>
          </div>
          <div class="signature-item">
            <p>审核人: ____________</p>
            <p>日期: ____________</p>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reportDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handlePrintReport">打印报告</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 复检对话框 -->
    <el-dialog
      v-model="reviewDialogVisible"
      :title="`复检操作 - ${currentInspection?.inspectionNo}`"
      width="800px"
      destroy-on-close
    >
      <el-alert
        type="warning"
        :closable="false"
        show-icon
      >
        <p>您正在对不合格检验单进行复检操作，复检后的结果将覆盖原检验结果。</p>
      </el-alert>
      
      <el-form ref="reviewFormRef" :model="reviewForm" :rules="reviewRules" label-width="100px" style="margin-top: 20px;">
        <el-form-item label="检验项目" prop="items">
          <div class="inspection-items">
            <el-table :data="reviewForm.items" border>
              <el-table-column prop="item_name" label="检验项目" min-width="150" />
              <el-table-column prop="standard" label="检验标准" min-width="150" />
              <el-table-column prop="result" label="原结果" width="120">
                <template #default="scope">
                  <el-tag :type="scope.row.original_result === 'passed' ? 'success' : 'danger'">
                    {{ scope.row.original_result === 'passed' ? '合格' : '不合格' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="actual_value" label="实际值" min-width="120">
                <template #default="scope">
                  <el-input v-model="scope.row.actual_value" placeholder="请输入实际值" />
                </template>
              </el-table-column>
              <el-table-column prop="result" label="复检结果" min-width="100">
                <template #default="scope">
                  <el-select v-model="scope.row.result" placeholder="选择结果">
                    <el-option label="合格" value="passed" />
                    <el-option label="不合格" value="failed" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="remarks" label="备注" min-width="150">
                <template #default="scope">
                  <el-input v-model="scope.row.remarks" placeholder="请输入备注" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-form-item>
        
        <el-form-item label="复检人员" prop="inspector_name">
          <el-input v-model="reviewForm.inspector_name" placeholder="请输入复检人员姓名" />
        </el-form-item>
        
        <el-form-item label="复检日期" prop="inspectionDate">
          <el-date-picker
            v-model="reviewForm.inspectionDate"
            type="date"
            placeholder="选择复检日期"
          />
        </el-form-item>
        
        <el-form-item label="复检原因" prop="reviewReason">
          <el-select v-model="reviewForm.reviewReason" placeholder="选择复检原因" style="width: 100%">
            <el-option label="初检仪器校准有误" value="instrument_error" />
            <el-option label="初检方法不当" value="method_error" />
            <el-option label="供应商申请复检" value="supplier_request" />
            <el-option label="新批次替代" value="new_batch" />
            <el-option label="其他原因" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="备注" prop="note">
          <el-input
            v-model="reviewForm.note"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reviewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReview">提交复检</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印预览对话框 -->
    <el-dialog
      v-model="previewDialogVisible"
      title="打印预览"
      width="900px"
      destroy-on-close
    >
      <div class="preview-container">
        <div class="preview-actions">
          <el-button type="primary" @click="printFromPreview">
            <el-icon><Printer /></el-icon>打印
          </el-button>
          <el-button @click="previewDialogVisible = false">关闭</el-button>
        </div>
        <div ref="previewRef" class="preview-content" v-html="previewData"></div>
      </div>
    </el-dialog>

    <!-- 批量打印对话框 -->
    <el-dialog
      v-model="batchPrintDialogVisible"
      title="批量打印检验报告"
      width="600px"
    >
      <div class="batch-print-container">
        <p>已选择 <strong>{{ selectedRows.length }}</strong> 条检验单进行打印</p>
        <el-table :data="selectedRows" border max-height="300">
          <el-table-column prop="inspection_no" label="检验单号" />
          <el-table-column prop="material_name" label="物料名称" />
          <el-table-column prop="status" label="状态">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchPrintDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="executeBatchPrint" :loading="batchPrintLoading">
            开始批量打印
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印设置对话框 -->
    <el-dialog
      v-model="printSettingsDialogVisible"
      title="打印设置"
      width="500px"
      destroy-on-close
    >
      <el-form :model="printSettings" label-width="120px">
        <el-form-item label="纸张大小">
          <el-select v-model="printSettings.paperSize" style="width: 100%">
            <el-option label="A4" value="A4" />
            <el-option label="A3" value="A3" />
            <el-option label="Letter" value="Letter" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="打印方向">
          <el-radio-group v-model="printSettings.orientation">
            <el-radio label="portrait">纵向</el-radio>
            <el-radio label="landscape">横向</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="打印质量">
          <el-select v-model="printSettings.printQuality" style="width: 100%">
            <el-option label="高质量" value="high" />
            <el-option label="标准质量" value="standard" />
            <el-option label="草稿质量" value="draft" />
          </el-select>
        </el-form-item>
        
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="上边距(mm)">
              <el-input-number v-model="printSettings.marginTop" :min="0" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下边距(mm)">
              <el-input-number v-model="printSettings.marginBottom" :min="0" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="左边距(mm)">
              <el-input-number v-model="printSettings.marginLeft" :min="0" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="右边距(mm)">
              <el-input-number v-model="printSettings.marginRight" :min="0" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="其他选项">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <el-checkbox v-model="printSettings.printHeader">打印页眉</el-checkbox>
            <el-checkbox v-model="printSettings.printFooter">打印页脚</el-checkbox>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="printSettingsDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePrintSettings">保存设置</el-button>
        </span>
      </template>
    </el-dialog>
    <PurchaseOrdersChoiceDlg ref="purchaseOrdersChoiceDlg" ></PurchaseOrdersChoiceDlg>
    <StaffChoiceDlg ref="refStaffChoiceDlg" />
    <!-- 打印模板（隐藏） -->
    <div id="printTemplate" style="display: none;"></div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

import { Search, 
  Refresh, 
  Plus, 
  View, 
  Edit, 
  Delete, 
  CaretRight, 
  Check, 
  Close,
  ArrowDown,
  Printer,
  Setting,MoreFilled } from '@element-plus/icons-vue'
import { 
  ElTable, 
  ElTableColumn, 
  ElForm, 
  ElFormItem, 
  ElInput, 
  ElButton, 
  ElSelect, 
  ElOption, 
  ElPagination, 
  ElCard, 
  ElDatePicker, 
  ElDialog, 
  ElInputNumber, 
  ElTag, 
  ElDescriptions, 
  ElDescriptionsItem, 
  ElMessage,
  ElMessageBox,
  ElLoading
} from 'element-plus'
import { api, qualityApi, purchaseApi, baseDataApi } from '@/services/api'
import dayjs from 'dayjs'
import { getInspectionTypeText, getStatusType, getStatusText } from './inspection-text-helper'
import { useRouter } from 'vue-router'
import PurchaseOrdersChoiceDlg from '@/views/dialog/PurchaseOrdersChoiceDlg.vue'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
const refStaffChoiceDlg = ref();
const purchaseOrdersChoiceDlg=ref(null);
const router = useRouter()

const choiceStaffCallback = (data) => {
  console.log(data);
  inspectForm.inspector_name = data.user_name;
  inspectForm.inspector_id = data.id;
}

const openChoiceStaffDlg = async () => {
  await refStaffChoiceDlg.value.openDlg(choiceStaffCallback,false);
}
const choiceOrdersCallback =async (selectedOrder) => {
  console.log('选中的采购单：', selectedOrder);
  form.supplierName = selectedOrder.supplier_name || '';
    form.supplierId = selectedOrder.supplier_id || '';
    form.purchaseOrderId = selectedOrder.id || ''; // 保存采购单ID
    form.purchaseOrderNo = selectedOrder.order_no || '';
   
    
    // 获取该采购单的物料列表
    await fetchOrderMaterials(selectedOrder.id);
    
  
}
const openChoiceOrdersDlg = async () => {
  await purchaseOrdersChoiceDlg.value.openDlg(choiceOrdersCallback,false,true,'approved');
}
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
const selectedRows = ref([])

// 创建检验单相关
const createDialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({
  purchaseOrderNo: '',
  purchaseOrderId: '',
  supplierName: '',
  supplierId: '',
  materialId: '',
  materialName: '',
  materialCode: '',
  template_id: '',
  template_ids:'',
  product_name:'',
  product_ids:'',
  product_codes:'',
  specs: '',
  batchNo: '',
  quantity: 1,
  unit: '',
  arrivalDate: new Date(),
  note: '',
  items: []
})

// 表单验证规则
const rules = {
  purchaseOrderNo: [{ required: true, message: '请选择采购单号', trigger: 'change' }],
  materialId: [{ required: true, message: '请选择物料', trigger: 'change' }],
  materialName: [{ required: true, message: '物料名称不能为空', trigger: 'change' }],
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入检验数量', trigger: 'blur' }],
  arrivalDate: [{ required: true, message: '请选择到货日期', trigger: 'change' }]
}

// 采购单选项和物料选项
const purchaseOrderOptions = ref([])
const materialOptions = ref([])
const templatesOptions = ref([])
// 详情弹窗相关
const detailDialogVisible = ref(false)
const currentInspection = ref(null)

// 检验弹窗相关
const inspectDialogVisible = ref(false)
const inspectFormRef = ref(null)
const activeMaterialTab = ref('')
const activeReportTab = ref('')
const submitting = ref(false)
const inspectForm = reactive({
  materials: [],
  inspector_name: '',
  inspector_id: '',
  inspectionDate: new Date(),
  note: '',
  readonly: false
})

// 检验表单验证规则
const inspectRules = {
  inspector_name: [{ required: true, message: '请输入检验员姓名', trigger: 'blur' }],
  inspectionDate: [{ required: true, message: '请选择检验日期', trigger: 'change' }],
  materials: [
    {
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('没有检验物料'))
        } else {
          // 检查每个物料的检验项是否填写完整
          for (let i = 0; i < value.length; i++) {
            const material = value[i]
            if (!material.inspection_items || material.inspection_items.length === 0) {
              callback(new Error(`物料 ${material.material_name} 没有检验项`))
              return
            }
            for (let j = 0; j < material.inspection_items.length; j++) {
              const item = material.inspection_items[j]
              if (!item.result) {
                callback(new Error(`物料 ${material.material_name} 的第 ${j + 1} 个检验项未填写结果`))
                return
              }
            }
          }
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

// 添加表格高度自适应
const tableHeight = ref('calc(100vh - 280px)')

// 添加检验单统计数据
const inspectionStats = ref({
  total: 0,
  pending: 0,
  passed: 0,
  failed: 0,
  partial: 0
})

// 添加检验模板相关数据
const inspectionTemplateId = ref(null)
const inspectionTemplates = ref([])
const currentTemplateItems = ref([])
const selectTemplateDialogVisible = ref(false)

// 报告对话框相关
const reportDialogVisible = ref(false)
const reportRef = ref(null)

// 打印预览对话框相关
const previewDialogVisible = ref(false)
const previewData = ref(null)
const previewRef = ref(null)

// 批量打印相关
const batchPrintDialogVisible = ref(false)
const batchPrintLoading = ref(false)

// 打印设置相关
const printSettingsDialogVisible = ref(false)
const printSettings = reactive({
  paperSize: 'A4',
  orientation: 'portrait',
  marginTop: 15,
  marginBottom: 15,
  marginLeft: 15,
  marginRight: 15,
  printHeader: true,
  printFooter: true,
  printQuality: 'high'
})

// 打印历史相关
const printHistory = ref([])

// 复检对话框相关
const reviewDialogVisible = ref(false)
const reviewFormRef = ref(null)
const reviewForm = reactive({
  items: [],
  inspector_name: '',
  inspectionDate: new Date(),
  reviewReason: '',
  note: ''
})

// 复检表单验证规则
const reviewRules = {
  inspector_name: [{ required: true, message: '请输入复检人员姓名', trigger: 'blur' }],
  inspectionDate: [{ required: true, message: '请选择复检日期', trigger: 'change' }],
  reviewReason: [{ required: true, message: '请选择复检原因', trigger: 'change' }],
  items: [
    {
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请填写检验项'))
        } else if (value.some(item => !item.actual_value || !item.result)) {
          callback(new Error('请填写所有检验项的实际值和结果'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

// 计算统计数据的方法
const calculateInspectionStats = () => {
  const stats = {
    total: inspectionList.value.length,
    pending: 0,
    passed: 0,
    failed: 0,
    partial: 0
  }
  
  inspectionList.value.forEach(inspection => {
    if (inspection.status === 'pending') stats.pending++
    else if (inspection.status === 'passed') stats.passed++
    else if (inspection.status === 'failed') stats.failed++
    else if (inspection.status === 'partial') stats.partial++
  })
  
  inspectionStats.value = stats
}

// 添加复检原因文本转换方法
const getReviewReasonText = (reason) => {
  const reasonMap = {
    'instrument_error': '初检仪器校准有误',
    'method_error': '初检方法不当',
    'supplier_request': '供应商申请复检',
    'new_batch': '新批次替代',
    'other': '其他原因'
  }
  return reasonMap[reason] || '未知原因'
}

// 添加统一的日期格式化方法
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

// 初始化
onMounted(() => {
  fetchData()
  fetchPurchaseOrders()
  
  // 加载打印设置
  const savedSettings = localStorage.getItem('printSettings');
  if (savedSettings) {
    try {
      Object.assign(printSettings, JSON.parse(savedSettings));
    } catch (error) {
      console.error('加载打印设置失败:', error);
    }
  }
})

// 获取API请求参数的辅助函数
const getApiParams = (baseParams = {}) => {
  return { 
    params: {
      ...baseParams,
      include_supplier: true, // 请求包含供应商详细信息
      include_reference: true, // 请求包含关联的参考数据
      with_details: true, // 请求包含详细信息
      include_material: true // 添加请求包含物料信息的参数
    }
  };
};

// 获取检验单列表
const fetchData = async () => {
  try {
    loading.value = true;
    
    // 构造过滤参数
    const filters = {
      keyword: searchKeyword.value,
      status: statusFilter.value,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1],
      include_supplier: true,
      include_reference: true,
      with_details: true,
      include_material: true // 添加请求包含物料信息的参数
    };
    
    const response = await qualityApi.getIncomingInspections(getApiParams(filters).params);
    
    if (response.data && response.data.success) {
      inspectionList.value = response.data.data.map(item => {
        // 映射数据结构更简洁明了
        const mappedItem = {
          ...item,
          inspectionNo: item.inspection_no,
          purchaseOrderNo: item.reference_no,
          materialName: extractMaterialName(item),
          specs: item.specs || item.item_specs || (item.material && item.material.specs) || extractMaterialSpecs(item),
          supplierName: extractSupplierName(item),
          batchNo: item.batch_no,
          inspectionDate: item.actual_date || item.planned_date,
          inspector: item.inspector_name || '-'
        }
        return mappedItem;
      });
      total.value = response.data.total;
      Object.assign(inspectionStats.value, response.data.static);
      // 异步加载缺失的物料名称和型号信息
      setTimeout(async () => {
        // 筛选出需要加载物料信息的记录
        const itemsNeedMaterialInfo = inspectionList.value.filter(item => 
          item.material_id && 
          (!item.materialName || 
           item.materialName === '-' ||
           item.materialName.startsWith('物料 ') || 
           item.materialName.includes('采购单') ||
           item.materialName.includes('PO') ||
           !item.specs)
        );
        
        if (itemsNeedMaterialInfo.length > 0) {
          // 创建物料ID到检验单的映射
          const materialMap = new Map();
          itemsNeedMaterialInfo.forEach(item => {
            if (item.material_id) {
              materialMap.set(item.material_id, item);
            }
          });
          
          // 获取唯一的物料ID列表
          const materialIds = [...materialMap.keys()];
          
          // 异步加载每个物料的信息
          for (const materialId of materialIds) {
            try {
              const materialInfo = await getMaterialInfo(materialId);
              if (materialInfo) {
                // 更新所有使用此物料ID的记录
                inspectionList.value.forEach(item => {
                  if (item.material_id === materialId) {
                    if (materialInfo.name) {
                      item.materialName = materialInfo.name;
                    }
                    
                    if (materialInfo.specs && (!item.specs || item.specs === '-')) {
                      item.specs = materialInfo.specs;
                    }
                  }
                });
              }
            } catch (error) {
              console.error(`加载物料ID ${materialId} 信息失败:`, error);
            }
          }
        }
      }, 100);
    } else {
      console.error('检验单列表API返回格式错误:', response.data);
      ElMessage.error(response.data.message || '获取检验单列表失败');
    }

    // 在数据加载完成后计算统计数据
    calculateInspectionStats();
  } catch (error) {
    console.error('获取检验单列表失败:', error);
    ElMessage.error(`获取检验单列表失败: ${error.message}`);
  } finally {
    loading.value = false;
  }
};

// 物料信息获取函数
const getMaterialInfo = async (materialId) => {
  if (!materialId) return null;
  
  try {
    // 检查缓存中是否存在
    if (materialCache.value[materialId]) {
      return materialCache.value[materialId];
    }
    
    const response = await baseDataApi.getMaterial(materialId);
    
    if (response && response.data) {
      const materialData = response.data;
      // 确保name字段存在
      if (!materialData.name && materialData.material_name) {
        materialData.name = materialData.material_name;
      }
      // 更新缓存
      materialCache.value[materialId] = materialData;
      return materialData;
    }
    return null;
  } catch (error) {
    console.error(`获取物料ID ${materialId} 信息失败:`, error);
    return null;
  }
};

// 物料缓存
const materialCache = ref({});

// 物料名称提取函数
const extractMaterialName = (item) => {
  // 优先使用product_name字段
  if (item.product_name && item.product_name !== '-') {
    return item.product_name;
  }
  
  // 优先检查materials表中的name字段
  if (item.material && item.material.name) {
    return item.material.name;
  }
  
  // 检查直接属性
  if (item.materialName && item.materialName !== '-') {
    return item.materialName;
  }
  
  // 检查material_name属性
  if (item.material_name && item.material_name !== '-') {
    return item.material_name;
  }
  
  if (item.item_name && item.item_name !== '-' && !item.item_name.includes('来自采购单')) {
    return item.item_name;
  }
  
  // 从reference_data中提取物料信息(采购单物料信息)
  if (item.reference_data) {
    if (item.reference_data.items && item.reference_data.items.length > 0) {
      // 采购单物料项，获取第一个物料信息
      const firstItem = item.reference_data.items[0];
      if (firstItem.material_name) return firstItem.material_name;
      if (firstItem.material_code) return firstItem.material_code;
    }
    
    // 直接从reference_data获取
    if (item.reference_data.material_name) return item.reference_data.material_name;
    if (item.reference_data.material_code) return item.reference_data.material_code;
  }
  
  // 优先使用物料编码
  if (item.material_code && item.material_code !== '-') {
    return item.material_code;
  }
  
  // 如果有materialId或material_id，但没有名称，尝试从API获取
  const materialId = item.materialId || item.material_id;
  if (materialId) {
    // 检查缓存
    if (materialCache.value[materialId]) {
      const cachedData = materialCache.value[materialId];
      // 优先使用name字段
      const cachedName = cachedData.name;
      return cachedName;
    }
    
    // 异步加载物料信息
    setTimeout(async () => {
      try {
        const materialInfo = await getMaterialInfo(materialId);
        if (materialInfo) {
          // 优先使用name字段，materials表的主要字段
          const materialName = materialInfo.name;
          // 更新数据，但不立即返回（异步操作）
          if (Array.isArray(inspectionList.value)) {
            inspectionList.value.forEach(inspection => {
              if ((inspection.materialId === materialId || inspection.material_id === materialId) &&
                  (inspection.materialName === '-' || !inspection.materialName || 
                   inspection.item_name === '-' || !inspection.item_name || 
                   inspection.item_name.includes('来自采购单') ||
                   inspection.item_name.includes('物料(PO'))) {
                inspection.materialName = materialName;
                inspection.item_name = materialName;
              }
            });
          }
        }
      } catch (error) {
        console.error(`获取物料ID ${materialId} 信息失败:`, error);
      }
    }, 50);
  }
  
  // 最后的后备选项
  return item.item_code || '未知物料';
};
// 处理下拉菜单命令
const handleDropdownCommand = (command, row) => {
  if (command === 'report') {
    handleReport(row)
  } else if (command === 'preview') {
    handlePrintPreview(row)
  } else if (command === 'review') {
    handleReview(row)
  } else if (command === 'certificate') {
    handlePrintCertificate(row)
  } else if (command === 'print') {
    handlePrint(row)
  } else if (command === 'delete') {
    handleDelete(row)
  }
}
const handleGetInspectionDetail = async (row) => { 
  try { 
    console.log('获取检验单详情，请求参数:', row.id, {with_details:true});
    
    // 使用getIncomingInspection方法获取检验单详情
    const response = await qualityApi.getIncomingInspection(row.id, {with_details:true});
    
    if (response && response.data && response.data.success) {
      const detailData = response.data.data || response.data;
      console.log('获取到的检验单详情数据:', detailData);
      
      // 处理多物料多检验项的数据结构
      let processedItems = [];
      
      // 如果有materials字段，处理每个物料的检验项
      if (detailData.materials && Array.isArray(detailData.materials)) {
        detailData.materials.forEach((material, materialIndex) => {
          if (material.inspection_items && Array.isArray(material.inspection_items)) {
            // 为每个检验项添加物料信息
            material.inspection_items.forEach(item => {
              processedItems.push({
                ...item,
                material_id: material.material_id,
                material_name: material.material_name || material.product_name,
                material_code: material.material_code || material.product_code,
                material_spec: material.specification || material.specs,
                batch_no: material.batch_no || detailData.batch_no,
                // 标记属于哪个物料
                material_index: materialIndex
              });
            });
          }
        });
      }
      
      // 合并基本信息和详细信息，保留row中的字段
      currentInspection.value = {
        ...row,              // 保留原始数据（如显示用的字段）
        ...detailData,       // 合并详细数据
        items: processedItems,  // 使用处理后的检验项目
        materials: detailData.materials || []  // 保留原始物料数据
      };
      
      // 设置第一个物料Tab为活动Tab
      if (currentInspection.value.materials && currentInspection.value.materials.length > 0) {
        const firstMaterial = currentInspection.value.materials[0];
        activeMaterialTab.value = firstMaterial.material_id?.toString() || '0';
        console.log('设置活动Tab为:', activeMaterialTab.value);
      }
      
      console.log('处理后的检验单详情:', currentInspection.value);
      console.log('检验项目数量:', currentInspection.value.items.length);
      console.log('物料数量:', currentInspection.value.materials?.length || 0);
      
      // 验证检验项目数据
      if (!currentInspection.value.items || currentInspection.value.items.length === 0) {
        console.warn('警告：检验单没有检验项目数据');
      }
      
      return currentInspection.value;
    } else {
      throw new Error(response?.data?.message || '获取检验单详情失败：返回数据格式不正确');
    }
  } catch (error) {
    console.error('获取检验单详情失败:', error);
    ElMessage.error('获取检验单详情失败: ' + error.message);
    throw error;
  }
}
// 查看报告
const handleReport = async (row) => {
  try {
    console.log('查看检验报告，原始数据:', row);
    // 先获取检验单详情，确保数据完整
    await handleGetInspectionDetail(row);
    
    // 验证检验项目数据
    if (!currentInspection.value.items || currentInspection.value.items.length === 0) {
      ElMessage.warning('该检验单没有检验项目数据，无法生成报告');
      return;
    }
    
    // 设置报告的第一个物料Tab为活动Tab
    if (currentInspection.value.materials && currentInspection.value.materials.length > 0) {
      const firstMaterial = currentInspection.value.materials[0];
      activeReportTab.value = firstMaterial.material_id?.toString() || '0';
      console.log('设置报告活动Tab为:', activeReportTab.value);
    }
    
    console.log('检验报告数据准备完成，检验项目数量:', currentInspection.value.items.length);
    reportDialogVisible.value = true;
  } catch (error) {
    console.error('获取检验报告数据失败:', error);
    ElMessage.error('获取检验报告数据失败: ' + error.message);
  }
}
// 打印报告
const handlePrint = async (row) => {
  try {
    console.log('打印报告功能，原始数据:', row);
    // 获取检验单详情
    await handleGetInspectionDetail(row);
    
    // 验证数据完整性
    if (!currentInspection.value.items || currentInspection.value.items.length === 0) {
      ElMessage.warning('该检验单没有检验项目，无法打印报告');
      return;
    }
    
    // 直接打印，不需要显示对话框
    await handlePrintReport();
  } catch (error) {
    console.error('打印报告失败:', error);
    ElMessage.error('打印报告失败: ' + error.message);
  }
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
        await fetchData();
        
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

// 生成打印报告内容
const generateReportContent = (inspectionData) => {
  if (!inspectionData) return '';
  
  // 按物料分组生成检验项目HTML
  let itemsHtml = '';
  
  if (inspectionData.materials && inspectionData.materials.length > 0) {
    // 有materials字段，按物料分组显示
    itemsHtml = inspectionData.materials.map((material, materialIndex) => {
      const materialItems = material.inspection_items || [];
      const status = getMaterialStatus(material);
      
      const materialItemsHtml = materialItems.map((item, itemIndex) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${itemIndex + 1}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.item_name || ''}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.standard || ''}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${getInspectionTypeText(item.type) || ''}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${item.is_critical ? '是' : '否'}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.actual_value || ''}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">
            <span style="padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold; 
              background-color: ${item.result === 'passed' ? '#d4edda' : item.result === 'failed' ? '#f8d7da' : '#d1ecf1'}; 
              color: ${item.result === 'passed' ? '#155724' : item.result === 'failed' ? '#721c24' : '#0c5460'};">
              ${item.result === 'passed' ? '合格' : item.result === 'failed' ? '不合格' : item.result || '未知'}
            </span>
          </td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.remarks || ''}</td>
        </tr>
      `).join('');
      
      return `
        <tr style="background-color: #f8f9fa; font-weight: bold;">
          <td colspan="8" style="padding: 12px; border: 1px solid #ddd; text-align: left; font-size: 14px;">
            📦 物料 ${materialIndex + 1}: ${material.material_name || material.product_name || '未知物料'}
            ${material.material_code || material.product_code ? `(${material.material_code || material.product_code})` : ''}
            ${material.specification || material.specs ? ` - ${material.specification || material.specs}` : ''}
            ${material.batch_no ? ` - 批次: ${material.batch_no}` : ''}
            ${status ? `<span style="margin-left: 10px; padding: 2px 8px; border-radius: 12px; font-size: 12px; background-color: ${status.type === 'success' ? '#d4edda' : status.type === 'danger' ? '#f8d7da' : '#fff3cd'}; color: ${status.type === 'success' ? '#155724' : status.type === 'danger' ? '#721c24' : '#856404'};">${status.text}</span>` : ''}
          </td>
        </tr>
        ${materialItemsHtml}
      `;
    }).join('');
  } else {
    // 兼容旧格式，没有materials字段
    const items = inspectionData.items || [];
    itemsHtml = items.map((item, index) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${index + 1}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.material_name || item.product_name || '未知物料'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.item_name || ''}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.standard || ''}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${getInspectionTypeText(item.type) || ''}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${item.is_critical ? '是' : '否'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.actual_value || ''}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">
          <span style="padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold; 
            background-color: ${item.result === 'passed' ? '#d4edda' : item.result === 'failed' ? '#f8d7da' : '#d1ecf1'}; 
            color: ${item.result === 'passed' ? '#155724' : item.result === 'failed' ? '#721c24' : '#0c5460'};">
            ${item.result === 'passed' ? '合格' : item.result === 'failed' ? '不合格' : item.result || '未知'}
          </span>
        </td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.remarks || ''}</td>
      </tr>
    `).join('');
  }
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>来料检验报告 - ${inspectionData.inspection_no}</title>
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
        
        .conclusion h4 {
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
        
        .report-materials-tabs {
          margin-top: 16px;
        }
        
        .report-tabs {
          margin-bottom: 16px;
        }
        
        .report-material-info {
          margin-bottom: 12px;
        }
        
        .material-row {
          background-color: #f8f9fa !important;
          font-weight: bold;
        }
        
        .material-row td {
          background-color: #f8f9fa !important;
          font-weight: bold;
          font-size: 14px;
          color: #2c3e50;
        }
        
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
        <h1>来料检验报告</h1>
        <div class="subtitle">报告编号：${inspectionData.inspection_no || ''}</div>
        <div class="subtitle">检验日期：${formatDate(inspectionData.inspectionDate) || ''}</div>
      </div>
      
      <div class="info-section">
        <table class="info-table">
          <tr>
            <td class="label">物料名称</td>
            <td>${inspectionData.product_name || inspectionData.material_name || '-'}</td>
            <td class="label">产品型号</td>
            <td>${inspectionData.product_code || inspectionData.specs || inspectionData.item_specs || '-'}</td>
          </tr>
          <tr>
            <td class="label">供应商</td>
            <td>${inspectionData.supplierName || '-'}</td>
            <td class="label">采购单号</td>
            <td>${inspectionData.purchaseOrderNo || '-'}</td>
          </tr>
          <tr>
            <td class="label">批次号</td>
            <td>${inspectionData.batchNo || '-'}</td>
            <td class="label">检验数量</td>
            <td>${inspectionData.quantity || 0} ${inspectionData.unit || ''}</td>
          </tr>
          <tr>
            <td class="label">检验员</td>
            <td>${inspectionData.inspector || '-'}</td>
            <td class="label">检验结果</td>
            <td>
              <span class="status-badge status-${inspectionData.status}">
                ${getStatusText(inspectionData.status)}
              </span>
            </td>
          </tr>
        </table>
      </div>
      
      <div class="items-section">
        <h3>检验项目详情</h3>
        <table class="items-table">
          <thead>
            ${inspectionData.materials && inspectionData.materials.length > 0 ? `
              <tr>
                <th style="width: 5%;">序号</th>
                <th style="width: 15%;">检验项目</th>
                <th style="width: 18%;">检验标准</th>
                <th style="width: 10%;">检验类型</th>
                <th style="width: 8%;">关键项</th>
                <th style="width: 15%;">实际值</th>
                <th style="width: 9%;">结果</th>
                <th style="width: 20%;">备注</th>
              </tr>
            ` : `
              <tr>
                <th style="width: 5%;">序号</th>
                <th style="width: 12%;">物料信息</th>
                <th style="width: 13%;">检验项目</th>
                <th style="width: 15%;">检验标准</th>
                <th style="width: 8%;">检验类型</th>
                <th style="width: 7%;">关键项</th>
                <th style="width: 12%;">实际值</th>
                <th style="width: 8%;">结果</th>
                <th style="width: 20%;">备注</th>
              </tr>
            `}
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
      </div>
      
      <div class="conclusion">
        <h4>检验结论</h4>
        <p>根据检验结果，本批次物料<span class="status-badge status-${inspectionData.status}">${getStatusText(inspectionData.status)}</span></p>
        ${inspectionData.note ? `<p><strong>备注：</strong>${inspectionData.note}</p>` : ''}
      </div>
      
      <div class="signatures">
        <div class="signature-box">
          <p><strong>检验员：</strong><span class="signature-line"></span></p>
          <p><strong>姓名：</strong>${inspectionData.inspector || '____________'}</p>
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
};

// 打印报告实现（改进版）
const handlePrintReport = async () => {
  try {
    console.log('开始打印报告');
    
    // 验证数据完整性
    if (!currentInspection.value) {
      ElMessage.error('没有可打印的检验单数据');
      return;
    }
    
    if (!currentInspection.value.items || currentInspection.value.items.length === 0) {
      ElMessage.warning('该检验单没有检验项目，无法打印报告');
      return;
    }
    
    const reportContent = generateReportContent(currentInspection.value);
    if (!reportContent) {
      ElMessage.error('无法生成报告内容');
      return;
    }
    
    console.log('报告内容生成成功，准备打印');
    
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      ElMessage.error('无法创建打印窗口，请检查浏览器是否阻止了弹出窗口');
      return;
    }
    
    printWindow.document.write(reportContent);
    printWindow.document.close();
    
    // 等待内容完全加载后再打印
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        // 不立即关闭，让用户选择
        // printWindow.close();
      }, 500);
    };
    
    printWindow.onerror = (error) => {
      console.error('打印窗口加载失败:', error);
      ElMessage.error('打印窗口加载失败');
    };
    
  } catch (error) {
    console.error('打印报告失败:', error);
    ElMessage.error('打印报告失败: ' + error.message);
  }
}

// 打印预览功能
const handlePrintPreview = async (row) => {
  try {
    await handleGetInspectionDetail(row);
    const reportContent = generateReportContent(currentInspection.value);
    previewData.value = reportContent;
    previewDialogVisible.value = true;
  } catch (error) {
    ElMessage.error('生成预览失败: ' + error.message);
  }
};

// 从预览打印
const printFromPreview = () => {
  if (!previewData.value) return;
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    ElMessage.error('无法创建打印窗口，请检查浏览器是否阻止了弹出窗口');
    return;
  }
  
  printWindow.document.write(previewData.value);
  printWindow.document.close();
  printWindow.focus();
  
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
  
  previewDialogVisible.value = false;
};

// 批量打印功能
const handleBatchPrint = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要打印的检验单');
    return;
  }
  batchPrintDialogVisible.value = true;
};

// 执行批量打印
const executeBatchPrint = async () => {
  batchPrintLoading.value = true;
  
  try {
    for (let i = 0; i < selectedRows.value.length; i++) {
      const row = selectedRows.value[i];
      await handleGetInspectionDetail(row);
      const reportContent = generateReportContent(currentInspection.value);
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(reportContent);
        printWindow.document.close();
        
        // 延迟打印，避免多窗口同时弹出
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 200);
        
        // 记录打印历史
        printHistory.value.unshift({
          inspectionNo: currentInspection.value.inspectionNo,
          materialName: currentInspection.value.product_name || currentInspection.value.materialName,
          printTime: new Date().toLocaleString(),
          type: '检验报告',
          status: 'success'
        });
      }
      
      // 批量间隔
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // 显示进度
      ElMessage.info(`正在打印第 ${i + 1}/${selectedRows.value.length} 个报告`);
    }
    
    ElMessage.success(`已完成 ${selectedRows.value.length} 个报告的批量打印`);
    batchPrintDialogVisible.value = false;
  } catch (error) {
    ElMessage.error('批量打印失败: ' + error.message);
  } finally {
    batchPrintLoading.value = false;
  }
};

// 处理打印设置
const handlePrintSettings = (command) => {
  if (command === 'settings') {
    printSettingsDialogVisible.value = true;
  } else if (command === 'template') {
    ElMessage.info('模板管理功能开发中...');
  } else if (command === 'history') {
    showPrintHistory();
  }
}

// 显示打印历史
const showPrintHistory = () => {
  if (printHistory.value.length === 0) {
    ElMessage.info('暂无打印历史记录');
    return;
  }
  
  const historyContent = printHistory.value.map(item => 
    `${item.printTime} - ${item.type} - ${item.inspectionNo} - ${item.materialName}`
  ).join('\n');
  
  ElMessageBox.alert(
    `<div style="max-height: 300px; overflow-y: auto;">
      <h4>打印历史记录</h4>
      <pre style="font-size: 12px; line-height: 1.5;">${historyContent}</pre>
    </div>`,
    '打印历史',
    { dangerouslyUseHTMLString: true }
  );
}

// 保存打印设置
const savePrintSettings = () => {
  localStorage.setItem('printSettings', JSON.stringify(printSettings));
  ElMessage.success('打印设置已保存');
  printSettingsDialogVisible.value = false;
}

// 生成合格证书内容
const generateCertificateContent = (inspectionData) => {
  if (!inspectionData || inspectionData.status !== 'passed') {
    return '';
  }
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>来料检验合格证书 - ${inspectionData.inspection_no}</title>
      <style>
        body { 
          font-family: 'Microsoft YaHei', Arial, sans-serif; 
          margin: 50px; 
          font-size: 14px;
        }
        .certificate { 
          border: 3px double #333; 
          padding: 40px; 
          text-align: center;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        }
        .title { 
          font-size: 24px; 
          font-weight: bold; 
          margin-bottom: 30px;
          color: #2c3e50;
        }
        .certificate-no { 
          font-size: 16px; 
          margin-bottom: 30px;
          color: #495057;
        }
        .info-section { 
          margin: 20px 0; 
          text-align: left;
        }
        .info-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 20px 0;
        }
        .info-table td { 
          padding: 10px; 
          border: none;
          vertical-align: top;
        }
        .info-table .label { 
          font-weight: bold; 
          width: 120px;
          color: #495057;
        }
        .declaration { 
          margin: 30px 0; 
          padding: 20px; 
          background: #ffffff;
          border-radius: 8px;
          border-left: 4px solid #28a745;
        }
        .conclusion { 
          font-size: 18px; 
          font-weight: bold; 
          margin: 30px 0;
          color: #28a745;
        }
        .seal-section { 
          margin-top: 60px; 
          display: flex; 
          justify-content: space-around;
        }
        .seal-item { 
          text-align: center;
        }
        .seal-box { 
          width: 100px; 
          height: 100px; 
          border: 2px dashed #dc3545; 
          border-radius: 50%; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          margin: 0 auto 10px;
          font-weight: bold;
          color: #dc3545;
        }
        .date { 
          margin-top: 10px; 
          font-size: 12px;
          color: #6c757d;
        }
        .footer { 
          text-align: center; 
          margin-top: 40px; 
          font-size: 11px; 
          color: #6c757d;
        }
        @media print {
          body { margin: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="certificate">
        <div class="title">来料检验合格证书</div>
        <div class="certificate-no">证书编号: ${inspectionData.inspection_no}</div>
        
        <div class="info-section">
          <table class="info-table">
            <tr>
              <td class="label">物料名称:</td>
              <td>${inspectionData.product_name || inspectionData.material_name}</td>
              <td class="label">产品型号:</td>
              <td>${inspectionData.product_code || inspectionData.specs || '-'}</td>
            </tr>
            <tr>
              <td class="label">供应商:</td>
              <td>${inspectionData.supplierName}</td>
              <td class="label">批次号:</td>
              <td>${inspectionData.batchNo || '-'}</td>
            </tr>
            <tr>
              <td class="label">检验数量:</td>
              <td>${inspectionData.quantity} ${inspectionData.unit}</td>
              <td class="label">检验员:</td>
              <td>${inspectionData.inspector}</td>
            </tr>
          </table>
        </div>
        
        <div class="declaration">
          <p><strong>检验声明:</strong></p>
          <p>经本质量检验部门按相关标准进行检验，上述物料符合质量要求，准予入库使用。</p>
          <p>检验项目均符合规定标准，检验过程符合质量管理体系要求。</p>
        </div>
        
        <div class="conclusion">
          ✓ 检验结论：合格
        </div>
        
        <div class="seal-section">
          <div class="seal-item">
            <div class="seal-box">检验专用章</div>
            <div>质量检验部</div>
            <div class="date">签发日期: ${formatDate(inspectionData.inspectionDate)}</div>
          </div>
          
          <div class="seal-item">
            <div class="seal-box">质量合格章</div>
            <div>质量管理部门</div>
            <div class="date">审核日期: ${formatDate(new Date())}</div>
          </div>
        </div>
        
        <div class="footer">
          此证书由ERP系统自动生成 | 具有同等法律效力
        </div>
      </div>
    </body>
    </html>
  `;
};

// 打印合格证书
const handlePrintCertificate = async (row) => {
  try {
    console.log('开始打印合格证书，原始数据:', row);
    
    // 使用传入的row或currentInspection，确保数据完整
    let inspectionData = row;
    
    // 如果传入了row但没有完整数据，先获取详细数据
    if (row && (!row.items || row.items.length === 0)) {
      await handleGetInspectionDetail(row);
      inspectionData = currentInspection.value;
    } else if (!row && currentInspection.value) {
      inspectionData = currentInspection.value;
    }
    
    // 验证检验单状态
    if (!inspectionData || inspectionData.status !== 'passed') {
      ElMessage.warning('只有合格的检验单才能打印合格证书');
      return;
    }
    
    // 验证检验项目数据
    if (!inspectionData.items || inspectionData.items.length === 0) {
      ElMessage.warning('该检验单没有检验项目数据，无法生成合格证书');
      return;
    }
    
    console.log('合格证书数据验证通过，检验项目数量:', inspectionData.items.length);
    
    const certificateContent = generateCertificateContent(inspectionData);
    if (!certificateContent) {
      ElMessage.error('无法生成合格证书内容');
      return;
    }
    
    console.log('合格证书内容生成成功，准备打印');
    
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      ElMessage.error('无法创建打印窗口，请检查浏览器是否阻止了弹出窗口');
      return;
    }
    
    printWindow.document.write(certificateContent);
    printWindow.document.close();
    
    // 等待内容完全加载后再打印
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        // 不立即关闭，让用户选择
        // printWindow.close();
      }, 500);
    };
    
    printWindow.onerror = (error) => {
      console.error('合格证书打印窗口加载失败:', error);
      ElMessage.error('合格证书打印窗口加载失败');
    };
    
  } catch (error) {
    console.error('打印合格证书失败:', error);
    ElMessage.error('打印合格证书失败: ' + error.message);
  }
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
// 供应商名称提取函数
const extractSupplierName = (data) => {
  // 定义一个简单的获取嵌套属性的函数
  const getNestedProperty = (obj, path) => {
    if (!obj) return undefined;
    const props = path.split('.');
    return props.reduce((acc, prop) => acc && acc[prop], obj);
  };

  // 按优先级顺序检查所有可能的供应商字段位置
  const supplierSources = [
    // 1. 直接字段 - 最高优先级
    data.supplier_name,
    data.supplierName,
    
    // 2. 嵌套在supplier对象中
    getNestedProperty(data, 'supplier.name'),
    getNestedProperty(data, 'supplier.supplier_name'),
    
    // 3. 嵌套在参考数据中
    getNestedProperty(data, 'reference_data.supplier_name'),
    getNestedProperty(data, 'reference_data.supplier.name'),
    
    // 4. 其他可能位置
    getNestedProperty(data, 'po_data.supplier_name'),
    getNestedProperty(data, 'po_data.supplier.name')
  ];
  
  // 返回第一个非空值，或默认值
  const supplierName = supplierSources.find(val => val && val.trim !== '');
  return supplierName || '-';
};

// 处理搜索按钮点击
const handleSearch = () => {
  currentPage.value = 1;
  fetchData();
};

// 处理刷新按钮点击
const handleRefresh = () => {
  searchKeyword.value = '';
  statusFilter.value = '';
  dateRange.value = [];
  currentPage.value = 1;
  fetchData();
};

// 处理页码改变
const handleSizeChange = (val) => {
  pageSize.value = val;
  fetchData();
};

// 处理页码改变
const handleCurrentChange = (val) => {
  currentPage.value = val;
  fetchData();
};

// 处理表格选择变更
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};
// 获取采购单数据的函数
const loadTemplate = async (material_id,material_name) => {
  try {
    loading.value = true;
    const response = await qualityApi.getTemplatesByMaterial(material_id,{
      inspection_type: 'incoming'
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
// 获取采购单数据的函数
const fetchPurchaseOrders = async () => {
  try {
    loading.value = true;
    const response = await purchaseApi.getOrders({
      status: 'approved', // 只获取已审批的采购单
      pageSize: 100 // 获取足够多的记录以供选择
    });
    
    if (response.data && response.data.items) {
      purchaseOrderOptions.value = response.data.items.map(item => ({
        id: item.id,
        orderNo: item.order_no,
        supplierName: item.supplier?.name || item.supplier_name || '-',
        supplierId: item.supplier_id
      }));
    } else {
      purchaseOrderOptions.value = [];
    }
  } catch (error) {
    console.error('获取采购单列表失败:', error);
    ElMessage.error(`获取采购单失败: ${error.message}`);
    purchaseOrderOptions.value = [];
  } finally {
    loading.value = false;
  }
};

// 处理采购单号选择变更事件
const handlePurchaseOrderChange = (value) => {
  // 查找选中的采购单
  const selectedOrder = purchaseOrderOptions.value.find(item => item.id === value);
  
  if (selectedOrder) {
    // 设置供应商信息
    form.supplierName = selectedOrder.supplierName || '';
    form.supplierId = selectedOrder.supplierId || '';
    form.purchaseOrderId = selectedOrder.id || ''; // 保存采购单ID
    form.purchaseOrderNo = selectedOrder.orderNo || '';
    console.log('选择的采购单信息:', {
      id: selectedOrder.id,
      orderNo: selectedOrder.orderNo,
      supplierName: selectedOrder.supplierName,
      supplierId: selectedOrder.supplierId
    });
    
    // 获取该采购单的物料列表
    fetchOrderMaterials(value);
  } else {
    console.warn(`找不到匹配的采购单: ${value}`);
    form.supplierName = '';
    form.supplierId = '';
    form.purchaseOrderId = '';
    materialOptions.value = [];
  }
};

// 获取采购单物料
const fetchOrderMaterials = async (orderNo) => {
  if (!orderNo) return;
  
  try {
    loading.value = true;
    const response = await purchaseApi.getOrder(orderNo);
    form.product_name="";
    if (response.data && response.data.items) {
      materialOptions.value = response.data.items.map(item => ({
        id: item.material_id,
        name: item.material_name || `${item.material_code} (无名称)`,
        code: item.material_code,
        specs: item.specification,
        unit: item.unit,
        quantity: item.quantity,
        price: item.price,
        total_price: item.total,
        purchaseQuantity: item.purchase_quantity || item.quantity
      }));
      form.product_ids ='';
      form.product_name='';
      form.product_codes='';
      form.template_ids='';
      form.specs="";
      for(var i=0;i<materialOptions.value.length;i++){
         const result = await loadTemplate(materialOptions.value[i].id,materialOptions.value[i].name);
         if(result && result.length>0){
            materialOptions.value[i].template_name=result[0].template_name;
            if( form.template_ids==''){
              form.template_ids=result[0].id;
            }else{
              form.template_ids+=','+result[0].id;
            }
         }
         if(form.product_ids==''){
            form.product_ids =materialOptions.value[i].id;
            form.product_name=materialOptions.value[i].name;
            form.product_codes=materialOptions.value[i].code;
            form.specs=materialOptions.value[i].specs;
         }else{
            form.specs+=','+materialOptions.value[i].specs;
            form.product_ids +=","+materialOptions.value[i].id;
            form.product_name+=","+materialOptions.value[i].name;
            form.product_codes+=","+materialOptions.value[i].code;
         }
      }
      form.items=materialOptions.value;
     
    } else {
      materialOptions.value = [];
    }
  } catch (error) {
    console.error('获取采购单物料失败:', error);
    ElMessage.error(`获取物料列表失败: ${error.message}`);
    materialOptions.value = [];
  } finally {
    loading.value = false;
  }
};

// 处理物料选择变更事件
const handleMaterialChange = (value) => {
  // 查找选中的物料
  const selectedMaterial = materialOptions.value.find(item => item.id === value);
  
  if (selectedMaterial) {
    // 设置物料相关信息
    form.materialName = selectedMaterial.name;
    form.materialCode = selectedMaterial.code;
    form.specs = selectedMaterial.specs || '';
    form.unit = selectedMaterial.unit;
    form.quantity = selectedMaterial.purchaseQuantity || 1;
    
    console.log('选择的物料信息:', {
      id: selectedMaterial.id,
      name: selectedMaterial.name,
      code: selectedMaterial.code,
      specs: selectedMaterial.specs,
      unit: selectedMaterial.unit
    });
    
    // 检查是否需要自动获取检验模板
    fetchInspectionTemplates(value);
  } else {
    form.materialName = '';
    form.materialCode = '';
    form.specs = '';
    form.unit = '';
  }
};

// 获取检验模板
const fetchInspectionTemplates = async (materialId) => {
  if (!materialId) return;
  
  try {
    const response = await qualityApi.getTemplates({
      material_type: materialId,
      inspection_type: 'incoming',
      status: 'active',
      pageSize: 100, // 增大页面大小，确保获取所有模板
      page: 1 // 确保从第一页开始
    });
    
    // 检查数据结构，适应不同的API返回格式
    let templatesData = [];
    if (response.data) {
      if (response.data.data && Array.isArray(response.data.data)) {
        // 格式: { success: true, data: [...] }
        templatesData = response.data.data;
      } else if (response.data.rows && Array.isArray(response.data.rows)) {
        // 格式: { count: number, rows: [...] }
        templatesData = response.data.rows;
      } else if (Array.isArray(response.data)) {
        // 直接数组格式
        templatesData = response.data;
      }
    }
    
    inspectionTemplates.value = templatesData;
    
    // 如果没有找到目标模板，按原来的逻辑处理
    if (inspectionTemplates.value.length === 1) {
      // 如果只有一个模板，自动选择
      inspectionTemplateId.value = inspectionTemplates.value[0].id;
      currentTemplateItems.value = inspectionTemplates.value[0].items || inspectionTemplates.value[0].InspectionItems || [];
    } else if (inspectionTemplates.value.length > 1) {
      // 如果有多个模板，显示选择对话框
      selectTemplateDialogVisible.value = true;
    }
  } catch (error) {
    console.error('获取检验模板失败:', error);
  }
};

// 处理检验模板选择
const selectTemplate = (templateId) => {
  if (!templateId) {
    ElMessage.warning('请选择检验模板')
    return
  }
  
  // 更新选中的模板ID
  inspectionTemplateId.value = templateId
  
  // 获取选中模板中的检验项目
  const selectedTemplate = inspectionTemplates.value.find(t => t.id === templateId)
  if (selectedTemplate) {
    // 兼容不同的API返回格式
    const templateItems = selectedTemplate.items || selectedTemplate.InspectionItems || [];
    
    currentTemplateItems.value = templateItems;
    
    // 更新当前检验表单中的检验项目
    inspectForm.items = templateItems.map(item => ({
      ...item,
      actual_value: '',
      result: '',
      remarks: ''
    }));
  } else {
    console.error('选中的模板不存在');
  }
  
  selectTemplateDialogVisible.value = false
  ElMessage.success('检验模板应用成功')
}

// 处理检验单操作函数
const handleCreate = () => {
  form.purchaseOrderNo = '';
  form.supplierName = '';
  form.supplierId = '';
  form.materialId = '';
  form.materialName = '';
  form.materialCode = '';
  form.specs = '';
  form.batchNo = '';
  form.quantity = 1;
  form.unit = '';
  form.arrivalDate = new Date();
  form.note = '';
  
  createDialogVisible.value = true;
};

const handleView = async (row) => {
  try {
    console.log('查看检验单详情，原始数据:', row);
    // 获取完整的检验单详情，包括检验项目
    await handleGetInspectionDetail(row);
    detailDialogVisible.value = true;
  } catch (error) {
    console.error('获取检验单详情失败:', error);
    ElMessage.error('获取检验单详情失败: ' + error.message);
  }
};

const handleInspect = async (row) => {
  try {
    // 获取详细信息，包括检验项
    loading.value = true;
    currentInspection.value = row;
    
    // 获取检验单详情
    const response = await qualityApi.getIncomingInspection(row.id);
    if (response.data) {
      const inspectionData = response.data.data || response.data;
      
      // 设置检验表单数据
      inspectForm.id = row.id;
      inspectForm.inspection_no = inspectionData.inspection_no;
      inspectForm.inspector_name = '';
      inspectForm.inspectionDate = new Date();
      inspectForm.note = inspectionData.note || '';
      inspectForm.readonly = row.status !== 'pending'; // 只有待检验状态才能编辑
      
      // 设置物料和检验项数据
      if (inspectionData.materials && inspectionData.materials.length > 0) {
        inspectForm.materials = inspectionData.materials.map(material => ({
          ...material,
          inspection_items: material.inspection_items.map(item=>({...item,actual_value:material.quantity,result:'passed'})) || []
        }));
        
        // 设置第一个物料为默认激活标签页
        activeMaterialTab.value = inspectForm.materials[0].material_id.toString();
        
        // 如果物料没有检验项，尝试获取模板
        for (let i = 0; i < inspectForm.materials.length; i++) {
          const material = inspectForm.materials[i];
          if (!material.inspection_items || material.inspection_items.length === 0) {
            await fetchInspectionTemplatesForMaterial(material);
          }
        }
      } else {
        ElMessage.warning('该检验单没有关联的物料');
        inspectForm.materials = [];
      }
      
      inspectDialogVisible.value = true;
    } else {
      ElMessage.error('获取检验单详情失败');
    }
  } catch (error) {
    console.error('获取检验单详情失败:', error);
    ElMessage.error(`获取检验单详情失败: ${error.message}`);
  } finally {
    loading.value = false;
  }
};

// 为单个物料获取检验模板
const fetchInspectionTemplatesForMaterial = async (material) => {
  try {
    // 尝试获取该物料的检验模板
    await fetchInspectionTemplates(material.material_id);
    
    // 如果没有可用模板，默认添加几个基本检验项
    if (!currentTemplateItems.value || currentTemplateItems.value.length === 0) {
      material.inspection_items = [
        { 
          item_name: '外观检查', 
          standard: '无明显缺陷', 
          type: 'visual', 
          is_critical: true, 
          actual_value: '', 
          result: '', 
          remarks: '',
          template_id: material.template_id
        },
        { 
          item_name: '数量检查', 
          standard: '与订单一致', 
          type: 'quantity', 
          is_critical: true, 
          actual_value: '', 
          result: '', 
          remarks: '',
          template_id: material.template_id
        },
        { 
          item_name: '包装检查', 
          standard: '完好无损', 
          type: 'visual', 
          is_critical: false, 
          actual_value: '', 
          result: '', 
          remarks: '',
          template_id: material.template_id
        }
      ];
    } else {
      // 使用模板中的检验项
      material.inspection_items = currentTemplateItems.value.map(item => ({
        ...item,
        actual_value: item.actual_value || '',
        result: item.result || '',
        remarks: item.remarks || '',
        template_id: material.template_id
      }));
    }
  } catch (error) {
    console.error(`获取物料 ${material.material_name} 的检验模板失败:`, error);
    // 设置默认检验项
    material.inspection_items = [
      { 
        item_name: '外观检查', 
        standard: '无明显缺陷', 
        type: 'visual', 
        is_critical: true, 
        actual_value: '', 
        result: '', 
        remarks: '',
        template_id: material.template_id
      }
    ];
  }
};

// 获取物料检验状态
const getMaterialStatus = (material) => {
  if (!material.inspection_items || material.inspection_items.length === 0) {
    return null;
  }
  
  const results = material.inspection_items.map(item => item.result).filter(result => result && result !== 'exempted');
  
  if (results.length === 0) {
    return { text: '未检验', type: 'info' };
  }
  
  const passedCount = results.filter(result => result === 'passed').length;
  const failedCount = results.filter(result => result === 'failed').length;
  
  if (failedCount === 0) {
    return { text: '全部合格', type: 'success' };
  } else if (passedCount === 0) {
    return { text: '全部不合格', type: 'danger' };
  } else {
    return { text: `${passedCount}项合格，${failedCount}项不合格`, type: 'warning' };
  }
};

// 更新物料检验状态
const updateMaterialStatus = (materialIndex) => {
  // 这里可以添加实时更新物料状态的逻辑
  const material = inspectForm.materials[materialIndex];
  const status = getMaterialStatus(material);
  console.log(`物料 ${material.material_name} 检验状态:`, status);
};

// 获取物料Tab标签
const getMaterialTabLabel = (material, index) => {
  const materialName = material.material_name || material.product_name || `物料${index + 1}`;
  const itemCount = material.inspection_items?.length || 0;
  const status = getMaterialStatus(material);
  
  let statusIcon = '';
  if (status) {
    switch (status.type) {
      case 'success': statusIcon = '✓'; break;
      case 'danger': statusIcon = '✗'; break;
      case 'warning': statusIcon = '⚠'; break;
      default: statusIcon = '○';
    }
  }
  
  return `${statusIcon} ${materialName} (${itemCount}项)`;
};

// 获取实际值样式
const getActualValueStyle = (item) => {
  if (!item.result) return {};
  
  switch (item.result) {
    case 'passed':
      return { color: '#67c23a', fontWeight: 'bold' };
    case 'failed':
      return { color: '#f56c6c', fontWeight: 'bold' };
    case 'exempted':
      return { color: '#909399' };
    default:
      return {};
  }
};

// 格式化实际值显示
const formatActualValue = (item) => {
  if (!item.actual_value && item.actual_value !== 0) return '-';
  
  let value = item.actual_value;
  
  // 如果是数值，可以添加单位
  if (!isNaN(value) && item.unit) {
    return `${value} ${item.unit}`;
  }
  
  return value;
};

// 获取结果标签类型
const getResultTagType = (item) => {
  if (!item.result) return 'info';
  
  switch (item.result) {
    case 'passed':
      return 'success';
    case 'failed':
      return 'danger';
    case 'exempted':
      return 'info';
    default:
      return 'warning';
  }
};

// 获取结果文本
const getResultText = (item) => {
  if (!item.result) return '未检验';
  
  switch (item.result) {
    case 'passed':
      return '合格';
    case 'failed':
      return '不合格';
    case 'exempted':
      return '免检';
    case 'pending':
      return '待检验';
    default:
      return item.result;
  }
};

// 添加物料型号提取函数
const extractMaterialSpecs = (item) => {
  // 优先检查product_code字段
  if (item.product_code) return item.product_code;
  
  // 检查直接可用的属性
  if (item.specs) return item.specs;
  if (item.item_specs) return item.item_specs;
  if (item.material && item.material.specs) return item.material.specs;
  
  // 尝试从引用数据中获取
  if (item.reference_data) {
    if (item.reference_data.items && item.reference_data.items.length > 0) {
      const firstItem = item.reference_data.items[0];
      if (firstItem.specs) return firstItem.specs;
    }
    if (item.reference_data.specs) return item.reference_data.specs;
  }
  
  // 从材料缓存中获取
  const materialId = item.materialId || item.material_id;
  if (materialId && materialCache.value[materialId]) {
    return materialCache.value[materialId].specs || '-';
  }
  
  return '-';
}

// 表单提交函数
const submitForm = async () => {
  if (!formRef.value) return
  for(let i = 0; i < form.items.length; i++){
    if(!form.items[i].template_name){
      ElMessage.error(`${form.items[i].name}没有配置检验模板！,请前去配置检验模板！`);
      return false;
    }
  }
  try {
    await formRef.value.validate();
  } catch (error) {
    ElMessage.error('没有填写完整的信息！请检查！');
    return false;
  }
  try {
    // const [validateResult] = await formRef.value.validate( async (vaild,msg)=>{ 
    //   if(!vaild){
    //     console.log(msg);
    //     return false;
    //   }
    // });
    // if(!validateResult) return;
    
    // 准备提交数据
    const formData = {
      inspection_type: 'incoming',  // 指定为来料检验
      reference_no: form.purchaseOrderNo,
      reference_id: form.purchaseOrderId,
      material_id: form.materialId,
      // 添加product相关字段
      product_id: form.materialId,
      product_name: form.product_name,
      product_code: form.specs,
      template_ids: form.template_ids,
      product_ids: form.product_ids,
      specs:form.specs,
      batch_no: form.batchNo,
      quantity: form.quantity,
      unit: form.unit,
      planned_date: formatDate(form.arrivalDate),
      note: form.note,
      supplier_id: form.supplierId, // 确保包含供应商ID
      supplier_name: form.supplierName, // 添加供应商名称
      status: 'pending'
    }
    
    console.log('提交检验单数据:', JSON.stringify(formData, null, 2));
    console.log('关键字段验证:',{
      'inspection_type': formData.inspection_type,
      'reference_no': formData.reference_no,
      'reference_id': formData.reference_id,
      'material_id': formData.material_id,
      'product_id': formData.product_id,
      'product_name': formData.product_name,
      'product_code': formData.product_code,
      'supplier_id': formData.supplier_id,
      'supplier_name': formData.supplier_name
    });
    
    // 发送请求
    const response = await qualityApi.createIncomingInspection(formData);
    console.log('API响应:', response);

    if (response.data && response.data.success) {
      ElMessage.success('检验单创建成功');
      // 重置表单
      form.purchaseOrderNo = '';
      form.supplierName = '';
      form.supplierId = '';
      form.purchaseOrderId = '';
      form.materialId = '';
      form.materialName = '';
      form.materialCode = '';
      form.specs = '';
      form.batchNo = '';
      form.quantity = 1;
      form.unit = '';
      form.arrivalDate = new Date();
      form.note = '';
      createDialogVisible.value = false;
      
      // 刷新列表
      fetchData();
    } else {
      ElMessage.error(response.data?.message || '检验单创建失败');
    }
  } catch (error) {
    console.error('检验单创建失败:', error);
    console.error('详细错误:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    ElMessage.error(`检验单创建失败: ${error.message}`);
  }
}

// 提交检验函数
const submitInspection = async () => {
  if (!inspectFormRef.value) return;
  
  try {
    submitting.value = true;
    // 表单验证
    await inspectFormRef.value.validate();
    
    // 计算所有物料的检验结果状态
    let allItems = [];
    let allPassed = true;
    let anyFailed = false;
    let criticalItemFailed = false;
    
    // 收集所有物料的检验项
    for (const material of inspectForm.materials) {
      if (material.inspection_items) {
        allItems = allItems.concat(material.inspection_items);
        for (const item of material.inspection_items) {
           if( !item.result ){
              console.log(item);
              ElMessage.error(`${material.material_name}的检验项${item.item_name}没有填写结果！请检查！`);
              return;
           }
        }
        // 检查每个物料的结果状态
        const materialResults = material.inspection_items.map(item => item.result).filter(result => result && result !== 'exempted');
        if (materialResults.some(result => result === 'failed')) {
          anyFailed = true;
          allPassed = false;
        }
        if (material.inspection_items.some(item => item.is_critical && item.result === 'failed')) {
          criticalItemFailed = true;
        }
      }
    }
    
    // 确定总体状态：
    // 1. 如果所有项目都合格，则状态为passed
    // 2. 如果任何关键项目不合格，则状态为failed
    // 3. 如果有非关键项目不合格，但所有关键项目合格，则状态为partial
    let status = 'passed';
    if (criticalItemFailed) {
      status = 'failed';
    } else if (anyFailed) {
      status = 'partial';
    }
    
    // 准备提交数据 - 按物料分组的结构
    const submitData = {
      id: inspectForm.id,
      inspector_id: inspectForm.inspector_id,
      inspection_no: inspectForm.inspection_no,
      materials: inspectForm.materials.map(material => ({
        material_id: material.material_id,
        material_name: material.material_name,
        specification: material.specification,
        quantity: material.quantity,
        unit: material.unit,
        template_id: material.template_id,
        inspection_items: material.inspection_items.map(item => ({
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
      })),
      inspector_name: inspectForm.inspector_name,
      actual_date: dayjs(inspectForm.inspectionDate).format('YYYY-MM-DD'),
      note: inspectForm.note,
      status: status
    };
    
    console.log('提交检验数据:', JSON.stringify(submitData, null, 2));
    
    // 发送更新请求
    const response = await qualityApi.updateIncomingInspection(submitData.id, submitData);
    
    if (response.data && response.data.success) {
      ElMessage.success('检验提交成功,可以到采购入库那里填写入库单了');
      
      // 如果检验结果为合格，询问是否自动创建入库单
      if (status === 'passed' || status === 'partial') {
        /*ElMessageBox.confirm(
          '检验已完成，是否自动创建采购入库单？',
          '提示',
          {
            confirmButtonText: '创建入库单',
            cancelButtonText: '暂不创建',
            type: 'success',
          }
        )
          .then(async () => {
            try {
              // 获取完整的检验单信息
              const inspectionDetail = await qualityApi.getIncomingInspection(submitData.id);
              const inspection = inspectionDetail.data.data || inspectionDetail.data;
              
              console.log('获取到的检验单详情:', inspection);
              
              // 诊断供应商信息
              console.log('检验单供应商详情：', {
                id: inspection.id,
                inspection_no: inspection.inspection_no,
                supplier_id: inspection.supplier_id, 
                supplier_name: inspection.supplier_name,
                reference_id: inspection.reference_id,
                reference_no: inspection.reference_no
              });
              
              // 如果supplier_id不存在，从reference_id(采购订单ID)获取
              if (!inspection.supplier_id && inspection.reference_id) {
                try {
                  // 尝试通过reference_id获取采购订单信息
                  const orderResponse = await purchaseApi.getOrder(inspection.reference_id);
                  if (orderResponse.data) {
                    const orderData = orderResponse.data;
                    console.log('采购订单详情：', {
                      id: orderData.id,
                      order_no: orderData.order_no,
                      supplier_id: orderData.supplier_id,
                      supplier_name: orderData.supplier_name
                    });
                    
                    if (orderData.supplier_id) {
                      // 使用采购订单的supplier_id
                      inspection.supplier_id = Number(orderData.supplier_id);
                      inspection.supplier_name = orderData.supplier_name || inspection.supplier_name;
                      
                      console.log('从采购订单获取到供应商ID:', inspection.supplier_id);
                    }
                  }
                } catch (err) {
                  console.error('获取采购订单详情失败:', err);
                }
              }
              
              // 仍然没有supplier_id，检查reference_no(采购订单号)
              if (!inspection.supplier_id && inspection.reference_no) {
                try {
                  // 尝试通过reference_no获取采购订单信息
                  const ordersResponse = await purchaseApi.getOrders({
                    orderNo: inspection.reference_no,
                    pageSize: 1
                  });
                  
                  if (ordersResponse.data && ordersResponse.data.items && ordersResponse.data.items.length > 0) {
                    const order = ordersResponse.data.items[0];
                    console.log('通过订单号找到的采购订单：', {
                      id: order.id,
                      order_no: order.order_no,
                      supplier_id: order.supplier_id
                    });
                    
                    if (order.supplier_id) {
                      // 使用找到的采购订单的supplier_id
                      inspection.supplier_id = Number(order.supplier_id);
                      inspection.supplier_name = order.supplier_name || inspection.supplier_name;
                      
                      console.log('从采购订单号获取到供应商ID:', inspection.supplier_id);
                    }
                  }
                } catch (err) {
                  console.error('通过订单号查询采购订单失败:', err);
                }
              }
              
              // 最后一步检查，如果仍然没有供应商ID，可以设置一个默认值或报错
              if (!inspection.supplier_id) {
                console.error('无法获取检验单供应商ID，使用默认供应商');
                // 设置默认供应商ID为1，仅用于临时解决问题
                inspection.supplier_id = 1;
                inspection.supplier_name = inspection.supplier_name || '默认供应商';
              }
              
              // 确保有供应商ID，这是必须的
              if (!inspection.supplier_id) {
                ElMessage.error('检验单缺少供应商信息，无法创建入库单');
                return;
              }
              
              // 获取物料的默认库位ID
              let warehouseId = 2; // 默认使用零部件仓库ID
              let warehouseName = '零部件仓库'; // 默认名称
              
              // 尝试从物料信息中获取默认库位
              if (inspection.material_id) {
                try {
                  // 获取物料信息
                  const materialResponse = await baseDataApi.getMaterial(inspection.material_id);
                  if (materialResponse.data && materialResponse.data.location_id) {
                    warehouseId = Number(materialResponse.data.location_id);
                    inspection.unit_id = materialResponse.data.unit_id;
                    warehouseName = materialResponse.data.location_name || '零部件仓库';
                    console.log(`使用物料默认库位: ${warehouseName} (ID: ${warehouseId})`);
                  } else {
                    console.log('物料无默认库位，使用零部件仓库');
                  }
                } catch (error) {
                  console.error('获取物料库位信息失败:', error);
                }
              }
              
              // 创建入库单所需的数据 - 确保所有字段名称与后端一致，使用驼峰格式
              const receiptData = {
                // 订单信息
                orderId: Number(inspection.reference_id || 0),
                // 供应商信息
                supplierId: Number(inspection.supplier_id),
                supplierName: inspection.supplier_name,
                // 仓库信息 - 使用物料默认库位或零部件仓库
                warehouseId: warehouseId,
                warehouseName: warehouseName,
                // 日期和备注
                receiptDate: dayjs().format('YYYY-MM-DD'),
                note: `来自检验单 ${inspection.inspection_no} 的自动入库`,
                // 状态信息
                status: 'draft',
                // 来源信息
                fromInspection: true,
                inspectionId: Number(inspection.id),
                // 操作人
                operator: localStorage.getItem('username') || '系统',
                receiver: localStorage.getItem('username') || '系统',
                // 物料明细，按后端要求格式化
                items: [{
                  materialId: Number(inspection.material_id || 0),
                  materialCode: inspection.product_code || inspection.material_code || '',
                  materialName: inspection.product_name || inspection.material_name || '',
                  specification: inspection.specification || inspection.specs || '',
                  unitId: Number(inspection.unit_id || 1),
                  unit: inspection.unit || '',
                  orderedQuantity: parseFloat(inspection.quantity || 0),
                  quantity: parseFloat(inspection.quantity || 0),
                  receivedQuantity: parseFloat(inspection.quantity || 0),
                  qualifiedQuantity: parseFloat(inspection.quantity || 0),
                  price: parseFloat(inspection.price || 0),
                  remarks: `自动入库：${inspection.note || ''}`,
                  locationId: warehouseId, // 使用物料默认库位或零部件仓库
                  warehouseId: warehouseId, // 确保item级别也有正确的库位ID
                  batchNo: inspection.batch_no || '',
                  fromInspection: true
                }]
              };
              
              console.log('创建入库单数据:', receiptData);
              
              // 调用采购入库API
              const receiptResponse = await purchaseApi.createReceipt(receiptData);
              if (receiptResponse.data && receiptResponse.data.success) {
                ElMessage.success('采购入库单创建成功');
              } else {
                ElMessage.warning('采购入库单创建失败: ' + (receiptResponse.data?.message || '未知错误'));
                console.error('入库单创建失败响应:', receiptResponse);
              }
            } catch (error) {
              console.error('创建入库单失败:', error);
              ElMessage.error(`创建入库单失败: ${error.message}`);
            }
          })
          .catch(() => {
            ElMessage.info('已取消创建入库单');
          });*/
      }
      
      // 关闭对话框并刷新数据
      inspectDialogVisible.value = false;
      fetchData();
    } else {
      ElMessage.error(response.data?.message || '检验提交失败');
    }
  } catch (error) {
    console.error('检验提交失败:', error);
    ElMessage.error(`检验提交失败: ${error.message}`);
  } finally {
    submitting.value = false;
  }
};

// 提交复检函数
const submitReview = async () => {
  if (!reviewFormRef.value) return;
  
  try {
    // 表单验证
    await reviewFormRef.value.validate();
    
    // 计算检验结果状态
    const allPassed = reviewForm.items.every(item => item.result === 'passed');
    const anyFailed = reviewForm.items.some(item => item.result === 'failed');
    const criticalItemFailed = reviewForm.items.some(item => item.is_critical && item.result === 'failed');
    
    // 确定状态：
    // 1. 如果所有项目都合格，则状态为passed
    // 2. 如果任何关键项目不合格，则状态为failed
    // 3. 如果有非关键项目不合格，但所有关键项目合格，则状态为partial
    let status = 'passed';
    if (criticalItemFailed) {
      status = 'failed';
    } else if (anyFailed) {
      status = 'partial';
    }
    
    // 准备提交数据
    const submitData = {
      id: currentInspection.value.id,
      inspection_no: currentInspection.value.inspectionNo || currentInspection.value.inspection_no,
      items: reviewForm.items,
      inspector_name: reviewForm.inspector_name,
      actual_date: dayjs(reviewForm.inspectionDate).format('YYYY-MM-DD'),
      note: reviewForm.note,
      status: status,
      is_review: true,
      review_date: dayjs(reviewForm.inspectionDate).format('YYYY-MM-DD'),
      review_reason: reviewForm.reviewReason
    };
    
    // 发送更新请求
    const response = await qualityApi.updateIncomingInspection(submitData.id, submitData);
    
    if (response.data && response.data.success) {
      ElMessage.success('复检提交成功');
      
      // 如果复检结果为合格，询问是否自动创建入库单
      if (status === 'passed' || status === 'partial') {
        ElMessageBox.confirm(
          '复检已完成，是否自动创建采购入库单？',
          '提示',
          {
            confirmButtonText: '创建入库单',
            cancelButtonText: '暂不创建',
            type: 'success',
          }
        )
          .then(async () => {
            try {
              // 获取完整的检验单信息
              const inspectionDetail = await qualityApi.getIncomingInspection(submitData.id);
              const inspection = inspectionDetail.data.data || inspectionDetail.data;
              
              console.log('获取到的复检单详情:', inspection);
              
              // 诊断供应商信息
              console.log('复检单供应商详情：', {
                id: inspection.id,
                inspection_no: inspection.inspection_no,
                supplier_id: inspection.supplier_id, 
                supplier_name: inspection.supplier_name,
                reference_id: inspection.reference_id,
                reference_no: inspection.reference_no
              });
              
              // 如果supplier_id不存在，从reference_id(采购订单ID)获取
              if (!inspection.supplier_id && inspection.reference_id) {
                try {
                  // 尝试通过reference_id获取采购订单信息
                  const orderResponse = await purchaseApi.getOrder(inspection.reference_id);
                  if (orderResponse.data) {
                    const orderData = orderResponse.data;
                    console.log('采购订单详情：', {
                      id: orderData.id,
                      order_no: orderData.order_no,
                      supplier_id: orderData.supplier_id,
                      supplier_name: orderData.supplier_name
                    });
                    
                    if (orderData.supplier_id) {
                      // 使用采购订单的supplier_id
                      inspection.supplier_id = Number(orderData.supplier_id);
                      inspection.supplier_name = orderData.supplier_name || inspection.supplier_name;
                      
                      console.log('从采购订单获取到供应商ID:', inspection.supplier_id);
                    }
                  }
                } catch (err) {
                  console.error('获取采购订单详情失败:', err);
                }
              }
              
              // 最后一步检查，如果仍然没有供应商ID，可以设置一个默认值或报错
              if (!inspection.supplier_id) {
                console.error('无法获取复检单供应商ID，使用默认供应商');
                // 设置默认供应商ID为1，仅用于临时解决问题
                inspection.supplier_id = 1;
                inspection.supplier_name = inspection.supplier_name || '默认供应商';
              }
              
              // 确保有供应商ID，这是必须的
              if (!inspection.supplier_id) {
                ElMessage.error('检验单缺少供应商信息，无法创建入库单');
                return;
              }
              
              // 获取物料的默认库位ID
              let warehouseId = 2; // 默认使用零部件仓库ID
              let warehouseName = '零部件仓库'; // 默认名称
              
              // 尝试从物料信息中获取默认库位
              if (inspection.material_id) {
                try {
                  // 获取物料信息
                  const materialResponse = await baseDataApi.getMaterial(inspection.material_id);
                  if (materialResponse.data && materialResponse.data.location_id) {
                    warehouseId = Number(materialResponse.data.location_id);
                    warehouseName = materialResponse.data.location_name || '零部件仓库';
                    console.log(`使用物料默认库位: ${warehouseName} (ID: ${warehouseId})`);
                  } else {
                    console.log('物料无默认库位，使用零部件仓库');
                  }
                } catch (error) {
                  console.error('获取物料库位信息失败:', error);
                }
              }
              
              // 创建入库单所需的数据 - 确保所有字段名称与后端一致，使用驼峰格式
              const receiptData = {
                // 订单信息
                orderId: Number(inspection.reference_id || 0),
                // 供应商信息
                supplierId: Number(inspection.supplier_id),
                supplierName: inspection.supplier_name,
                // 仓库信息 - 使用物料默认库位或零部件仓库
                warehouseId: warehouseId,
                warehouseName: warehouseName,
                // 日期和备注
                receiptDate: dayjs().format('YYYY-MM-DD'),
                note: `来自检验单 ${inspection.inspection_no} 的复检自动入库`,
                // 状态信息
                status: 'draft',
                // 来源信息
                fromInspection: true,
                inspectionId: Number(inspection.id),
                // 操作人
                operator: localStorage.getItem('username') || '系统',
                receiver: localStorage.getItem('username') || '系统',
                // 物料明细，按后端要求格式化
                items: [{
                  materialId: Number(inspection.material_id || 0),
                  materialCode: inspection.product_code || inspection.material_code || '',
                  materialName: inspection.product_name || inspection.material_name || '',
                  specification: inspection.specification || inspection.specs || '',
                  unitId: Number(inspection.unit_id || 1),
                  unit: inspection.unit || '',
                  orderedQuantity: parseFloat(inspection.quantity || 0),
                  quantity: parseFloat(inspection.quantity || 0),
                  receivedQuantity: parseFloat(inspection.quantity || 0),
                  qualifiedQuantity: parseFloat(inspection.quantity || 0),
                  price: parseFloat(inspection.price || 0),
                  remarks: `复检后自动入库：${inspection.note || ''}`,
                  locationId: warehouseId, // 使用物料默认库位或零部件仓库
                  warehouseId: warehouseId, // 确保item级别也有正确的库位ID
                  batchNo: inspection.batch_no || '',
                  fromInspection: true
                }]
              };
              
              console.log('创建入库单数据:', receiptData);
              
              // 调用采购入库API
              const receiptResponse = await purchaseApi.createReceipt(receiptData);
              if (receiptResponse.data && receiptResponse.data.success) {
                ElMessage.success('采购入库单创建成功');
              } else {
                ElMessage.warning('采购入库单创建失败: ' + (receiptResponse.data?.message || '未知错误'));
                console.error('入库单创建失败响应:', receiptResponse);
              }
            } catch (error) {
              console.error('创建入库单失败:', error);
              ElMessage.error(`创建入库单失败: ${error.message}`);
            }
          })
          .catch(() => {
            ElMessage.info('已取消创建入库单');
          });
      }
      
      // 关闭对话框并刷新数据
      reviewDialogVisible.value = false;
      fetchData();
    } else {
      ElMessage.error(response.data?.message || '复检提交失败');
    }
  } catch (error) {
    console.error('复检提交失败:', error);
    ElMessage.error(`复检提交失败: ${error.message}`);
  }
};
</script>

<style scoped>
.inspection-container {
  padding: 16px;
}

.search-container {
  margin-bottom: 16px;
}
.materials-table-container {
  margin-bottom: 16px;
  width: 100%;
  overflow-x: auto;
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

/* 多物料检验样式 */
.material-tabs {
  margin-bottom: 16px;
}

.material-info {
  margin-bottom: 16px;
  background-color: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.inspection-items-container h4 {
  margin: 16px 0 12px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.material-status {
  margin-top: 12px;
}

/* 多物料Tab显示样式 */
.materials-tabs-section {
  margin-top: 16px;
}

.detail-material-tabs {
  margin-bottom: 16px;
}

.material-info-card {
  margin-bottom: 16px;
  background-color: #f9f9f9;
  padding: 16px;
  border-radius: 6px;
}

.inspection-items-table h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 500;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 8px;
}

/* 多物料分组样式（兼容旧版本） */
.materials-section {
  margin-top: 16px;
}

.material-group {
  margin-bottom: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.material-header {
  background-color: #f5f7fa;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
}

.material-header h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.material-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: #606266;
}

.material-info span {
  white-space: nowrap;
}

.material-status-summary {
  padding: 0 16px 12px 16px;
}

.inspection-items {
  margin-top: 16px;
}

.inspection-items h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 2px solid #409eff;
  padding-bottom: 8px;
}

/* 表格样式优化 */
:deep(.el-tabs__header) {
  margin-bottom: 16px;
}

:deep(.el-tabs__nav-wrap) {
  background-color: #fafafa;
  border-radius: 4px 4px 0 0;
}

:deep(.el-tabs__content) {
  padding: 16px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-top: none;
  border-radius: 0 0 4px 4px;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  font-weight: 600;
}

:deep(.el-table) {
  margin-bottom: 12px;
}

/* 表单项间距优化 */
:deep(.el-form-item) {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

/* 打印功能相关样式 */
.preview-container {
  max-height: 70vh;
  overflow-y: auto;
}

.preview-actions {
  position: sticky;
  top: 0;
  background: white;
  padding: 10px 0;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  text-align: center;
  z-index: 100;
}

.preview-content {
  border: 1px solid #ddd;
  padding: 20px;
  background: white;
  min-height: 400px;
}

.batch-print-container {
  padding: 20px 0;
}

.batch-print-container .el-table {
  margin-top: 15px;
}

/* 打印专用样式（隐藏在正常显示中） */
@media print {
  .no-print {
    display: none !important;
  }
}

/* 预览模式下的特殊样式 */
.preview-content table {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
}

.preview-content th,
.preview-content td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.preview-content th {
  background-color: #f8f9fa;
  font-weight: bold;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.unit-text {
  margin-left: 8px;
}

.inspection-standards {
  margin-top: 20px;
}

.standard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.result-input {
  width: 120px;
}

.standard-item {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #eee;
}

.standard-item:last-child {
  border-bottom: none;
}

.inspection-result {
  margin-top: 20px;
}

.inspection-report {
  margin-top: 20px;
  padding: 20px;
  border: 1px solid #eee;
  border-radius: 4px;
  background-color: #fcfcfc;
}

.report-header {
  text-align: center;
  margin-bottom: 20px;
}

.report-title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 10px;
}

.report-no {
  color: #606266;
}

.report-info {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.report-info-item {
  width: 33.33%;
  margin-bottom: 10px;
}

.report-info-label {
  font-weight: bold;
  margin-right: 8px;
}

.report-standards {
  margin-bottom: 20px;
}

.report-result {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
}

.report-signature {
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
}

.review-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.review-date, .review-reason {
  font-size: 14px;
  color: #606266;
}

.template-selection {
  padding: 10px 0;
}

.tip {
  margin-bottom: 15px;
  color: #606266;
}

.template-option {
  margin-bottom: 12px;
  padding: 10px;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  transition: all 0.3s;
}

.template-option:hover {
  background-color: #F5F7FA;
}

.template-info {
  display: flex;
  flex-direction: column;
  margin-left: 8px;
}

.template-name {
  font-weight: bold;
  font-size: 15px;
  margin-bottom: 5px;
}

.template-desc {
  color: #606266;
  font-size: 13px;
  margin-bottom: 5px;
}

.template-items {
  color: #909399;
  font-size: 12px;
}

.el-dropdown {
  vertical-align: middle;
  display: inline-flex;
}

.el-button {
  display: inline-flex;
  align-items: center;
}
</style>