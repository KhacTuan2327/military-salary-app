import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import PersonnelPage from './pages/PersonnelPage';
import SalaryPage from './pages/SalaryPage';
import AllowancesPage from './pages/AllowancesPage';

// Simple placeholder for other pages for now
const Dashboard = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-3 gap-6">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white shadow-xl">
        <h2 className="text-lg font-medium opacity-80 mb-2">Xin chào cán bộ,</h2>
        <h1 className="text-3xl font-bold mb-6">Hệ thống quản lý lương Quân đội</h1>
        <div className="flex gap-4">
          <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md">
            <div className="text-xs opacity-80 uppercase font-bold tracking-widest mb-1">Quy định</div>
            <div className="text-xl font-bold">Nghị định 73</div>
          </div>
          <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md">
            <div className="text-xs opacity-80 uppercase font-bold tracking-widest mb-1">Lương cơ sở</div>
            <div className="text-xl font-bold">2.340.000đ</div>
          </div>
        </div>
      </div>
      <div className="bg-white p-8 rounded-3xl border border-slate-200 flex flex-col justify-center">
        <div className="text-slate-400 font-bold uppercase text-xs tracking-widest mb-2">Thao tác nhanh</div>
        <div className="space-y-3">
          <a href="/salary" className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all">
            <span className="font-semibold text-slate-700">Chạy bảng lương tháng</span>
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">→</div>
          </a>
          <a href="/personnel" className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all">
            <span className="font-semibold text-slate-700">Thêm quân nhân mới</span>
            <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">+</div>
          </a>
        </div>
      </div>
      <div className="bg-slate-900 p-8 rounded-3xl text-white">
        <div className="text-slate-500 font-bold uppercase text-xs tracking-widest mb-4">Trạng thái hệ thống</div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Cơ sở dữ liệu Supabase</span>
            <span className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#22c55e]"></span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Đã kết nối máy chủ</span>
            <span className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#22c55e]"></span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Bảo mật xác thực</span>
            <span className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6]"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const TaxPage = () => <div className="text-2xl font-bold">Cấu hình thuế</div>;
const SettingsPage = () => <div className="text-2xl font-bold">Cấu hình chung</div>;

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-slate-500 font-medium animate-pulse">Đang kết nối hệ thống...</span>
    </div>
  );
  
  if (!user) return <Navigate to="/login" replace />;

  return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/personnel" element={<ProtectedRoute><PersonnelPage /></ProtectedRoute>} />
          <Route path="/salary" element={<ProtectedRoute><SalaryPage /></ProtectedRoute>} />
          <Route path="/allowances" element={<ProtectedRoute><AllowancesPage /></ProtectedRoute>} />
          <Route path="/tax" element={<ProtectedRoute><TaxPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
