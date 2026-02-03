
import React, { useMemo, useState, useEffect } from 'react';
import { UserStats } from '../types';

interface StudyViewProps {
  userStats: UserStats;
  onStart: () => void;
  onStop: () => void;
  allUsers: any[];
  currentElapsed: number;
  isTabActive: boolean;
  onIncentive: (id: string) => void;
}

const StudyView: React.FC<StudyViewProps> = ({ userStats, onStart, onStop, allUsers, currentElapsed, isTabActive, onIncentive }) => {
  const [showIncentiveNotification, setShowIncentiveNotification] = useState<any>(null);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
  };

  // Monitorar incentivos recebidos (limitado aos últimos 5 segundos)
  useEffect(() => {
    if (userStats.recentIncentive) {
      const now = Date.now();
      if (now - userStats.recentIncentive.timestamp < 5000) {
        setShowIncentiveNotification(userStats.recentIncentive);
        const timer = setTimeout(() => setShowIncentiveNotification(null), 4000);
        return () => clearTimeout(timer);
      }
    }
  }, [userStats.recentIncentive]);

  // Filtragem por Ciclo (Regra Obrigatória)
  const usersInMyCycle = useMemo(() => {
    return allUsers.filter(u => u.ciclo === userStats.ciclo);
  }, [allUsers, userStats.ciclo]);

  const currentlyStudying = useMemo(() => {
    return usersInMyCycle
      .filter(u => u.studyActive && u.studyStartTime)
      .map(u => {
        const elapsed = Math.floor((Date.now() - (u.studyStartTime || 0)) / 1000);
        return { ...u, elapsed };
      })
      .sort((a, b) => b.elapsed - a.elapsed);
  }, [usersInMyCycle]);

  const dailyRanking = useMemo(() => {
    return usersInMyCycle
      .filter(u => (u.dailyStudyTime || 0) > 0)
      .sort((a, b) => (b.dailyStudyTime || 0) - (a.dailyStudyTime || 0))
      .slice(0, 10);
  }, [usersInMyCycle]);

  // Preview de pontos baseados no tempo atual (lógica mantida internamente)
  const pointsPreview = useMemo(() => {
    const minutes = currentElapsed / 60;
    if (minutes < 20) return 0;
    return Math.floor(Math.pow(minutes / 20, 1.8) * 8);
  }, [currentElapsed]);

  return (
    <div className="max-w-[1200px] mx-auto animate-in fade-in duration-700 py-6 space-y-12 px-4 relative">
      
      {/* Notificação Estilo iPhone */}
      {showIncentiveNotification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] w-[90%] max-w-sm animate-in slide-in-from-top-10 duration-500">
           <div className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-2xl border border-neutral-200 dark:border-neutral-800 p-4 rounded-[2rem] shadow-2xl flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white text-lg">💪</div>
              <div className="flex-grow">
                 <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Incentivo Recebido</p>
                 <p className="text-sm font-bold text-neutral-900 dark:text-white">{showIncentiveNotification.fromName} te incentivou!</p>
              </div>
              <button 
                onClick={() => { onIncentive(showIncentiveNotification.fromId); setShowIncentiveNotification(null); }}
                className="bg-blue-600 text-white text-[9px] font-black px-4 py-2 rounded-full uppercase tracking-widest"
              >
                Retribuir
              </button>
           </div>
        </div>
      )}

      <header className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-neutral-200 dark:border-neutral-900 pb-8">
        <div>
          <h2 className="text-4xl md:text-6xl font-black text-neutral-900 dark:text-white tracking-tighter italic">Nexus Foco</h2>
          <p className="text-neutral-500 text-lg font-light mt-2">Você está no <span className="text-blue-600 font-bold uppercase">{userStats.ciclo}</span></p>
        </div>
        <div className="flex gap-4">
           <div className="bg-neutral-100 dark:bg-neutral-900 px-4 py-2 rounded-2xl border border-neutral-200 dark:border-neutral-800">
              <span className="text-[9px] font-black text-neutral-400 uppercase block mb-0.5">Ciclo Atual</span>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">Foco Filtrado</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LADO ESQUERDO: Cronômetro e Painel */}
        <div className="lg:col-span-7 space-y-6">
          <div className={`relative bg-white dark:bg-neutral-900 border-2 transition-all p-8 md:p-12 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-center text-center ${!isTabActive && userStats.studyActive ? 'border-rose-500/50 grayscale' : 'border-transparent'}`}>
             
             {!isTabActive && userStats.studyActive && (
               <div className="absolute inset-0 bg-neutral-950/60 backdrop-blur-md rounded-[3.5rem] z-50 flex flex-col items-center justify-center p-8">
                  <div className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center text-white mb-4 animate-bounce">⚠️</div>
                  <h3 className="text-xl font-black text-white mb-2">Pausa por Inatividade</h3>
                  <p className="text-neutral-300 text-xs mb-6">Volte para a aba para continuar contando seu tempo.</p>
                  <button onClick={() => {}} className="bg-white text-black font-black px-8 py-3 rounded-full text-[10px] uppercase tracking-widest">Retomar Foco</button>
               </div>
             )}

             <div className={`w-28 h-28 rounded-full flex items-center justify-center mb-8 border-4 ${userStats.studyActive ? 'border-orange-500 bg-orange-500/5 text-orange-500 animate-pulse' : 'border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-400'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
             </div>

             <div className="space-y-2 mb-10">
               <h3 className="text-[10px] font-black text-neutral-400 dark:text-neutral-600 uppercase tracking-[0.4em]">Tempo de Sessão Atual</h3>
               <p className={`text-7xl md:text-9xl font-black font-mono tracking-tighter transition-colors ${userStats.studyActive ? 'text-orange-500' : 'text-neutral-200 dark:text-neutral-800'}`}>
                 {formatTime(currentElapsed)}
               </p>
               {userStats.studyActive && (
                 <div className="flex items-center justify-center gap-2 animate-in fade-in duration-1000 mt-2">
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Sessão em andamento</span>
                 </div>
               )}
             </div>

             <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
               {!userStats.studyActive ? (
                 <button onClick={onStart} className="flex-grow bg-orange-500 hover:bg-orange-600 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-orange-500/20 text-sm uppercase tracking-[0.2em] transition-all active:scale-95">
                   Iniciar Ciclo de Foco
                 </button>
               ) : (
                 <button onClick={onStop} className="flex-grow bg-rose-600 hover:bg-rose-700 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-rose-600/20 text-sm uppercase tracking-[0.2em] transition-all active:scale-95">
                   Encerrar e Pontuar
                 </button>
               )}
             </div>
          </div>
        </div>

        {/* LADO DIREITO: Reorganizado - Ao Vivo em cima, Ranking embaixo */}
        <div className="lg:col-span-5 space-y-8">
           
           {/* Ao Vivo e Incentivo */}
           <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-[2.5rem] overflow-hidden shadow-xl">
              <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50 flex justify-between items-center">
                 <h3 className="font-black text-neutral-900 dark:text-white text-xs uppercase tracking-widest italic">Nexus Ao Vivo</h3>
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{currentlyStudying.length}</span>
                 </div>
              </div>

              <div className="p-6 max-h-[400px] overflow-y-auto no-scrollbar space-y-4">
                 {currentlyStudying.length > 0 ? (
                   currentlyStudying.map((user) => (
                    <div key={user.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${user.isCurrentUser ? 'bg-orange-500/5 border-orange-500/20' : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-100 dark:border-neutral-800'}`}>
                       <div className="flex items-center gap-3 min-w-0">
                          <img src={user.photoURL} className="w-10 h-10 rounded-xl object-cover" alt="" />
                          <div className="min-w-0">
                             <p className={`text-xs font-bold truncate flex items-center gap-2 ${user.isCurrentUser ? 'text-orange-600' : 'text-neutral-900 dark:text-neutral-300'}`}>
                               {user.isCurrentUser ? 'Você' : user.displayName}
                               {user.isPremium && <span className="text-[10px]">{user.premiumEmoji || '✨'}</span>}
                             </p>
                             <p className="text-[10px] font-mono text-neutral-500">{formatTime(user.elapsed)}</p>
                          </div>
                       </div>
                       {!user.isCurrentUser && (
                         <button 
                          onClick={() => onIncentive(user.id)}
                          className="bg-neutral-200 dark:bg-neutral-800 hover:bg-blue-600 hover:text-white text-neutral-600 dark:text-neutral-400 p-2.5 rounded-xl transition-all active:scale-90"
                          title="Incentivar"
                         >
                           💪
                         </button>
                       )}
                    </div>
                   ))
                 ) : (
                   <p className="text-center text-[10px] text-neutral-400 font-bold uppercase py-8">Ninguém estudando agora.</p>
                 )}
              </div>
           </div>

           {/* Ranking Diário do Ciclo */}
           <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-[2.5rem] overflow-hidden shadow-xl">
              <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50 flex justify-between items-center">
                 <h3 className="font-black text-neutral-900 dark:text-white text-xs uppercase tracking-widest italic">Top Hoje: {userStats.ciclo}</h3>
                 <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">Dia Atual</span>
              </div>
              <div className="p-6 space-y-4">
                 {dailyRanking.length > 0 ? dailyRanking.map((u, i) => (
                   <div key={u.id} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                         <span className="text-[10px] font-black text-neutral-400 w-4">#{i+1}</span>
                         <img src={u.photoURL} className="w-8 h-8 rounded-lg object-cover grayscale group-hover:grayscale-0 transition-all" alt="" />
                         <span className={`text-xs font-bold flex items-center gap-2 ${u.isCurrentUser ? 'text-blue-600' : 'text-neutral-700 dark:text-neutral-300'}`}>
                           {u.isCurrentUser ? 'Você' : u.displayName.split(' ')[0]}
                           {u.isPremium && <span className="text-[10px]">{u.premiumEmoji || '✨'}</span>}
                         </span>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-mono font-black text-neutral-900 dark:text-white">{formatTime(u.dailyStudyTime)}</p>
                      </div>
                   </div>
                 )) : (
                   <p className="text-center text-[10px] text-neutral-400 font-bold uppercase py-8">Nenhum registro hoje.</p>
                 )}
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};

export default StudyView;
