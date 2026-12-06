// src/services/purchase.service.js
import { purchaseOrders, suppliers, product } from '../database';

export const purchaseService = {
  getPurchaseOrders: async (params = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let orders = [...purchaseOrders];
        
        if (params.search) {
          const search = params.search.toLowerCase();
          orders = orders.filter(o => 
            o.po_number.toLowerCase().includes(search) || 
            o.supplier_name.toLowerCase().includes(search)
          );
        }
        
        if (params.status) {
          orders = orders.filter(o => o.status === params.status);
        }
        
        resolve({ data: orders });
      }, 300);
    });
  },
  
  getSuppliers: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: suppliers });
      }, 300);
    });
  },
  
  getProducts: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: product });
      }, 300);
    });
  },
  
  createPurchaseOrder: async (data) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newOrder = {
          id: purchaseOrders.length + 1,
          po_number: `PO-${String(purchaseOrders.length + 1).padStart(6, '0')}`,
          ...data,
          status: 'draft',
          total_amount: data.items.reduce((sum, item) => sum + item.total_price, 0),
        };
        purchaseOrders.push(newOrder);
        resolve({ data: newOrder });
      }, 500);
    });
  },
  
  updatePurchaseOrderStatus: async (id, status) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const order = purchaseOrders.find(o => o.id === id);
        if (order) {
          order.status = status;
          resolve({ data: order });
        } else {
          reject({ response: { data: { message: 'Order not found' } } });
        }
      }, 500);
    });
  },
  
  deletePurchaseOrder: async (id) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = purchaseOrders.findIndex(o => o.id === id);
        if (index > -1) {
          purchaseOrders.splice(index, 1);
          resolve({ data: { success: true } });
        } else {
          reject({ response: { data: { message: 'Order not found' } } });
        }
      }, 500);
    });
  },
};