-- Schema and data migration generated from public/data.json
-- Run in PostgreSQL / Supabase SQL editor

BEGIN;

-- Drop existing tables (if you want to start fresh)
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS contracts;
DROP TABLE IF EXISTS payrolls;
DROP TABLE IF EXISTS leave_requests;
DROP TABLE IF EXISTS attendances;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;

-- Departments
CREATE TABLE departments (
  id text PRIMARY KEY,
  name text NOT NULL,
  manager_id text
);

-- Users
CREATE TABLE users (
  id text PRIMARY KEY,
  username text UNIQUE,
  password text,
  role text,
  full_name text,
  email text,
  phone text,
  avatar text,
  department_id text REFERENCES departments(id),
  position text,
  join_date date,
  base_salary bigint
);

-- Attendances
CREATE TABLE attendances (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id),
  date date,
  check_in text,
  check_out text,
  status text
);

-- Leave requests
CREATE TABLE leave_requests (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id),
  start_date date,
  end_date date,
  type text,
  reason text,
  status text,
  created_at timestamptz
);

-- Payrolls
CREATE TABLE payrolls (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id),
  month int,
  year int,
  base_salary bigint,
  allowance bigint,
  bonus bigint,
  penalty bigint,
  total bigint,
  status text
);

-- Contracts
CREATE TABLE contracts (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id),
  type text,
  start_date date,
  end_date date,
  file_url text,
  status text
);

-- Notifications
CREATE TABLE notifications (
  id text PRIMARY KEY,
  user_id text,
  title text,
  content text,
  date timestamptz,
  is_read boolean
);

-- Insert departments
INSERT INTO departments (id, name, manager_id) VALUES
('d1','Phòng Nhân sự', NULL),
('d2','Phòng Kỹ thuật', NULL),
('d3','Phòng Kinh doanh', NULL),
('dbojl6','Phòng tài chính', NULL);

-- Insert users
INSERT INTO users (id, username, password, role, full_name, email, phone, avatar, department_id, position, join_date, base_salary) VALUES
('1','admin','admin123','MANAGER','Quản Trị Viên','admin@hrm.pro','0987654321','', NULL, NULL,'2023-01-01',20000000),
('bsjscozwb','tungkk','123456','EMPLOYEE','Nguyễn Văn Tùng','tungkk@gmail.com','0909080605', NULL,'d2','Chuyên viên ','2026-01-08',40000000),
('qvzkwhicx','truongkk','123456','EMPLOYEE','Nguyễn Trưởng','nguyentruong@gmail.com','0806050302', NULL,'d3','Trưởng phòng','2026-01-08',50000000),
('9si10oksc','vanakkk',NULL,'EMPLOYEE','Nguyen Van A','nguyenvana@gmail.com','0909080806', NULL,'d3','Thư ký','2026-01-08',10000000);

-- Insert attendances
INSERT INTO attendances (id, user_id, date, check_in, check_out, status) VALUES
('cqrug23d4','qvzkwhicx','2026-01-08','12:09','12:10','Late');

-- Insert leave requests
INSERT INTO leave_requests (id, user_id, start_date, end_date, type, reason, status, created_at) VALUES
('h956897il','qvzkwhicx','2026-01-08','2026-01-10','Nghỉ ốm','Đi khám bệnh','Approved','2026-01-08T05:10:23.197Z');

-- Insert payrolls
INSERT INTO payrolls (id, user_id, month, year, base_salary, allowance, bonus, penalty, total, status) VALUES
('fux2oi9gz','qvzkwhicx',1,2026,50000000,500000,3000000,50000,53450000,'Pending');

-- Contracts (none in data.json)

-- Notifications
INSERT INTO notifications (id, user_id, title, content, date, is_read) VALUES
('n1', NULL, 'Chào mừng bạn đến với HRM Pro','Hệ thống quản lý nhân sự chính thức đi vào hoạt động.','2024-01-01T00:00:00.000Z', false);

COMMIT;
