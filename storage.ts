
import { User, Department, Attendance, LeaveRequest, Payroll, Contract, Notification, Role } from './types';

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
  try {
    const response = await fetch(JSON_FILE_PATH);
    if (response.ok) {
      const data = await response.json();
      return data as DB;
    }
  } catch (error) {
    console.warn('Không thể load từ file JSON, sử dụng localStorage:', error);
  }
  return null;
};

// Lưu trực tiếp vào file data.json trong public folder
export const saveToJSONFile = async (db: DB): Promise<boolean> => {
  try {
    const response = await fetch('/api/save-json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(db),
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('Đã lưu vào data.json:', result.message);
      return true;
    } else {
      console.warn('Không thể lưu vào data.json (có thể đang ở production mode)');
      return false;
    }
  } catch (error) {
    // Trong production hoặc khi không có dev server, fallback về download
    console.warn('Không thể lưu vào file, sẽ download thay thế:', error);
    downloadJSON(db);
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
  
  // Lưu trực tiếp vào file data.json trong public folder
  await saveToJSONFile(db);
};

// Seed initial data helper - thử load từ file JSON nếu localStorage trống
export const seedDB = async () => {
  const cachedData = localStorage.getItem(DB_KEY);
  if (!cachedData) {
    // Thử load từ file JSON trong public folder
    const jsonData = await loadDBFromJSON();
    if (jsonData) {
      localStorage.setItem(DB_KEY, JSON.stringify(jsonData));
    } else {
      localStorage.setItem(DB_KEY, JSON.stringify(initialState));
    }
  }
};
