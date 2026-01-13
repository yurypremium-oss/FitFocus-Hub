
import React, { useState, useEffect } from 'react';
import { User, UserRole, Workout } from '../types';
import { getStoredUsers, saveUsers, updateStudent, exportDatabase, importDatabase, getActiveSession } from '../services/storage';
import WorkoutEditor from './WorkoutEditor';
import Chat from './Chat';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [isEditingWorkout, setIsEditingWorkout] = useState(false);
  const [currentWorkout, setCurrentWorkout] = useState<Workout | undefined>(undefined);
  const [showChat, setShowChat] = useState(false);
  const [showDbManager, setShowDbManager] = useState(false);
  
  // Registration form
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentPass, setNewStudentPass] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const currentAdmin = getActiveSession();

  useEffect(() => {
    const users = getStoredUsers();
    setStudents(users.filter(u => u.role === UserRole.STUDENT));
  }, []);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentEmail || !newStudentPass) return;
    
    const users = getStoredUsers();
    if (users.find(u => u.email === newStudentEmail)) {
      return alert('Email já cadastrado!');
    }

    const newStudent: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStudentName,
      email: newStudentEmail,
      password: newStudentPass,
      role: UserRole.STUDENT,
      workouts: [],
      messages: []
    };

    const updatedUsers = [...users, newStudent];
    saveUsers(updatedUsers);
    setStudents(updatedUsers.filter(u => u.role === UserRole.STUDENT));
    setNewStudentName('');
    setNewStudentEmail('');
    setNewStudentPass('');
    setShowAddForm(false);
  };

  const handleDeleteStudent = (id: string) => {
    if (!window.confirm('Tem certeza que deseja remover este aluno?')) return;
    const users = getStoredUsers();
    const updated = users.filter(u => u.id !== id);
    saveUsers(updated);
    setStudents(updated.filter(u => u.role === UserRole.STUDENT));
    if (selectedStudent?.id === id) setSelectedStudent(null);
  };

  const handleSaveWorkout = (workout: Workout) => {
    if (!selectedStudent) return;
    
    const updatedWorkouts = [...selectedStudent.workouts];
    const index = updatedWorkouts.findIndex(w => w.id === workout.id);
    
    if (index !== -1) {
      updatedWorkouts[index] = workout;
    } else {
      updatedWorkouts.push(workout);
    }

    const updatedStudentObj = { ...selectedStudent, workouts: updatedWorkouts };
    updateStudent(updatedStudentObj);
    
    setSelectedStudent(updatedStudentObj);
    setStudents(prev => prev.map(s => s.id === updatedStudentObj.id ? updatedStudentObj : s));
    setIsEditingWorkout(false);
    setCurrentWorkout(undefined);
  };

  const handleDeleteWorkout = (workoutId: string) => {
    if (!selectedStudent || !window.confirm('Excluir este treino?')) return;
    const updatedWorkouts = selectedStudent.workouts.filter(w => w.id !== workoutId);
    const updatedStudentObj = { ...selectedStudent, workouts: updatedWorkouts };
    updateStudent(updatedStudentObj);
    setSelectedStudent(updatedStudentObj);
    setStudents(prev => prev.map(s => s.id === updatedStudentObj.id ? updatedStudentObj : s));
  };

  const handleNewChatMessage = (updatedStudent: User) => {
    setSelectedStudent(updatedStudent);
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importDatabase(content)) {
        alert('Banco de dados importado com sucesso! Recarregando...');
        window.location.reload();
      } else {
        alert('Erro ao importar. Verifique o arquivo.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Painel do Treinador</h1>
          <p className="text-slate-500">Gerencie seus alunos, treinos e feedbacks (Sincronizado).</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowDbManager(!showDbManager)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-xl font-semibold transition-all flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V7m-8-4v4m0 0h4m-4 0H8m4-4L8 7m4-4l4 4" />
            </svg>
            Database
          </button>
          <button 
            onClick={onLogout}
            className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-2 rounded-xl font-semibold transition-all"
          >
            Sair
          </button>
        </div>
      </header>

      {showDbManager && (
        <div className="mb-8 p-6 bg-blue-50 rounded-2xl border border-blue-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Gerenciar Banco de Dados (LocalStorage)
          </h3>
          <p className="text-blue-700 text-sm mb-6">Todos os seus dados estão salvos neste navegador. Você pode baixar uma cópia de segurança abaixo.</p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={exportDatabase}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2"
            >
              Exportar Backup (.json)
            </button>
            <label className="bg-white hover:bg-slate-50 text-blue-600 border-2 border-blue-600 px-6 py-3 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-2">
              Importar Backup
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Student List */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">Seus Alunos</h2>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-blue-600 hover:text-blue-800 font-bold text-sm"
              >
                {showAddForm ? 'Cancelar' : '+ Novo Aluno'}
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={handleAddStudent} className="mb-6 space-y-3 bg-slate-50 p-4 rounded-xl border border-blue-100">
                <input
                  className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="Nome do Aluno"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  required
                />
                <input
                  className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="Email de Login"
                  type="email"
                  value={newStudentEmail}
                  onChange={(e) => setNewStudentEmail(e.target.value)}
                  required
                />
                <input
                  className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="Senha Inicial"
                  type="text"
                  value={newStudentPass}
                  onChange={(e) => setNewStudentPass(e.target.value)}
                  required
                />
                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700">
                  Cadastrar Aluno
                </button>
              </form>
            )}

            <div className="space-y-2">
              {students.length === 0 ? (
                <p className="text-slate-400 italic text-center py-4">Nenhum aluno cadastrado.</p>
              ) : (
                students.map(student => (
                  <div 
                    key={student.id}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${
                      selectedStudent?.id === student.id ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-transparent hover:bg-slate-100'
                    }`}
                    onClick={() => {
                      setSelectedStudent(student);
                      setIsEditingWorkout(false);
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{student.name}</p>
                        <p className="text-xs text-slate-500">{student.workouts.length} treinos</p>
                      </div>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteStudent(student.id); }}
                      className="text-slate-300 hover:text-red-500 p-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Workout & Chat Management */}
        <div className="lg:col-span-8">
          {!selectedStudent ? (
            <div className="bg-white h-full min-h-[400px] flex flex-col items-center justify-center rounded-2xl shadow-sm border border-slate-200 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <p className="text-lg">Selecione um aluno para gerenciar.</p>
            </div>
          ) : isEditingWorkout ? (
            <WorkoutEditor 
              workout={currentWorkout} 
              onSave={handleSaveWorkout}
              onCancel={() => { setIsEditingWorkout(false); setCurrentWorkout(undefined); }}
            />
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Perfil de {selectedStudent.name}</h2>
                  <p className="text-sm text-slate-500">Credenciais: {selectedStudent.email} / {selectedStudent.password}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowChat(true)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold shadow-md transition-all active:scale-95 flex items-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                    </svg>
                    Abrir Chat
                  </button>
                  <button 
                    onClick={() => setIsEditingWorkout(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold shadow-md transition-all active:scale-95 flex items-center gap-2"
                  >
                    + Novo Treino
                  </button>
                </div>
              </div>

              {/* Workout List */}
              {selectedStudent.workouts.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <p className="text-slate-500">Este aluno ainda não possui treinos cadastrados.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedStudent.workouts.map(workout => (
                    <div key={workout.id} className="group bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-400 transition-all hover:shadow-md">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-bold text-slate-800">{workout.title}</h3>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => { setCurrentWorkout(workout); setIsEditingWorkout(true); }}
                            className="text-slate-400 hover:text-blue-600"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button 
                            onClick={() => handleDeleteWorkout(workout.id)}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mb-4 line-clamp-2">{workout.description || 'Sem descrição.'}</p>
                      <div className="text-xs text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded inline-block">
                        {workout.exercises.length} exercícios
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showChat && selectedStudent && currentAdmin && (
        <Chat
          currentUser={currentAdmin}
          targetStudentId={selectedStudent.id}
          studentName={selectedStudent.name}
          messages={selectedStudent.messages || []}
          onClose={() => setShowChat(false)}
          onNewMessage={handleNewChatMessage}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
