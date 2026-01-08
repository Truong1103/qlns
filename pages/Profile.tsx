
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { getDB, saveDB } from '../storage';
import { Camera, Mail, Phone, Briefcase, Calendar, Save, Check, User as UserIcon, X, DollarSign, Award, Clock, Edit3 } from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [db, setDb] = useState(getDB());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar || '',
  });
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra loại file
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh hợp lệ (jpg, png, gif, etc.)');
      return;
    }

    // Kiểm tra kích thước file (tối đa 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Kích thước ảnh không được vượt quá 5MB');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setFormData({ ...formData, avatar: base64String });
      setUploading(false);
    };

    reader.onerror = () => {
      alert('Lỗi khi đọc file ảnh');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setFormData({ ...formData, avatar: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = { ...user, ...formData };
    const newDb = {
      ...db,
      users: db.users.map(u => u.id === user.id ? updatedUser : u)
    };
    await saveDB(newDb);
    setDb(newDb);
    onUpdate(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const department = db.departments.find(d => d.id === user.departmentId);
  const totalAttendances = db.attendances.filter(a => a.userId === user.id).length;
  const totalLeaves = db.leaveRequests.filter(l => l.userId === user.id && l.status === 'Approved').length;

  return (
    <div className="max-w-7xl mx-auto pb-12 px-4">
      {/* Header Card với Avatar */}
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden mb-8">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 h-40 relative">
          <div className="absolute bottom-0 left-0 right-0 px-8 pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
              {/* Avatar Section */}
              <div className="relative -mt-12">
                <div className="w-32 h-32 rounded-2xl bg-white p-1.5 shadow-2xl border-4 border-white relative group">
                  {formData.avatar ? (
                    <>
                      <img src={formData.avatar} className="w-full h-full rounded-xl object-cover" alt="Avatar" />
                      <button
                        onClick={handleRemoveAvatar}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-lg shadow-lg text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
                        title="Xóa ảnh"
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-600 font-bold text-4xl">
                      {user.fullName.charAt(0)}
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center z-20">
                      <div className="text-white text-xs font-bold">Đang tải...</div>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-2 -right-2 p-2.5 bg-indigo-600 rounded-xl shadow-lg border-4 border-white text-white hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed z-10"
                  title="Tải ảnh lên"
                >
                  <Camera size={18} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {/* User Info */}
              <div className="flex-1 pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold text-white mb-2">{formData.fullName || user.fullName}</h1>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-semibold border border-white/30">
                        <Briefcase size={14} />
                        {user.position || 'Nhân viên'}
                      </span>
                      {department && (
                        <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-semibold border border-white/30">
                          <Award size={14} />
                          {department.name}
                        </span>
                      )}
                    </div>
                  </div>
                  {saved && (
                    <div className="flex items-center gap-2 text-green-200 text-sm font-bold bg-green-500/30 backdrop-blur-sm px-4 py-2 rounded-full border border-green-400/30">
                      <Check size={16} /> Đã lưu thành công
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Stats & Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Stats Cards */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Award size={20} className="text-indigo-600" />
              Thống kê
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-lg">
                    <Clock size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Số lần chấm công</p>
                    <p className="text-xl font-bold text-gray-800">{totalAttendances}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-600 rounded-lg">
                    <Calendar size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Ngày nghỉ đã dùng</p>
                    <p className="text-xl font-bold text-gray-800">{totalLeaves}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-600 rounded-lg">
                    <DollarSign size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Lương cơ bản</p>
                    <p className="text-xl font-bold text-gray-800">
                      {user.baseSalary.toLocaleString('vi-VN')} đ
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Work Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Briefcase size={20} className="text-indigo-600" />
              Thông tin công việc
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg shrink-0">
                  <Briefcase size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Phòng ban</p>
                  <p className="text-sm font-bold text-gray-800 truncate">
                    {department?.name || 'Chưa gán'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg shrink-0">
                  <Calendar size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Ngày gia nhập</p>
                  <p className="text-sm font-bold text-gray-800">
                    {new Date(user.joinDate).toLocaleDateString('vi-VN', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg shrink-0">
                  <UserIcon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Mã nhân viên</p>
                  <p className="text-sm font-bold text-gray-800 font-mono">
                    #HRM-{user.id.slice(0, 4).toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100 px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-lg">
                    <Edit3 size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">Chỉnh sửa hồ sơ</h3>
                    <p className="text-sm text-gray-500">Cập nhật thông tin cá nhân của bạn</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Body */}
            <div className="p-6 space-y-6">
              {/* Personal Info Section */}
              <div>
                <h4 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">Thông tin cá nhân</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <UserIcon size={14} />
                      Họ và tên
                    </label>
                    <input 
                      required 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                      value={formData.fullName} 
                      onChange={e => setFormData({...formData, fullName: e.target.value})} 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Mail size={14} />
                      Email
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Mail size={16} />
                      </span>
                      <input 
                        required 
                        type="email" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                        value={formData.email} 
                        onChange={e => setFormData({...formData, email: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Phone size={14} />
                      Số điện thoại
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Phone size={16} />
                      </span>
                      <input 
                        required 
                        type="tel" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                        value={formData.phone} 
                        onChange={e => setFormData({...formData, phone: e.target.value})} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Avatar Section */}
              <div className="border-t border-gray-100 pt-6">
                <h4 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">Ảnh đại diện</h4>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <input 
                      type="text" 
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm"
                      placeholder="Nhập URL ảnh hoặc upload từ máy tính" 
                      value={formData.avatar} 
                      onChange={e => setFormData({...formData, avatar: e.target.value})} 
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="px-6 bg-indigo-100 text-indigo-600 rounded-xl hover:bg-indigo-200 transition-all font-semibold disabled:opacity-50 flex items-center gap-2 shrink-0"
                      title="Upload ảnh"
                    >
                      <Camera size={16} />
                      {uploading ? 'Đang tải...' : 'Upload'}
                    </button>
                  </div>
                  {formData.avatar && formData.avatar.startsWith('data:image') && (
                    <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                      <Check size={14} />
                      Đã upload ảnh thành công (Base64)
                    </div>
                  )}
                  {formData.avatar && !formData.avatar.startsWith('data:image') && (
                    <div className="text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                      Đang sử dụng URL ảnh
                    </div>
                  )}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-indigo-100 hover:shadow-xl active:scale-95"
                >
                  <Save size={18} /> Lưu thay đổi
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
