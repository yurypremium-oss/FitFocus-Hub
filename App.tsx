
import React, { useState, useEffect } from 'react';
import { User, UserRole, AuthState } from './types';
import LoginForm from './components/LoginForm';
import AdminDashboard from './components/AdminDashboard';
import StudentView from './components/StudentView';
import RegisterAdmin from './components/RegisterAdmin';
import { hasAdmin, getActiveSession, setActiveSession } from './services/storage';

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false
  });
  const [isFirstAccess, setIsFirstAccess] = useState(false);

  useEffect(() => {
    // Check if an admin exists
    if (!hasAdmin()) {
      setIsFirstAccess(true);
    }

    // Try to restore session from localStorage (persistent database)
    const session = getActiveSession();
    if (session) {
      setAuthState({
        user: session,
        isAuthenticated: true
      });
    }
  }, []);

  const handleLogin = (user: User) => {
    setAuthState({
      user,
      isAuthenticated: true
    });
    setActiveSession(user);
  };

  const handleLogout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false
    });
    setActiveSession(null);
    // Re-check if admin exists
    setIsFirstAccess(!hasAdmin());
  };

  const handleFirstRegistration = (user: User) => {
    setIsFirstAccess(false);
    handleLogin(user);
  };

  if (isFirstAccess && !authState.isAuthenticated) {
    return <RegisterAdmin onRegister={handleFirstRegistration} />;
  }

  if (!authState.isAuthenticated || !authState.user) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-200">
      {authState.user.role === UserRole.ADMIN ? (
        <AdminDashboard onLogout={handleLogout} />
      ) : (
        <StudentView user={authState.user} onLogout={handleLogout} />
      )}
    </div>
  );
};

export default App;
