
import React, { useState } from 'react';
import { User, Role } from '../types';
import { getDB } from '../storage';
import { FileText, Download, Calendar, ExternalLink } from 'lucide-react';

interface ContractsProps {
  user: User;
}

const ContractsPage: React.FC<ContractsProps> = ({ user }) => {
  const db = getDB();
  const isManager = user.role === Role.MANAGER;

  const mockContracts = [
    { id: 'c1', userId: '1', type: 'Hợp đồng lao động chính thức', startDate: '2023-01-01', endDate: '2025-01-01', status: 'Active' },
    { id: 'c2', userId: '2', type: 'Hợp đồng thử việc', startDate: '2024-05-15', endDate: '2024-07-15', status: 'Active' },
  ];

  const contracts = isManager 
    ? mockContracts 
    : mockContracts.filter(c => c.userId === user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Hợp đồng lao động</h2>
          <p className="text-gray-500">Quản lý và xem chi tiết các thỏa thuận làm việc.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contracts.map(contract => (
          <div key={contract.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                <FileText size={24} />
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                contract.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {contract.status === 'Active' ? 'Đang hiệu lực' : 'Đã hết hạn'}
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-gray-800 mb-2">{contract.type}</h3>
            
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar size={14} />
                <span>Ngày bắt đầu: {contract.startDate}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar size={14} />
                <span>Ngày kết thúc: {contract.endDate}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors">
                <Download size={16} /> Tải xuống
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors">
                <ExternalLink size={16} /> Xem chi tiết
              </button>
            </div>
          </div>
        ))}

        {contracts.length === 0 && (
          <div className="col-span-full bg-white p-12 rounded-3xl border border-gray-100 text-center text-gray-400">
            <FileText size={48} className="mx-auto mb-4 opacity-20" />
            <p>Không tìm thấy hợp đồng lao động nào.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractsPage;
