import api from './api';

export const reportService = {
  getInventoryReport: (params) => api.get('/reports/inventory', { params }),
  getMovementReport: (params) => api.get('/reports/movements', { params }),
  getWasteReport: (params) => api.get('/reports/waste', { params }),
  getPurchaseReport: (params) => api.get('/reports/purchases', { params }),
  exportToExcel: (type, params) => api.get(`/reports/export/${type}`, { 
    params,
    responseType: 'blob' 
  }),
  exportToPDF: (type, params) => api.get(`/reports/pdf/${type}`, { 
    params,
    responseType: 'blob' 
  }),
};