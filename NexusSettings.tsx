import React from 'react';
import { Settings as SettingsIcon, Moon, Sun, LogOut, ShieldCheck, Globe } from 'lucide-react';
import { User } from './types';

interface NexusSettingsProps {
  user: User;
  onLogout: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

const NexusSettings: React.FC<NexusSettingsProps> = ({ user, onLogout, language, setLanguage, theme, setTheme }) => {
  return (
    <div className="flex-1 p-8 max-w-2xl mx-auto space-y-8">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center">
          <SettingsIcon className="text-indigo-500" />
        </div>
        <h1 className="text-3xl font-heading font-bold">Paramètres</h1>
      </header>

      <section className="glass p-6 rounded-3xl border border-zinc-800 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            <span className="text-sm">Thème Visuel</span>
          </div>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="px-4 py-2 bg-zinc-800 rounded-xl text-xs font-bold">
            {theme === 'dark' ? 'Passer au Clair' : 'Passer au Sombre'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5" />
            <span className="text-sm">Langue Système</span>
          </div>
          <select value={language} onChange={e => setLanguage(e.target.value)} className="bg-zinc-800 border-none rounded-xl text-xs font-bold p-2">
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="pt-6 border-t border-zinc-800">
           <div className="flex items-center gap-4 mb-6">
             <img src={user.avatar} className="w-12 h-12 rounded-xl border border-zinc-800" alt="" />
             <div>
               <p className="font-bold flex items-center gap-2">{user.username} {user.tier === 'elite' && <ShieldCheck className="w-3 h-3 text-amber-500"/>}</p>
               <p className="text-xs text-zinc-500">{user.email}</p>
             </div>
           </div>
           <button onClick={onLogout} className="w-full py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-xs font-bold hover:bg-red-500/20 transition-all flex items-center justify-center gap-2">
             <LogOut className="w-4 h-4" /> Se déconnecter
           </button>
        </div>
      </section>
    </div>
  );
};

export default NexusSettings;