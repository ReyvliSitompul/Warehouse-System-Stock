import Pageholder from '../components/Pageholder';
import { useState } from 'react';
import Layout from '../components/Layout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../services/user.sevice';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';

export default function Users() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    role: 'warehouse_staff',
    password: '',
  });

  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: userService.getUsers,
  });

  const createMutation = useMutation({
    mutationFn: userService.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      setIsModalOpen(false);
      toast.success('User created successfully');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => userService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      setIsModalOpen(false);
      toast.success('User updated successfully');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success('User deleted successfully');
    },
  });

  const resetForm = () => {
    setFormData({
      email: '',
      first_name: '',
      last_name: '',
      role: 'warehouse_staff',
      password: '',
    });
    setEditingUser(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingUser) {
      const {  ...updateData } = formData;
      updateMutation.mutate({ id: editingUser.id, data: updateData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getRoleBadge = (role) => {
    const roles = {
      super_admin: 'bg-purple-100 text-purple-800',
      manager: 'bg-blue-100 text-blue-800',
      purchasing: 'bg-green-100 text-green-800',
      warehouse_staff: 'bg-yellow-100 text-yellow-800',
      finance: 'bg-indigo-100 text-indigo-800',
    };
    return roles[role] || roles.warehouse_staff;
  };

  const columns = [
    { header: 'Name', render: (row) => `${row.first_name} ${row.last_name}` },
    { header: 'Email', accessor: 'email' },
    { 
      header: 'Role', 
      render: (row) => (
        <span className={`badge ${getRoleBadge(row.role)}`}>
          {row.role.replace('_', ' ').toUpperCase()}
        </span>
      )
    },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`badge ${row.is_active ? 'badge-success' : 'badge-danger'}`}>
          {row.is_active ? 'Active' : 'Inactive'}
        </span>
      )
    },
    { header: 'Last Login', accessor: 'last_login' },
  ];

  const filteredData = users?.data?.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <Layout>
    <div className="space-y-6">
      <Pageholder
        title="User Management"
        subtitle="Kelola pengguna sistem dan peran mereka"
        icon={<Users />}
        color="indigo"
        actions={
          <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />Add User
          </button>
        }
      />
        color="indigo"
        actions={
          <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />Add User
          </button>
        }
      

      <div className="card">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search users..." />
      </div>

      <DataTable
        columns={columns}
        data={filteredData}
        onEdit={(user) => {
          setEditingUser(user);
          setFormData({
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role,
            password: '',
          });
          setIsModalOpen(true);
        }}
        onDelete={(user) => {
          if (window.confirm(`Delete user ${user.first_name} ${user.last_name}?`)) {
            deleteMutation.mutate(user.id);
          }
        }}
        isLoading={isLoading}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={editingUser ? 'Edit User' : 'Add New User'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name *</label>
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="input"
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Role *</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="input"
              required
            >
              <option value="super_admin">Super Admin</option>
              <option value="manager">Manager</option>
              <option value="purchasing">Purchasing</option>
              <option value="warehouse_staff">Warehouse Staff</option>
              <option value="finance">Finance</option>
            </select>
          </div>
          {!editingUser && (
            <div>
              <label className="label">Password *</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="input"
                required={!editingUser}
                placeholder="Enter password"
              />
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={resetForm} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingUser ? 'Update' : 'Create'} User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );

    </Layout>
  );
}