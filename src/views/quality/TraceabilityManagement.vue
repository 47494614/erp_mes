<template>
  <div class="traceability-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>产品追溯管理</span>
          <div>
            <!-- <el-button @click="openDialog">打开图表对话框</el-button> -->
            <!-- <el-button type="primary" @click="handleFullTraceability">
              <el-icon><Connection /></el-icon> 全链路追溯
            </el-button> -->
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon> 新增追溯记录
            </el-button>
          </div>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="demo-form-inline">
        <el-form-item label="产品编码">
          <el-input v-model="searchForm.productCode" placeholder="请输入产品编码" clearable />
        </el-form-item>
        <el-form-item label="批次号">
          <el-input v-model="searchForm.batchNumber" placeholder="请输入批次号" clearable />
        </el-form-item>
        <el-form-item label="生产日期">
          <el-date-picker
            v-model="searchForm.productionDate"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
      
      <!-- 数据表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productCode" label="产品编码" width="120" />
        <el-table-column prop="productName" label="产品名称" width="150" />
        <el-table-column prop="batchNumber" label="批次号" width="120" />
        <el-table-column prop="productionDate" label="生产日期" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.productionDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="supplier_name" label="供应商" width="150" />
        <el-table-column prop="processList" label="工序记录" width="180">
          <template #default="scope">
            <div class="action-buttons">
              <el-button type="success" size="small" @click="viewProcessDetails(scope.row)">
                查看 ({{ scope.row.processCount || 0 }})
              </el-button>
              <el-button type="primary" size="small" @click="addProcessRecord(scope.row)">
                <el-icon><Plus /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="materialList" label="物料记录" width="180">
          <template #default="scope">
            <div class="action-buttons">
              <el-button type="primary" size="small" @click="viewMaterialDetails(scope.row)">
                查看 ({{ scope.row.materialCount || 0 }})
              </el-button>
              <el-button type="success" size="small" @click="addMaterialRecord(scope.row)">
                <el-icon><Plus /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="qualityList" label="质检记录" width="180">
          <template #default="scope">
            <div class="action-buttons">
              <el-button type="warning" size="small" @click="viewQualityDetails(scope.row)">
                查看 ({{ scope.row.qualityCount || 0 }})
              </el-button>
              <el-button type="primary" size="small" @click="addQualityRecord(scope.row)">
                <el-icon><Plus /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="350">
          <template #default="scope">
            <el-button size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="success" @click="handleExportRecord(scope.row)" :loading="exportLoading && exportLoadingRow === scope.row.id">
              <el-icon><Download /></el-icon> {{ exportLoading && exportLoadingRow === scope.row.id ? '导出中...' : '导出Excel' }}
            </el-button>
            <el-dropdown @command="command => handleCommand(command, scope.row)">
              <el-button size="small" type="info">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="traceChart">追溯图</el-dropdown-item>
                  <el-dropdown-item command="printRecord">打印记录</el-dropdown-item>
                  <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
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
          :small="false"
          :disabled="false"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 追溯记录表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增追溯记录' : '编辑追溯记录'"
      width="650px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        style="max-height: 500px; overflow-y: auto;"
      >
        <el-form-item label="产品编码" prop="productCode">
          
          <el-input readonly placeholder="请选择产品" v-model="form.productCode" @click="openChoiceMaterialsDlg" clearable>
              <template #suffix>
                <el-button circle @click="openChoiceMaterialsDlg()">
                  <el-icon>
                    <MoreFilled />
                  </el-icon>
                </el-button>
              </template>
            </el-input>
        </el-form-item>
        <el-form-item label="产品名称" prop="productName">
          <el-input disabled v-model="form.productName" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="批次号" prop="batchNumber">
          <el-input v-model="form.batchNumber" placeholder="请输入批次号" />
        </el-form-item>
        <el-form-item label="生产日期" prop="productionDate">
          <el-date-picker
            v-model="form.productionDate"
            type="date"
            placeholder="选择生产日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="供应商" prop="supplier">
          <el-select v-model="form.supplier_id" placeholder="请选择供应商" style="width: 100%">
            <el-option
              v-for="item in supplierOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="在产" value="in_production" />
            <el-option label="完成" value="completed" />
            <el-option label="已出库" value="shipped" />
            <el-option label="已售出" value="sold" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="form.remarks"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 工序详情对话框 -->
    <el-dialog
      v-model="processDialogVisible"
      :title="processDialogType === 'view' ? '工序记录详情' : (processDialogType === 'add' ? '新增工序记录' : '编辑工序记录')"
      width="900px"
      destroy-on-close
    >
      <!-- 查看模式 -->
      <div v-if="processDialogType === 'view'">
        <!-- 操作按钮栏 -->
        <div class="detail-actions" style="margin-bottom: 15px;">
          <el-button type="primary" @click="addProcessRecordInDetail">
            <el-icon><Plus /></el-icon> 新增工序记录
          </el-button>
          <el-button type="success" @click="refreshProcessDetails">
            <el-icon><Refresh /></el-icon> 刷新
          </el-button>
        </div>
        
        <el-table :data="processDetails" border>
          <el-table-column prop="processName" label="工序名称" width="120" />
          <el-table-column prop="operator" label="操作员" width="100" />
          <el-table-column prop="startTime" label="开始时间" width="160">
            <template #default="scope">
              {{ formatDateTime(scope.row.startTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="endTime" label="结束时间" width="160">
            <template #default="scope">
              {{ formatDateTime(scope.row.endTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="耗时(分钟)" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getProcessStatusType(scope.row.status)">
                {{ getProcessStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" />
          <el-table-column label="操作" width="160">
            <template #default="scope">
              <el-button size="small" type="primary" @click="editProcessRecord(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteProcessRecord(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <!-- 新增/编辑模式 -->
      <el-form
        v-else
        ref="processFormRef"
        :model="processForm"
        :rules="processRules"
        label-width="120px"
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
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="processForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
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
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer v-if="processDialogType !== 'view'">
        <span class="dialog-footer">
          <el-button @click="processDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitProcessForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 物料详情对话框 -->
    <el-dialog
      v-model="materialDialogVisible"
      :title="materialDialogType === 'view' ? '物料记录详情' : (materialDialogType === 'add' ? '新增物料记录' : '编辑物料记录')"
      width="900px"
      destroy-on-close
    >
      <!-- 查看模式 -->
      <div v-if="materialDialogType === 'view'">
        <!-- 操作按钮栏 -->
        <div class="detail-actions" style="margin-bottom: 15px;">
          <el-button type="primary" @click="addMaterialRecordInDetail">
            <el-icon><Plus /></el-icon> 新增物料记录
          </el-button>
          <el-button type="success" @click="refreshMaterialDetails">
            <el-icon><Refresh /></el-icon> 刷新
          </el-button>
        </div>
        
        <el-table :data="materialDetails" border>
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" width="150" />
          <el-table-column prop="batchNumber" label="批次号" width="120" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column prop="unit" label="单位" width="60" />
          <el-table-column prop="supplierName" label="供应商" width="120" />
          <el-table-column prop="usageTime" label="使用时间" width="160">
            <template #default="scope">
              {{ formatDateTime(scope.row.usageTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160">
            <template #default="scope">
              <el-button size="small" type="primary" @click="editMaterialRecord(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteMaterialRecord(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <!-- 新增/编辑模式 -->
      <el-form
        v-else
        ref="materialFormRef"
        :model="materialForm"
        :rules="materialRules"
        label-width="120px"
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
          <el-input-number v-model="materialForm.quantity" placeholder="请输入数量" style="width: 100%" :min="0" />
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
            placeholder="选择使用时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      
      <template #footer v-if="materialDialogType !== 'view'">
        <span class="dialog-footer">
          <el-button @click="materialDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitMaterialForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 质检详情对话框 -->
    <el-dialog
      v-model="qualityDialogVisible"
      :title="qualityDialogType === 'view' ? '质检记录详情' : (qualityDialogType === 'add' ? '新增质检记录' : '编辑质检记录')"
      width="900px"
      destroy-on-close
    >
      <!-- 查看模式 -->
      <div v-if="qualityDialogType === 'view'">
        <!-- 操作按钮栏 -->
        <div class="detail-actions" style="margin-bottom: 15px;">
          <el-button type="primary" @click="addQualityRecordInDetail">
            <el-icon><Plus /></el-icon> 新增质检记录
          </el-button>
          <el-button type="success" @click="refreshQualityDetails">
            <el-icon><Refresh /></el-icon> 刷新
          </el-button>
        </div>
        
        <el-table :data="qualityDetails" border>
          <el-table-column prop="checkPoint" label="检验点" width="120" />
          <el-table-column prop="inspector" label="检验员" width="100" />
          <el-table-column prop="checkTime" label="检验时间" width="160">
            <template #default="scope">
              {{ formatDateTime(scope.row.checkTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="result" label="检验结果" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.result === 'pass' ? 'success' : 'danger'">
                {{ scope.row.result === 'pass' ? '通过' : '不通过' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getInspectionStatusType(scope.row.status)">
                {{ getInspectionStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" />
          <el-table-column label="操作" width="160">
            <template #default="scope">
              <el-button size="small" type="primary" @click="editQualityRecord(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteQualityRecord(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <!-- 新增/编辑模式 -->
      <el-form
        v-else
        ref="qualityFormRef"
        :model="qualityForm"
        :rules="qualityRules"
        label-width="120px"
      >
        <el-form-item label="检验点" prop="checkPoint">
          <el-select v-model="qualityForm.checkPoint" placeholder="请选择检验点" style="width: 100%">
            <el-option label="原材料检验" value="原材料检验" />
            <el-option label="半成品检验" value="半成品检验" />
            <el-option label="成品检验" value="成品检验" />
            <el-option label="出库检验" value="出库检验" />
          </el-select>
        </el-form-item>
        <el-form-item label="检验员" prop="inspector">
          <el-input v-model="qualityForm.inspector" placeholder="请输入检验员姓名" />
        </el-form-item>
        <el-form-item label="检验时间" prop="checkTime">
          <el-date-picker
            v-model="qualityForm.checkTime"
            type="datetime"
            placeholder="选择检验时间"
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
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer v-if="qualityDialogType !== 'view'">
        <span class="dialog-footer">
          <el-button @click="qualityDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitQualityForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 对话框 -->
    <el-dialog 
      v-model="dialogTestVisible" 
      title="动态图表" 
      @opened="onDialogOpened" 
      @closed="onDialogClosed"
      width="800px"
    >
      <!-- 图表容器 -->
      <div ref="chartRef" style="width: 100%; height: 400px;"></div>
    </el-dialog>
    <!-- 追溯图对话框 -->
    <el-dialog
      v-model="traceChartVisible" @close="handleDialogClose"
      title="产品追溯图"
      width="900px"
    >
      <div class="trace-chart-container" ref="traceChartRef">
        <!-- 追溯图表将在这里渲染 -->
        <div v-if="chartLoading" class="chart-loading-tip">
          <el-icon class="is-loading"><Loading /></el-icon>
          <p>正在加载追溯图数据...</p>
        </div>
        <div v-if="!chartLoading" class="chart-tip">
          <p><i class="el-icon-mouse"></i> 提示: 鼠标滚轮可缩放, 拖拽可平移</p>
          <p>点击节点可查看详细信息</p>
        </div>
      </div>
    </el-dialog>
    
    <!-- 全链路追溯对话框 -->
    <el-dialog
      v-model="fullTraceDialogVisible"
      title="全链路追溯"
      width="1000px"
    >
      <div class="full-trace-container">
        <!-- 追溯查询表单 -->
        <el-form :model="traceForm" :inline="true" class="trace-form">
          <el-form-item label="追溯类型">
            <el-radio-group v-model="traceForm.type">
              <el-radio label="forward">正向追溯（从原料到成品）</el-radio>
              <el-radio label="backward">反向追溯（从成品到原料）</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="traceForm.type === 'forward' ? '物料编码' : '产品编码'">
            <el-input v-model="traceForm.code" :placeholder="traceForm.type === 'forward' ? '请输入物料编码' : '请输入产品编码'" />
          </el-form-item>
          <el-form-item label="批次号">
            <el-input v-model="traceForm.batchNumber" placeholder="请输入批次号" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchFullTraceability" :loading="traceLoading">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetTraceForm">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 追溯结果 -->
        <div v-if="traceResult">
          <!-- 追溯图表 -->
          <div class="full-trace-chart-container" ref="fullTraceChartRef">
            <div v-if="traceLoading" class="chart-loading-tip">
              <el-icon class="is-loading"><Loading /></el-icon>
              <p>正在加载追溯图数据...</p>
            </div>
          </div>
          
          <!-- 追溯详情 -->
          <el-tabs v-model="activeTraceTab" class="trace-tabs">
            <el-tab-pane :label="traceForm.type === 'forward' ? '物料信息' : '产品信息'" name="item">
              <el-descriptions :column="2" border v-if="traceResult.success">
                <el-descriptions-item :label="traceForm.type === 'forward' ? '物料编码' : '产品编码'">
                  {{ traceForm.type === 'forward' ? traceResult.traceability.material.code : traceResult.traceability.product.code }}
                </el-descriptions-item>
                <el-descriptions-item label="批次号">
                  {{ traceForm.type === 'forward' ? traceResult.traceability.material.batch : traceResult.traceability.product.batch }}
                </el-descriptions-item>
                <el-descriptions-item label="名称" v-if="traceForm.type === 'backward'">
                  {{ traceResult.traceability.product.name }}
                </el-descriptions-item>
              </el-descriptions>
              <el-empty v-else description="未找到数据" />
            </el-tab-pane>
            
            <el-tab-pane label="采购入库" name="purchase">
              <el-table :data="traceForm.type === 'forward' ? traceResult.traceability?.purchase || [] : traceResult.traceability?.purchase || []" border>
                <el-table-column prop="receipt_no" label="入库单号" width="150" />
                <el-table-column prop="receipt_date" label="入库日期" width="120" />
                <el-table-column prop="material_code" label="物料编码" width="120" />
                <el-table-column prop="material_name" label="物料名称" width="150" />
                <el-table-column prop="batch_number" label="批次号" width="120" />
                <el-table-column prop="quantity" label="数量" width="80" />
                <el-table-column prop="supplier_name" label="供应商" width="150" />
                <el-table-column prop="created_at" label="创建时间" width="180" />
              </el-table>
            </el-tab-pane>
            
            <el-tab-pane label="生产记录" name="production">
              <el-table :data="traceResult.traceability?.production || []" border>
                <el-table-column prop="task_no" label="任务单号" width="150" />
                <el-table-column prop="plan_no" label="计划单号" width="150" />
                <el-table-column prop="product_code" label="产品编码" width="120" />
                <el-table-column prop="product_name" label="产品名称" width="150" />
                <el-table-column prop="product_batch" label="产品批次" width="120" />
                <el-table-column prop="planned_quantity" label="计划数量" width="90" />
                <el-table-column prop="completed_quantity" label="完成数量" width="90" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getProductionStatusType(scope.row.status)">
                      {{ getProductionStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="start_time" label="开始时间" width="150" />
                <el-table-column prop="end_time" label="结束时间" width="150" />
              </el-table>
            </el-tab-pane>
            
            <el-tab-pane v-if="traceForm.type === 'backward'" label="生产物料" name="materials">
              <el-table :data="traceResult.traceability?.materials || []" border>
                <el-table-column prop="material_code" label="物料编码" width="120" />
                <el-table-column prop="material_name" label="物料名称" width="150" />
                <el-table-column prop="batch_number" label="批次号" width="120" />
                <el-table-column prop="planned_quantity" label="计划数量" width="90" />
                <el-table-column prop="actual_quantity" label="实际数量" width="90" />
                <el-table-column prop="created_at" label="创建时间" width="180" />
              </el-table>
            </el-tab-pane>
            
            <el-tab-pane label="质检记录" name="quality">
              <el-table :data="traceResult.traceability?.quality || []" border>
                <el-table-column prop="inspection_no" label="检验单号" width="150" />
                <el-table-column prop="inspection_type" label="检验类型" width="120">
                  <template #default="scope">
                    {{ getInspectionTypeText(scope.row.inspection_type) }}
                  </template>
                </el-table-column>
                <el-table-column prop="inspector" label="检验员" width="100" />
                <el-table-column prop="inspection_date" label="检验日期" width="120" />
                <el-table-column prop="result" label="检验结果" width="100">
                  <template #default="scope">
                    <el-tag :type="scope.row.result === 'pass' ? 'success' : 'danger'">
                      {{ scope.row.result === 'pass' ? '合格' : '不合格' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getInspectionStatusType(scope.row.status)">
                      {{ getInspectionStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="created_at" label="创建时间" width="180" />
              </el-table>
            </el-tab-pane>
            
            <el-tab-pane label="成品出库" name="outbound">
              <el-table :data="traceResult.traceability?.outbound || []" border>
                <el-table-column prop="outbound_no" label="出库单号" width="150" />
                <el-table-column prop="outbound_date" label="出库日期" width="120" />
                <el-table-column prop="material_code" label="物料编码" width="120" />
                <el-table-column prop="material_name" label="物料名称" width="150" />
                <el-table-column prop="batch_number" label="批次号" width="120" />
                <el-table-column prop="quantity" label="数量" width="80" />
                <el-table-column prop="created_at" label="创建时间" width="180" />
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </div>
        
        <el-empty v-if="showTraceEmpty" description="请输入查询条件并点击查询按钮" />
      </div>
    </el-dialog>
    <MaterialsChoiceDlg ref="refMaterialsChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, onBeforeUnmount, watch, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import { Plus, Search, Refresh, ArrowDown, Loading, Connection, Download,MoreFilled } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { api } from '@/services/api'
import * as XLSX from 'xlsx'
import MaterialsChoiceDlg from '@/views/dialog/MaterialsChoiceDlg.vue';
const refMaterialsChoiceDlg = ref();

const choiceMaterialsCallback = (data) => {
  console.log(data);
  form.product_id = data.id;
  form.productCode = data.code;
  form.productName = data.name;
}
const openChoiceMaterialsDlg = async () => {
  await refMaterialsChoiceDlg.value.openDlg(choiceMaterialsCallback,false);
}
// 加载状态
const loading = ref(false)
const exportLoading = ref(false)
const exportLoadingRow = ref(null)

// 表格数据
const tableData = ref([])

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 搜索表单
const searchForm = reactive({
  productCode: '',
  batchNumber: '',
  productionDate: []
})

// 对话框相关
const dialogVisible = ref(false)
const dialogType = ref('add') // add或edit
const formRef = ref(null)

//test
const dialogTestVisible = ref(false)
const chartRef = ref(null);
let chartInstance = null; // 用于存储ECharts实例
// 打开对话框
const openDialog = () => {
  dialogTestVisible.value = true;
};
// 示例的动态数据
const initialData = {
  nodes: [
    { id: '1', name: '节点 A', category: 0 },
    { id: '2', name: '节点 B', category: 0 },
    { id: '3', name: '节点 C', category: 1 },
    { id: '4', name: '节点 D', category: 1 },
    { id: '5', name: '节点 E', category: 2 }
  ],
  links: [
    { source: '1', target: '2', value: '关系1' },
    { source: '1', target: '3', value: '关系2' },
    { source: '2', target: '4', value: '关系3' },
    { source: '3', target: '5', value: '关系4' },
    { source: '4', target: '5', value: '关系5' }
  ],
  categories: [
    { name: '类别 A' },
    { name: '类别 B' },
    { name: '类别 C' }
  ]
};

const alternativeData = {
  nodes: [
    { id: '1', name: '实体 X', category: 0 },
    { id: '2', name: '实体 Y', category: 1 },
    { id: '3', name: '实体 Z', category: 0 },
    { id: '4', name: '实体 W', category: 2 }
  ],
  links: [
    { source: '1', target: '2', value: '连接X-Y' },
    { source: '1', target: '3', value: '连接X-Z' },
    { source: '2', target: '4', value: '连接Y-W' },
    { source: '3', target: '4', value: '连接Z-W' }
  ],
  categories: [
    { name: '类型 X' },
    { name: '类型 Y' },
    { name: '类型 Z' }
  ]
};
// 对话框完全打开后的回调
// 对话框完全打开后的回调
const onDialogOpened = async () => {
  await nextTick();
  
  if (chartRef.value && !chartInstance) {
    // 初始化 ECharts 实例
    chartInstance = echarts.init(chartRef.value);
    
    // 显示加载动画
    chartInstance.showLoading();
    
    // 模拟数据加载延迟
    setTimeout(() => {
      renderChart2(initialData);
      chartInstance.hideLoading();
    }, 1000);
    
    // 添加窗口 resize 监听
    window.addEventListener('resize', handleResize);
  }
};
// 渲染图表的函数
const renderChart2 = (data) => {
  if (!chartInstance) return;
  
  const option = {
    title: {
      text: '关系图示例',
      left: 'center'
    },
    tooltip: {
      formatter: function(params) {
        if (params.dataType === 'node') {
          return `节点: ${params.data.name}<br/>类别: ${data.categories[params.data.category].name}`;
        } else {
          return `关系: ${params.data.value}<br/>来源: ${params.data.source}<br/>目标: ${params.data.target}`;
        }
      }
    },
    legend: {
      data: data.categories.map(cat => cat.name),
      top: 'bottom'
    },
    animation: true,
    series: [{
      type: 'graph', // 指定为关系图类型
      layout: 'force', // 力导向布局
      data: data.nodes,
      links: data.links,
      categories: data.categories,
      roam: true, // 允许缩放和平移
      label: {
        show: true,
        position: 'right',
        formatter: '{b}'
      },
      lineStyle: {
        color: 'source',
        curveness: 0.3
      },
      emphasis: {
        focus: 'adjacency',
        lineStyle: {
          width: 3
        }
      },
      force: {
        repulsion: 1000, // 节点之间的斥力
        gravity: 0.1, // 向心力
        edgeLength: 100 // 边的理想长度
      }
    }]
  };
  console.log(option)
  chartInstance.setOption(option);
};
// 对话框关闭时的回调
const onDialogClosed = () => {
  // 移除窗口大小监听
  window.removeEventListener('resize', handleResize2);
  // 销毁ECharts实例
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
};

// 窗口 resize 处理函数
const handleResize2 = () => {
  if (chartInstance) {
    chartInstance.resize();
  }
};

// 模拟异步数据获取函数
const fetchChartData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        categories: ['衬衫', '羊毛衫', '雪纺衫', '裤子', '高跟鞋', '袜子'],
        values: [5, 20, 36, 10, 10, 20]
      });
    }, 1000); // 模拟网络延迟
  });
};
// 工序详情对话框
const processDialogVisible = ref(false)
const processDialogType = ref('view') // view, add, edit
const processDetails = ref([])
const processFormRef = ref(null)
const currentProcessRow = ref(null)
const processForm = reactive({
  id: undefined,
  processName: '',
  operator: '',
  startTime: '',
  endTime: '',
  status: 'pending',
  remarks: ''
})

// 物料详情对话框
const materialDialogVisible = ref(false)
const materialDialogType = ref('view') // view, add, edit
const materialDetails = ref([])
const materialFormRef = ref(null)
const currentMaterialRow = ref(null)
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

// 质检详情对话框
const qualityDialogVisible = ref(false)
const qualityDialogType = ref('view') // view, add, edit
const qualityDetails = ref([])
const qualityFormRef = ref(null)
const currentQualityRow = ref(null)
const qualityForm = reactive({
  id: undefined,
  checkPoint: '',
  inspector: '',
  checkTime: '',
  result: 'pass',
  status: 'completed',
  remarks: ''
})

// 追溯图对话框
const traceChartVisible = ref(false)
const traceChartRef = ref(null)
let traceChart = null
const chartLoading = ref(false)

// 全链路追溯对话框
const fullTraceDialogVisible = ref(false)
const traceForm = ref({
  type: 'forward',
  code: '',
  batchNumber: ''
})
const traceResult = ref(null)
const traceLoading = ref(false)
const activeTraceTab = ref('item')
const showTraceEmpty = ref(false)
const currTraceRow = ref(null);
// 全链路追溯结果图表
let fullTraceChart = null;
const fullTraceChartRef = ref(null);

// 表单数据
const form = reactive({
  id: undefined,
  product_id: undefined,
  productCode: '',
  productName: '',
  batchNumber: '',
  productionDate: '',
  supplier: '',
  supplier_id: '',
  status: 'in_production',
  remarks: ''
})

// 表单验证规则
const rules = {
  productCode: [
    { required: true, message: '请输入产品编码', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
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
  supplier_id: [
    { required: true, message: '请选择供应商', trigger: 'change' }
  ]
}

// 工序表单验证规则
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

// 物料表单验证规则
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
    { required: true, message: '请输入数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '数量必须大于等于0', trigger: 'blur' }
  ],
  unit: [
    { required: true, message: '请选择单位', trigger: 'change' }
  ],
  usageTime: [
    { required: true, message: '请选择使用时间', trigger: 'change' }
  ]
}

// 质检表单验证规则
const qualityRules = {
  checkPoint: [
    { required: true, message: '请选择检验点', trigger: 'change' }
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

// 供应商选项（实际应用中应该从API获取）
const supplierOptions = ref([
 
])

// 生命周期钩子
onMounted(() => {
  // Debug logging for API URL
  
  fetchData()
  fetchSuppliers()
})

// 获取供应商列表
const fetchSuppliers = async () => {
  try {
    // 使用api对象进行请求，确保认证令牌被添加
    const response = await api.get('/baseData/suppliers')
    
    // Handle different response formats
    if (response.data && response.data.list) {
      supplierOptions.value = response.data.list.map(item => ({
        value: item.id,
        label: item.name
      }))
    } else if (Array.isArray(response.data)) {
      supplierOptions.value = response.data.map(item => ({
        value: item.id,
        label: item.name
      }))
    } else {
      console.error('Unexpected supplier data format:', response.data)
      supplierOptions.value = []
    }
  } catch (error) {
    console.error('获取供应商列表失败:', error)
    ElMessage.error('获取供应商列表失败: ' + (error.response?.data?.message || error.message))
    // 提供默认供应商选项作为降级方案
    supplierOptions.value = [
      { value: 1, label: '供应商A' },
      { value: 2, label: '供应商B' },
      { value: 3, label: '供应商C' }
    ]
  }
}

// 获取表格数据
const fetchData = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      productCode: searchForm.productCode,
      batchNumber: searchForm.batchNumber
    }
    
    if (searchForm.productionDate && searchForm.productionDate.length === 2) {
      params.startDate = formatDate(searchForm.productionDate[0])
      params.endDate = formatDate(searchForm.productionDate[1])
    }
    
    // Log request params for debugging
    console.log('Traceability request params:', params)
    
    try {
      const response = await api.get('/quality/traceability', { params })
      
      if (response.data && response.data.records) {
        tableData.value = response.data.records
        total.value = response.data.total
      } else if (response.data && Array.isArray(response.data)) {
        // Handle case where API returns array directly
        tableData.value = response.data
        total.value = response.data.length
      } else {
        console.warn('Unexpected data format:', response.data)
        useDefaultData()
      }
    } catch (error) {
      console.error('获取追溯记录API错误:', error)
      if (error.response) {
        console.error('错误状态码:', error.response.status)
        console.error('错误响应数据:', error.response.data)
      }
      ElMessage.error('获取追溯记录失败: ' + (error.response?.data?.message || error.message))
      useDefaultData()
    }
  } catch (error) {
    console.error('获取追溯记录主函数错误:', error)
    ElMessage.error('获取追溯记录失败: ' + error.message)
    useDefaultData()
  } finally {
    loading.value = false
  }
}

// 使用默认数据（临时方案，直到API正常工作）
const useDefaultData = () => {
  tableData.value = [
    {
      id: 1,
      productCode: 'P001',
      productName: '示例产品A',
      batchNumber: 'B20240101',
      productionDate: '2024-01-01',
      supplier_name: '示例供应商A',
      processCount: 5,
      materialCount: 8,
      qualityCount: 3,
      status: 'completed'
    },
    {
      id: 2,
      productCode: 'P002',
      productName: '示例产品B',
      batchNumber: 'B20240102',
      productionDate: '2024-01-02',
      supplier_name: '示例供应商B',
      processCount: 4,
      materialCount: 6,
      qualityCount: 2,
      status: 'in_production'
    }
  ]
  total.value = tableData.value.length
}

// 分页处理函数
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 搜索和重置
const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  searchForm.productionDate = []
  handleSearch()
}

// 新增记录
const handleAdd = () => {
  dialogType.value = 'add'
  Object.keys(form).forEach(key => {
    form[key] = key === 'status' ? 'in_production' : ''
  })
  form.id = undefined
  dialogVisible.value = true
  
  nextTick(() => {
    formRef.value?.resetFields()
  })
}

// 编辑记录
const handleEdit = (row) => {
  dialogType.value = 'edit'
  Object.keys(form).forEach(key => {
    form[key] = row[key]
  })
  dialogVisible.value = true
}

// 查看详情
const handleView = (row) => {
  ElMessage.info(`查看产品 ${row.productName} (${row.productCode}) 的详情`)
  // 这里可以实现查看详情的逻辑，例如跳转到详情页面
}

// 删除记录
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除产品 ${row.productName} (${row.productCode}) 的追溯记录吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.delete(`/quality/traceability/${row.id}`)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 格式化日期
        const submitData = {
          ...form,
          productionDate: formatDate(form.productionDate)
        };
        
        const isEdit = dialogType.value === 'edit';
        const url = isEdit 
          ? `/quality/traceability/${form.id}` 
          : `/quality/traceability`;
        const method = isEdit ? 'put' : 'post';
        
        const response = await api[method](url, submitData);
        
        ElMessage.success(isEdit ? '更新成功' : '添加成功');
        dialogVisible.value = false;
        fetchData();
      } catch (error) {
        console.error(isEdit ? '更新失败:' : '添加失败:', error);
        const errorMessage = error.response?.data?.message || error.message || '操作失败';
        ElMessage.error(`${isEdit ? '更新' : '添加'}失败: ${errorMessage}`);
      }
    } else {
      ElMessage.warning('请填写完整表单');
      return false;
    }
  });
};

// 查看工序详情
const viewProcessDetails = async (row) => {
  try {
    const response = await api.get(`/quality/traceability/${row.id}/process`)
    processDetails.value = response.data
    currentProcessRow.value = row
    processDialogType.value = 'view'
    processDialogVisible.value = true
  } catch (error) {
    console.error('获取工序详情失败:', error)
    ElMessage.error('获取工序详情失败: ' + (error.response?.data?.message || error.message))
    // 使用默认数据
    processDetails.value = [
      {
        id: 1,
        processName: '材料准备',
        operator: '张三',
        startTime: '2024-01-01 08:00:00',
        endTime: '2024-01-01 10:00:00',
        duration: 120,
        status: 'completed',
        remarks: '材料准备完成'
      }
    ]
    currentProcessRow.value = row
    processDialogType.value = 'view'
    processDialogVisible.value = true
  }
}

// 新增工序记录
const addProcessRecord = (row) => {
  currentProcessRow.value = row
  processDialogType.value = 'add'
  Object.keys(processForm).forEach(key => {
    processForm[key] = key === 'status' ? 'pending' : ''
  })
  processForm.id = undefined
  processDialogVisible.value = true
  
  nextTick(() => {
    processFormRef.value?.resetFields()
  })
}

// 编辑工序记录
const editProcessRecord = (record) => {
  processDialogType.value = 'edit'
  Object.keys(processForm).forEach(key => {
    processForm[key] = record[key]
  })
  processDialogVisible.value = true
}

// 删除工序记录
const deleteProcessRecord = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除工序记录 "${record.processName}" 吗？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    try {
      await api.delete(`/quality/traceability/process/${record.id}`)
      ElMessage.success('删除成功')
      // 重新加载工序详情
      if (currentProcessRow.value) {
        await viewProcessDetails(currentProcessRow.value)
      }
    } catch (error) {
      console.error('删除工序记录失败:', error)
      ElMessage.error('删除工序记录失败: ' + (error.response?.data?.message || error.message))
    }
  } catch (error) {
    // 用户取消删除
  }
}

// 提交工序表单
const submitProcessForm = async () => {
  if (!processFormRef.value) return
  
  await processFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const isEdit = processDialogType.value === 'edit'
        const url = isEdit 
          ? `/quality/traceability/process/${processForm.id}` 
          : `/quality/traceability/${currentProcessRow.value.id}/process`
        const method = isEdit ? 'put' : 'post'
        
        const submitData = {
          ...processForm,
          startTime: formatDateTime(processForm.startTime),
          endTime: processForm.endTime ? formatDateTime(processForm.endTime) : null
        }
        
        const response = await api[method](url, submitData)
        
        ElMessage.success(isEdit ? '更新工序记录成功' : '新增工序记录成功')
        processDialogVisible.value = false
        
        // 重新加载工序详情
        if (currentProcessRow.value) {
          await viewProcessDetails(currentProcessRow.value)
        }
      } catch (error) {
        console.error('提交工序记录失败:', error)
        const errorMessage = error.response?.data?.message || error.message || '操作失败'
        ElMessage.error('提交工序记录失败: ' + errorMessage)
      }
    }
  })
}

// 在详情页面新增工序记录
const addProcessRecordInDetail = () => {
  if (!currentProcessRow.value) {
    ElMessage.warning('请先选择产品')
    return
  }
  addProcessRecord(currentProcessRow.value)
}

// 刷新工序详情
const refreshProcessDetails = async () => {
  if (currentProcessRow.value) {
    await viewProcessDetails(currentProcessRow.value)
    ElMessage.success('工序记录已刷新')
  }
}

// 在详情页面新增物料记录
const addMaterialRecordInDetail = () => {
  if (!currentMaterialRow.value) {
    ElMessage.warning('请先选择产品')
    return
  }
  addMaterialRecord(currentMaterialRow.value)
}

// 刷新物料详情
const refreshMaterialDetails = async () => {
  if (currentMaterialRow.value) {
    await viewMaterialDetails(currentMaterialRow.value)
    ElMessage.success('物料记录已刷新')
  }
}

// 在详情页面新增质检记录
const addQualityRecordInDetail = () => {
  if (!currentQualityRow.value) {
    ElMessage.warning('请先选择产品')
    return
  }
  addQualityRecord(currentQualityRow.value)
}

// 刷新质检详情
const refreshQualityDetails = async () => {
  if (currentQualityRow.value) {
    await viewQualityDetails(currentQualityRow.value)
    ElMessage.success('质检记录已刷新')
  }
}

// 查看物料详情
const viewMaterialDetails = async (row) => {
  try {
    const response = await api.get(`/quality/traceability/${row.id}/materials`)
    materialDetails.value = response.data
    currentMaterialRow.value = row
    materialDialogType.value = 'view'
    materialDialogVisible.value = true
  } catch (error) {
    console.error('获取物料详情失败:', error)
    ElMessage.error('获取物料详情失败: ' + (error.response?.data?.message || error.message))
    // 使用默认数据
    materialDetails.value = [
      {
        id: 1,
        materialCode: 'M001',
        materialName: '钢材',
        batchNumber: 'B20240101',
        quantity: 100,
        unit: '千克',
        supplierName: '钢材供应商',
        usageTime: '2024-01-01 09:00:00'
      }
    ]
    currentMaterialRow.value = row
    materialDialogType.value = 'view'
    materialDialogVisible.value = true
  }
}

// 新增物料记录
const addMaterialRecord = (row) => {
  currentMaterialRow.value = row
  materialDialogType.value = 'add'
  Object.keys(materialForm).forEach(key => {
    materialForm[key] = key === 'quantity' ? 0 : ''
  })
  materialForm.id = undefined
  materialDialogVisible.value = true
  
  nextTick(() => {
    materialFormRef.value?.resetFields()
  })
}

// 编辑物料记录
const editMaterialRecord = (record) => {
  materialDialogType.value = 'edit'
  Object.keys(materialForm).forEach(key => {
    materialForm[key] = record[key]
  })
  materialDialogVisible.value = true
}

// 删除物料记录
const deleteMaterialRecord = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除物料记录 "${record.materialName}" 吗？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    try {
      await api.delete(`/quality/traceability/material/${record.id}`)
      ElMessage.success('删除成功')
      // 重新加载物料详情
      if (currentMaterialRow.value) {
        await viewMaterialDetails(currentMaterialRow.value)
      }
    } catch (error) {
      console.error('删除物料记录失败:', error)
      ElMessage.error('删除物料记录失败: ' + (error.response?.data?.message || error.message))
    }
  } catch (error) {
    // 用户取消删除
  }
}

// 提交物料表单
const submitMaterialForm = async () => {
  if (!materialFormRef.value) return
  
  await materialFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const isEdit = materialDialogType.value === 'edit'
        const url = isEdit 
          ? `/quality/traceability/material/${materialForm.id}` 
          : `/quality/traceability/${currentMaterialRow.value.id}/materials`
        const method = isEdit ? 'put' : 'post'
        
        const submitData = {
          ...materialForm,
          usageTime: formatDateTime(materialForm.usageTime)
        }
        
        const response = await api[method](url, submitData)
        
        ElMessage.success(isEdit ? '更新物料记录成功' : '新增物料记录成功')
        materialDialogVisible.value = false
        
        // 重新加载物料详情
        if (currentMaterialRow.value) {
          await viewMaterialDetails(currentMaterialRow.value)
        }
      } catch (error) {
        console.error('提交物料记录失败:', error)
        const errorMessage = error.response?.data?.message || error.message || '操作失败'
        ElMessage.error('提交物料记录失败: ' + errorMessage)
      }
    }
  })
}

