import Pageholder from '../components/Pageholder';
import { useState } from 'react';
import Layout from '../components/Layout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Building } from 'lucide-react';
import toast from 'react-hot-toast';
import { warehouseService } from '../services/warehouse.service';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';

export default function Warehouse() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    address: '',
    city: '',
    country: 'Indonesia',
    phone: '',
    email: '',
    manager_name: '',
  });

  const queryClient = useQueryClient();

  // Fetch warehouse
  const { data: warehouseData, isLoading } = useQuery({
    queryKey: ['warehouse'],
    queryFn: () => warehouseService.getWarehouses(),
  });

  // Create warehouse mutation
  const createMutation = useMutation({
    mutationFn: (data) => warehouseService.createWarehouse(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['warehouse']);
      setIsModalOpen(false);
      toast.success('Warehouse created successfully');
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create warehouse');
    },
  });

  // Update warehouse mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => warehouseService.updateWarehouse(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['warehouse']);
      setIsModalOpen(false);
      setEditingWarehouse(null);
      toast.success('Warehouse updated successfully');
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update warehouse');
    },
  });

  // Delete warehouse mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => warehouseService.deleteWarehouse(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['warehouse']);
      toast.success('Warehouse deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete warehouse');
    },
  });

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      address: '',
      city: '',
      country: 'Indonesia',
      phone: '',
      email: '',
      manager_name: '',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingWarehouse) {
      updateMutation.mutate({ id: editingWarehouse.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (warehouse) => {
    if (window.confirm(`Are you sure you want to delete ${warehouse.name}?`)) {
      deleteMutation.mutate(warehouse.id);
    }
  };

  const columns = [
    { header: 'Code', accessor: 'code' },
    { header: 'Name', accessor: 'name' },
    {
      header: 'Location',
      render: (row) => `${row.city}, ${row.country || 'Indonesia'}`
    },
    { header: 'Manager', accessor: 'manager_name' },
    { header: 'Phone', accessor: 'phone' },
    {
      header: 'Status',
      render: (row) => (
        <span className={`badge ${row.is_active ? 'badge-success' : 'badge-danger'}`}>
          {row.is_active ? 'Active' : 'Inactive'}
        </span>
      )
    },
  ];

  // Filter data based on search term
  const filteredData = warehouseData?.data?.filter(warehouse =>
    warehouse.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.city?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <Layout>
      <div className="space-y-6">
        <Pageholder
          title="Warehouse"
          subtitle="Kelola lokasi dan fasilitas gudang"
          icon={<Building />}
          color="teal"
          actions={
            <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />Add Warehouse
            </button>
          }
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Warehouse</p>
                <p className="text-2xl font-bold mt-1">{filteredData.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Warehouses</p>
                <p className="text-2xl font-bold mt-1">
                  {filteredData.filter(w => w.is_active).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Building className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="card">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by name, code, or city..."
          />
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={filteredData}
          onEdit={(warehouse) => {
            setEditingWarehouse(warehouse);
            setFormData({
              code: warehouse.code || '',
              name: warehouse.name || '',
              address: warehouse.address || '',
              city: warehouse.city || '',
              country: warehouse.country || 'Indonesia',
              phone: warehouse.phone || '',
              email: warehouse.email || '',
              manager_name: warehouse.manager_name || '',
            });
            setIsModalOpen(true);
          }}
          onDelete={handleDelete}
          isLoading={isLoading}
        />

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingWarehouse(null);
            resetForm();
          }}
          title={editingWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Warehouse Code *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="input"
                  required
                  placeholder="WH-001"
                />
              </div>
              <div>
                <label className="label">Warehouse Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                  placeholder="Main Warehouse"
                />
              </div>
              <div className="col-span-2">
                <label className="label">Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input"
                  rows="2"
                  placeholder="Street address"
                />
              </div>
              <div>
                <label className="label">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="input"
                  placeholder="Jakarta"
                />
              </div>
              <div>
                <label className="label">Country</label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="input"
                  placeholder="Indonesia"
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input"
                  placeholder="+62 123 4567 890"
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input"
                  placeholder="warehouse@company.com"
                />
              </div>
              <div>
                <label className="label">Manager Name</label>
                <input
                  type="text"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                  className="input"
                  placeholder="John Doe"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingWarehouse(null);
                  resetForm();
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {editingWarehouse ? 'Updating...' : 'Creating...'}
                  </div>
                ) : (
                  editingWarehouse ? 'Update Warehouse' : 'Create Warehouse'
                )}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  );
}