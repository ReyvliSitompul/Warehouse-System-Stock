// src/database/product.js

let product = [
  { 
    id: 1, 
    name: 'Laptop ASUS ROG', 
    sku: 'PRD-001', 
    category_id: 1, 
    stock: 50, 
    unit_price: 15000000, // Rp 15.000.000
    min_stock: 5, 
    status: 'active' 
  },
  { 
    id: 2, 
    name: 'Mouse Logitech', 
    sku: 'PRD-002', 
    category_id: 1, 
    stock: 100, 
    unit_price: 250000, // Rp 250.000
    min_stock: 10, 
    status: 'active' 
  },
  { 
    id: 3, 
    name: 'Keyboard Mechanical', 
    sku: 'PRD-003', 
    category_id: 1, 
    stock: 75, 
    unit_price: 750000, // Rp 750.000
    min_stock: 8, 
    status: 'active' 
  },
  { 
    id: 4, 
    name: 'Monitor Samsung 24"', 
    sku: 'PRD-004', 
    category_id: 1, 
    stock: 30, 
    unit_price: 2500000, // Rp 2.500.000
    min_stock: 3, 
    status: 'active' 
  },
  { 
    id: 5, 
    name: 'Printer Epson L3210', 
    sku: 'PRD-005', 
    category_id: 1, 
    stock: 15, 
    unit_price: 3500000, // Rp 3.500.000
    min_stock: 2, 
    status: 'active' 
  },
  { 
    id: 6, 
    name: 'Smartphone Xiaomi', 
    sku: 'PRD-006', 
    category_id: 1, 
    stock: 40, 
    unit_price: 4000000, // Rp 4.000.000
    min_stock: 5, 
    status: 'active' 
  },
  { 
    id: 7, 
    name: 'Tablet iPad 10th', 
    sku: 'PRD-007', 
    category_id: 1, 
    stock: 20, 
    unit_price: 8000000, // Rp 8.000.000
    min_stock: 3, 
    status: 'active' 
  },
  { 
    id: 8, 
    name: 'Kabel USB-C', 
    sku: 'PRD-008', 
    category_id: 1, 
    stock: 200, 
    unit_price: 50000, // Rp 50.000
    min_stock: 20, 
    status: 'active' 
  },
  { 
    id: 9, 
    name: 'Harddisk External 1TB', 
    sku: 'PRD-009', 
    category_id: 1, 
    stock: 25, 
    unit_price: 1200000, // Rp 1.200.000
    min_stock: 5, 
    status: 'active' 
  },
  { 
    id: 10, 
    name: 'Router WiFi', 
    sku: 'PRD-010', 
    category_id: 1, 
    stock: 35, 
    unit_price: 850000, // Rp 850.000
    min_stock: 5, 
    status: 'active' 
  }
];

// ✅ FUNGSI FORMAT RUPIAH (Tambahkan ini!)
export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// ✅ GET PRODUCTS
export function getProducts() {
  return product;
}

// ✅ ADD PRODUCT
export function addProduct(data) {
  const newProduct = {
    id: product.length + 1,
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  product.push(newProduct);
  return newProduct;
}

// ✅ UPDATE PRODUCT
export function updateProduct(id, data) {
  const index = product.findIndex(p => p.id === id);
  if (index !== -1) {
    product[index] = { 
      ...product[index], 
      ...data,
      updated_at: new Date().toISOString()
    };
    return product[index];
  }
  return null;
}

// ✅ DELETE PRODUCT
export function deleteProduct(id) {
  const index = product.findIndex(p => p.id === id);
  if (index !== -1) {
    const deleted = product[index];
    product.splice(index, 1);
    return deleted;
  }
  return null;
}

// ✅ GENERATE SKU
export function generateSku(categoryName = 'PRD') {
  const prefix = categoryName.substring(0, 3).toUpperCase();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${random}`;
}

// ✅ GET PRODUCTS WITH CATEGORY
export function getProductsWithCategory() {
  // Import categories (avoid circular dependency)
  const { getCategories } = require('./categories');
  const categories = getCategories();
  
  return product.map(p => ({
    ...p,
    category_name: categories.find(c => c.id === p.category_id)?.name || 'Uncategorized',
    price_formatted: formatRupiah(p.unit_price),
    total_value: (p.stock || 0) * (p.unit_price || 0),
    total_value_formatted: formatRupiah((p.stock || 0) * (p.unit_price || 0))
  }));
}

export { product };