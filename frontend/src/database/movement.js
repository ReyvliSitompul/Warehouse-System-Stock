// src/database/movement.js

import { product } from './product';
import { formatRupiah } from './product';

let movements = [];

// ✅ GENERATE MOVEMENTS
export function generateMovements() {
  try {
    if (!product || product.length === 0) {
      console.warn('⚠️ No products available to generate movements');
      return [];
    }

    const now = new Date().toISOString();
    const types = ['IN', 'OUT', 'ADJUSTMENT'];
    const statuses = ['completed', 'completed', 'pending', 'completed'];
    const notes = ['Pembelian dari supplier', 'Penjualan ke customer', 'Stock opname', 'Return barang', 'Transfer gudang'];
    
    movements = [];
    
    for (let i = 1; i <= 20; i++) {
      const randomProduct = product[Math.floor(Math.random() * product.length)];
      
      if (!randomProduct) {
        continue;
      }
      
      const type = types[Math.floor(Math.random() * types.length)];
      const quantity = Math.floor(Math.random() * 20) + 1;
      const finalQuantity = type === 'OUT' ? -quantity : quantity;
      
      // Hitung total harga
      const totalPrice = Math.abs(finalQuantity) * randomProduct.unit_price;
      
      movements.push({
        id: i,
        product_id: randomProduct.id,
        product_name: randomProduct.name,
        sku: randomProduct.sku,
        type: type,
        quantity: finalQuantity,
        unit_price: randomProduct.unit_price,
        unit_price_formatted: formatRupiah(randomProduct.unit_price),
        total_price: totalPrice,
        total_price_formatted: formatRupiah(totalPrice),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        note: notes[Math.floor(Math.random() * notes.length)],
        created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        created_by: 'Admin',
      });
    }
    
    console.log(`✅ Generated ${movements.length} movements`);
    return movements;
    
  } catch (error) {
    console.error('❌ Error generating movements:', error);
    return [];
  }
}

// ✅ Generate movements saat pertama kali
if (product && product.length > 0) {
  generateMovements();
} else {
  console.warn('⚠️ Waiting for products to be loaded before generating movements');
}

export { movements };