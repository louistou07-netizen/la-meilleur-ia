import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Palette, 
  Mic2, 
  ScanSearch, 
  Settings as SettingsIcon,
  Zap,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

import Dashboard from './Dashboard';
import NexusChat from './NexusChat';
import NexusCanvas from './NexusCanvas';
import NexusVoice from './NexusVoice';
import NexusLens from './NexusLens';
import NexusSettings from './NexusSettings';
import NexusAdmin from './NexusAdmin';
import Auth from './Auth';
import { NexusModule, User } from './types';

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<NexusModule>(NexusModule.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(
    (localStorage.getItem('nexus_theme') as 'dark' | 'light') || 'dark'
  );
  const [language, setLanguage] = useState<string>(
    localStorage.getItem('nexus_lang') || 'fr'
  );

  const CREATOR_EMAILS = ['louistou07@gmail.com', 'louis.toupin@icloud.com'];

  useEffect(() => {
    const savedUser = localStorage.getItem('nexus_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('nexus_theme', theme);
  }, [theme]);

  const handleLogout = () => {
    localStorage.removeItem('nexus_user');
    setUser(null);
    setActiveModule(NexusModule.DASHBOARD);
  };

  const deductCredits = (amount: number): boolean => {
    if (!user) return false;
    if (user.tier === 'elite') return true;
    if (user.credits < amount) {
      alert(language === 'fr' ? "Crédits insuffisants !" : "Insufficient credits!");
      return false;
    }
    const updatedUser = { ...user, credits: user.credits - amount };
    setUser(updatedUser);
    localStorage.setItem('nexus_user', JSON.stringify(updatedUser));
    return true;
  };

  if (!user) return <Auth onLogin={setUser} />;

  const translations: any = {
    fr: { dashboard: 'Console', chat: 'Nexus Chat', canvas: 'Nexus Canvas', voice: 'Nexus Voice', lens: 'Nexus Lens', settings: 'Paramètres', admin: 'Master Admin' },
    en: { dashboard: 'Console', chat: 'Nexus Chat', canvas: 'Nexus Canvas', voice: 'Nexus Voice', lens: 'Nexus Lens', settings: 'Settings', admin: 'Master Admin' }
  };

  const t = translations[language] || translations.fr;
  const isCreator = CREATOR_EMAILS.includes(user.email.toLowerCase());

  const navItems = [
    { id: NexusModule.DASHBOARD, label: t.dashboard, icon: LayoutDashboard },
    { id: NexusModule.CHAT, label: t.chat, icon: MessageSquare },
    { id: NexusModule.CANVAS, label: t.canvas, icon: Palette },
    { id: NexusModule.VOICE, label: t.voice, icon: Mic2 },
    { id: NexusModule.LENS, label: t.lens, icon: ScanSearch },
    ...(isCreator ? [{ id: NexusModule.ADMIN, label: t.admin, icon: ShieldAlert }] : []),
    { id: NexusModule.SETTINGS, label: t.settings, icon: SettingsIcon },
  ];

  const renderContent = () => {
    switch (activeModule) {
      case NexusModule.DASHBOARD: return <Dashboard onNavigate={setActiveModule} user={user} language={language} />;
      case NexusModule.CHAT: return <NexusChat language={language} user={user} deductCredits={deductCredits} />;
      case NexusModule.CANVAS: return <NexusCanvas language={language} user={user} deductCredits={deductCredits} />;
      case NexusModule.VOICE: return <NexusVoice language={language} user={user} deductCredits={deductCredits} />;
      case NexusModule.LENS: return <NexusLens language={language} user={user} deductCredits={deductCredits} />;
      case NexusModule.ADMIN: return <NexusAdmin language={language} />;
      case NexusModule.SETTINGS: return (
        <NexusSettings 
          user={user} onLogout={handleLogout} 
          language={language} setLanguage={setLanguage}
          theme={theme} setTheme={setTheme}
        />
      );
      default: return <Dashboard onNavigate={setActiveModule} user={user} language={language} />;
    }
  };

  return (
    <div className={`flex flex-col md:flex-row h-screen overflow-hidden ${theme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      <aside className={`hidden md:flex flex-col border-r transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} ${theme === 'dark' ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
        <div className="p-6 flex items-center gap-3">
          <Zap className="w-8 h-8 text-indigo-600 flex-shrink-0" />
          {isSidebarOpen && <span className="font-heading font-bold text-xl uppercase tracking-tighter">Nexus IA</span>}
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeModule === item.id ? 'bg-indigo-600/10 text-indigo-600' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarOpen && <span className="font-medium text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-6 text-zinc-500 hover:text-white flex justify-center">
          {isSidebarOpen ? <ChevronLeft /> : <ChevronRight />}
        </button>
      </aside>
      <main className="flex-1 overflow-hidden relative">
        {renderContent()}
      </main>
      <nav className="md:hidden flex justify-around p-4 border-t border-zinc-900 bg-zinc-950 shrink-0">
        {navItems.slice(0, 5).map(item => (
          <button key={item.id} onClick={() => setActiveModule(item.id)} className={activeModule === item.id ? 'text-indigo-500' : 'text-zinc-500'}>
            <item.icon className="w-6 h-6" />
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;