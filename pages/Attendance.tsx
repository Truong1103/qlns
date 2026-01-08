
import React, { useState, useEffect } from 'react';
import { User, Role, Attendance, AttendanceStatus } from '../types';
import { getDB, saveDB } from '../storage';
import { Clock, CheckCircle2, XCircle, LogIn, LogOut, Calendar } from 'lucide-react';

interface AttendanceProps {
  user: User;
}

const AttendancePage: React.FC<AttendanceProps> = ({ user }) => {
  const [db, setDb] = useState(getDB());
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const isManager = user.role === Role.MANAGER;
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const myTodayAttendance = db.attendances.find(a => a.userId === user.id && a.date === today);

  const handleCheckIn = async () => {
    const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const hour = new Date().getHours();
    const status = hour > 8 ? AttendanceStatus.LATE : AttendanceStatus.ON_TIME;
    
    const newAttendance: Attendance = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      date: today,
      checkIn: time,
      status: status
    };

    const newDb = { ...db, attendances: [...db.attendances, newAttendance] };
    setDb(newDb);
    await saveDB(newDb);
  };

  const handleCheckOut = async () => {
    if (!myTodayAttendance) return;
    const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    
    const newDb = {
      ...db,
      attendances: db.attendances.map(a => 
        (a.userId === user.id && a.date === today) ? { ...a, checkOut: time } : a
      )
    };
    setDb(newDb);
    await saveDB(newDb);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản lý Chấm công</h2>
          <p className="text-gray-500">Ghi nhận và theo dõi thời gian làm việc hàng ngày.</p>
        </div>
        {!isManager && (
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <Clock className="text-indigo-600" />
            <span className="text-xl font-mono font-bold text-gray-800">
              {currentTime.toLocaleTimeString('vi-VN')}
            </span>
          </div>
        )}
      </div>

      {!isManager ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Chấm công hôm nay</h3>
              <div className="flex flex-col gap-4">
                <button
                  disabled={!!myTodayAttendance?.checkIn}
                  onClick={handleCheckIn}
                  className={`flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold transition-all ${
                    myTodayAttendance?.checkIn 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
                  }`}
                >
                  <LogIn size={20} />
                  {myTodayAttendance?.checkIn ? `Đã vào lúc: ${myTodayAttendance.checkIn}` : 'Check-in'}
                </button>

                <button
                  disabled={!myTodayAttendance?.checkIn || !!myTodayAttendance?.checkOut}
                  onClick={handleCheckOut}
                  className={`flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold transition-all ${
                    !myTodayAttendance?.checkIn || !!myTodayAttendance?.checkOut
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-100'
                  }`}
                >
                  <LogOut size={20} />
                  {myTodayAttendance?.checkOut ? `Đã ra lúc: ${myTodayAttendance.checkOut}` : 'Check-out'}
                </button>
              </div>

              {myTodayAttendance?.status === AttendanceStatus.LATE && (
                <p className="mt-4 text-sm text-red-500 flex items-center justify-center gap-1 font-medium">
                  <XCircle size={16} /> Hôm nay bạn đi trễ
                </p>
              )}
              {myTodayAttendance?.status === AttendanceStatus.ON_TIME && (
                <p className="mt-4 text-sm text-green-600 flex items-center justify-center gap-1 font-medium">
                  <CheckCircle2 size={16} /> Hôm nay đúng giờ
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Lịch sử chấm công</h3>
                <Calendar size={18} className="text-gray-400" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Ngày</th>
                      <th className="px-6 py-4 font-semibold">Giờ vào</th>
                      <th className="px-6 py-4 font-semibold">Giờ ra</th>
                      <th className="px-6 py-4 font-semibold">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {db.attendances.filter(a => a.userId === user.id).sort((a, b) => b.date.localeCompare(a.date)).map(row => (
                      <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{row.date}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 font-mono">{row.checkIn || '--:--'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 font-mono">{row.checkOut || '--:--'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            row.status === AttendanceStatus.ON_TIME ? 'bg-green-100 text-green-700' : 
                            row.status === AttendanceStatus.LATE ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {row.status === AttendanceStatus.ON_TIME ? 'Đúng giờ' : row.status === AttendanceStatus.LATE ? 'Đi muộn' : 'Vắng mặt'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50">
            <h3 className="font-bold text-gray-800">Toàn bộ danh sách chấm công</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Nhân viên</th>
                  <th className="px-6 py-4 font-semibold">Ngày</th>
                  <th className="px-6 py-4 font-semibold">Giờ vào</th>
                  <th className="px-6 py-4 font-semibold">Giờ ra</th>
                  <th className="px-6 py-4 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {db.attendances.sort((a, b) => b.date.localeCompare(a.date)).map(row => {
                  const employee = db.users.find(u => u.id === row.userId);
                  return (
                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">
                            {employee?.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{employee?.fullName}</p>
                            <p className="text-xs text-gray-500">{employee?.position}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{row.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-mono">{row.checkIn || '--:--'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-mono">{row.checkOut || '--:--'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          row.status === AttendanceStatus.ON_TIME ? 'bg-green-100 text-green-700' : 
                          row.status === AttendanceStatus.LATE ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {row.status === AttendanceStatus.ON_TIME ? 'Đúng giờ' : row.status === AttendanceStatus.LATE ? 'Đi muộn' : 'Vắng mặt'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
