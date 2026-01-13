
import React, { useState, useEffect } from 'react';
import { User, Workout, ChatMessage } from '../types';
import { getStoredUsers } from '../services/storage';
import Chat from './Chat';

interface StudentViewProps {
  user: User;
  onLogout: () => void;
}

const StudentView: React.FC<StudentViewProps> = ({ user: initialUser, onLogout }) => {
  const [user, setUser] = useState<User>(initialUser);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [showChat, setShowChat] = useState(false);

  // Sync user state with storage for real-time-like chat updates if possible
  useEffect(() => {
    const pollInterval = setInterval(() => {
      const users = getStoredUsers();
      const updatedUser = users.find(u => u.id === user.id);
      if (updatedUser) {
        setUser(updatedUser);
      }
    }, 2000); // Check every 2 seconds for new messages
    return () => clearInterval(pollInterval);
  }, [user.id]);

  const handleNewChatMessage = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl text-white">
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Olá, {user.name}! 👋</h1>
          <p className="opacity-90 mt-1">Sua jornada fitness está aqui. Vamos treinar?</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowChat(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
            </svg>
            Falar com Prof.
          </button>
          <button 
            onClick={onLogout}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-6 py-2 rounded-xl font-semibold transition-all"
          >
            Sair
          </button>
        </div>
      </header>

      {selectedWorkout ? (
        <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50">
            <button 
              onClick={() => setSelectedWorkout(null)}
              className="text-blue-600 font-bold mb-4 flex items-center gap-2 hover:translate-x-[-4px] transition-transform"
            >
              ← Voltar para Meus Treinos
            </button>
            <h2 className="text-3xl font-black text-slate-900 mb-2">{selectedWorkout.title}</h2>
            {selectedWorkout.description && (
              <p className="text-slate-600 bg-white p-4 rounded-xl border border-slate-200 shadow-sm leading-relaxed">{selectedWorkout.description}</p>
            )}
          </div>
          <div className="p-6 md:p-8 space-y-8">
            {selectedWorkout.exercises.map((ex, idx) => (
              <div key={ex.id} className="bg-white p-6 rounded-2xl border border-slate-100 group shadow-md hover:shadow-lg transition-all border-l-4 border-l-blue-500">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-black text-white shadow-md">
                    {idx + 1}
                  </div>
                  <h3 className="font-black text-slate-800 text-xl tracking-tight leading-tight">{ex.name}</h3>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Séries</p>
                    <p className="text-slate-800 font-black text-xl">{ex.sets || '-'}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reps</p>
                    <p className="text-slate-800 font-black text-xl">{ex.reps || '-'}</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-2xl border border-blue-100 text-center">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Carga</p>
                    <p className="text-blue-600 font-black text-xl">{ex.weight || '-'}</p>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 text-center">
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Descanso</p>
                    <p className="text-emerald-600 font-black text-xl">{ex.rest || '-'}</p>
                  </div>
                </div>

                {ex.videoUrl && (
                  <div className="pt-2">
                    <a 
                      href={ex.videoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-red-500/20 group/btn active:scale-95"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover/btn:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                      </svg>
                      ASSISTIR EXECUÇÃO NO YOUTUBE
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="p-8 text-center bg-slate-50 border-t border-slate-100">
            <button 
              onClick={() => setSelectedWorkout(null)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/20 transition-all active:scale-95 flex items-center gap-2 mx-auto"
            >
              CONCLUIR TREINO 🔥
            </button>
          </div>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-black text-slate-800 mb-6 px-2 flex items-center gap-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
             </svg>
             Minhas Fichas Atuais
          </h3>
          {user.workouts.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl shadow-sm border border-slate-200 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
              </div>
              <p className="text-slate-500 text-lg font-medium">Seu treinador ainda não enviou treinos para você.</p>
              <p className="text-slate-400 text-sm mt-1">Fique tranquilo, logo sua rotina aparecerá aqui! 💪</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {user.workouts.map(workout => (
                <div 
                  key={workout.id} 
                  onClick={() => setSelectedWorkout(workout)}
                  className="bg-white p-8 rounded-3xl shadow-sm border-2 border-transparent hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer group flex flex-col justify-between h-full transform hover:-translate-y-1"
                >
                  <div>
                    <h4 className="text-2xl font-black text-slate-800 mb-2 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{workout.title}</h4>
                    <p className="text-slate-500 text-sm line-clamp-2 mb-6 font-medium">{workout.description || 'Clique para visualizar os detalhes deste treino.'}</p>
                  </div>
                  <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{workout.exercises.length} Exercícios</span>
                    <span className="text-blue-600 font-black flex items-center gap-1 group-hover:translate-x-2 transition-transform text-sm">
                      VER FICHA →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showChat && (
        <Chat
          currentUser={user}
          targetStudentId={user.id}
          studentName="Prof. Personal"
          messages={user.messages || []}
          onClose={() => setShowChat(false)}
          onNewMessage={handleNewChatMessage}
        />
      )}
    </div>
  );
};

export default StudentView;
