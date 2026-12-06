// src/database/purchaseOrder.js
import { suppliers } from './suppliers';
import { product } from './product';

export const generatePurchaseOrders = (count = 15) => {
  const orders = [];
  const statuses = ['draft', 'submitted', 'approved', 'received', 'cancelled'];
  
  for (let i = 0; i < count; i++) {
    const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
    const items = [];
    const itemCount = Math.floor(Math.random() * 4) + 1;
    let total = 0;
    
    for (let j = 0; j < itemCount; j++) {
      const productItem = product[Math.floor(Math.random() * product.length)];
      const qty = Math.floor(Math.random() * 200) + 10;
      const price = productItem.unit_price * (1 + (Math.random() * 0.2 - 0.1));
      const subtotal = qty * price;
      total += subtotal;
      items.push({
        product_id: productItem.id,
        product_name: productItem.name,
        quantity: qty,
        unit_price: Math.round(price),
        total_price: Math.round(subtotal)
      });
    }
    
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 20));
    
    const delivery = new Date(date);
    delivery.setDate(delivery.getDate() + Math.floor(Math.random() * 10) + 5);
    
    orders.push({
      id: i + 1,
      po_number: `PO-${String(i + 1).padStart(6, '0')}`,
      supplier_id: supplier.id,
      supplier_name: supplier.name,
      order_date: date.toISOString().split('T')[0],
      expected_delivery: delivery.toISOString().split('T')[0],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      items: items,
      total_amount: Math.round(total),
      notes: ['', 'Prioritas', 'Mendesak', ''][Math.floor(Math.random() * 4)],
    });
  }
  
  return orders.sort((a, b) => new Date(b.order_date) - new Date(a.order_date));
};

// ✅ Pastikan ini export dengan nama purchaseOrders (PLURAL)
export const purchaseOrders = generatePurchaseOrders(15);

// ✅ Default export
export default purchaseOrders;