import { useState } from 'react';
import Layout from '../components/Layout';
import Pageholder from '../components/Pageholder';
import authStore from '../store/authStore';
import { User, Bell, Lock, Palette, Globe, Save, Settings as SettingsIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.services';

export default function Settings() {
  const { user } = authStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    try {
      await authService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'security', name: 'Security', icon: Lock },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'appearance', name: 'Appearance', icon: Palette },
    { id: 'system', name: 'System', icon: Globe },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Pageholder - Hanya sekali */}
        <Pageholder
          title="Settings"
          subtitle="Kelola akun dan preferensi sistem"
          icon={<SettingsIcon />}
          color="gray"
        />

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 card">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">First Name</label>
                    <input 
                      type="text" 
                      value={user?.firstName || ''} 
                      className="input bg-gray-50" 
                      disabled 
                    />
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input 
                      type="text" 
                      value={user?.lastName || ''} 
                      className="input bg-gray-50" 
                      disabled 
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input 
                      type="email" 
                      value={user?.email || ''} 
                      className="input bg-gray-50" 
                      disabled 
                    />
                  </div>
                  <div>
                    <label className="label">Role</label>
                    <input 
                      type="text" 
                      value={user?.role ? user.role.replace('_', ' ').toUpperCase() : ''} 
                      className="input bg-gray-50" 
                      disabled 
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Member since: {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <form onSubmit={handlePasswordChange} className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
                <div>
                  <label className="label">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    className="input"
                    required
                    placeholder="Enter your current password"
                  />
                </div>
                <div>
                  <label className="label">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="input"
                    required
                    placeholder="Minimum 6 characters"
                  />
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="input"
                    required
                    placeholder="Re-enter your new password"
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn-primary flex items-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Changing...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Change Password
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">Notification Preferences</h2>
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <div>
                      <p className="font-medium text-gray-900">Low Stock Alerts</p>
                      <p className="text-sm text-gray-600">Get notified when stock levels are low</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <div>
                      <p className="font-medium text-gray-900">Expiry Alerts</p>
                      <p className="text-sm text-gray-600">Get notified about expiring products</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <div>
                      <p className="font-medium text-gray-900">Purchase Order Approvals</p>
                      <p className="text-sm text-gray-600">Get notified for pending PO approvals</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <div>
                      <p className="font-medium text-gray-900">Waste Management</p>
                      <p className="text-sm text-gray-600">Get notified about waste approvals</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" />
                  </label>
                </div>
                <div className="pt-4">
                  <button className="btn-primary">Save Preferences</button>
                </div>
              </div>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">Appearance Settings</h2>
                <div>
                  <label className="label">Theme</label>
                  <select className="input">
                    <option>Light</option>
                    <option>Dark</option>
                    <option>System Default</option>
                  </select>
                </div>
                <div>
                  <label className="label">Compact Mode</label>
                  <div className="flex items-center gap-3 mt-2">
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm text-gray-600">Reduce padding and margins for denser layout</span>
                  </div>
                </div>
              </div>
            )}

            {/* System Tab */}
            {activeTab === 'system' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">System Information</h2>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-600">Version</span>
                    <span className="font-medium text-gray-900">1.0.0</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-600">Database Status</span>
                    <span className="badge badge-success">Connected</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-600">Last Backup</span>
                    <span className="font-medium text-gray-900">{new Date().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-600">Environment</span>
                    <span className="badge badge-info">Production</span>
                  </div>
                </div>
                <div className="pt-4">
                  <button className="btn-secondary">Export System Logs</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}