// 查看质检详情
const viewQualityDetails = async (row) => {
  try {
    const response = await api.get(`/quality/traceability/${row.id}/quality`)
    qualityDetails.value = response.data
    currentQualityRow.value = row
    qualityDialogType.value = 'view'
    qualityDialogVisible.value = true
  } catch (error) {
    console.error('获取质检详情失败:', error)
    ElMessage.error('获取质检详情失败: ' + (error.response?.data?.message || error.message))
    // 使用默认数据
    qualityDetails.value = [
      {
        id: 1,
        checkPoint: '原材料检验',
        inspector: '李四',
        checkTime: '2024-01-01 10:00:00',
        result: 'pass',
        status: 'completed',
        remarks: '检验合格'
      }
    ]
    currentQualityRow.value = row
    qualityDialogType.value = 'view'
    qualityDialogVisible.value = true
  }
}

// 新增质检记录
const addQualityRecord = (row) => {
  currentQualityRow.value = row
  qualityDialogType.value = 'add'
  Object.keys(qualityForm).forEach(key => {
    qualityForm[key] = key === 'result' ? 'pass' : (key === 'status' ? 'completed' : '')
  })
  qualityForm.id = undefined
  qualityDialogVisible.value = true
  
  nextTick(() => {
    qualityFormRef.value?.resetFields()
  })
}

