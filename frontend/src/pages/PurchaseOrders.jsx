import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  ShoppingCart,
  FileText,
  Printer,
  Download,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  DollarSign,
  Calendar,
  User,
  Package,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import { purchaseService } from '../services/purchase.service';

const EMPTY_FORM = {
  supplier_id: '',
  order_date: new Date().toISOString().split('T')[0],
  expected_delivery_date: '',
  status: 'draft',
  items: [],
  notes: '',
  shipping_address: '',
  payment_terms: '',
};

export default function PurchaseOrders() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newItem, setNewItem] = useState({ product_id: '', quantity: 1, unit_price: 0 });

  const queryClient = useQueryClient();

  // ✅ Perbaikan 1: Ganti purchaseOrderService dengan purchaseService
  const { data: orders, isLoading } = useQuery({
    queryKey: ['purchaseOrders', searchTerm, filterStatus],
    queryFn: () => purchaseService.getPurchaseOrders({ 
      search: searchTerm, 
      status: filterStatus 
    })
  });

  // ✅ Perbaikan 2: Ganti purchaseOrderService dengan purchaseService
  const { data: suppliers } = useQuery({
    queryKey: ['suppliers'],
    queryFn: () => purchaseService.getSuppliers()
  });

  // ✅ Perbaikan 3: Ganti purchaseOrderService dengan purchaseService
  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => purchaseService.getProducts()
  });

  // ✅ Perbaikan 4: Ganti purchaseOrderService dengan purchaseService
  const createMutation = useMutation({
    mutationFn: purchaseService.createPurchaseOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      toast.success('Purchase order created successfully');
      setShowCreateModal(false);
      setForm(EMPTY_FORM);
      setNewItem({ product_id: '', quantity: 1, unit_price: 0 });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to create purchase order');
    }
  });

  // ✅ Perbaikan 5: Ganti purchaseOrderService dengan purchaseService
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => purchaseService.updatePurchaseOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      toast.success('Purchase order status updated');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to update status');
    }
  });

 
  const deleteMutation = useMutation({
    mutationFn: purchaseService.deletePurchaseOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      toast.success('Purchase order deleted successfully');
      setShowDeleteModal(false);
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to delete purchase order');
    }
  });

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddItem = () => {
    if (!newItem.product_id) {
      toast.error('Please select a product');
      return;
    }
    if (newItem.quantity <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }
    if (newItem.unit_price < 0) {
      toast.error('Unit price cannot be negative');
      return;
    }

    const product = products?.data?.find(p => p.id === newItem.product_id);
    setForm(prev => ({
      ...prev,
      items: [...prev.items, {
        ...newItem,
        product_name: product?.name || '',
        total_price: newItem.quantity * newItem.unit_price
      }]
    }));
    setNewItem({ product_id: '', quantity: 1, unit_price: 0 });
  };

  const handleRemoveItem = (index) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = () => {
    if (!form.supplier_id) {
      toast.error('Please select a supplier');
      return;
    }
    if (!form.order_date) {
      toast.error('Please select order date');
      return;
    }
    if (form.items.length === 0) {
      toast.error('Please add at least one item');
      return;
    }
    createMutation.mutate(form);
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-700',
      submitted: 'bg-blue-100 text-blue-700',
      approved: 'bg-green-100 text-green-700',
      received: 'bg-purple-100 text-purple-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return colors[status] || colors.draft;
  };

  const columns = [
    { header: 'PO Number', accessor: 'po_number' },
    { 
      header: 'Supplier', 
      accessor: 'supplier_name' 
    },
    { 
      header: 'Order Date', 
      accessor: 'order_date' 
    },
    { 
      header: 'Total Amount', 
      render: (row) => `$${parseFloat(row.total_amount || 0).toLocaleString()}` 
    },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(row.status)}`}>
          {row.status?.toUpperCase()}
        </span>
      )
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedOrder(row);
              setShowDetailModal(true);
            }}
            className="text-blue-600 hover:text-blue-900"
            title="View"
          >
            <Eye className="w-4 h-4" />
          </button>
          {row.status === 'draft' && (
            <>
              <button
                onClick={() => updateStatusMutation.mutate({ id: row.id, status: 'submitted' })}
                className="text-green-600 hover:text-green-900"
                title="Submit"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setSelectedOrder(row);
                  setShowDeleteModal(true);
                }}
                className="text-red-600 hover:text-red-900"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
          {row.status === 'submitted' && (
            <button
              onClick={() => updateStatusMutation.mutate({ id: row.id, status: 'approved' })}
              className="text-blue-600 hover:text-blue-900"
              title="Approve"
            >
              <CheckCircle className="w-4 h-4" />
            </button>
          )}
          {row.status === 'approved' && (
            <button
              onClick={() => updateStatusMutation.mutate({ id: row.id, status: 'received' })}
              className="text-purple-600 hover:text-purple-900"
              title="Mark as Received"
            >
              <Package className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <Pageholder
          title="Purchase Orders"
          subtitle="Manage and track purchase orders"
          icon={<ShoppingCart />}
          color="blue"
          actions={
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => {
                setForm(EMPTY_FORM);
                setNewItem({ product_id: '', quantity: 1, unit_price: 0 });
                setShowCreateModal(true);
              }}
            >
              <Plus className="w-4 h-4" /> Create PO
            </button>
          }
        />

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SearchBar 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Search PO number or supplier..." 
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="received">Received</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <div className="flex gap-2">
              <button className="btn-secondary flex items-center gap-2">
                <Printer className="w-4 h-4" /> Print
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <Download className="w-4 h-4" /> Export
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <DataTable 
          columns={columns} 
          data={orders?.data || []} 
          isLoading={isLoading} 
        />

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create Purchase Order"
        >
          <div className="space-y-4">
            {/* Supplier Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Supplier *</label>
              <select
                value={form.supplier_id}
                onChange={(e) => handleFormChange('supplier_id', e.target.value)}
                className="input w-full"
              >
                <option value="">Select Supplier</option>
                {suppliers?.data?.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Order Date *</label>
                <input
                  type="date"
                  value={form.order_date}
                  onChange={(e) => handleFormChange('order_date', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Expected Delivery</label>
                <input
                  type="date"
                  value={form.expected_delivery_date}
                  onChange={(e) => handleFormChange('expected_delivery_date', e.target.value)}
                  className="input w-full"
                />
              </div>
            </div>

            {/* Items */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Items *</label>
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  <select
                    value={newItem.product_id}
                    onChange={(e) => setNewItem({ ...newItem, product_id: e.target.value })}
                    className="input col-span-2"
                  >
                    <option value="">Select Product</option>
                    {products?.data?.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Qty"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newItem.unit_price}
                    onChange={(e) => setNewItem({ ...newItem, unit_price: parseFloat(e.target.value) || 0 })}
                    className="input"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="btn-secondary text-sm"
                >
                  Add Item
                </button>
              </div>

              {/* Items List */}
              {form.items.length > 0 && (
                <div className="mt-2 border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left">Product</th>
                        <th className="px-3 py-2 text-right">Qty</th>
                        <th className="px-3 py-2 text-right">Price</th>
                        <th className="px-3 py-2 text-right">Total</th>
                        <th className="px-3 py-2 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {form.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-3 py-2">{item.product_name}</td>
                          <td className="px-3 py-2 text-right">{item.quantity}</td>
                          <td className="px-3 py-2 text-right">${item.unit_price}</td>
                          <td className="px-3 py-2 text-right">${item.total_price}</td>
                          <td className="px-3 py-2 text-center">
                            <button
                              onClick={() => handleRemoveItem(index)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 font-medium">
                      <tr>
                        <td colSpan="3" className="px-3 py-2 text-right">Total:</td>
                        <td className="px-3 py-2 text-right">
                          ${form.items.reduce((sum, item) => sum + item.total_price, 0).toLocaleString()}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => handleFormChange('notes', e.target.value)}
                className="input w-full"
                rows="2"
              />
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit} 
                className="btn-primary"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Creating...' : 'Create PO'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedOrder(null);
          }}
          title="Purchase Order Details"
        >
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">PO Number</p>
                  <p className="font-medium">{selectedOrder.po_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Supplier</p>
                  <p className="font-medium">{selectedOrder.supplier_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-medium">{selectedOrder.order_date}</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Items</h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left">Product</th>
                        <th className="px-3 py-2 text-right">Qty</th>
                        <th className="px-3 py-2 text-right">Price</th>
                        <th className="px-3 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items?.map((item, index) => (
                        <tr key={index}>
                          <td className="px-3 py-2">{item.product_name}</td>
                          <td className="px-3 py-2 text-right">{item.quantity}</td>
                          <td className="px-3 py-2 text-right">${item.unit_price}</td>
                          <td className="px-3 py-2 text-right">${item.total_price}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 font-medium">
                      <tr>
                        <td colSpan="3" className="px-3 py-2 text-right">Total:</td>
                        <td className="px-3 py-2 text-right">
                          ${selectedOrder.total_amount?.toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notes</p>
                  <p className="text-sm">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedOrder(null);
          }}
          title="Delete Purchase Order"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete purchase order <strong>{selectedOrder?.po_number}</strong>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedOrder(null);
                }} 
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteMutation.mutate(selectedOrder?.id)} 
                className="btn-danger"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
}