
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Clock, 
  CalendarDays, 
  Banknote, 
  FileText, 
  Bell, 
  UserCircle 
} from 'lucide-react';
import { Role } from '../types';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: any) => void;
  role: Role;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate, role }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'employees', label: 'Nhân viên', icon: Users, roles: [Role.MANAGER] },
    { id: 'departments', label: 'Phòng ban', icon: Building2, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'attendance', label: 'Chấm công', icon: Clock, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'leave', label: 'Nghỉ phép', icon: CalendarDays, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'payroll', label: 'Lương bổng', icon: Banknote, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'contracts', label: 'Hợp đồng', icon: FileText, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'notifications', label: 'Thông báo', icon: Bell, roles: [Role.MANAGER, Role.EMPLOYEE] },
    { id: 'profile', label: 'Hồ sơ cá nhân', icon: UserCircle, roles: [Role.MANAGER, Role.EMPLOYEE] },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-xl">H</span>
        </div>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">HRM Pro</h1>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.filter(item => item.roles.includes(role)).map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activePage === item.id 
              ? 'bg-indigo-50 text-indigo-700' 
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-indigo-600 rounded-2xl p-4 text-white text-center">
          <p className="text-xs opacity-80 mb-1">Cần hỗ trợ?</p>
          <p className="text-sm font-semibold">Liên hệ IT: 1900 1234</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
