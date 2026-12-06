// src/pages/Categories.jsx
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import { 
  Tag, 
  Plus, 
  Edit, 
  Trash2, 
  AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { inventoryService } from '../services/inventory.service';

const EMPTY_FORM = {
  name: '',
  description: '',
  color: '#3B82F6',
};

export default function Categories() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const queryClient = useQueryClient();

  // Fetch categories
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => inventoryService.getCategories(),
  });

  // Create category mutation
  const createMutation = useMutation({
    mutationFn: (data) => inventoryService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category created successfully');
      setShowCreateModal(false);
      setForm(EMPTY_FORM);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to create category');
    },
  });

  // Update category mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => inventoryService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category updated successfully');
      setShowEditModal(false);
      setSelectedCategory(null);
      setForm(EMPTY_FORM);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to update category');
    },
  });

  // Delete category mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => inventoryService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted successfully');
      setShowDeleteModal(false);
      setSelectedCategory(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to delete category');
    },
  });

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleCreate = () => {
    if (!form.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    createMutation.mutate(form);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setForm({
      name: category.name,
      description: category.description || '',
      color: category.color || '#3B82F6',
    });
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!form.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    updateMutation.mutate({ 
      id: selectedCategory.id, 
      data: form 
    });
  };

  const handleDelete = (category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
  };

  const columns = [
    { 
      header: 'Color', 
      render: (row) => (
        <div 
          className="w-6 h-6 rounded-full border border-gray-200" 
          style={{ backgroundColor: row.color || '#3B82F6' }}
        />
      )
    },
    { header: 'Name', accessor: 'name' },
    { header: 'Description', accessor: 'description' },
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

  const filteredData = categories?.data?.filter(cat => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return cat.name.toLowerCase().includes(search) || 
           (cat.description && cat.description.toLowerCase().includes(search));
  }) || [];

  return (
    <Layout>
      <div className="space-y-6">
        <Pageholder
          title="Categories"
          subtitle="Manage your product categories"
          icon={<Tag />}
          color="purple"
          actions={
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => {
                setForm(EMPTY_FORM);
                setShowCreateModal(true);
              }}
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          }
        />

        <div className="card">
          <SearchBar 
            value={searchTerm} 
            onChange={setSearchTerm} 
            placeholder="Search categories..." 
          />
        </div>

        <DataTable 
          columns={columns} 
          data={filteredData} 
          isLoading={isLoading} 
        />

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setForm(EMPTY_FORM);
          }}
          title="Add New Category"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Category Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                className="input w-full"
                placeholder="Enter category name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                className="input w-full"
                rows="2"
                placeholder="Enter category description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => handleFormChange('color', e.target.value)}
                  className="w-12 h-12 rounded border border-gray-300 cursor-pointer"
                />
                <span className="text-sm text-gray-500">{form.color}</span>
              </div>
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
                {createMutation.isPending ? 'Creating...' : 'Create Category'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedCategory(null);
            setForm(EMPTY_FORM);
          }}
          title="Edit Category"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Category Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                className="input w-full"
                placeholder="Enter category name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                className="input w-full"
                rows="2"
                placeholder="Enter category description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => handleFormChange('color', e.target.value)}
                  className="w-12 h-12 rounded border border-gray-300 cursor-pointer"
                />
                <span className="text-sm text-gray-500">{form.color}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedCategory(null);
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
                {updateMutation.isPending ? 'Updating...' : 'Update Category'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Delete Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedCategory(null);
          }}
          title="Delete Category"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                Are you sure you want to delete this category?
              </p>
            </div>
            {selectedCategory && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{selectedCategory.name}</p>
                {selectedCategory.description && (
                  <p className="text-sm text-gray-500">{selectedCategory.description}</p>
                )}
              </div>
            )}
            <p className="text-sm text-gray-600">
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedCategory(null);
                }} 
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteMutation.mutate(selectedCategory?.id)} 
                className="btn-danger"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Category'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
}