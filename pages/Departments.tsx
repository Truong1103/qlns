
import React, { useState } from 'react';
import { User, Role, Department } from '../types';
import { getDB, saveDB } from '../storage';
import { Building2, Plus, Users, Search, ChevronRight } from 'lucide-react';

interface DepartmentsProps {
  user: User;
}

const DepartmentsPage: React.FC<DepartmentsProps> = ({ user }) => {
  const [db, setDb] = useState(getDB());
  const [showModal, setShowModal] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  
  const isManager = user.role === Role.MANAGER;

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    const newDept: Department = {
      id: 'd' + Math.random().toString(36).substr(2, 5),
      name: newDeptName
    };
    const newDb = { ...db, departments: [...db.departments, newDept] };
    setDb(newDb);
    await saveDB(newDb);
    setShowModal(false);
    setNewDeptName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Phòng ban</h2>
          <p className="text-gray-500">Cơ cấu tổ chức và phân bổ nhân sự.</p>
        </div>
        {isManager && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Plus size={18} /> Thêm phòng ban
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {db.departments.map(dept => {
          const deptEmployees = db.users.filter(u => u.departmentId === dept.id);
          return (
            <div key={dept.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <Building2 size={24} />
                </div>
                <button className="text-gray-400 group-hover:text-indigo-600 transition-colors">
                  <ChevronRight size={20} />
                </button>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{dept.name}</h3>
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Users size={16} />
                <span>{deptEmployees.length} nhân viên</span>
              </div>
              
              <div className="mt-6 flex -space-x-3 overflow-hidden">
                {deptEmployees.slice(0, 5).map((emp, i) => (
                  <div key={emp.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 border border-gray-100">
                    {emp.fullName.charAt(0)}
                  </div>
                ))}
                {deptEmployees.length > 5 && (
                  <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500 border border-gray-100">
                    +{deptEmployees.length - 5}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Thêm phòng ban mới</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddDept} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Tên phòng ban</label>
                <input 
                  type="text" required
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ví dụ: Phòng Kế toán"
                  value={newDeptName}
                  onChange={e => setNewDeptName(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-100 mt-4"
              >
                Tạo mới
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple X component helper since it was missing
const X: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

export default DepartmentsPage;
