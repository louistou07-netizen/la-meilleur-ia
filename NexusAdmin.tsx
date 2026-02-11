
import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Activity, 
  Globe, 
  Crown, 
  Search, 
  RefreshCw, 
  Trash2, 
  Mail, 
  ShieldCheck,
  CreditCard,
  Calendar
} from 'lucide-react';
import { User } from './types';

const NexusAdmin: React.FC<{ language: string }> = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ online: 0, elite: 0, totalCredits: 0 });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      const dbUsers = JSON.parse(localStorage.getItem('nexus_users_db') || '[]');
      setUsers(dbUsers);
      
      const onlineThreshold = Date.now() - (5 * 60 * 1000); // 5 minutes
      const onlineCount = dbUsers.filter((u: User) => u.lastActive && u.lastActive > onlineThreshold).length;
      const eliteCount = dbUsers.filter((u: User) => u.tier === 'elite').length;
      const credits = dbUsers.reduce((acc: number, u: User) => acc + (u.credits === 999999 ? 0 : u.credits), 0);
      
      setStats({ online: onlineCount, elite: eliteCount, totalCredits: credits });
      setIsRefreshing(false);
    }, 600);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Auto refresh toutes les 30s
    return () => clearInterval(interval);
  }, []);

  const deleteUser = (id: string) => {
    if (window.confirm("Voulez-vous vraiment révoquer cet accès de l'infrastructure ?")) {
      const updated = users.filter(u => u.id !== id);
      setUsers(updated);
      localStorage.setItem('nexus_users_db', JSON.stringify(updated));
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 p-4 md:p-8 space-y-8 overflow-y-auto bg-zinc-950 animate-in fade-in duration-500 pb-24 md:pb-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 md:w-14 md:h-14 bg-red-600 rounded-2xl flex items-center justify-center shadow-xl shadow-red-600/20 border border-red-500/30">
            <ShieldAlert className="text-white w-7 h-7 md:w-8 md:h-8" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-red-500 uppercase tracking-tighter">Master Admin</h1>
            <p className="text-zinc-500 text-[10px] md:text-xs font-mono uppercase tracking-widest">Contrôle de l'Infrastructure Nexus</p>
          </div>
        </div>
        <button 
          onClick={loadData}
          disabled={isRefreshing}
          className={`flex items-center gap-2 px-6 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-bold text-zinc-300 hover:bg-zinc-800 transition-all ${isRefreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Rafraîchir
        </button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: "Sujets", value: users.length, icon: Users, color: "text-blue-500" },
          { label: "En Ligne", value: stats.online, icon: Activity, color: "text-emerald-500" },
          { label: "Elite", value: stats.elite, icon: Crown, color: "text-amber-500" },
          { label: "Crédits", value: stats.totalCredits, icon: CreditCard, color: "text-indigo-500" },
        ].map((s, i) => (
          <div key={i} className="glass p-4 md:p-6 rounded-2xl border border-zinc-800 flex flex-col gap-3">
             <s.icon className={`${s.color} w-5 h-5 md:w-6 md:h-6`} />
             <div>
               <p className="text-[9px] md:text-[10px] text-zinc-500 uppercase font-bold tracking-widest">{s.label}</p>
               <p className="text-lg md:text-2xl font-bold font-heading">{s.value}</p>
             </div>
          </div>
        ))}
      </div>

      <div className="glass rounded-3xl border border-zinc-800 overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-zinc-800 bg-zinc-900/30 flex flex-col md:flex-row justify-between gap-4">
          <h3 className="font-heading font-bold text-lg flex items-center gap-2 text-zinc-200">
            <ShieldCheck className="w-5 h-5 text-red-500" /> Registre des Accès
          </h3>
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Rechercher par pseudo ou email..." 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-500 text-zinc-300 transition-all"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-900/50 text-[10px] uppercase font-bold text-zinc-500 tracking-widest border-b border-zinc-800">
              <tr>
                <th className="px-6 py-4">Utilisateur</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4">Crédits</th>
                <th className="px-6 py-4">Rang</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {filteredUsers.length > 0 ? filteredUsers.map((u) => {
                const isOnline = u.lastActive && u.lastActive > (Date.now() - (5 * 60 * 1000));
                const isCreator = u.email === 'louistou07@gmail.com' || u.email === 'louis.toupin@icloud.com';
                return (
                  <tr key={u.id} className={`hover:bg-red-500/5 transition-colors ${isCreator ? 'bg-amber-500/5' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={u.avatar} className="w-9 h-9 rounded-xl border border-zinc-800" alt="" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-zinc-200 truncate">{u.username}</p>
                          <p className="text-[10px] text-zinc-500 truncate flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        isOnline ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                      }`}>
                        {isOnline ? 'ACTIF' : 'INACTIF'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-zinc-300 text-sm">
                      {u.credits === 999999 ? '∞' : u.credits}
                    </td>
                    <td className="px-6 py-4">
                      <div className={`text-[10px] font-black uppercase tracking-tighter ${u.tier === 'elite' ? 'text-amber-500' : 'text-indigo-500'}`}>
                        {u.tier}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {!isCreator && (
                        <button 
                          onClick={() => deleteUser(u.id)} 
                          className="p-2 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                          title="Révoquer l'accès"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      {/* Fix: title prop removed from ShieldCheck and wrapped in span with title attribute */}
                      {isCreator && (
                        <span title="Créateur">
                          <ShieldCheck className="w-4 h-4 text-amber-500 mx-2" />
                        </span>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-zinc-600 italic">
                    Aucun sujet détecté dans la base de données.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default NexusAdmin;
