
import { User, Department, Attendance, LeaveRequest, Payroll, Contract, Notification, Role } from './types';
import { supabase } from './supabaseClient';

const DB_KEY = 'HRM_DB_V1';
const JSON_FILE_PATH = '/data.json';

export interface DB {
  users: User[];
  departments: Department[];
  attendances: Attendance[];
  leaveRequests: LeaveRequest[];
  payrolls: Payroll[];
  contracts: Contract[];
  notifications: Notification[];
}

const initialState: DB = {
  users: [
    {
      id: '1',
      username: 'admin',
      password: 'admin123',
      role: Role.MANAGER,
      fullName: 'Quản Trị Viên',
      email: 'admin@hrm.pro',
      phone: '0987654321',
      joinDate: '2023-01-01',
      baseSalary: 20000000,
    }
  ],
  departments: [
    { id: 'd1', name: 'Phòng Nhân sự' },
    { id: 'd2', name: 'Phòng Kỹ thuật' },
    { id: 'd3', name: 'Phòng Kinh doanh' }
  ],
  attendances: [],
  leaveRequests: [],
  payrolls: [],
  contracts: [],
  notifications: [
    {
      id: 'n1',
      title: 'Chào mừng bạn đến với HRM Pro',
      content: 'Hệ thống quản lý nhân sự chính thức đi vào hoạt động.',
      date: new Date().toISOString(),
      isRead: false
    }
  ],
};

// Load dữ liệu từ file JSON trong public folder
export const loadDBFromJSON = async (): Promise<DB | null> => {
  console.warn('loadDBFromJSON is disabled: application uses Supabase now.');
  return null;
};

// Load dữ liệu from Supabase normalized tables (users, departments, ...)
export const loadDBFromSupabase = async (): Promise<DB | null> => {
  try {
    const [
      usersRes,
      departmentsRes,
      attendancesRes,
      leaveRes,
      payrollsRes,
      contractsRes,
      notificationsRes,
    ] = await Promise.all([
      supabase.from('users').select('*'),
      supabase.from('departments').select('*'),
      supabase.from('attendances').select('*'),
      supabase.from('leave_requests').select('*'),
      supabase.from('payrolls').select('*'),
      supabase.from('contracts').select('*'),
      supabase.from('notifications').select('*'),
    ]);

    // Check errors
    const errors = [usersRes, departmentsRes, attendancesRes, leaveRes, payrollsRes, contractsRes, notificationsRes].map(r => (r as any).error).filter(Boolean);
    if (errors.length) {
      console.warn('Supabase read errors:', errors);
      return null;
    }

    const users = (usersRes.data ?? []).map((u: any) => ({
      id: u.id,
      username: u.username,
      password: u.password,
      role: u.role,
      fullName: u.full_name,
      email: u.email,
      phone: u.phone,
      avatar: u.avatar,
      departmentId: u.department_id,
      position: u.position,
      joinDate: u.join_date ? String(u.join_date).slice(0,10) : undefined,
      baseSalary: u.base_salary,
    } as User));

    const departments = (departmentsRes.data ?? []).map((d: any) => ({ id: d.id, name: d.name, managerId: d.manager_id } as Department));

    const attendances = (attendancesRes.data ?? []).map((a: any) => ({ id: a.id, userId: a.user_id, date: a.date ? String(a.date).slice(0,10) : undefined, checkIn: a.check_in, checkOut: a.check_out, status: a.status } as Attendance));

    const leaveRequests = (leaveRes.data ?? []).map((l: any) => ({ id: l.id, userId: l.user_id, startDate: l.start_date ? String(l.start_date).slice(0,10) : undefined, endDate: l.end_date ? String(l.end_date).slice(0,10) : undefined, type: l.type, reason: l.reason, status: l.status, createdAt: l.created_at } as LeaveRequest));

    const payrolls = (payrollsRes.data ?? []).map((p: any) => ({ id: p.id, userId: p.user_id, month: p.month, year: p.year, baseSalary: p.base_salary, allowance: p.allowance, bonus: p.bonus, penalty: p.penalty, total: p.total, status: p.status } as Payroll));

    const contracts = (contractsRes.data ?? []).map((c: any) => ({ id: c.id, userId: c.user_id, type: c.type, startDate: c.start_date ? String(c.start_date).slice(0,10) : undefined, endDate: c.end_date ? String(c.end_date).slice(0,10) : undefined, fileUrl: c.file_url, status: c.status } as Contract));

    const notifications = (notificationsRes.data ?? []).map((n: any) => ({ id: n.id, userId: n.user_id ?? undefined, title: n.title, content: n.content, date: n.date, isRead: n.is_read } as Notification));

    return {
      users,
      departments,
      attendances,
      leaveRequests,
      payrolls,
      contracts,
      notifications,
    } as DB;
  } catch (err) {
    console.warn('Không thể load từ Supabase (tables):', err);
    return null;
  }
};

