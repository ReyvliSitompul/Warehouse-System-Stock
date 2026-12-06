// src/database/warehouse.js
export const warehouses = [
  { 
    id: 1, 
    name: 'Gudang Utama - Jakarta', 
    location: 'Jakarta Selatan', 
    capacity: 5000, 
    used: 3500, 
    status: 'active' 
  },
  { 
    id: 2, 
    name: 'Gudang Cabang - Bandung', 
    location: 'Bandung Barat', 
    capacity: 3000, 
    used: 1800, 
    status: 'active' 
  },
  { 
    id: 3, 
    name: 'Gudang Cabang - Surabaya', 
    location: 'Surabaya Timur', 
    capacity: 2500, 
    used: 1200, 
    status: 'active' 
  },
  { 
    id: 4, 
    name: 'Gudang Dingin - Medan', 
    location: 'Medan Utara', 
    capacity: 1000, 
    used: 600, 
    status: 'active' 
  },
];

export default warehouses;