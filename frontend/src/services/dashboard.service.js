// src/services/dashboard.service.js
// ✅ Ganti products (plural) menjadi product (singular)
import { 
  product,  // ← product (singular)
  categories, 
  suppliers, 
  warehouses,
  movements,
  purchaseOrders,
  wasteRecords 
} from '../database';

export const dashboardService = {
  getDashboardStats: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const total_products = product.length;  // ← product (singular)
        const total_categories = categories.length;
        const total_suppliers = suppliers.length;
        const total_warehouses = warehouses.length;
        const total_stock_value = product.reduce((sum, p) => sum + (p.stock * p.unit_price), 0);
        const low_stock_items = product.filter(p => p.stock < p.min_stock).length;
        
        // Chart data - last 7 days
        const movementData = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          
          const dayMovements = movements.filter(m => m.date === dateStr);
          movementData.push({
            date: dateStr,
            inbound: dayMovements.filter(m => m.type === 'inbound').reduce((sum, m) => sum + m.quantity, 0),
            outbound: dayMovements.filter(m => m.type === 'outbound').reduce((sum, m) => sum + m.quantity, 0),
          });
        }
        
        // Category distribution
        const categoryDistribution = categories.map(cat => {
          const catProducts = product.filter(p => p.category_id === cat.id);
          const totalStock = catProducts.reduce((sum, p) => sum + p.stock, 0);
          return {
            category: cat.name,
            value: totalStock,
          };
        });
        
        // Recent activities
        const recentActivities = [
          { id: 1, action: 'CREATE', module: 'Inventory', description: 'Added new product', user: 'Admin', timestamp: new Date().toISOString() },
          { id: 2, action: 'UPDATE', module: 'Purchase Order', description: 'Updated PO status', user: 'Manager', timestamp: new Date(Date.now() - 3600000).toISOString() },
          { id: 3, action: 'APPROVE', module: 'Waste', description: 'Approved waste record', user: 'Supervisor', timestamp: new Date(Date.now() - 7200000).toISOString() },
        ];
        
        resolve({
          data: {
            total_products,
            total_categories,
            total_suppliers,
            total_warehouses,
            total_stock_value,
            low_stock_items,
          },
          chartData: {
            movementData,
            categoryDistribution,
          },
          recentActivities,
        });
      }, 300);
    });
  },
};