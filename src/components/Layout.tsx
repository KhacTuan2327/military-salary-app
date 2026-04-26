import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Calculator, 
  Settings, 
  LogOut, 
  LayoutDashboard, 
  ShieldAlert,
  Coins
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar: React.FC = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Bảng điều khiển', path: '/' },
    { icon: Users, label: 'Quản lý quân nhân', path: '/personnel' },
    { icon: Calculator, label: 'Tính lương tháng', path: '/salary' },
    { icon: Coins, label: 'Quản lý phụ cấp', path: '/allowances' },
    { icon: ShieldAlert, label: 'Cấu hình thuế', path: '/tax' },
    { icon: Settings, label: 'Cấu hình chung', path: '/settings' },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 min-h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-xl font-bold text-blue-700 flex items-center gap-2">
          <Calculator size={24} />
          <span>MIL-SALARY</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-blue-50 text-blue-700 font-medium' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
        >
          <LogOut size={20} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