// 编辑质检记录
const editQualityRecord = (record) => {
  qualityDialogType.value = 'edit'
  Object.keys(qualityForm).forEach(key => {
    qualityForm[key] = record[key]
  })
  qualityDialogVisible.value = true
}

// 删除质检记录
const deleteQualityRecord = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除质检记录 "${record.checkPoint}" 吗？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    try {
      await api.delete(`/quality/traceability/quality/${record.id}`)
      ElMessage.success('删除成功')
      // 重新加载质检详情
      if (currentQualityRow.value) {
        await viewQualityDetails(currentQualityRow.value)
      }
    } catch (error) {
      console.error('删除质检记录失败:', error)
      ElMessage.error('删除质检记录失败: ' + (error.response?.data?.message || error.message))
    }
  } catch (error) {
    // 用户取消删除
  }
}

// 提交质检表单
const submitQualityForm = async () => {
  if (!qualityFormRef.value) return
  
  await qualityFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const isEdit = qualityDialogType.value === 'edit'
        const url = isEdit 
          ? `/quality/traceability/quality/${qualityForm.id}` 
          : `/quality/traceability/${currentQualityRow.value.id}/quality`
        const method = isEdit ? 'put' : 'post'
        
        const submitData = {
          ...qualityForm,
          checkTime: formatDateTime(qualityForm.checkTime)
        }
        
        const response = await api[method](url, submitData)
        
        ElMessage.success(isEdit ? '更新质检记录成功' : '新增质检记录成功')
        qualityDialogVisible.value = false
        
        // 重新加载质检详情
        if (currentQualityRow.value) {
          await viewQualityDetails(currentQualityRow.value)
        }
      } catch (error) {
        console.error('提交质检记录失败:', error)
        const errorMessage = error.response?.data?.message || error.message || '操作失败'
        ElMessage.error('提交质检记录失败: ' + errorMessage)
      }
    }
  })
}
// 处理窗口大小变化
const handleResize = () => {
    traceChart && traceChart.resize()
}
 // 对话框关闭时移除事件监听
 const removeResizeListener = () => {
        window.removeEventListener('resize', handleResize)
}
const handleDialogClose = () => { 
    window.removeEventListener('resize', handleResize)
}

