// src/database/categories.js
export let categories = [
  { id: 1, name: 'Bahan Baku', description: 'Bahan baku untuk produksi', color: '#3B82F6' },
  { id: 2, name: 'Bahan Kemas', description: 'Material untuk pengemasan', color: '#10B981' },
  { id: 3, name: 'Bahan Tambahan', description: 'Bahan pendukung produksi', color: '#F59E0B' },
  { id: 4, name: 'Peralatan', description: 'Peralatan produksi', color: '#EF4444' },
  { id: 5, name: 'Produk Jadi', description: 'Produk siap jual', color: '#8B5CF6' },
  { id: 6, name: 'Bahan Penolong', description: 'Bahan penolong produksi', color: '#EC4899' },
];

// ✅ Fungsi untuk mendapatkan semua kategori
export const getCategories = () => {
  return categories;
};

export function getCategoryById(id) {
  return categories.find(c => c.id === id);
}

// ✅ Fungsi untuk menambah kategori baru
export const addCategory = (newCategory) => {
  if (!newCategory.name || !newCategory.name.trim()) {
    throw new Error('Category name is required');
  }
  
  const category = {
    id: Date.now(),
    name: newCategory.name.trim(),
    description: newCategory.description || '',
    color: newCategory.color || '#3B82F6',
  };
  categories.push(category);
  return category;
};

// ✅ Fungsi update kategori
export const updateCategory = (id, updatedData) => {
  const index = categories.findIndex(c => c.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...updatedData };
    return categories[index];
  }
  return null;
};

// ✅ Fungsi delete kategori
export const deleteCategory = (id) => {
  const index = categories.findIndex(c => c.id === id);
  if (index !== -1) {
    const deleted = categories[index];
    categories.splice(index, 1);
    return deleted;
  }
  return null;
};

export default categories;