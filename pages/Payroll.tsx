
import React, { useState } from 'react';
import { User, Role, Payroll } from '../types';
import { getDB, saveDB } from '../storage';
import { Banknote, Download, Search, CheckCircle2, AlertCircle, Plus, X, User as UserIcon, Calculator } from 'lucide-react';

interface PayrollProps {
  user: User;
}

const PayrollPage: React.FC<PayrollProps> = ({ user }) => {
  const [db, setDb] = useState(getDB());
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    baseSalary: 0,
    allowance: 0,
    bonus: 0,
    penalty: 0,
    status: 'Pending' as 'Paid' | 'Pending'
  });

  const isManager = user.role === Role.MANAGER;
  
  const handleEmployeeSelect = (empId: string) => {
    const emp = db.users.find(u => u.id === empId);
    if (emp) {
      setFormData({
        ...formData,
        userId: empId,
        baseSalary: emp.baseSalary || 0
      });
    }
  };

  const handleSavePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = formData.baseSalary + formData.allowance + formData.bonus - formData.penalty;
    
    const newPayroll: Payroll = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      total: total
    };

    const newDb = { ...db, payrolls: [newPayroll, ...db.payrolls] };
    setDb(newDb);
    await saveDB(newDb);
    setShowModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      baseSalary: 0,
      allowance: 0,
      bonus: 0,
      penalty: 0,
      status: 'Pending'
    });
  };

  const filteredPayrolls = isManager 
    ? db.payrolls 
    : db.payrolls.filter(p => p.userId === user.id);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const employees = db.users.filter(u => u.role === Role.EMPLOYEE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản lý Lương & Thưởng</h2>
          <p className="text-gray-500">Theo dõi, tính toán và quyết toán thu nhập hàng tháng.</p>
        </div>
        {isManager && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Plus size={18} /> Lập bảng lương mới
          </button>
        )}
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Calculator size={18} className="text-indigo-600" />
            Lịch sử quyết toán lương
          </h3>
          <div className="relative hidden sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Tìm kiếm nhanh..."
              className="bg-white border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-xs outline-none focus:ring-1 focus:ring-indigo-500 w-56 shadow-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-bold">
              <tr>
                {isManager && <th className="px-8 py-5">Nhân viên</th>}
                <th className="px-8 py-5">Kỳ lương</th>
                <th className="px-8 py-5">Lương cơ bản</th>
                <th className="px-8 py-5">Phụ cấp & Thưởng</th>
                <th className="px-8 py-5">Thực nhận</th>
                <th className="px-8 py-5">Trạng thái</th>
                <th className="px-8 py-5 text-right">Phiếu lương</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPayrolls.map(pay => {
                const employee = db.users.find(u => u.id === pay.userId);
                return (
                  <tr key={pay.id} className="hover:bg-gray-50/50 transition-colors">
                    {isManager && (
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs">
                            {employee?.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">{employee?.fullName}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{employee?.position}</p>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">Tháng {pay.month}/{pay.year}</span>
                    </td>
                    <td className="px-8 py-5 text-sm text-gray-600 font-medium">
                      {formatCurrency(pay.baseSalary)}
                    </td>
                    <td className="px-8 py-5 text-sm text-emerald-600 font-bold">
                      + {formatCurrency(pay.allowance + pay.bonus - pay.penalty)}
                    </td>
                    <td className="px-8 py-5 text-sm font-extrabold text-indigo-600">
                      {formatCurrency(pay.total)}
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1.5 w-fit uppercase tracking-wider ${
                        pay.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {pay.status === 'Paid' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                        {pay.status === 'Paid' ? 'Đã thanh toán' : 'Chờ xử lý'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow" title="Tải PDF">
                        <Download size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredPayrolls.length === 0 && (
            <div className="p-20 text-center text-gray-400">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Banknote size={40} className="opacity-20" />
              </div>
              <p className="font-bold text-gray-300">Chưa có dữ liệu bảng lương nào được ghi nhận.</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl border border-white/20">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-indigo-600 text-white">
              <div>
                <h3 className="text-2xl font-bold">Tính toán lương nhân viên</h3>
                <p className="text-indigo-100 text-sm mt-1">Hệ thống sẽ tự động tổng hợp mức thu nhập thực nhận.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full text-white transition-all">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSavePayroll} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Chọn Nhân viên</label>
                  <select required className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm"
                    value={formData.userId} onChange={e => handleEmployeeSelect(e.target.value)}>
                    <option value="">-- Chọn nhân sự --</option>
                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.fullName}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Tháng</label>
                    <input type="number" min="1" max="12" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm font-bold"
                      value={formData.month} onChange={e => setFormData({...formData, month: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Năm</label>
                    <input type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm font-bold"
                      value={formData.year} onChange={e => setFormData({...formData, year: Number(e.target.value)})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1">Lương cơ bản (VND)</label>
                  <input required type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm font-bold text-indigo-600"
                    value={formData.baseSalary} onChange={e => setFormData({...formData, baseSalary: Number(e.target.value)})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 text-emerald-600">Phụ cấp (VND)</label>
                  <input required type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm font-bold text-emerald-600"
                    value={formData.allowance} onChange={e => setFormData({...formData, allowance: Number(e.target.value)})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 text-blue-600">Thưởng (VND)</label>
                  <input required type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm font-bold text-blue-600"
                    value={formData.bonus} onChange={e => setFormData({...formData, bonus: Number(e.target.value)})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 text-red-500">Khấu trừ / Phạt (VND)</label>
                  <input required type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm font-bold text-red-500"
                    value={formData.penalty} onChange={e => setFormData({...formData, penalty: Number(e.target.value)})} />
                </div>
              </div>

              <div className="p-8 bg-indigo-50 rounded-[28px] border border-indigo-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Tổng thực nhận dự kiến:</p>
                  <p className="text-3xl font-extrabold text-indigo-700 mt-1">
                    {formatCurrency(formData.baseSalary + formData.allowance + formData.bonus - formData.penalty)}
                  </p>
                </div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
                  <Calculator size={32} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-10 py-4 rounded-2xl font-bold text-gray-400 hover:bg-gray-100 transition-all">Hủy</button>
                <button type="submit" className="px-12 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-2xl shadow-indigo-200 transition-all active:scale-95">
                  Xác nhận & Lưu bảng lương
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollPage;