const handleDialogOpen = async(row) => {
  traceChartVisible.value = true
  chartLoading.value = true;
  currTraceRow.value = row;
  
  // 等待对话框渲染完成
  await nextTick();
  
  try {
    await initChart();
  } catch (error) {
    console.error('初始化图表失败:', error);
    renderDemoChart(row);
  } finally {
    chartLoading.value = false;
  }
};
const updateChart = async () => {
  const row = currTraceRow.value;
  if (!traceChart || !row) return;
  
  try {
    const response = await api.get(`/quality/traceability/${row.id}/chart`);
    const chartData = response.data;
    
    // 渲染真实数据图表
    renderTraceChartWithData(chartData, row);
  } catch (error) {
    console.error('获取追溯图数据失败:', error);
    // API失败时使用演示数据
    renderDemoChart(row);
  }
};

// 统一的图表渲染函数
const renderTraceChartWithData = (chartData, row) => {
  const option = {
    title: {
      text: `${row.productName} (${row.batchNumber})追溯图`,
      subtext: '生产与质量追溯',
      top: 'top',
      left: 'center'
    },
    tooltip: {
      formatter: (params) => {
        const { data } = params;
        if (data.category === 'product') {
          return `<div style="font-weight:bold">产品信息</div>
                  <div>产品名称: ${data.name}</div>
                  <div>批次: ${row.batchNumber}</div>
                  <div>生产日期: ${formatDate(row.productionDate)}</div>`;
        } else if (data.category === 'process') {
          const process = chartData.processes?.find(p => `process_${p.id}` === data.id);
          return `<div style="font-weight:bold">工序: ${data.name}</div>
                  ${process?.operator ? `<div>操作员: ${process.operator}</div>` : ''}
                  ${process?.startTime ? `<div>开始时间: ${formatDateTime(process.startTime)}</div>` : ''}
                  ${process?.endTime ? `<div>结束时间: ${formatDateTime(process.endTime)}</div>` : ''}
                  ${process?.duration ? `<div>耗时: ${process.duration}分钟</div>` : ''}`;
        } else if (data.category === 'material') {
          const material = chartData.materials?.find(m => `material_${m.id}` === data.id);
          return `<div style="font-weight:bold">物料: ${data.name}</div>
                  ${material?.quantity ? `<div>使用数量: ${material.quantity}${material.unit || ''}</div>` : ''}
                  ${material?.batchNumber ? `<div>批次号: ${material.batchNumber}</div>` : ''}
                  ${material?.supplierName ? `<div>供应商: ${material.supplierName}</div>` : ''}
                  ${material?.usageTime ? `<div>使用时间: ${formatDateTime(material.usageTime)}</div>` : ''}`;
        } else if (data.category === 'quality') {
          const quality = chartData.quality?.find(q => `quality_${q.id}` === data.id);
          return `<div style="font-weight:bold">质检: ${data.name}</div>
                  ${quality?.inspector ? `<div>检验员: ${quality.inspector}</div>` : ''}
                  ${quality?.checkTime ? `<div>检验时间: ${formatDateTime(quality.checkTime)}</div>` : ''}
                  ${quality?.result ? `<div>结果: ${quality.result === 'pass' ? '通过' : '不通过'}</div>` : ''}`;
        }
        return params.name;
      }
    },
    legend: {
      data: ['产品', '工序', '物料', '质检'],
      top: 'bottom'
    },
    toolbox: {
      feature: {
        saveAsImage: { title: '保存图片' },
        restore: { title: '重置' },
        dataZoom: { title: '缩放' },
      },
      right: 20,
      top: 20
    },
    animation: true,
    series: [{
      name: '追溯关系',
      type: 'graph',
      layout: 'force',
      roam: true,
      force: {
        repulsion: 300,
        edgeLength: 150,
        gravity: 0.1
      },
      lineStyle: {
        color: 'source',
        curveness: 0.3
      },
      label: {
        show: true,
        position: 'right',
        formatter: '{b}',
        fontSize: 12,
        fontWeight: 'normal'
      },
      categories: [
        { name: '产品' },
        { name: '工序' },
        { name: '物料' },
        { name: '质检' }
      ],
      data: chartData.nodes?.map(node => ({
        id: node.id,
        name: node.name,
        category: node.category,
        symbolSize: node.category === 'product' ? 60 : 40,
        itemStyle: {
          color: node.category === 'product' ? '#5470c6' : 
                 node.category === 'process' ? '#91cc75' : 
                 node.category === 'material' ? '#fac858' : '#ee6666'
        },
        category: node.category
      })) || [],
      links: chartData.links?.map(link => ({
        source: link.source,
        target: link.target
      })) || [],
      emphasis: {
        focus: 'adjacency',
        lineStyle: {
          width: 3
        },
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        }
      }
    }]
  };
  console.log('option:', option);
  traceChart.setOption(option);
};
const initChart = async () => { 
  if (!traceChartRef.value) {
    throw new Error('图表容器未准备好');
  }
  
  // 销毁旧图表实例
  if (traceChart) {
    traceChart.dispose();
  }
  
  // 创建新图表实例
  traceChart = echarts.init(traceChartRef.value);
  
  // 更新图表数据
  await updateChart();
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize);
};
// 该函数已被 handleDialogOpen 替代，保留以免造成引用错误
const handleTraceChart = async (row) => {
  // 直接调用新的处理函数
  await handleDialogOpen(row);
};