// Lưu trực tiếp vào file data.json trong public folder
export const saveToJSONFile = async (db: DB): Promise<boolean> => {
  console.warn('saveToJSONFile is disabled: application uses Supabase now.');
  return false;
};

// Lưu vào Supabase (upsert vào table `app_state`)
export const saveToSupabaseTables = async (db: DB): Promise<boolean> => {
  try {
    // Upsert departments
    if (db.departments && db.departments.length > 0) {
      const rows = db.departments.map(d => ({ id: d.id, name: d.name, manager_id: d.managerId }));
      const { error } = await supabase.from('departments').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Upsert users
    if (db.users && db.users.length > 0) {
      const rows = db.users.map(u => ({ id: u.id, username: u.username, password: u.password ?? null, role: u.role, full_name: u.fullName, email: u.email, phone: u.phone, avatar: u.avatar ?? null, department_id: u.departmentId ?? null, position: u.position ?? null, join_date: u.joinDate ?? null, base_salary: u.baseSalary ?? null }));
      const { error } = await supabase.from('users').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Upsert attendances
    if (db.attendances && db.attendances.length > 0) {
      const rows = db.attendances.map(a => ({ id: a.id, user_id: a.userId, date: a.date ?? null, check_in: a.checkIn ?? null, check_out: a.checkOut ?? null, status: a.status }));
      const { error } = await supabase.from('attendances').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Upsert leave requests
    if (db.leaveRequests && db.leaveRequests.length > 0) {
      const rows = db.leaveRequests.map(l => ({ id: l.id, user_id: l.userId, start_date: l.startDate ?? null, end_date: l.endDate ?? null, type: l.type, reason: l.reason, status: l.status, created_at: l.createdAt ?? null }));
      const { error } = await supabase.from('leave_requests').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Upsert payrolls
    if (db.payrolls && db.payrolls.length > 0) {
      const rows = db.payrolls.map(p => ({ id: p.id, user_id: p.userId, month: p.month, year: p.year, base_salary: p.baseSalary, allowance: p.allowance, bonus: p.bonus, penalty: p.penalty, total: p.total, status: p.status }));
      const { error } = await supabase.from('payrolls').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Upsert contracts
    if (db.contracts && db.contracts.length > 0) {
      const rows = db.contracts.map(c => ({ id: c.id, user_id: c.userId, type: c.type, start_date: c.startDate ?? null, end_date: c.endDate ?? null, file_url: c.fileUrl ?? null, status: c.status }));
      const { error } = await supabase.from('contracts').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Upsert notifications
    if (db.notifications && db.notifications.length > 0) {
      const rows = db.notifications.map(n => ({ id: n.id, user_id: n.userId ?? null, title: n.title, content: n.content, date: n.date ?? null, is_read: n.isRead }));
      const { error } = await supabase.from('notifications').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    return true;
  } catch (err) {
    console.warn('Không thể lưu vào Supabase (tables):', err);
    return false;
  }
};

// Tự động download file JSON khi không thể lưu trực tiếp (fallback)
export const downloadJSON = (db: DB) => {
  const dataStr = JSON.stringify(db, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'data.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Export dữ liệu ra file JSON (download)
export const exportDB = (db: DB) => {
  downloadJSON(db);
};

// Import dữ liệu từ file JSON
export const importDB = async (file: File): Promise<DB> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as DB;
        resolve(data);
      } catch (error) {
        reject(new Error('File JSON không hợp lệ'));
      }
    };
    reader.onerror = () => reject(new Error('Không thể đọc file'));
    reader.readAsText(file);
  });
};

export const getDB = (): DB => {
  const data = localStorage.getItem(DB_KEY);
  if (!data) {
    localStorage.setItem(DB_KEY, JSON.stringify(initialState));
    return initialState;
  }
  return JSON.parse(data);
};

export const saveDB = async (db: DB) => {
  // Lưu vào localStorage (cache)
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  
  // Ưu tiên lưu vào Supabase; nếu thất bại thì thử lưu file JSON (dev fallback)
  const ok = await saveToSupabaseTables(db);
  if (!ok) {
    await saveToJSONFile(db);
  }
};

// Seed initial data helper - thử load từ file JSON nếu localStorage trống
export const seedDB = async () => {
  const cachedData = localStorage.getItem(DB_KEY);
  if (!cachedData) {
    // Thử load từ Supabase, sau đó file JSON, sau đó initialState
    const supabaseData = await loadDBFromSupabase();
    if (supabaseData) {
      localStorage.setItem(DB_KEY, JSON.stringify(supabaseData));
      return;
    }

    const jsonData = await loadDBFromJSON();
    if (jsonData) {
      localStorage.setItem(DB_KEY, JSON.stringify(jsonData));
      return;
    }

    localStorage.setItem(DB_KEY, JSON.stringify(initialState));
  }
};
