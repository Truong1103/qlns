
import React, { useState } from 'react';
import { User, Role } from '../types';
import { getDB, saveDB } from '../storage';
import { UserPlus, Search, Edit2, Trash2, Mail, Phone, X, Building2, Briefcase, Banknote } from 'lucide-react';

const Employees: React.FC = () => {
  const [db, setDb] = useState(getDB());
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    position: '',
    departmentId: '',
    baseSalary: 10000000,
  });

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc muốn xoá nhân viên này?')) {
      const newDb = { ...db, users: db.users.filter(u => u.id !== id) };
      setDb(newDb);
      await saveDB(newDb);
    }
  };

  const handleOpenEdit = (user: User) => {
    setEditMode(user.id);
    setFormData({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      position: user.position || '',
      departmentId: user.departmentId || '',
      baseSalary: user.baseSalary || 10000000,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let newDb;
    if (editMode) {
      newDb = {
        ...db,
        users: db.users.map(u => u.id === editMode ? { ...u, ...formData } : u)
      };
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        role: Role.EMPLOYEE,
        joinDate: new Date().toISOString().split('T')[0],
        ...formData
      };
      newDb = { ...db, users: [...db.users, newUser] };
    }
    
    setDb(newDb);
    await saveDB(newDb);
    setShowModal(false);
    setEditMode(null);
    setFormData({ username: '', fullName: '', email: '', phone: '', position: '', departmentId: '', baseSalary: 10000000 });
  };

  const employees = db.users.filter(u => u.role === Role.EMPLOYEE && 
    (u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     u.email.toLowerCase().includes(searchTerm.toLowerCase())));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản lý Nhân viên</h2>
          <p className="text-gray-500">Cập nhật hồ sơ và gán phòng ban cho nhân sự.</p>
        </div>
        <button 
          onClick={() => { setEditMode(null); setShowModal(true); }}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          <UserPlus size={18} /> Thêm nhân viên
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-gray-800">Danh sách nhân sự ({employees.length})</h3>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm tên hoặc email..."
              className="bg-gray-50 border border-gray-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500 w-full transition-all shadow-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-5 font-bold">Nhân viên</th>
                <th className="px-6 py-5 font-bold">Thông tin liên hệ</th>
                <th className="px-6 py-5 font-bold">Vị trí & Phòng ban</th>
                <th className="px-6 py-5 font-bold">Mức lương cơ bản</th>
                <th className="px-6 py-5 font-bold text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold shadow-sm ring-1 ring-white">
                        {emp.avatar ? <img src={emp.avatar} className="w-full h-full rounded-2xl object-cover" /> : emp.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{emp.fullName}</p>
                        <p className="text-[11px] font-medium text-gray-400">Gia nhập: {new Date(emp.joinDate).toLocaleDateString('vi-VN')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Mail size={14} className="text-indigo-400" /> {emp.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Phone size={14} className="text-emerald-400" /> {emp.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-gray-800">{emp.position || 'Chưa cập nhật'}</span>
                      <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-tighter flex items-center gap-1">
                        <Building2 size={10} />
                        {db.departments.find(d => d.id === emp.departmentId)?.name || 'Phòng chờ'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-mono font-bold text-emerald-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(emp.baseSalary)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => handleOpenEdit(emp)}
                        className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow"
                        title="Chỉnh sửa hồ sơ"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow"
                        title="Xoá nhân viên"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] w-full max-w-2xl overflow-hidden shadow-2xl border border-white/20">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-2xl font-bold text-gray-800">{editMode ? 'Cập nhật nhân sự' : 'Thêm nhân viên mới'}</h3>
                <p className="text-sm text-gray-500">{editMode ? 'Chỉnh sửa các thông tin cơ bản và quyền hạn' : 'Vui lòng điền đầy đủ các thông tin cần thiết'}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-100 rounded-full text-gray-400 hover:text-red-500 transition-all shadow-sm">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Họ và tên</label>
                  <input required type="text" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" placeholder="Nguyễn Văn A" 
                    value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tên đăng nhập</label>
                  <input required type="text" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" placeholder="nvana"
                    value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Email</label>
                  <input required type="email" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" placeholder="email@hrm.pro"
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Số điện thoại</label>
                  <input required type="tel" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" placeholder="0123 456 789"
                    value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 flex items-center gap-1"><Briefcase size={12} /> Chức vụ / Vị trí</label>
                  <input required type="text" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" placeholder="Ví dụ: Backend Developer"
                    value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 flex items-center gap-1"><Building2 size={12} /> Gán Phòng ban</label>
                  <select required className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm appearance-none"
                    value={formData.departmentId} onChange={e => setFormData({...formData, departmentId: e.target.value})}>
                    <option value="">-- Chọn phòng ban --</option>
                    {db.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>

                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 flex items-center gap-1"><Banknote size={12} /> Lương cơ bản (VND)</label>
                  <input required type="number" step="100000" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 px-5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm"
                    value={formData.baseSalary} onChange={e => setFormData({...formData, baseSalary: Number(e.target.value)})} />
                </div>
              </div>

              <div className="mt-10 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-8 py-3.5 rounded-2xl font-bold text-gray-400 hover:bg-gray-100 transition-all">Huỷ bỏ</button>
                <button type="submit" className="px-10 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center gap-2">
                  {editMode ? 'Cập nhật ngay' : 'Thêm mới nhân viên'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
