// src/pages/Inventory.jsx
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import { Package, Plus, Edit, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { inventoryService } from '../services/inventory.service';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category_id: '',
  unit: 'pcs',
  stock: 0,
  min_stock: 0,
  unit_price: 0,
  description: '',
};

export default function Inventory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const queryClient = useQueryClient();

  // Fetch products
  const { data: products, isLoading } = useQuery({
    queryKey: ['products', searchTerm, filterCategory, filterStatus],
    queryFn: () => inventoryService.getProducts({
      search: searchTerm,
      category_id: filterCategory,
      status: filterStatus,
    }),
  });

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => inventoryService.getCategories(),
  });

  // ✅ Create product mutation dengan error handling yang lebih baik
  const createMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Creating product with data:', data);
      const result = await inventoryService.createProduct(data);
      console.log('Create result:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Create success:', data);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product added successfully');
      setShowCreateModal(false);
      setForm(EMPTY_FORM);
    },
    onError: (error) => {
      console.error('Create error:', error);
      const message = error?.response?.data?.message || 'Failed to add product';
      toast.error(message);
    },
  });

  // Update product mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => inventoryService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product updated successfully');
      setShowEditModal(false);
      setSelectedProduct(null);
      setForm(EMPTY_FORM);
    },
    onError: (error) => {
      console.error('Update error:', error);
      toast.error(error?.response?.data?.message || 'Failed to update product');
    },
  });

  // Delete product mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => inventoryService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted successfully');
      setShowDeleteModal(false);
      setSelectedProduct(null);
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast.error(error?.response?.data?.message || 'Failed to delete product');
    },
  });

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleCreate = () => {
    // Validasi
    if (!form.name.trim()) {
      toast.error('Product name is required');
      return;
    }
    if (!form.category_id) {
      toast.error('Please select a category');
      return;
    }
    if (form.unit_price <= 0) {
      toast.error('Unit price must be greater than 0');
      return;
    }
    
    // Log data sebelum kirim
    console.log('Submitting form:', form);
    
    // Kirim data
    createMutation.mutate(form);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setForm({
      name: product.name,
      sku: product.sku,
      category_id: product.category_id,
      unit: product.unit || 'pcs',
      stock: product.stock,
      min_stock: product.min_stock,
      unit_price: product.unit_price,
      description: product.description || '',
    });
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!form.name.trim()) {
      toast.error('Product name is required');
      return;
    }
    updateMutation.mutate({ 
      id: selectedProduct.id, 
      data: form 
    });
  };

  const handleDelete = (product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const columns = [
    { header: 'SKU', accessor: 'sku' },
    { header: 'Product Name', accessor: 'name' },
    { header: 'Category', accessor: 'category_name' },
    { header: 'Stock', accessor: 'stock' },
    { 
      header: 'Unit Price', 
      render: (row) => `Rp ${row.unit_price?.toLocaleString() || 0}` 
    },
    { 
      header: 'Total Value', 
      render: (row) => `Rp ${(row.stock * row.unit_price).toLocaleString() || 0}` 
    },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          row.stock < row.min_stock ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
        }`}>
          {row.stock < row.min_stock ? 'Low Stock' : 'In Stock'}
        </span>
      )
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="text-blue-600 hover:text-blue-900"
            title="Edit"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="text-red-600 hover:text-red-900"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <Pageholder
          title="Inventory"
          subtitle="Manage your product inventory"
          icon={<Package />}
          color="blue"
          actions={
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => {
                setForm(EMPTY_FORM);
                setShowCreateModal(true);
              }}
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          }
        />

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SearchBar 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Search products..." 
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="input"
            >
              <option value="">All Categories</option>
              {categories?.data?.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <DataTable 
          columns={columns} 
          data={products?.data || []} 
          isLoading={isLoading} 
        />

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setForm(EMPTY_FORM);
          }}
          title="Add New Product"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                className="input w-full"
                placeholder="Enter product name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category *</label>
              <select
                value={form.category_id}
                onChange={(e) => handleFormChange('category_id', e.target.value)}
                className="input w-full"
              >
                <option value="">Select Category</option>
                {categories?.data?.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Unit</label>
                <select
                  value={form.unit}
                  onChange={(e) => handleFormChange('unit', e.target.value)}
                  className="input w-full"
                >
                  <option value="pcs">Pcs</option>
                  <option value="kg">Kg</option>
                  <option value="gram">Gram</option>
                  <option value="liter">Liter</option>
                  <option value="roll">Roll</option>
                  <option value="box">Box</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Unit Price *</label>
                <input
                  type="number"
                  value={form.unit_price}
                  onChange={(e) => handleFormChange('unit_price', parseFloat(e.target.value) || 0)}
                  className="input w-full"
                  placeholder="0"
                  min="0"
                  step="100"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Stock</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => handleFormChange('stock', parseInt(e.target.value) || 0)}
                  className="input w-full"
                  placeholder="0"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Min Stock</label>
                <input
                  type="number"
                  value={form.min_stock}
                  onChange={(e) => handleFormChange('min_stock', parseInt(e.target.value) || 0)}
                  className="input w-full"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                className="input w-full"
                rows="2"
                placeholder="Enter product description"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => {
                  setShowCreateModal(false);
                  setForm(EMPTY_FORM);
                }} 
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreate} 
                className="btn-primary"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Adding...' : 'Add Product'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedProduct(null);
            setForm(EMPTY_FORM);
          }}
          title="Edit Product"
        >
          {/* Sama seperti Create Modal tapi untuk edit */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                className="input w-full"
                placeholder="Enter product name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category *</label>
              <select
                value={form.category_id}
                onChange={(e) => handleFormChange('category_id', e.target.value)}
                className="input w-full"
              >
                <option value="">Select Category</option>
                {categories?.data?.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Unit</label>
                <select
                  value={form.unit}
                  onChange={(e) => handleFormChange('unit', e.target.value)}
                  className="input w-full"
                >
                  <option value="pcs">Pcs</option>
                  <option value="kg">Kg</option>
                  <option value="gram">Gram</option>
                  <option value="liter">Liter</option>
                  <option value="roll">Roll</option>
                  <option value="box">Box</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Unit Price *</label>
                <input
                  type="number"
                  value={form.unit_price}
                  onChange={(e) => handleFormChange('unit_price', parseFloat(e.target.value) || 0)}
                  className="input w-full"
                  placeholder="0"
                  min="0"
                  step="100"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Stock</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => handleFormChange('stock', parseInt(e.target.value) || 0)}
                  className="input w-full"
                  placeholder="0"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Min Stock</label>
                <input
                  type="number"
                  value={form.min_stock}
                  onChange={(e) => handleFormChange('min_stock', parseInt(e.target.value) || 0)}
                  className="input w-full"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                className="input w-full"
                rows="2"
                placeholder="Enter product description"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedProduct(null);
                  setForm(EMPTY_FORM);
                }} 
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdate} 
                className="btn-primary"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Updating...' : 'Update Product'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Delete Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedProduct(null);
          }}
          title="Delete Product"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                Are you sure you want to delete this product?
              </p>
            </div>
            {selectedProduct && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{selectedProduct.name}</p>
                <p className="text-sm text-gray-500">SKU: {selectedProduct.sku}</p>
              </div>
            )}
            <p className="text-sm text-gray-600">
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedProduct(null);
                }} 
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteMutation.mutate(selectedProduct?.id)} 
                className="btn-danger"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
}