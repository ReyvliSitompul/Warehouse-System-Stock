// src/database/index.js

export { 
  categories, 
  getCategories,
  getCategoryById,
  addCategory, 
  updateCategory, 
  deleteCategory 
} from './categories';

export { 
  product,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  generateSku,
  getProductsWithCategory,
  formatRupiah  // ✅ TAMBAHKAN EXPORT INI!
} from './product';

export { suppliers } from './suppliers';
export { warehouses } from './warehouse';
export { movements, generateMovements } from './movement';
export { purchaseOrders, generatePurchaseOrders } from './purchaseOrder';
export { wasteRecords, generateWasteRecords } from './wasteRecord';

// ============ IMPORT UNTUK DEFAULT ============
import { 
  categories, 
  getCategories,
  getCategoryById,
  addCategory, 
  updateCategory, 
  deleteCategory 
} from './categories';

import { 
  product,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  generateSku,
  getProductsWithCategory,
  formatRupiah  // ✅ TAMBAHKAN IMPORT INI!
} from './product';

import { suppliers } from './suppliers';
import { warehouses } from './warehouse';
import { movements, generateMovements } from './movement';
import { purchaseOrders, generatePurchaseOrders } from './purchaseOrder';
import { wasteRecords, generateWasteRecords } from './wasteRecord';

export const database = {
  categories,
  getCategories,
  getCategoryById,
  addCategory,
  updateCategory,
  deleteCategory,
  product,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  generateSku,
  getProductsWithCategory,
  formatRupiah,  
  suppliers,
  warehouses,
  movements,
  generateMovements,
  purchaseOrders,
  generatePurchaseOrders,
  wasteRecords,
  generateWasteRecords,
};

export default database;