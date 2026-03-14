// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// --- IMPORT CÁC TRANG CHÍNH (PAGES) ---
import MainLayout from './components/layout/MainLayout';
import DashboardEmp from './pos/DashboardEmp';

// --- IMPORT CÁC COMPONENT QUẢN TRỊ (ADMIN) ---
import Product from './Dashboard/Product';
import Category from './Dashboard/Category';
import Inventory from './Dashboard/Inventory';
import EmployeeManagement from './Dashboard/Employee';
import StatisticsReport from './Dashboard/StatisticsReport';
import Order from './Dashboard/Order';
import TableMap from "./components/TableMap";
import Table from './components/Table';
import UserTableViewer from './pos/UserTableViewer';
import ClientPage from './pos/ClientPage';
import StaffPOS from './pos/StaffPOS';
import PaymentModal from './pos/PaymentModal';
import RecipeManagement from './Dashboard/RecipeManagement';
import Dashboard from './Dashboard/Dashboard';
import LoginPage from './components/user/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import User from './Dashboard/User';
import Loginemp from './components/user/Loginemp'; 

function App() {
  return (
    <Routes>
      {/* 1. Trang Login công khai */}
      <Route path="/login" element={<LoginPage />} />
      
      {/* TRANG ĐĂNG NHẬP CHO NHÂN VIÊN VÀO CA */}
      <Route path="/login-staff" element={<Loginemp />} />

      {/* 2. Các trang POS công khai */}
      <Route path="/" element={<DashboardEmp />} />
      <Route path="/client" element={<ClientPage />} />
      <Route path="/client/:tableId" element={<ClientPage />} />
      <Route path="/staff/pos/:tableId" element={<StaffPOS />} />
      <Route path="/table" element={<UserTableViewer />} />
      <Route path="/pay" element={<PaymentModal />} />

      {/* 3. BẢO VỆ CÁC TRANG ADMIN */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Tự động chuyển /admin sang /admin/dashboards */}
        <Route index element={<Navigate to="dashboards" replace />} />

        <Route path="products" element={<Product />} />
        <Route path="dashboards" element={<Dashboard />} />
        <Route path="categorys" element={<Category />} />
        <Route path="inventorys" element={<Inventory />} />
        <Route path="staff" element={<EmployeeManagement />} />
        <Route path="reports" element={<StatisticsReport />} />
        <Route path="orders" element={<Order />} />
        <Route path="tables" element={<TableMap />} />
        <Route path="tablelist" element={<Table />} />
        <Route path="recipe" element={<RecipeManagement />} />

        <Route path="users" element={<User />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;