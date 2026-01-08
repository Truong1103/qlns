
import React, { useState } from 'react';
import { User, Role, LeaveRequest, LeaveStatus } from '../types';
import { getDB, saveDB } from '../storage';
import { Calendar, Plus, Check, X, FileQuestion, Filter } from 'lucide-react';

interface LeaveRequestsProps {
  user: User;
}

const LeaveRequestsPage: React.FC<LeaveRequestsProps> = ({ user }) => {
  const [db, setDb] = useState(getDB());
  const [showModal, setShowModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    type: 'Nghỉ phép năm',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const isManager = user.role === Role.MANAGER;

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const req: LeaveRequest = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      ...newRequest,
      status: LeaveStatus.PENDING,
      createdAt: new Date().toISOString()
    };

    const newDb = { ...db, leaveRequests: [req, ...db.leaveRequests] };
    setDb(newDb);
    await saveDB(newDb);
    setShowModal(false);
    setNewRequest({ type: 'Nghỉ phép năm', startDate: '', endDate: '', reason: '' });
  };

  const handleUpdateStatus = async (id: string, status: LeaveStatus) => {
    const newDb = {
      ...db,
      leaveRequests: db.leaveRequests.map(r => r.id === id ? { ...r, status } : r)
    };
    setDb(newDb);
    await saveDB(newDb);
  };

  const filteredRequests = isManager 
    ? db.leaveRequests 
    : db.leaveRequests.filter(r => r.userId === user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Nghỉ phép</h2>
          <p className="text-gray-500">Quản lý và theo dõi các đơn xin nghỉ phép.</p>
        </div>
        {!isManager && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Plus size={18} /> Gửi đơn mới
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">Danh sách đơn nghỉ</h3>
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Filter size={16} />
            <span>Tất cả đơn</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                {isManager && <th className="px-6 py-4 font-semibold">Nhân viên</th>}
                <th className="px-6 py-4 font-semibold">Loại nghỉ</th>
                <th className="px-6 py-4 font-semibold">Từ ngày</th>
                <th className="px-6 py-4 font-semibold">Đến ngày</th>
                <th className="px-6 py-4 font-semibold">Trạng thái</th>
                {isManager && <th className="px-6 py-4 font-semibold text-right">Hành động</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredRequests.map(req => {
                const employee = db.users.find(u => u.id === req.userId);
                return (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    {isManager && (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                            {employee?.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{employee?.fullName}</p>
                            <p className="text-xs text-gray-500">{employee?.position}</p>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{req.type}</p>
                      <p className="text-xs text-gray-500 line-clamp-1">{req.reason}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{req.startDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{req.endDate}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        req.status === LeaveStatus.APPROVED ? 'bg-green-100 text-green-700' :
                        req.status === LeaveStatus.REJECTED ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {req.status === LeaveStatus.APPROVED ? 'Đã duyệt' : 
                         req.status === LeaveStatus.REJECTED ? 'Từ chối' : 'Chờ duyệt'}
                      </span>
                    </td>
                    {isManager && (
                      <td className="px-6 py-4 text-right">
                        {req.status === LeaveStatus.PENDING && (
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleUpdateStatus(req.id, LeaveStatus.APPROVED)}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Duyệt"
                            >
                              <Check size={18} />
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(req.id, LeaveStatus.REJECTED)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Từ chối"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredRequests.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <FileQuestion size={48} className="mx-auto mb-4 opacity-20" />
              <p>Chưa có đơn nghỉ phép nào được ghi nhận.</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Tạo đơn xin nghỉ</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmitRequest} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Loại nghỉ</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newRequest.type}
                  onChange={e => setNewRequest({...newRequest, type: e.target.value})}
                >
                  <option>Nghỉ phép năm</option>
                  <option>Nghỉ ốm</option>
                  <option>Nghỉ việc riêng</option>
                  <option>Nghỉ thai sản</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Từ ngày</label>
                  <input 
                    type="date" required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newRequest.startDate}
                    onChange={e => setNewRequest({...newRequest, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Đến ngày</label>
                  <input 
                    type="date" required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newRequest.endDate}
                    onChange={e => setNewRequest({...newRequest, endDate: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Lý do nghỉ</label>
                <textarea 
                  required rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Nhập lý do cụ thể..."
                  value={newRequest.reason}
                  onChange={e => setNewRequest({...newRequest, reason: e.target.value})}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-100 mt-4"
              >
                Gửi yêu cầu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveRequestsPage;
