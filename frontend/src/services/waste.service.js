// src/services/waste.service.js
import { wasteRecords, categories } from '../database';

export const wasteService = {
  // Get all waste records with filters
  getWasteRecords: async (params = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let records = [...wasteRecords];
        
        if (params.search) {
          const search = params.search.toLowerCase();
          records = records.filter(r => 
            r.product_name.toLowerCase().includes(search) ||
            r.category_name.toLowerCase().includes(search)
          );
        }
        
        if (params.status) {
          records = records.filter(r => r.status === params.status);
        }
        
        resolve({ data: records });
      }, 300);
    });
  },
  
  // Get waste categories
  getWasteCategories: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: categories });
      }, 300);
    });
  },
  
  // Get waste analytics
  getWasteAnalytics: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const records = wasteRecords;
        const total_records = records.length;
        const pending_count = records.filter(r => r.status === 'pending').length;
        const approved_count = records.filter(r => r.status === 'approved').length;
        const rejected_count = records.filter(r => r.status === 'rejected').length;
        const total_value = records.reduce((sum, r) => sum + r.estimated_value, 0);
        
        resolve({
          data: {
            total_records,
            pending_count,
            approved_count,
            rejected_count,
            total_value,
          }
        });
      }, 300);
    });
  },
  
  // Create waste record
  createWasteRecord: async (data) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newRecord = {
          id: wasteRecords.length + 1,
          ...data,
          status: 'pending',
          estimated_value: data.quantity * 10000, // Simulasi
        };
        wasteRecords.push(newRecord);
        resolve({ data: newRecord });
      }, 500);
    });
  },
  
  // Approve waste record
  approveWaste: async (id) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const record = wasteRecords.find(r => r.id === id);
        if (record) {
          record.status = 'approved';
          resolve({ data: record });
        } else {
          reject({ response: { data: { message: 'Record not found' } } });
        }
      }, 500);
    });
  },
  
  // Reject waste record
  rejectWaste: async (id, reason) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const record = wasteRecords.find(r => r.id === id);
        if (record) {
          record.status = 'rejected';
          record.reject_reason = reason;
          resolve({ data: record });
        } else {
          reject({ response: { data: { message: 'Record not found' } } });
        }
      }, 500);
    });
  },
};