
import React from 'react';
import { User } from '../types';
import { getDB } from '../storage';
import { Bell, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

interface NotificationsProps {
  user: User;
}

const NotificationsPage: React.FC<NotificationsProps> = ({ user }) => {
  const db = getDB();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Thông báo</h2>
          <p className="text-gray-500">Cập nhật tin tức và thông tin mới nhất từ hệ thống.</p>
        </div>
        <button className="text-indigo-600 text-sm font-bold hover:underline">Đánh dấu đã đọc tất cả</button>
      </div>

      <div className="space-y-4">
        {db.notifications.map((noti, i) => (
          <div 
            key={noti.id} 
            className={`bg-white p-5 rounded-2xl border ${noti.isRead ? 'border-gray-100' : 'border-indigo-100 bg-indigo-50/30'} flex gap-4 transition-all hover:shadow-md cursor-pointer`}
          >
            <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
              i % 3 === 0 ? 'bg-blue-50 text-blue-600' : 
              i % 3 === 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
            }`}>
              {i % 3 === 0 ? <Info size={24} /> : i % 3 === 1 ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h4 className={`font-bold ${noti.isRead ? 'text-gray-700' : 'text-indigo-900'}`}>{noti.title}</h4>
                <span className="text-xs text-gray-400 font-medium">{new Date(noti.date).toLocaleDateString('vi-VN')}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{noti.content}</p>
            </div>
            {!noti.isRead && (
              <div className="w-2 h-2 bg-indigo-600 rounded-full mt-2"></div>
            )}
          </div>
        ))}

        {db.notifications.length === 0 && (
          <div className="bg-white p-20 rounded-3xl border border-gray-100 text-center text-gray-400">
            <Bell size={48} className="mx-auto mb-4 opacity-20" />
            <p>Hộp thư thông báo hiện đang trống.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
