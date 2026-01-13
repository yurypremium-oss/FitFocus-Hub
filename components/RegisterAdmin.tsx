
import React, { useState } from 'react';
import { User } from '../types';
import { registerAdmin } from '../services/storage';

interface RegisterAdminProps {
  onRegister: (user: User) => void;
}

const RegisterAdmin: React.FC<RegisterAdminProps> = ({ onRegister }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return alert('Preencha todos os campos!');
    
    const admin = registerAdmin({ name, email, password });
    onRegister(admin);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white w-full max-w-lg p-10 rounded-3xl shadow-2xl border border-slate-200">
        <div className="text-center mb-10">
          <span className="inline-block bg-blue-100 text-blue-600 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4">
            Primeiro Acesso
          </span>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Seja Bem-vindo, Treinador!</h1>
          <p className="text-slate-500 mt-2 font-medium">Crie sua conta de administrador para começar a gerenciar seus alunos.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nome Completo</label>
            <input
              type="text"
              className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
              placeholder="Como seus alunos te chamam?"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Profissional</label>
            <input
              type="email"
              className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Senha de Acesso</label>
            <input
              type="password"
              className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
              placeholder="Crie uma senha forte"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 transform hover:-translate-y-1"
          >
            FINALIZAR CADASTRO E ENTRAR
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-slate-400 leading-relaxed">
          Ao se cadastrar, você terá acesso total à plataforma para criar treinos, cadastrar alunos e acompanhar o progresso de cada um.
        </p>
      </div>
    </div>
  );
};

export default RegisterAdmin;
