import React from 'react';
import { Home, PlusCircle, Target, BookOpen, MessageCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { id: 'home', icon: Home, label: 'Início', path: '/dashboard', activePaths: ['/dashboard', '/journey'] },
    { id: 'gastos', icon: PlusCircle, label: 'Gastos', path: '/register-expense', activePaths: ['/register-expense'] },
    { id: 'desafios', icon: Target, label: 'Desafios', path: '/challenges', activePaths: ['/challenges'] },
    { id: 'aprender', icon: BookOpen, label: 'Aprender', path: '/knowledge', activePaths: ['/knowledge'] },
    { id: 'finn', icon: MessageCircle, label: 'Finn', path: '/finn-chat', activePaths: ['/finn-chat'] },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border z-20">
      <div className="flex items-center justify-around py-2 px-2">
        {tabs.map((tab) => {
          const isActive = tab.activePaths.some(p => location.pathname.startsWith(p));
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'text-primary scale-105' 
                  : 'text-muted-foreground opacity-60 hover:opacity-80'
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
