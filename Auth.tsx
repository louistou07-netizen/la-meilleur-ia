import React, { useState } from 'react';
import { Zap, Mail, Lock, User, ArrowRight, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { User as UserType } from './types';

interface AuthProps {
  onLogin: (user: UserType) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });

  const CREATOR_EMAILS = ['louistou07@gmail.com', 'louis.toupin@icloud.com'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    setTimeout(() => {
      const emailLower = formData.email.toLowerCase().trim();
      const isCreator = CREATOR_EMAILS.includes(emailLower);
      
      const user: UserType = {
        id: isCreator ? 'nexus_creator' : 'user_' + Math.random().toString(36).substr(2, 9),
        username: isCreator ? 'the_creator' : (formData.username || 'NexusUser'),
        email: emailLower,
        tier: isCreator ? 'elite' : 'basic',
        credits: isCreator ? 999999 : 50,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${emailLower}`,
        lastActive: Date.now(),
        registeredAt: Date.now()
      };
      
      // Mise à jour de la base de données locale pour le Master Admin
      const allUsers = JSON.parse(localStorage.getItem('nexus_users_db') || '[]');
      const userIndex = allUsers.findIndex((u: any) => u.email === user.email);
      
      if (userIndex > -1) {
        allUsers[userIndex] = { ...allUsers[userIndex], ...user };
      } else {
        allUsers.push(user);
      }
      
      localStorage.setItem('nexus_users_db', JSON.stringify(allUsers));
      localStorage.setItem('nexus_user', JSON.stringify(user));
      
      onLogin(user);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#1e1b4b_0%,_#09090b_100%)] opacity-40"></div>
      
      <div className="w-full max-w-md glass p-8 rounded-3xl border border-zinc-800 space-y-8 animate-in fade-in zoom-in duration-300 relative">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tighter">NEXUS IA</h1>
          <p className="text-zinc-500 text-sm italic uppercase tracking-widest opacity-60">Accès au Noyau</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl flex gap-2">
            <AlertCircle className="w-4 h-4"/> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input 
              type="text" 
              placeholder="Pseudo" 
              required 
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 outline-none focus:border-indigo-500 text-white" 
              onChange={e => setFormData({...formData, username: e.target.value})} 
            />
          )}
          <input 
            type="email" 
            placeholder="E-mail" 
            required 
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 outline-none focus:border-indigo-500 text-white" 
            onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            type="password" 
            placeholder="Mot de passe" 
            required 
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 outline-none focus:border-indigo-500 text-white" 
            onChange={e => setFormData({...formData, password: e.target.value})} 
          />
          
          <button 
            disabled={isLoading} 
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : (isLogin ? 'Authentification' : 'Créer un accès')}
          </button>
        </form>

        <button onClick={() => setIsLogin(!isLogin)} className="w-full text-zinc-500 text-xs hover:text-indigo-400 transition-colors uppercase font-bold tracking-tighter">
          {isLogin ? "Demander un accès au Nexus" : "Revenir à l'identification"}
        </button>
      </div>
    </div>
  );
};

export default Auth;