// 模拟数据渲染示例图
const renderDemoChart = (row) => {
  if (!traceChartRef.value) return;
  
  // 确保图表实例存在
  if (!traceChart) {
    traceChart = echarts.init(traceChartRef.value);
  }
  
  // 示例数据
  const demoData = {
    nodes: [
      { id: 'product', name: row.productName, category: 'product' },
      { id: 'process_1', name: '材料准备', category: 'process' },
      { id: 'process_2', name: '零件加工', category: 'process' },
      { id: 'process_3', name: '组装', category: 'process' },
      { id: 'process_4', name: '测试', category: 'process' },
      { id: 'material_1', name: '钢材', category: 'material' },
      { id: 'material_2', name: '铜材', category: 'material' },
      { id: 'material_3', name: '电子元件', category: 'material' },
      { id: 'quality_1', name: '原材料检验', category: 'quality' },
      { id: 'quality_2', name: '半成品检验', category: 'quality' },
      { id: 'quality_3', name: '成品检验', category: 'quality' }
    ],
    links: [
      { source: 'process_1', target: 'process_2' },
      { source: 'process_2', target: 'process_3' },
      { source: 'process_3', target: 'process_4' },
      { source: 'process_4', target: 'product' },
      { source: 'material_1', target: 'process_1' },
      { source: 'material_2', target: 'process_2' },
      { source: 'material_3', target: 'process_3' },
      { source: 'quality_1', target: 'process_1' },
      { source: 'quality_2', target: 'process_3' },
      { source: 'quality_3', target: 'product' }
    ]
  };
  
  // 使用统一的渲染逻辑
  renderTraceChartWithData(demoData, row);
  
  // 更新标题表明这是演示数据
  const option = traceChart.getOption();
  if (option.title && option.title[0]) {
    option.title[0].text = `${row.productName} (${row.batchNumber})追溯图 - 演示数据`;
    traceChart.setOption(option);
  }
};
watch(traceChartVisible, async (newVisible, oldVisible) => {
  if (newVisible) {
    // 对话框打开，无需额外处理
  } else {
    // 对话框关闭，清理资源
    window.removeEventListener('resize', handleResize);
    if (traceChart) {
      traceChart.dispose();
      traceChart = null;
    }
  }
}, { immediate: true });
// 清理资源
onBeforeUnmount(() => {
  // 清理追溯图表资源
  if (traceChart) {
    traceChart.dispose();
    traceChart = null;
  }
  
  // 清理全链路追溯图表资源
  if (fullTraceChart) {
    fullTraceChart.dispose();
    fullTraceChart = null;
  }
  
  // 移除所有事件监听器
  window.removeEventListener('resize', handleResize);
});

