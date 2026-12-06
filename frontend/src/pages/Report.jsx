import { useState } from 'react';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import { useQuery } from '@tanstack/react-query';
import { Download, FileText, FileSpreadsheet, Calendar, BarChart2 } from 'lucide-react';
import { reportService } from '../services/report.service';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function Report() {
  const [reportType, setReportType] = useState('inventory');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isExporting, setIsExporting] = useState(false);

  // ✅ Perbaikan: useQuery dengan object syntax untuk v5
  const { data: inventoryReport, isLoading: loadingInventory } = useQuery({
    queryKey: ['inventoryReport', reportType],
    queryFn: () => reportService.getInventoryReport(),
    enabled: reportType === 'inventory',
  });

  const { data: movementReport, isLoading: loadingMovement } = useQuery({
    queryKey: ['movementReport', dateRange],
    queryFn: () => reportService.getMovementReport(dateRange),
    enabled: reportType === 'movement',
  });

  const { data: purchaseReport, isLoading: loadingPurchase } = useQuery({
    queryKey: ['purchaseReport', dateRange],
    queryFn: () => reportService.getPurchaseReport(dateRange),
    enabled: reportType === 'purchase',
  });

  const isLoading = loadingInventory || loadingMovement || loadingPurchase;

  const handleExport = async (format) => {
    setIsExporting(true);
    try {
      const blob = await reportService.exportReport({ 
        type: reportType, 
        format, 
        dateRange 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${reportType}-report.${format}`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export report');
    } finally {
      setIsExporting(false);
    }
  };

  const reportTabs = [
    { key: 'inventory', label: 'Inventory' },
    { key: 'movement', label: 'Stock Movement' },
    { key: 'purchase', label: 'Purchase' },
  ];

  const activeData =
    reportType === 'inventory'
      ? inventoryReport?.data
      : reportType === 'movement'
      ? movementReport?.data
      : purchaseReport?.data;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Pageholder - hanya satu kali */}
        <Pageholder
          title="Reports"
          subtitle="Analisis data inventaris dan transaksi"
          icon={<BarChart2 />}
          color="indigo"
          actions={
            <div className="flex gap-2">
              <button 
                onClick={() => handleExport('pdf')} 
                disabled={isExporting} 
                className="btn-secondary flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Export PDF
              </button>
              <button 
                onClick={() => handleExport('xlsx')} 
                disabled={isExporting} 
                className="btn-primary flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Export Excel
              </button>
            </div>
          }
        />

        {/* Report Type Tabs */}
        <div className="card">
          <div className="flex gap-1 border-b border-gray-200 mb-4">
            {reportTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setReportType(tab.key)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  reportType === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Date Range Filter (for movement & purchase) */}
          {reportType !== 'inventory' && (
            <div className="flex items-center gap-4 mb-4">
              <Calendar className="w-4 h-4 text-gray-400" />
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">From</label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="input"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">To</label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="input"
                />
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="card flex items-center justify-center h-48">
            <p className="text-gray-500">Loading report data...</p>
          </div>
        )}

        {/* Inventory Report */}
        {reportType === 'inventory' && !isLoading && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card">
                <p className="text-sm text-gray-500">Total SKUs</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inventoryReport?.summary?.total_skus ?? '-'}
                </p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500">Total Stock Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${inventoryReport?.summary?.total_value?.toLocaleString() ?? '-'}
                </p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500">Low Stock Items</p>
                <p className="text-2xl font-bold text-red-600">
                  {inventoryReport?.summary?.low_stock_count ?? '-'}
                </p>
              </div>
            </div>

            {/* Category Distribution Pie Chart */}
            {inventoryReport?.by_category?.length > 0 && (
              <div className="card">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock by Category</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={inventoryReport.by_category}
                      dataKey="value"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ category, percent }) =>
                        `${category} (${(percent * 100).toFixed(0)}%)`
                      }
                    >
                      {inventoryReport.by_category.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Inventory Table */}
            {activeData?.length > 0 && (
              <div className="card overflow-x-auto">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Inventory Details</h2>
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr>
                      {['SKU', 'Product Name', 'Category', 'Qty On Hand', 'Unit Cost', 'Total Value', 'Status'].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {activeData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-mono">{row.sku}</td>
                        <td className="px-3 py-2">{row.product_name}</td>
                        <td className="px-3 py-2">{row.category}</td>
                        <td className="px-3 py-2">{row.quantity}</td>
                        <td className="px-3 py-2">${row.unit_cost?.toLocaleString()}</td>
                        <td className="px-3 py-2">${row.total_value?.toLocaleString()}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                              row.status === 'low_stock'
                                ? 'bg-red-100 text-red-700'
                                : row.status === 'out_of_stock'
                                ? 'bg-gray-100 text-gray-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {row.status?.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Movement Report */}
        {reportType === 'movement' && !isLoading && (
          <div className="space-y-6">
            {movementReport?.chart_data?.length > 0 && (
              <div className="card">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock Movement Over Time</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={movementReport.chart_data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="inbound" stroke="#10B981" name="Inbound" />
                    <Line type="monotone" dataKey="outbound" stroke="#EF4444" name="Outbound" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeData?.length > 0 && (
              <div className="card overflow-x-auto">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Movement Details</h2>
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr>
                      {['Date', 'Product', 'Type', 'Quantity', 'Reference', 'Warehouse'].map((h) => (
                        <th
                          key={h}
                          className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {activeData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-3 py-2">{row.date}</td>
                        <td className="px-3 py-2">{row.product_name}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                              row.type === 'inbound'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="px-3 py-2">{row.quantity}</td>
                        <td className="px-3 py-2 font-mono text-xs">{row.reference}</td>
                        <td className="px-3 py-2">{row.warehouse_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Purchase Report */}
        {reportType === 'purchase' && !isLoading && (
          <div className="space-y-6">
            {purchaseReport?.chart_data?.length > 0 && (
              <div className="card">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Purchase Spending</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={purchaseReport.chart_data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value?.toLocaleString()}`} />
                    <Bar dataKey="total_spent" fill="#3B82F6" name="Total Spent" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeData?.length > 0 && (
              <div className="card overflow-x-auto">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Purchase Order Summary</h2>
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr>
                      {['PO Number', 'Supplier', 'Order Date', 'Total Amount', 'Status'].map((h) => (
                        <th
                          key={h}
                          className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {activeData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-mono">{row.po_number}</td>
                        <td className="px-3 py-2">{row.supplier_name}</td>
                        <td className="px-3 py-2">{row.order_date}</td>
                        <td className="px-3 py-2">${row.total_amount?.toLocaleString()}</td>
                        <td className="px-3 py-2">
                          <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !activeData?.length && (
          <div className="card flex flex-col items-center justify-center h-48 text-gray-400">
            <Download className="w-8 h-8 mb-2" />
            <p>No data available for the selected report.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}