import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, CheckCircle, XCircle, Eye, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import { wasteService } from '../services/waste.service';

const EMPTY_FORM = {
  product_name: '',
  category_id: '',
  quantity: 1,
  unit: '',
  reason: '',
  waste_date: new Date().toISOString().split('T')[0],
  estimated_value: 0,
  notes: '',
};

// Komponen StatCard (pastikan ini ada atau import dari tempat lain)
const StatCard = ({ title, value, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    red: 'bg-red-50 text-red-700',
  };
  return (
    <div className={`p-4 rounded-lg ${colors[color] || colors.blue}`}>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
};

// Komponen CreateWasteModal (pastikan ini ada atau import dari tempat lain)
const CreateWasteModal = ({ isOpen, onClose, form, categories, onFormChange, onSubmit, isSubmitting }) => {
  if (!isOpen) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record Waste">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Product Name *</label>
          <input
            type="text"
            value={form.product_name}
            onChange={(e) => onFormChange('product_name', e.target.value)}
            className="input w-full"
            placeholder="Enter product name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <select
            value={form.category_id}
            onChange={(e) => onFormChange('category_id', e.target.value)}
            className="input w-full"
          >
            <option value="">Select Category</option>
            {categories?.data?.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Quantity *</label>
            <input
              type="number"
              value={form.quantity}
              onChange={(e) => onFormChange('quantity', parseInt(e.target.value) || 0)}
              className="input w-full"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Unit</label>
            <input
              type="text"
              value={form.unit}
              onChange={(e) => onFormChange('unit', e.target.value)}
              className="input w-full"
              placeholder="e.g., kg, pcs"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Reason *</label>
          <input
            type="text"
            value={form.reason}
            onChange={(e) => onFormChange('reason', e.target.value)}
            className="input w-full"
            placeholder="Reason for waste"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Waste Date *</label>
          <input
            type="date"
            value={form.waste_date}
            onChange={(e) => onFormChange('waste_date', e.target.value)}
            className="input w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Estimated Value</label>
          <input
            type="number"
            value={form.estimated_value}
            onChange={(e) => onFormChange('estimated_value', parseFloat(e.target.value) || 0)}
            className="input w-full"
            min="0"
            step="0.01"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => onFormChange('notes', e.target.value)}
            className="input w-full"
            rows="3"
            placeholder="Additional notes..."
          />
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={onSubmit} className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Komponen RejectWasteModal
const RejectWasteModal = ({ isOpen, onClose, record, rejectReason, onRejectReasonChange, onSubmit, isSubmitting }) => {
  if (!isOpen) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Waste Record">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Are you sure you want to reject this waste record?
          {record && <span className="font-medium"> {record.product_name}</span>}
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700">Rejection Reason *</label>
          <textarea
            value={rejectReason}
            onChange={(e) => onRejectReasonChange(e.target.value)}
            className="input w-full"
            rows="3"
            placeholder="Please provide a reason for rejection..."
          />
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={onSubmit} className="btn-danger" disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : 'Reject'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default function WasteManajemen() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const queryClient = useQueryClient();

  // ✅ PERBAIKAN 1: useQuery dengan object syntax
  const { data: wasteRecords, isLoading } = useQuery({
    queryKey: ['wasteRecords', searchTerm, filterStatus],
    queryFn: () => wasteService.getWasteRecords({ search: searchTerm, status: filterStatus })
  });

  // ✅ PERBAIKAN 2: useQuery categories dengan object syntax
  const { data: categories } = useQuery({
    queryKey: ['wasteCategories'],
    queryFn: wasteService.getWasteCategories
  });

  // ✅ PERBAIKAN 3: useQuery analytics dengan object syntax
  const { data: analytics } = useQuery({
    queryKey: ['wasteAnalytics'],
    queryFn: wasteService.getWasteAnalytics
  });

  // ✅ PERBAIKAN 4: useMutation dengan object syntax
  const createMutation = useMutation({
    mutationFn: wasteService.createWasteRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteRecords'] });
      queryClient.invalidateQueries({ queryKey: ['wasteAnalytics'] });
      toast.success('Waste record created successfully');
      setShowCreateModal(false);
      setForm(EMPTY_FORM);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to create waste record');
    },
  });

  // ✅ PERBAIKAN 5: useMutation approve dengan object syntax
  const approveMutation = useMutation({
    mutationFn: wasteService.approveWaste,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteRecords'] });
      queryClient.invalidateQueries({ queryKey: ['wasteAnalytics'] });
      toast.success('Waste record approved');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to approve waste record');
    },
  });

  // ✅ PERBAIKAN 6: useMutation reject dengan object syntax
  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => wasteService.rejectWaste(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteRecords'] });
      toast.success('Waste record rejected');
      setShowRejectModal(false);
      setRejectReason('');
      setSelectedRecord(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to reject waste record');
    },
  });

  // Handle form input changes
  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Handle form submission
  const handleSubmit = () => {
    if (!form.product_name.trim()) return toast.error('Product name is required');
    if (!form.waste_date) return toast.error('Waste date is required');
    if (!form.reason.trim()) return toast.error('Reason is required');
    if (form.quantity <= 0) return toast.error('Quantity must be greater than 0');
    createMutation.mutate(form);
  };

  // Handle reject submission
  const handleRejectSubmit = () => {
    if (!rejectReason.trim()) return toast.error('Rejection reason is required');
    rejectMutation.mutate({ id: selectedRecord.id, reason: rejectReason });
  };

  // Open reject modal
  const openRejectModal = (record) => {
    setSelectedRecord(record);
    setShowRejectModal(true);
  };

  // Table columns
  const columns = [
    { header: 'Date', accessor: 'waste_date' },
    { header: 'Product', accessor: 'product_name' },
    { header: 'Category', accessor: 'category_name' },
    {
      header: 'Quantity',
      render: (row) => `${row.quantity} ${row.unit || ''}`,
    },
    {
      header: 'Est. Value',
      render: (row) => `$${parseFloat(row.estimated_value || 0).toLocaleString()}`,
    },
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {row.status === 'pending' && (
            <>
              <button
                onClick={() => approveMutation.mutate(row.id)}
                className="text-green-600 hover:text-green-900"
                title="Approve"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => openRejectModal(row)}
                className="text-red-500 hover:text-red-700"
                title="Reject"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={() => setSelectedRecord(row)}
            className="text-gray-600 hover:text-gray-900"
            title="View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <Pageholder
          title="Waste Management"
          subtitle="Manage and record inventory waste"
          icon={<Trash2 />}
          color="red"
          actions={
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => {
                setForm(EMPTY_FORM);
                setShowCreateModal(true);
              }}
            >
              <Plus className="w-4 h-4" /> Record Waste
            </button>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Waste Value" value={`$${parseFloat(analytics?.data?.total_value || 0).toLocaleString()}`} />
          <StatCard title="Total Records" value={analytics?.data?.total_records || 0} />
          <StatCard title="Pending Approval" value={analytics?.data?.pending_count || 0} color="yellow" />
          <StatCard title="Approved" value={analytics?.data?.approved_count || 0} color="green" />
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search product or category..." />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <DataTable columns={columns} data={wasteRecords?.data || []} isLoading={isLoading} />

        {/* Modals */}
        <CreateWasteModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          form={form}
          categories={categories}
          onFormChange={handleFormChange}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending}
        />
        <RejectWasteModal
          isOpen={showRejectModal}
          onClose={() => {
            setShowRejectModal(false);
            setRejectReason('');
            setSelectedRecord(null);
          }}
          record={selectedRecord}
          rejectReason={rejectReason}
          onRejectReasonChange={setRejectReason}
          onSubmit={handleRejectSubmit}
          isSubmitting={rejectMutation.isPending}
        />
      </div>
    </Layout>
  );
}