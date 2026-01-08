
import React, { useState } from 'react';
import { User, Role } from '../types';
import { getDB } from '../storage';
import { Lock, User as UserIcon, LogIn, ChevronRight } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  onSwitchToRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onSwitchToRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const db = getDB();
    const user = db.users.find(u => u.username === username && u.password === password);
    
    if (user) {
      onLogin(user);
    } else {
      setError('Tên đăng nhập hoặc mật khẩu không đúng');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-indigo-100">
          <div className="p-8 pb-0 flex flex-col items-center">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
              <span className="text-white font-bold text-3xl">H</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">HRM Pro</h2>
            <p className="text-gray-500 mt-2 text-center">Quản lý nhân sự chuyên nghiệp và hiệu quả</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm text-center">
                {error}
              </div>
            )}
            
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block ml-1">Tên đăng nhập</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <UserIcon size={18} />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="Nhập tên đăng nhập"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block ml-1">Mật khẩu</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="Nhập mật khẩu"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-gray-600">
                <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" />
                <span>Ghi nhớ tôi</span>
              </label>
              <a href="#" className="text-indigo-600 hover:underline font-medium">Quên mật khẩu?</a>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              Đăng nhập <LogIn size={20} />
            </button>
          </form>

          <div className="p-8 bg-gray-50 border-t border-gray-100 text-center">
            <p className="text-gray-600 text-sm">
              Bạn là nhân viên mới?{' '}
              <button 
                onClick={onSwitchToRegister}
                className="text-indigo-600 font-bold hover:underline"
              >
                Đăng ký ngay
              </button>
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 text-xs text-gray-400 text-center">
          <div className="bg-white/50 p-2 rounded-lg">Manager: admin / admin123</div>
          <div className="bg-white/50 p-2 rounded-lg">© 2024 HRM Pro System</div>
        </div>
      </div>
    </div>
  );
};

export default Login;
