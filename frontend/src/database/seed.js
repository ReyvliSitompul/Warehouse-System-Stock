// src/database/seed.js
import { categories } from './categories';
import { products } from './products';
import { suppliers } from './suppliers';
import { warehouses } from './warehouses';
import { movements } from './movements';
import { purchaseOrders } from './purchaseOrders';
import { wasteRecords } from './wasteRecords';

export const seedDatabase = () => {
  console.log('🌱 Seeding database...');
  console.log(`✅ ${categories.length} categories loaded`);
  console.log(`✅ ${products.length} products loaded`);
  console.log(`✅ ${suppliers.length} suppliers loaded`);
  console.log(`✅ ${warehouses.length} warehouses loaded`);
  console.log(`✅ ${movements.length} movements loaded`);
  console.log(`✅ ${purchaseOrders.length} purchase orders loaded`);
  console.log(`✅ ${wasteRecords.length} waste records loaded`);
  console.log('✅ Database seeded successfully!');
  console.log('📊 Data ready for use!');
};

// Auto-run in development
if (import.meta.env.DEV) {
  seedDatabase();
}