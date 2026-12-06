import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Inventory from './pages/Inventory';
import Login from './pages/Login';
import PurchaseOrders from './pages/PurchaseOrders';
import Report from './pages/Report';
import Setting from './pages/Setting';
import Warehouse from './pages/Warehouse';
import Waste from './pages/WasteManajemen';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/purchase" element={<PurchaseOrders />} />
      <Route path="/inventory" element={<Inventory />} />
      <Route path="/login" element={<Login />} />
      <Route path="/setting" element={<Setting />} />
      <Route path="/warehouses" element={<Warehouse />} />
      <Route path="/waste" element={<Waste />} />
      <Route path="/report" element={<Report />} />
    </Routes>
  );
};

export default App;