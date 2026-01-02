import { equipmentApi as equipmentApiUtils } from '@/utils/request'

// 设备管理API - 重新导出utils/request中的方法
export const equipmentApi = equipmentApiUtils

// 为了保持向后兼容，也导出原有的方法名
export const {
  // 设备台账管理
  getEquipment,
  getEquipmentList,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  updateEquipmentStatus,
  
  // 设备类别管理
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  
  // 保养记录管理
  getMaintenanceRecords,
  getMaintenanceRecord,
  createMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
  
  // 维修记录管理
  getRepairRecords,
  getRepairRecord,
  createRepairRecord,
  updateRepairRecord,
  deleteRepairRecord,
  
  // 运行日志管理
  getRuntimeLogs,
  getRuntimeLog,
  createRuntimeLog,
  updateRuntimeLog,
  deleteRuntimeLog,
  
  // 统计数据
  getEquipmentStatistics,
  getMaintenanceStatistics,
  getRepairStatistics,
  getRuntimeStatistics
} = equipmentApiUtils

// 为了向后兼容，保留原有的方法名映射
export const getStats = getEquipmentStatistics