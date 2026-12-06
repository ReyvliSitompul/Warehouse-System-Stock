// src/services/warehouse.service.js
import { warehouses, movements } from '../database';

export const warehouseService = {
  getWarehouses: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: warehouses });
      }, 300);
    });
  },
  
  getWarehouseById: async (id) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const warehouse = warehouses.find(w => w.id === id);
        if (warehouse) {
          resolve({ data: warehouse });
        } else {
          reject({ response: { data: { message: 'Warehouse not found' } } });
        }
      }, 300);
    });
  },
  
  getStockMovements: async (params = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let result = [...movements];
        
        if (params.warehouse_id) {
          result = result.filter(m => m.warehouse_id === parseInt(params.warehouse_id));
        }
        
        if (params.type) {
          result = result.filter(m => m.type === params.type);
        }
        
        if (params.status) {
          result = result.filter(m => m.status === params.status);
        }
        
        resolve({ data: result });
      }, 300);
    });
  },
  
  getWarehouseStock: async (warehouseId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const warehouseMovements = movements.filter(
          m => m.warehouse_id === warehouseId
        );
        
        const summary = {
          total_inbound: warehouseMovements
            .filter(m => m.type === 'inbound')
            .reduce((sum, m) => sum + m.quantity, 0),
          total_outbound: warehouseMovements
            .filter(m => m.type === 'outbound')
            .reduce((sum, m) => sum + m.quantity, 0),
          total_movements: warehouseMovements.length,
        };
        
        resolve({ 
          data: warehouseMovements,
          summary 
        });
      }, 300);
    });
  },
};