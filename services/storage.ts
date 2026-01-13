
import { User, UserRole, ChatMessage } from '../types';

const USERS_KEY = 'fitfocus_users';
const SESSION_KEY = 'fitfocus_session';

export const getStoredUsers = (): User[] => {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    return [];
  }
  return JSON.parse(stored);
};

export const hasAdmin = (): boolean => {
  const users = getStoredUsers();
  return users.some(u => u.role === UserRole.ADMIN);
};

export const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  // Update active session if the current user was updated
  const session = getActiveSession();
  if (session) {
    const updatedSessionUser = users.find(u => u.id === session.id);
    if (updatedSessionUser) {
      setActiveSession(updatedSessionUser);
    }
  }
};

export const getActiveSession = (): User | null => {
  const saved = localStorage.getItem(SESSION_KEY);
  return saved ? JSON.parse(saved) : null;
};

export const setActiveSession = (user: User | null) => {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
};

export const registerAdmin = (adminData: Omit<User, 'id' | 'role' | 'workouts'>) => {
  const users = getStoredUsers();
  const newAdmin: User = {
    ...adminData,
    id: 'admin-' + Math.random().toString(36).substr(2, 9),
    role: UserRole.ADMIN,
    workouts: [],
    messages: []
  };
  const updatedUsers = [...users, newAdmin];
  saveUsers(updatedUsers);
  return newAdmin;
};

export const updateStudent = (updatedUser: User) => {
  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);
  if (index !== -1) {
    users[index] = updatedUser;
    saveUsers(users);
  }
};

export const addChatMessage = (studentId: string, senderId: string, text: string) => {
  const users = getStoredUsers();
  const studentIndex = users.findIndex(u => u.id === studentId);
  
  if (studentIndex !== -1) {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId,
      text,
      timestamp: Date.now()
    };
    
    if (!users[studentIndex].messages) {
      users[studentIndex].messages = [];
    }
    
    users[studentIndex].messages!.push(newMessage);
    saveUsers(users);
    return users[studentIndex];
  }
  return null;
};

// Database Management Tools
export const exportDatabase = () => {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) return;
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fitfocus_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importDatabase = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (Array.isArray(data)) {
      localStorage.setItem(USERS_KEY, jsonString);
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
};
