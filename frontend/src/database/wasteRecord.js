// src/database/wasteRecord.js
import { product } from './product';
import { categories } from './categories';

export const generateWasteRecords = (count = 12) => {
  const records = [];
  const reasons = ['Kadaluarsa', 'Rusak', 'Cacat Produk', 'Expired', 'Kerusakan Kemasan'];
  const statuses = ['pending', 'approved', 'rejected'];
  
  for (let i = 0; i < count; i++) {
    const productItem = product[Math.floor(Math.random() * product.length)];
    const qty = Math.floor(Math.random() * 50) + 1;
    const value = qty * productItem.unit_price;
    const category = categories.find(c => c.id === productItem.category_id);
    
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 15));
    
    records.push({
      id: i + 1,
      product_id: productItem.id,
      product_name: productItem.name,
      category_id: productItem.category_id,
      category_name: category?.name || 'Unknown',
      quantity: qty,
      unit: productItem.unit,
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      waste_date: date.toISOString().split('T')[0],
      estimated_value: Math.round(value),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      notes: ['', '', 'Perlu evaluasi', ''][Math.floor(Math.random() * 4)],
    });
  }
  
  return records.sort((a, b) => new Date(b.waste_date) - new Date(a.waste_date));
};

// ✅ Pastikan ini export dengan nama wasteRecords (PLURAL)
export const wasteRecords = generateWasteRecords(12);

// ✅ Default export
export default wasteRecords;