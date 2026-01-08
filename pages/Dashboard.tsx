
import React from 'react';
import { User, Role } from '../types';
import { getDB } from '../storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Users, UserCheck, CalendarX, TrendingUp, Clock, AlertCircle } from 'lucide-react';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const db = getDB();
  const isManager = user.role === Role.MANAGER;

  // Statistics for Manager
  const totalEmployees = db.users.filter(u => u.role === Role.EMPLOYEE).length;
  const totalDepartments = db.departments.length;
  const pendingLeaves = db.leaveRequests.filter(r => r.status === 'Pending').length;
  const todayAttendance = db.attendances.filter(a => a.date === new Date().toISOString().split('T')[0]).length;

  const dataDept = db.departments.map(dept => ({
    name: dept.name,
    count: db.users.filter(u => u.departmentId === dept.id).length
  }));

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  // Stats for Employee
  const myAttendances = db.attendances.filter(a => a.userId === user.id);
  const myLeaves = db.leaveRequests.filter(r => r.userId === user.id);
  const myPendingLeaves = myLeaves.filter(r => r.status === 'Pending').length;
  const onTimeCount = myAttendances.filter(a => a.status === 'OnTime').length;

  if (isManager) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard title="Tổng nhân sự" value={totalEmployees} icon={Users} color="indigo" />
          <StatCard title="Phòng ban" value={totalDepartments} icon={TrendingUp} color="emerald" />
          <StatCard title="Đơn chờ duyệt" value={pendingLeaves} icon={CalendarX} color="amber" />
          <StatCard title="Có mặt hôm nay" value={todayAttendance} icon={UserCheck} color="blue" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Phân bổ nhân sự theo phòng ban</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataDept}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                  <YAxis axisLine={false} tickLine={false} fontSize={12} />
                  <Tooltip cursor={{ fill: '#F9FAFB' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {dataDept.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Hoạt động gần đây</h3>
            <div className="space-y-4">
              {db.notifications.slice(0, 5).map((noti, i) => (
                <div key={noti.id} className="flex gap-4 items-start pb-4 border-b border-gray-50 last:border-0">
                  <div className={`p-2 rounded-lg ${i % 2 === 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    <AlertCircle size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{noti.title}</p>
                    <p className="text-xs text-gray-500">{new Date(noti.date).toLocaleDateString('vi-VN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-indigo-600 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl md:text-3xl font-bold">Chào mừng trở lại, {user.fullName}!</h2>
          <p className="mt-2 opacity-90 text-sm md:text-base">Chúc bạn một ngày làm việc tràn đầy năng lượng và hiệu quả.</p>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-20 hidden md:block">
          <Clock size={120} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard title="Ngày công" value={onTimeCount} icon={Clock} color="indigo" />
        <StatCard title="Đơn nghỉ chờ duyệt" value={myPendingLeaves} icon={CalendarX} color="amber" />
        <StatCard title="Số đơn nghỉ tổng" value={myLeaves.length} icon={AlertCircle} color="emerald" />
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Nhắc nhở công việc</h3>
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-4 items-center">
          <div className="w-12 h-12 bg-amber-200 rounded-full flex items-center justify-center text-amber-700">
            <CalendarX size={24} />
          </div>
          <div>
            <p className="font-bold text-amber-800">Check-in hàng ngày</p>
            <p className="text-sm text-amber-700">Đừng quên chấm công đầy đủ để đảm bảo quyền lợi về lương bổng nhé!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: any;
  color: 'indigo' | 'emerald' | 'amber' | 'blue' | 'red';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    red: 'bg-red-50 text-red-600 border-red-100',
  };

  return (
    <div className={`p-6 rounded-2xl border bg-white shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]`}>
      <div className={`p-4 rounded-xl ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
};

export default Dashboard;
