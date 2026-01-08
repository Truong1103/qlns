
import React, { useRef } from 'react';
import { LogOut, Bell, User as UserIcon, Menu, Download, Upload } from 'lucide-react';
import { User, Role } from '../types';
import { getDB, exportDB, importDB, saveDB } from '../storage';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onNavigate: (page: any) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onNavigate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const db = getDB();
    exportDB(db);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const db = await importDB(file);
      await saveDB(db);
      alert('Import dữ liệu thành công! Vui lòng tải lại trang để xem thay đổi.');
      window.location.reload();
    } catch (error) {
      alert('Lỗi khi import: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shrink-0 z-10">
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
          <Menu size={20} />
        </button>
        <div className="hidden md:block">
          <h2 className="text-lg font-semibold text-gray-800">Xin chào, {user.fullName}</h2>
          <p className="text-xs text-gray-500">{user.role === Role.MANAGER ? 'Quản lý hệ thống' : 'Nhân viên'}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {user.role === Role.MANAGER && (
          <>
            <button 
              onClick={handleExport}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              title="Xuất dữ liệu ra file JSON"
            >
              <Download size={18} />
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              title="Nhập dữ liệu từ file JSON"
            >
              <Upload size={18} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <div className="h-8 w-px bg-gray-200 mx-2"></div>
          </>
        )}
        
        <button 
          onClick={() => onNavigate('notifications')}
          className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative transition-colors"
        >
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        
        <div className="h-8 w-px bg-gray-200 mx-2"></div>
        
        <button 
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 p-1 pr-3 hover:bg-gray-50 rounded-full transition-colors group"
        >
          {user.avatar ? (
            <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full border border-indigo-100 object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
              <UserIcon size={18} />
            </div>
          )}
          <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600 hidden sm:block">{user.fullName}</span>
        </button>

        <button 
          onClick={onLogout}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
          title="Đăng xuất"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
