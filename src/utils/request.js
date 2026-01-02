import axios from 'axios';
import { ElMessage } from 'element-plus';

// 使用环境变量，如果没有设置则使用相对路径
const API_URL = (import.meta.env.VITE_API_URL || '') + '/api';
console.log('API基础URL:', API_URL);

// 创建axios实例
export const request = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // 增加超时设置
  timeout: 30000,
});

// 添加请求拦截器来设置认证token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  console.log('API请求:', config.method.toUpperCase(), config.url);
  console.log('API拦截器中的token:', token);
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
    console.log('设置Authorization头:', `Bearer ${token}`);
  } else {
    console.warn('未找到token，请求将不包含Authorization头');
  }
  
  return config;
}, (error) => {
  console.error('API请求拦截器错误:', error);
  return Promise.reject(error);
});

// 添加响应拦截器，处理401错误（未授权）以及响应数据
request.interceptors.response.use(
  (response) => {
    // 响应数据处理在这里进行
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error('认证失败，请重新登录');
      // 清除token
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // 重定向到登录页面
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 添加响应拦截器用于调试
request.interceptors.response.use(
  response => {
    console.log(`[API调试] ${response.config.url} 响应:`, response.data);
    return response;
  },
  error => {
    console.error(`[API错误] ${error.config?.url || '未知请求'}:`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// 导出默认实例
export default request;

// 导出设备管理相关的API方法
export const equipmentApi = {
  // 设备台账管理
  getEquipment: (params) => request.get('/equipment', { params }),
  getEquipmentList: (params) => request.get('/equipment/list', { params }),
  getEquipmentById: (id) => request.get(`/equipment/${id}`),
  createEquipment: (data) => request.post('/equipment', data),
  updateEquipment: (id, data) => request.put(`/equipment/${id}`, data),
  deleteEquipment: (id) => request.delete(`/equipment/${id}`),
  updateEquipmentStatus: (id, status) => request.put(`/equipment/${id}/status`, { status }),
  
  // 设备类别管理
  getCategories: () => request.get('/equipment/categories'),
  getCategory: (id) => request.get(`/equipment/categories/${id}`),
  createCategory: (data) => request.post('/equipment/categories', data),
  updateCategory: (id, data) => request.put(`/equipment/categories/${id}`, data),
  deleteCategory: (id) => request.delete(`/equipment/categories/${id}`),
  
  // 保养记录管理
  getMaintenanceRecords: async (params) => request.get('/equipment/maintenance', { params }),
  getMaintenanceRecord: (id) => request.get(`/equipment/maintenance/${id}`),
  createMaintenanceRecord: (data) => request.post('/equipment/maintenance', data),
  updateMaintenanceRecord: (id, data) => request.put(`/equipment/maintenance/${id}`, data),
  deleteMaintenanceRecord: (id) => request.delete(`/equipment/maintenance/${id}`,{id:id}),
  updateMaintenanceRecordStatus: (id,status,equipment_id) => request.post(`/equipment/maintenancestatus`,{id:id,status:status,equipment_id:equipment_id}),
  // 维修记录管理
  getRepairRecords:async (params) => request.get('/equipment/repairs', { params }),
  getRepairRecord: (id) => request.get(`/equipment/repairs/${id}`),
  createRepairRecord: (data) => request.post('/equipment/repairs', data),
  updateRepairRecord: (id, data) => request.put(`/equipment/repairs/${id}`, data),
  deleteRepairRecord: (id) => request.delete(`/equipment/repairs/${id}`),
  
  // 运行日志管理
  getRuntimeLogs: (params) => request.get('/equipment/runtime-logs', { params }),
  getRuntimeLog: (id) => request.get(`/equipment/runtime-logs/${id}`),
  createRuntimeLog: (data) => request.post('/equipment/runtime-logs', data),
  updateRuntimeLog: (id, data) => request.put(`/equipment/runtime-logs/${id}`, data),
  deleteRuntimeLog: (id) => request.delete(`/equipment/runtime-logs/${id}`),
  
  // 统计数据
  getEquipmentStatistics: () => request.get('/equipment/statistics'),
  getMaintenanceStatistics: () => request.get('/equipment/maintenance/statistics'),
  getRepairStatistics: () => request.get('/equipment/repairs/statistics'),
  getRuntimeStatistics: () => request.get('/equipment/runtime-logs/statistics')
};

// 导出通用的API方法
export const commonApi = {
  get: (url, params) => request.get(url, { params }),
  post: (url, data) => request.post(url, data),
  put: (url, data) => request.put(url, data),
  delete: (url) => request.delete(url),
  upload: (url, formData) => request.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  download: (url, params) => request.get(url, { 
    params,
    responseType: 'blob'
  })
};