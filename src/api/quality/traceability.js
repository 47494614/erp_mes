import request from '@/utils/request'

// 追溯管理API接口

// 1. 追溯记录管理
export function getTraceabilityList(params) {
  return request({
    url: '/traceability/traceability',
    method: 'get',
    params
  })
}

export function getTraceabilityDetail(id) {
  return request({
    url: `/traceability/traceability/${id}`,
    method: 'get'
  })
}

export function createTraceability(data) {
  return request({
    url: '/traceability/traceability',
    method: 'post',
    data
  })
}

export function updateTraceability(id, data) {
  return request({
    url: `/traceability/traceability/${id}`,
    method: 'put',
    data
  })
}

export function deleteTraceability(id) {
  return request({
    url: `/traceability/traceability/${id}`,
    method: 'delete'
  })
}

// 2. 批次管理
export function getBatchList(params) {
  return request({
    url: '/traceability/batch',
    method: 'get',
    params
  })
}

export function createBatch(data) {
  return request({
    url: '/traceability/batch',
    method: 'post',
    data
  })
}

export function mergeBatches(data) {
  return request({
    url: '/traceability/batch/merge',
    method: 'post',
    data
  })
}

// 3. 快速追溯查询
export function quickTraceQuery(data) {
  return request({
    url: '/traceability/quick-query',
    method: 'post',
    data
  })
}

// 4. 追溯报告
export function generateTraceabilityReport(data) {
  return request({
    url: '/traceability/report/generate',
    method: 'post',
    data
  })
}

