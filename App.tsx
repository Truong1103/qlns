
import React, { useState, useEffect, useMemo } from 'react';
import { User, Role } from './types';
import { getDB, saveDB, seedDB } from './storage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Employees from './pages/Employees';
import DepartmentsPage from './pages/Departments';
import AttendancePage from './pages/Attendance';
import LeaveRequestsPage from './pages/LeaveRequests';
import PayrollPage from './pages/Payroll';
import ContractsPage from './pages/Contracts';
import Profile from './pages/Profile';
import NotificationsPage from './pages/Notifications';

type Page = 'dashboard' | 'employees' | 'departments' | 'attendance' | 'leave' | 'payroll' | 'contracts' | 'profile' | 'notifications';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'app'>('login');
  const [activePage, setActivePage] = useState<Page>('dashboard');

  useEffect(() => {
    const init = async () => {
      await seedDB();
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
        setView('app');
      }
    };
    init();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setView('app');
    setActivePage('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setView('login');
  };

  const renderPage = () => {
    if (!currentUser) return null;

    switch (activePage) {
      case 'dashboard': return <Dashboard user={currentUser} />;
      case 'employees': return currentUser.role === Role.MANAGER ? <Employees /> : <Dashboard user={currentUser} />;
      case 'departments': return <DepartmentsPage user={currentUser} />;
      case 'attendance': return <AttendancePage user={currentUser} />;
      case 'leave': return <LeaveRequestsPage user={currentUser} />;
      case 'payroll': return <PayrollPage user={currentUser} />;
      case 'contracts': return <ContractsPage user={currentUser} />;
      case 'profile': return <Profile user={currentUser} onUpdate={(u) => setCurrentUser(u)} />;
      case 'notifications': return <NotificationsPage user={currentUser} />;
      default: return <Dashboard user={currentUser} />;
    }
  };

  if (view === 'login') return <Login onLogin={handleLogin} onSwitchToRegister={() => setView('register')} />;
  if (view === 'register') return <Register onBackToLogin={() => setView('login')} />;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar activePage={activePage} onNavigate={setActivePage} role={currentUser?.role || Role.EMPLOYEE} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar user={currentUser!} onLogout={handleLogout} onNavigate={setActivePage} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