// 工具函数
const formatDate = (date) => {
  if (!date) return ''
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (datetime) => {
  if (!datetime) return ''
  return dayjs(datetime).format('YYYY-MM-DD HH:mm:ss')
}

// 状态相关函数
const getStatusType = (status) => {
  const map = {
    'in_production': 'primary',
    'completed': 'success',
    'shipped': 'warning',
    'sold': 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'in_production': '在产',
    'completed': '完成',
    'shipped': '已出库',
    'sold': '已售出'
  }
  return map[status] || '未知'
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



const getInspectionStatusText = (status) => {
  const map = {
    'pending': '待检验',
    'in_progress': '检验中',
    'completed': '已完成',
    'failed': '异常'
  }
  return map[status] || '未知'
}

const getInspectionTypeText = (type) => {
  const map = {
    'incoming': '来料检验',
    'process': '过程检验',
    'final': '成品检验',
    'outgoing': '出库检验'
  }
  return map[type] || type || '未知'
}

const getProductionStatusType = (status) => {
  const map = {
    'pending': 'info',
    'in_progress': 'primary',
    'completed': 'success',
    'cancelled': 'warning',
    'failed': 'danger'
  }
  return map[status] || 'info'
}

const getProductionStatusText = (status) => {
  const map = {
    'pending': '待开始',
    'in_progress': '进行中',
    'completed': '已完成',
    'cancelled': '已取消',
    'failed': '失败'
  }
  return map[status] || '未知'
}

// 处理下拉菜单命令
const handleCommand = (command, row) => {
  if (command === 'traceChart') {
    handleDialogOpen(row);
  } else if (command === 'printRecord') {
    handlePrintRecord(row);
  } else if (command === 'delete') {
    handleDelete(row);
  }
}

// 导出追溯记录为Excel
const handleExportRecord = async (row) => {
  try {
    exportLoading.value = true;
    exportLoadingRow.value = row.id;
    ElMessage.info('正在导出追溯记录Excel...');
    
    // 获取详细信息
    let processRecords = [];
    let materialRecords = [];
    let qualityRecords = [];
    
    try {
      const [processRes, materialRes, qualityRes] = await Promise.all([
        api.get(`/quality/traceability/${row.id}/process`),
        api.get(`/quality/traceability/${row.id}/materials`),
        api.get(`/quality/traceability/${row.id}/quality`)
      ]);
      
      processRecords = processRes.data || [];
      materialRecords = materialRes.data || [];
      qualityRecords = qualityRes.data || [];
    } catch (detailError) {
      console.warn('获取详细信息失败，仅导出基本信息:', detailError);
    }
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    
    // 1. 产品基本信息工作表
    const productInfo = [
      ['产品追溯记录基本信息'],
      [''],
      ['导出时间', formatDateTime(new Date())],
      [''],
      ['基本信息'],
      ['产品编码', row.productCode],
      ['产品名称', row.productName],
      ['批次号', row.batchNumber],
      ['生产日期', formatDate(row.productionDate)],
      ['供应商', row.supplier_name || '未指定'],
      ['状态', getStatusText(row.status)]
    ];
    
    const productWS = XLSX.utils.aoa_to_sheet(productInfo);
    
    // 设置列宽
    productWS['!cols'] = [
      { wch: 15 }, // 第一列
      { wch: 25 }  // 第二列
    ];
    
    XLSX.utils.book_append_sheet(workbook, productWS, '基本信息');
    
    // 2. 工序记录工作表
    if (processRecords.length > 0) {
      const processHeaders = ['工序名称', '操作员', '开始时间', '结束时间', '耗时(分钟)', '状态', '备注'];
      const processData = [
        processHeaders,
        ...processRecords.map(record => [
          record.processName || '',
          record.operator || '',
          formatDateTime(record.startTime),
          formatDateTime(record.endTime),
          record.duration || '',
          getProcessStatusText(record.status),
          record.remarks || ''
        ])
      ];
      const processWS = XLSX.utils.aoa_to_sheet(processData);
      
      // 设置列宽
      processWS['!cols'] = [
        { wch: 15 }, { wch: 12 }, { wch: 20 }, { wch: 20 }, 
        { wch: 12 }, { wch: 10 }, { wch: 30 }
      ];
      
      XLSX.utils.book_append_sheet(workbook, processWS, '工序记录');
    } else {
      const emptyProcessWS = XLSX.utils.aoa_to_sheet([['暂无工序记录']]);
      emptyProcessWS['!cols'] = [{ wch: 20 }];
      XLSX.utils.book_append_sheet(workbook, emptyProcessWS, '工序记录');
    }
    
    // 3. 物料记录工作表
    if (materialRecords.length > 0) {
      const materialHeaders = ['物料编码', '物料名称', '批次号', '数量', '单位', '供应商', '使用时间'];
      const materialData = [
        materialHeaders,
        ...materialRecords.map(record => [
          record.materialCode || '',
          record.materialName || '',
          record.batchNumber || '',
          record.quantity || '',
          record.unit || '',
          record.supplierName || '',
          formatDateTime(record.usageTime)
        ])
      ];
      const materialWS = XLSX.utils.aoa_to_sheet(materialData);
      
      // 设置列宽
      materialWS['!cols'] = [
        { wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 10 }, 
        { wch: 8 }, { wch: 15 }, { wch: 20 }
      ];
      
      XLSX.utils.book_append_sheet(workbook, materialWS, '物料记录');
    } else {
      const emptyMaterialWS = XLSX.utils.aoa_to_sheet([['暂无物料记录']]);
      emptyMaterialWS['!cols'] = [{ wch: 20 }];
      XLSX.utils.book_append_sheet(workbook, emptyMaterialWS, '物料记录');
    }
    
    // 4. 质检记录工作表
    if (qualityRecords.length > 0) {
      const qualityHeaders = ['检验点', '检验员', '检验时间', '检验结果', '状态', '备注'];
      const qualityData = [
        qualityHeaders,
        ...qualityRecords.map(record => [
          record.checkPoint || '',
          record.inspector || '',
          formatDateTime(record.checkTime),
          record.result === 'pass' ? '通过' : '不通过',
          getInspectionStatusText(record.status),
          record.remarks || ''
        ])
      ];
      const qualityWS = XLSX.utils.aoa_to_sheet(qualityData);
      
      // 设置列宽
      qualityWS['!cols'] = [
        { wch: 15 }, { wch: 12 }, { wch: 20 }, { wch: 10 }, 
        { wch: 10 }, { wch: 30 }
      ];
      
      XLSX.utils.book_append_sheet(workbook, qualityWS, '质检记录');
    } else {
      const emptyQualityWS = XLSX.utils.aoa_to_sheet([['暂无质检记录']]);
      emptyQualityWS['!cols'] = [{ wch: 20 }];
      XLSX.utils.book_append_sheet(workbook, emptyQualityWS, '质检记录');
    }
    
    // 生成Excel文件并下载
    const fileName = `追溯记录_${row.productCode}_${row.batchNumber}_${formatDate(new Date())}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    ElMessage.success('追溯记录Excel导出成功');
  } catch (error) {
    console.error('导出Excel失败:', error);
    ElMessage.error('导出Excel失败: ' + (error.message || '未知错误'));
  } finally {
    exportLoading.value = false;
    exportLoadingRow.value = null;
  }
};

// 打印追溯记录
const handlePrintRecord = (row) => {
  try {
    // 创建打印窗口
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      ElMessage.error('无法打开打印窗口，请检查浏览器设置');
      return;
    }
    
    // 构建打印内容
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>产品追溯记录 - ${row.productName}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .info-section { margin-bottom: 20px; }
          .info-item { margin: 10px 0; }
          .label { font-weight: bold; display: inline-block; width: 120px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f5f5f5; }
          .footer { margin-top: 40px; text-align: center; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>产品追溯记录</h1>
          <h2>${row.productName} (${row.productCode})</h2>
        </div>
        
        <div class="info-section">
          <h3>基本信息</h3>
          <div class="info-item">
            <span class="label">批次号:</span> ${row.batchNumber}
          </div>
          <div class="info-item">
            <span class="label">生产日期:</span> ${formatDate(row.productionDate)}
          </div>
          <div class="info-item">
            <span class="label">供应商:</span> ${row.supplier_name || '未指定'}
          </div>
          <div class="info-item">
            <span class="label">状态:</span> ${getStatusText(row.status)}
          </div>
        </div>
        
        <div class="footer">
          <p>打印时间: ${formatDateTime(new Date())}</p>
          <p>系统自动生成，请妥善保管</p>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // 等待内容加载完成后打印
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
    
  } catch (error) {
    console.error('打印失败:', error);
    ElMessage.error('打印失败: ' + (error.message || '未知错误'));
  }
};

// 全链路追溯功能
const searchFullTraceability = async () => {
  traceLoading.value = true
  try {
    const response = await api.post('/quality/traceability/full', traceForm.value)
    traceResult.value = response.data
    showTraceEmpty.value = false
  } catch (error) {
    console.error('获取全链路追溯失败:', error)
    ElMessage.error('获取全链路追溯失败: ' + (error.response?.data?.message || error.message))
    traceResult.value = null
    showTraceEmpty.value = true
  } finally {
    traceLoading.value = false
  }
}

const resetTraceForm = () => {
  traceForm.value = {
    type: 'forward',
    code: '',
    batchNumber: ''
  }
  showTraceEmpty.value = true
}

// 全链路追溯结果处理


const getInspectionStatusType = (status) => {
  const map = {
    'pending': 'info',
    'in_progress': 'primary',
    'completed': 'success',
    'failed': 'danger'
  }
  return map[status] || 'info'
}


// 全链路追溯功能
const handleFullTraceability = () => {
  fullTraceDialogVisible.value = true
}

// 监听全链路追溯结果变化，渲染图表
watch(() => traceResult.value, (newVal) => {
  if (newVal && newVal.success) {
    nextTick(() => {
      renderFullTraceChart();
    });
  }
});

// 监听对话框打开状态，重置图表
watch(() => fullTraceDialogVisible.value, (newVal) => {
  if (newVal) {
    // 对话框打开，重置状态
    showTraceEmpty.value = true;
    traceResult.value = null;
    if (fullTraceChart) {
      fullTraceChart.dispose();
      fullTraceChart = null;
    }
  }
});

// 渲染全链路追溯图表
const renderFullTraceChart = () => {
  if (!fullTraceChartRef.value) return;
  
  // 销毁旧图表
  if (fullTraceChart) {
    fullTraceChart.dispose();
  }
  
  // 创建新图表
  fullTraceChart = echarts.init(fullTraceChartRef.value);
  
  // 处理节点数据
  const nodes = traceResult.value.traceability.nodes;
  const links = traceResult.value.traceability.links;
  
  // 配置图表选项
  const option = {
    title: {
      text: traceForm.value.type === 'forward' ? '正向追溯图 (从原料到成品)' : '反向追溯图 (从成品到原料)'
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        if (params.dataType === 'node') {
          return `<div style="font-weight:bold;">${params.name}</div>`;
        } else {
          return `${params.data.source} -> ${params.data.target}`;
        }
      }
    },
    legend: {
      data: ['原料', '采购入库', '生产', '产品', '质检', '出库']
    },
    animationDurationUpdate: 1500,
    animationEasingUpdate: 'quinticInOut',
    series: [
      {
        type: 'graph',
        layout: 'force',
        force: {
          repulsion: 500,
          edgeLength: 100
        },
        roam: true,
        draggable: true,
        label: {
          show: true,
          position: 'right',
          formatter: '{b}'
        },
        data: nodes.map(node => ({
          id: node.id,
          name: node.name,
          category: node.category,
          symbolSize: 40,
          itemStyle: node.itemStyle
        })),
        links: links.map(link => ({
          source: link.source,
          target: link.target
        })),
        categories: [
          { name: '原料' },
          { name: '采购入库' },
          { name: '生产' },
          { name: '产品' },
          { name: '质检' },
          { name: '出库' }
        ],
        lineStyle: {
          color: '#ccc',
          width: 2,
          curveness: 0
        },
        emphasis: {
          focus: 'adjacency',
          lineStyle: {
            width: 5
          }
        }
      }
    ]
  };
  
  fullTraceChart.setOption(option);
  
  // 添加窗口大小变化事件
  window.addEventListener('resize', () => {
    fullTraceChart && fullTraceChart.resize();
  });
};

// onBeforeUnmount 已在上面合并，避免重复
</script>

<style scoped>
.traceability-container {
  height: 100%;
}

.box-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.demo-form-inline {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.dialog-footer button {
  margin-left: 10px;
}

/* 标签样式 */
.el-tag {
  margin-right: 5px;
}

/* 表单项样式 */
.unit-text {
  margin-left: 5px;
}

/* 表格内部按钮间距 */
.el-button + .el-button,
.el-button + .el-dropdown {
  margin-left: 8px;
}

/* 操作按钮容器 */
.action-buttons {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  margin: 0;
  padding: 5px 8px;
  font-size: 12px;
}

.action-buttons .el-button .el-icon {
  margin-right: 0;
}

/* 对话框中的表格 */
.el-dialog .el-table {
  margin-bottom: 20px;
}

.trace-chart-container {
  width: 100%;
  height: 100%;
  min-height: 500px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #f9f9f9;
  transition: all 0.3s;
}

/* 添加图表加载提示样式 */
.chart-loading-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #909399;
}

/* 提供图表操作提示 */
.chart-tip {
  position: absolute;
  right: 20px;
  top: 60px;
  padding: 8px 12px;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  font-size: 12px;
  color: #606266;
  z-index: 10;
}

.full-trace-container {
  padding: 20px;
}

.trace-form {
  margin-bottom: 20px;
}

.trace-tabs {
  margin-top: 20px;
}

.full-trace-chart-container {
  height: 400px;
  margin-bottom: 20px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #f9f9f9;
}

/* 按钮间距优化 */
.el-button + .el-button,
.el-button + .el-dropdown {
  margin-left: 8px;
}

/* 详情页面按钮栏样式 */
.detail-actions {
  display: flex;
  gap: 10px;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 15px;
}

.detail-actions .el-button {
  border-radius: 4px;
  font-size: 14px;
}

.detail-actions .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* 表格操作列按钮组 */
.operation-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

/* 加载状态优化 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

/* 响应式优化 */
@media (max-width: 768px) {
  .trace-chart-container {
    min-height: 300px;
  }
  
  .full-trace-chart-container {
    height: 300px;
  }
  
  .operation-buttons {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .el-button + .el-button,
  .el-button + .el-dropdown {
    margin-left: 0;
    margin-top: 4px;
  }
}
</style> 