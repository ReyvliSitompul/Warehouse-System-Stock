// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import { 
  Package, 
  ShoppingCart, 
  Warehouse, 
  AlertTriangle,
  TrendingUp,
  Box,
  Store,
  Activity
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

// Komponen Stat Card
const StatCard = ({ title, value, icon: Icon, color = 'blue', subtitle }) => {
  const colors = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    red: 'bg-red-50 border-red-200 text-red-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
  };
  
  return (
    <div className={`p-4 rounded-lg border ${colors[color] || colors.blue}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="p-2 rounded-lg bg-white/50">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  // ✅ Gunakan useQuery untuk mengambil data dari service
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getDashboardStats(),
  });

  // Jika loading
  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading dashboard...</span>
        </div>
      </Layout>
    );
  }

  // Jika error
  if (error) {
    return (
      <Layout>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-red-800 font-medium">Error Loading Dashboard</h2>
          <p className="text-red-600">{error.message}</p>
        </div>
      </Layout>
    );
  }

  // Extract data
  const stats = dashboardData?.data || {};
  const chartData = dashboardData?.chartData || {};
  const activities = dashboardData?.recentActivities || [];

  return (
    <Layout>
      <div className="space-y-6">
        {/* ✅ Pageholder - Hanya SATU */}
        <Pageholder
          title="Dashboard"
          subtitle="Overview of your warehouse operations"
          icon={<Activity />}
          color="blue"
        />

        {/* Stats Cards - Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Total Products" 
            value={stats.total_products || 0} 
            icon={Box}
            color="blue"
          />
          <StatCard 
            title="Categories" 
            value={stats.total_categories || 0} 
            icon={Store}
            color="green"
          />
          <StatCard 
            title="Suppliers" 
            value={stats.total_suppliers || 0} 
            icon={ShoppingCart}
            color="purple"
          />
          <StatCard 
            title="Warehouses" 
            value={stats.total_warehouses || 0} 
            icon={Warehouse}
            color="yellow"
          />
        </div>

        {/* Stats Cards - Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCard 
            title="Total Stock Value" 
            value={`Rp ${(stats.total_stock_value || 0).toLocaleString()}`} 
            icon={TrendingUp}
            color="green"
          />
          <StatCard 
            title="Low Stock Items" 
            value={stats.low_stock_items || 0} 
            icon={AlertTriangle}
            color="red"
            subtitle="Items below minimum stock"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stock Movement Chart */}
          {chartData.movementData && chartData.movementData.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock Movement (7 Days)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.movementData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="inbound" stroke="#10B981" name="Inbound" strokeWidth={2} />
                  <Line type="monotone" dataKey="outbound" stroke="#EF4444" name="Outbound" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category Distribution */}
          {chartData.categoryDistribution && chartData.categoryDistribution.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock by Category</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData.categoryDistribution}
                    dataKey="value"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ category, percent }) =>
                      `${category} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {chartData.categoryDistribution.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Activities */}
        {activities.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activities</h2>
            <div className="divide-y divide-gray-100">
              {activities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="py-3 flex items-start gap-3">
                  <div className={`p-1.5 rounded-full text-xs font-medium ${
                    activity.action === 'CREATE' ? 'bg-green-100 text-green-700' :
                    activity.action === 'UPDATE' ? 'bg-blue-100 text-blue-700' :
                    activity.action === 'APPROVE' ? 'bg-purple-100 text-purple-700' :
                    activity.action === 'REJECT' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {activity.action}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">{activity.user}</span> {activity.description}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.module} • {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        
        {(!stats || Object.keys(stats).length === 0) && (
          <div className="card flex flex-col items-center justify-center h-48 text-gray-400">
            <Package className="w-12 h-12 mb-2" />
            <p className="text-lg">No data available</p>
            <p className="text-sm">Start adding products to see dashboard statistics</p>
          </div>
        )}
      </div>
    </Layout>
  );
}