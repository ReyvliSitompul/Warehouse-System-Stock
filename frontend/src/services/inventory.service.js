// src/services/inventory.service.js

import { 
  product, 
  categories,
  getCategories,
  getCategoryById,
  addProduct,
  updateProduct,
  deleteProduct,
  generateSku,
  getProductsWithCategory,
  formatRupiah  // ✅ IMPORT FORMAT RUPIAH
} from '../database';

export const inventoryService = {
  // ✅ Get all products dengan format Rupiah
  getProducts: async (params = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          let result = getProductsWithCategory();
          
          // Filter by search
          if (params.search) {
            const search = params.search.toLowerCase();
            result = result.filter(p => 
              (p.name && p.name.toLowerCase().includes(search)) || 
              (p.sku && p.sku.toLowerCase().includes(search))
            );
          }
          
          // Filter by category
          if (params.category_id) {
            result = result.filter(p => p.category_id === parseInt(params.category_id));
          }
          
          // Filter by status
          if (params.status) {
            result = result.filter(p => p.status === params.status);
          }
          
          // Add formatted prices
          result = result.map(p => ({
            ...p,
            unit_price_formatted: formatRupiah(p.unit_price || 0),
            total_value: (p.stock || 0) * (p.unit_price || 0),
            total_value_formatted: formatRupiah((p.stock || 0) * (p.unit_price || 0)),
          }));
          
          resolve({
            data: result,
            total: result.length,
          });
        } catch (error) {
          console.error('Error in getProducts:', error);
          resolve({
            data: [],
            total: 0,
          });
        }
      }, 300);
    });
  },
  
  // ✅ Get categories
  getCategories: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          resolve({ data: getCategories() });
        } catch (error) {
          console.error('Error in getCategories:', error);
          resolve({ data: [] });
        }
      }, 300);
    });
  },
  
  // ✅ Create product dengan validasi ketat
  createProduct: async (data) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Validasi data
          if (!data.name || !data.name.trim()) {
            reject({ 
              response: { 
                data: { message: 'Nama produk wajib diisi' } 
              } 
            });
            return;
          }
          
          if (!data.category_id) {
            reject({ 
              response: { 
                data: { message: 'Silakan pilih kategori' } 
              } 
            });
            return;
          }
          
          // Cek apakah kategori ada
          const categoryExists = getCategories().some(c => c.id === parseInt(data.category_id));
          if (!categoryExists) {
            reject({ 
              response: { 
                data: { message: 'Kategori tidak ditemukan' } 
              } 
            });
            return;
          }
          
          if (!data.unit_price || parseFloat(data.unit_price) <= 0) {
            reject({ 
              response: { 
                data: { message: 'Harga harus lebih dari 0' } 
              } 
            });
            return;
          }
          
          // Generate SKU
          const category = getCategoryById(parseInt(data.category_id));
          const sku = generateSku(category?.name || 'PRD');
          
          // Buat product baru
          const newProduct = {
            name: data.name.trim(),
            category_id: parseInt(data.category_id),
            unit: data.unit || 'pcs',
            stock: parseInt(data.stock) || 0,
            min_stock: parseInt(data.min_stock) || 0,
            unit_price: parseFloat(data.unit_price) || 0,
            description: data.description || '',
            sku: sku,
            status: 'active',
          };
          
          console.log('📝 Creating product:', newProduct);
          
          // Simpan ke database
          const result = addProduct(newProduct);
          
          resolve({ 
            data: {
              ...result,
              unit_price_formatted: formatRupiah(result.unit_price)
            },
            message: 'Produk berhasil dibuat'
          });
        } catch (error) {
          console.error('❌ Error creating product:', error);
          reject({ 
            response: { 
              data: { message: error.message || 'Gagal membuat produk' } 
            } 
          });
        }
      }, 500);
    });
  },
  
  // ✅ Update product
  updateProduct: async (id, data) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          if (data.category_id) {
            const categoryExists = getCategories().some(c => c.id === parseInt(data.category_id));
            if (!categoryExists) {
              reject({ 
                response: { 
                  data: { message: 'Kategori tidak ditemukan' } 
                } 
              });
              return;
            }
            data.category_id = parseInt(data.category_id);
          }
          
          const updated = updateProduct(id, data);
          if (updated) {
            resolve({ 
              data: {
                ...updated,
                unit_price_formatted: formatRupiah(updated.unit_price)
              } 
            });
          } else {
            reject({ response: { data: { message: 'Produk tidak ditemukan' } } });
          }
        } catch (error) {
          reject({ response: { data: { message: error.message || 'Gagal update produk' } } });
        }
      }, 500);
    });
  },
  
  // ✅ Delete product
  deleteProduct: async (id) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const deleted = deleteProduct(id);
          if (deleted) {
            resolve({ data: { success: true, message: 'Produk berhasil dihapus' } });
          } else {
            reject({ response: { data: { message: 'Produk tidak ditemukan' } } });
          }
        } catch (error) {
          reject({ response: { data: { message: error.message || 'Gagal hapus produk' } } });
        }
      }, 500);
    });
  },
  
  // ✅ Get low stock items
  getLowStockItems: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const lowStock = product
            .filter(p => (p.stock || 0) < (p.min_stock || 0))
            .map(p => ({
              ...p,
              unit_price_formatted: formatRupiah(p.unit_price),
              stock_needed: (p.min_stock || 0) - (p.stock || 0)
            }));
          resolve({ data: lowStock });
        } catch (error) {
          resolve({ data: [] });
        }
      }, 300);
    });
  },
  
  // ✅ Get product by ID
  getProductById: async (id) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const productItem = product.find(p => p.id === id);
          if (productItem) {
            resolve({ 
              data: {
                ...productItem,
                unit_price_formatted: formatRupiah(productItem.unit_price)
              } 
            });
          } else {
            reject({ response: { data: { message: 'Produk tidak ditemukan' } } });
          }
        } catch (error) {
          reject({ response: { data: { message: error.message || 'Gagal ambil produk' } } });
        }
      }, 300);
    });
  },
  
  // ✅ Update stock
  updateStock: async (id, quantity) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const productItem = product.find(p => p.id === id);
          if (productItem) {
            productItem.stock = (productItem.stock || 0) + quantity;
            const totalValue = productItem.stock * productItem.unit_price;
            resolve({ 
              data: {
                ...productItem,
                unit_price_formatted: formatRupiah(productItem.unit_price),
                total_value: totalValue,
                total_value_formatted: formatRupiah(totalValue)
              } 
            });
          } else {
            reject({ response: { data: { message: 'Produk tidak ditemukan' } } });
          }
        } catch (error) {
          reject({ response: { data: { message: error.message || 'Gagal update stok' } } });
        }
      }, 500);
    });
  },
  
  // ✅ Get stock summary
  getStockSummary: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const totalProducts = product.length;
          const totalStock = product.reduce((sum, p) => sum + (p.stock || 0), 0);
          const totalValue = product.reduce((sum, p) => sum + ((p.stock || 0) * (p.unit_price || 0)), 0);
          const lowStockItems = product.filter(p => (p.stock || 0) < (p.min_stock || 0));
          
          resolve({
            data: {
              totalProducts,
              totalStock,
              totalValue,
              totalValueFormatted: formatRupiah(totalValue),
              lowStockCount: lowStockItems.length,
              categories: getCategories().length,
              averagePrice: totalProducts > 0 ? totalValue / totalStock : 0,
              averagePriceFormatted: formatRupiah(totalProducts > 0 ? totalValue / totalStock : 0)
            }
          });
        } catch (error) {
          console.error('Error in getStockSummary:', error);
          resolve({
            data: {
              totalProducts: 0,
              totalStock: 0,
              totalValue: 0,
              totalValueFormatted: formatRupiah(0),
              lowStockCount: 0,
              categories: 0,
              averagePrice: 0,
              averagePriceFormatted: formatRupiah(0)
            }
          });
        }
      }, 300);
    });
  }
};

export default inventoryService;