export function downloadTraceabilityReport(data) {
  return request({
    url: '/traceability/report/download',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

// 5. 追溯图谱
export function getTraceabilityGraph(id, params) {
  return request({
    url: `/traceability/graph/${id}`,
    method: 'get',
    params
  })
}

// 6. 基础数据接口
export function getProducts(params) {
  return request({
    url: '/traceability/products',
    method: 'get',
    params
  })
}

export function getProductionLines() {
  return request({
    url: '/traceability/production-lines',
    method: 'get'
  })
}

export function getSuppliers() {
  return request({
    url: '/traceability/suppliers',
    method: 'get'
  })
}

// 7. 统计数据
export function getTraceabilityStatistics(params) {
  return request({
    url: '/traceability/statistics',
    method: 'get',
    params
  })
}

// 8. 扩展API接口

// 批次详情
export function getBatchDetail(id) {
  return request({
    url: `/traceability/batch/${id}`,
    method: 'get'
  })
}

// 批次更新
export function updateBatch(id, data) {
  return request({
    url: `/traceability/batch/${id}`,
    method: 'put',
    data
  })
}

// 批次删除
export function deleteBatch(id) {
  return request({
    url: `/traceability/batch/${id}`,
    method: 'delete'
  })
}

// 生产记录列表
export function getProductionRecords(params) {
  return request({
    url: '/traceability/production-records',
    method: 'get',
    params
  })
}

// 生产记录详情
export function getProductionRecordDetail(id) {
  return request({
    url: `/traceability/production-records/${id}`,
    method: 'get'
  })
}

// 创建生产记录
export function createProductionRecord(data) {
  return request({
    url: '/traceability/production-records',
    method: 'post',
    data
  })
}

// 更新生产记录
export function updateProductionRecord(id, data) {
  return request({
    url: `/traceability/production-records/${id}`,
    method: 'put',
    data
  })
}

// 删除生产记录
export function deleteProductionRecord(id) {
  return request({
    url: `/traceability/production-records/${id}`,
    method: 'delete'
  })
}

// 质量检验记录列表
export function getQualityInspections(params) {
  return request({
    url: '/traceability/quality-inspections',
    method: 'get',
    params
  })
}

// 质量检验记录详情
export function getQualityInspectionDetail(id) {
  return request({
    url: `/traceability/quality-inspections/${id}`,
    method: 'get'
  })
}

// 创建质量检验记录
export function createQualityInspection(data) {
  return request({
    url: '/traceability/quality-inspections',
    method: 'post',
    data
  })
}

// 更新质量检验记录
export function updateQualityInspection(id, data) {
  return request({
    url: `/traceability/quality-inspections/${id}`,
    method: 'put',
    data
  })
}

// 删除质量检验记录
export function deleteQualityInspection(id) {
  return request({
    url: `/traceability/quality-inspections/${id}`,
    method: 'delete'
  })
}

// 物料使用记录列表
export function getMaterialUsages(params) {
  return request({
    url: '/traceability/material-usages',
    method: 'get',
    params
  })
}

// 物料使用记录详情
export function getMaterialUsageDetail(id) {
  return request({
    url: `/traceability/material-usages/${id}`,
    method: 'get'
  })
}

// 创建物料使用记录
export function createMaterialUsage(data) {
  return request({
    url: '/traceability/material-usages',
    method: 'post',
    data
  })
}

// 更新物料使用记录
export function updateMaterialUsage(id, data) {
  return request({
    url: `/traceability/material-usages/${id}`,
    method: 'put',
    data
  })
}

// 删除物料使用记录
export function deleteMaterialUsage(id) {
  return request({
    url: `/traceability/material-usages/${id}`,
    method: 'delete'
  })
}

// 物流记录列表
export function getLogisticsRecords(params) {
  return request({
    url: '/traceability/logistics-records',
    method: 'get',
    params
  })
}

// 追溯文档列表
export function getTraceabilityDocuments(traceabilityId) {
  return request({
    url: `/traceability/documents/${traceabilityId}`,
    method: 'get'
  })
}

// 上传追溯文档
export function uploadTraceabilityDocument(traceabilityId, data) {
  return request({
    url: `/traceability/documents/${traceabilityId}`,
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除追溯文档
export function deleteTraceabilityDocument(documentId) {
  return request({
    url: `/traceability/documents/${documentId}`,
    method: 'delete'
  })
}

// 追溯异常记录列表
export function getTraceabilityExceptions(traceabilityId) {
  return request({
    url: `/traceability/exceptions/${traceabilityId}`,
    method: 'get'
  })
}

// 创建追溯异常记录
export function createTraceabilityException(traceabilityId, data) {
  return request({
    url: `/traceability/exceptions/${traceabilityId}`,
    method: 'post',
    data
  })
}

// 处理追溯异常
export function handleTraceabilityException(exceptionId, data) {
  return request({
    url: `/traceability/exceptions/${exceptionId}/handle`,
    method: 'put',
    data
  })
}

// 追溯链路查询
export function getTraceabilityChain(params) {
  return request({
    url: '/traceability/chain',
    method: 'get',
    params
  })
}

// 批次溯源查询
export function traceBatchOrigin(batchNumber) {
  return request({
    url: '/traceability/batch/origin',
    method: 'get',
    params: { batchNumber }
  })
}

// 产品去向查询
export function traceProductDestination(productCode, batchNumber) {
  return request({
    url: '/traceability/product/destination',
    method: 'get',
    params: { productCode, batchNumber }
  })
}

// 质量问题追溯
export function traceQualityIssue(params) {
  return request({
    url: '/traceability/quality/trace',
    method: 'get',
    params
  })
}

// 追溯报告模板列表
export function getReportTemplates() {
  return request({
    url: '/traceability/report-templates',
    method: 'get'
  })
}

// 创建自定义报告模板
export function createReportTemplate(data) {
  return request({
    url: '/traceability/report-templates',
    method: 'post',
    data
  })
}

// 追溯配置管理
export function getTraceabilityConfig() {
  return request({
    url: '/traceability/config',
    method: 'get'
  })
}

export function updateTraceabilityConfig(data) {
  return request({
    url: '/traceability/config',
    method: 'put',
    data
  })
}

// 批次状态变更
export function changeBatchStatus(batchId, status, reason) {
  return request({
    url: `/traceability/batch/${batchId}/status`,
    method: 'put',
    data: { status, reason }
  })
}

// 批次分割
export function splitBatch(batchId, data) {
  return request({
    url: `/traceability/batch/${batchId}/split`,
    method: 'post',
    data
  })
}

// 批次转移
export function transferBatch(batchId, data) {
  return request({
    url: `/traceability/batch/${batchId}/transfer`,
    method: 'post',
    data
  })
}

// 追溯数据导出
export function exportTraceabilityData(params) {
  return request({
    url: '/traceability/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

// 追溯数据导入
export function importTraceabilityData(data) {
  return request({
    url: '/traceability/import',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 批量操作
export function batchUpdateTraceability(data) {
  return request({
    url: '/traceability/batch-update',
    method: 'post',
    data
  })
}

export function batchDeleteTraceability(ids) {
  return request({
    url: '/traceability/batch-delete',
    method: 'post',
    data: { ids }
  })
}

// 获取追溯历史版本
export function getTraceabilityHistory(traceabilityId) {
  return request({
    url: `/traceability/${traceabilityId}/history`,
    method: 'get'
  })
}

// 恢复追溯历史版本
export function restoreTraceabilityVersion(traceabilityId, versionId) {
  return request({
    url: `/traceability/${traceabilityId}/restore/${versionId}`,
    method: 'post'
  })
}
