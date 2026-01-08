/*
  Migration script (Node) to import public/data.json into Supabase normalized tables.
  Usage:
    SUPABASE_URL=https://... SUPABASE_SERVICE_KEY=... node ./scripts/migrate-to-supabase.js
  This script will upsert rows into tables: departments, users, attendances, leave_requests, payrolls, contracts, notifications.
*/

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const filePath = join(process.cwd(), 'public', 'data.json');
let data;
try {
  const raw = readFileSync(filePath, 'utf-8');
  data = JSON.parse(raw);
} catch (err) {
  console.error('Cannot read public/data.json:', err);
  process.exit(1);
}

// No RPC table creation here; create tables via SQL editor if needed.

async function migrate() {
  console.log('Migrating data from', filePath);

  try {
    // Departments
    if (Array.isArray(data.departments)) {
      const rows = data.departments.map(d => ({ id: d.id, name: d.name, manager_id: d.managerId ?? null }));
      const { error } = await supabase.from('departments').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Users
    if (Array.isArray(data.users)) {
      const rows = data.users.map(u => ({ id: u.id, username: u.username ?? null, password: u.password ?? null, role: u.role ?? null, full_name: u.fullName ?? u.full_name ?? null, email: u.email ?? null, phone: u.phone ?? null, avatar: u.avatar ?? null, department_id: u.departmentId ?? u.department_id ?? null, position: u.position ?? null, join_date: u.joinDate ?? u.join_date ?? null, base_salary: u.baseSalary ?? u.base_salary ?? null }));
      const { error } = await supabase.from('users').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Attendances
    if (Array.isArray(data.attendances)) {
      const rows = data.attendances.map(a => ({ id: a.id, user_id: a.userId ?? a.user_id ?? null, date: a.date ?? null, check_in: a.checkIn ?? a.check_in ?? null, check_out: a.checkOut ?? a.check_out ?? null, status: a.status ?? null }));
      const { error } = await supabase.from('attendances').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Leave requests
    if (Array.isArray(data.leaveRequests)) {
      const rows = data.leaveRequests.map(l => ({ id: l.id, user_id: l.userId ?? l.user_id ?? null, start_date: l.startDate ?? l.start_date ?? null, end_date: l.endDate ?? l.end_date ?? null, type: l.type ?? null, reason: l.reason ?? null, status: l.status ?? null, created_at: l.createdAt ?? l.created_at ?? null }));
      const { error } = await supabase.from('leave_requests').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Payrolls
    if (Array.isArray(data.payrolls)) {
      const rows = data.payrolls.map(p => ({ id: p.id, user_id: p.userId ?? p.user_id ?? null, month: p.month ?? null, year: p.year ?? null, base_salary: p.baseSalary ?? p.base_salary ?? null, allowance: p.allowance ?? null, bonus: p.bonus ?? null, penalty: p.penalty ?? null, total: p.total ?? null, status: p.status ?? null }));
      const { error } = await supabase.from('payrolls').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Contracts
    if (Array.isArray(data.contracts)) {
      const rows = data.contracts.map(c => ({ id: c.id, user_id: c.userId ?? c.user_id ?? null, type: c.type ?? null, start_date: c.startDate ?? c.start_date ?? null, end_date: c.endDate ?? c.end_date ?? null, file_url: c.fileUrl ?? c.file_url ?? null, status: c.status ?? null }));
      const { error } = await supabase.from('contracts').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    // Notifications
    if (Array.isArray(data.notifications)) {
      const rows = data.notifications.map(n => ({ id: n.id, user_id: n.userId ?? n.user_id ?? null, title: n.title ?? null, content: n.content ?? null, date: n.date ?? null, is_read: n.isRead ?? n.is_read ?? false }));
      const { error } = await supabase.from('notifications').upsert(rows, { returning: 'minimal' });
      if (error) throw error;
    }

    console.log('Migration finished. Data upserted into normalized tables.');
  } catch (e) {
    console.error('Migration failed:', e);
    process.exit(1);
  }
}

migrate().catch((e) => {
  console.error('Migration error:', e);
  process.exit(1);
});
