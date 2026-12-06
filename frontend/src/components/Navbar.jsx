import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingCart,
  Warehouse,
  Trash2,
  BarChart2,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard',       path: '/',           icon: LayoutDashboard },
  { name: 'Inventory',       path: '/inventory',  icon: Package },
  { name: 'Categories',      path: '/categories', icon: Tag },
  { name: 'Purchase Orders', path: '/purchase',   icon: ShoppingCart },
  { name: 'Warehouses',      path: '/warehouses', icon: Warehouse },
  { name: 'Waste',           path: '/waste',      icon: Trash2 },
  { name: 'Reports',         path: '/report',     icon: BarChart2 },
  { name: 'Settings',        path: '/setting',    icon: Settings },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        relative flex flex-col bg-white border-r border-gray-200 min-h-screen
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-16' : 'w-56'}
      `}
    >
      {/* Logo / Brand */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-100 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
          <Warehouse size={16} className="text-white" />
        </div>
        {!collapsed && (
          <span className="font-semibold text-gray-900 text-sm leading-tight">
            StockFlow<br />
            <span className="text-xs font-normal text-gray-400">Warehouse Pro</span>
          </span>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-2 py-4 flex flex-col gap-1">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            end={path === '/'}
            title={collapsed ? name : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150
              ${collapsed ? 'justify-center' : ''}
              ${isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm hover:shadow-md transition-shadow text-gray-400 hover:text-gray-700"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
};

export default Sidebar;