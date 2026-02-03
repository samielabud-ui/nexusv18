
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import StatsDashboard from './components/StatsDashboard';
import QuestionsView from './components/QuestionsView';
import PBLView from './components/PBLView';
import MorfoView from './components/MorfoView';
import HPView from './components/HPView';
import StudyView from './components/StudyView';
import PremiumView from './components/PremiumView';
import AuthView from './components/AuthView';
import CycleSelection from './components/CycleSelection';
import UserProfileMenu from './components/UserProfileMenu';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, updateDoc, onSnapshot, collection, query, increment, arrayUnion } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { UserStats, ActivityItem } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'inicio' | 'questoes' | 'pbl' | 'premium' | 'morfo' | 'hp' | 'foco'>('inicio');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  
  const [userStats, setUserStats] = useState<UserStats>({
    displayName: '',
    totalAnswered: 0,
    totalCorrect: 0,
    totalErrors: 0,
    streak: 0,
    points: 0,
    ciclo: '',
    isPremium: false,
    plan: 'basic',
    dailyUsage: 0,
    openedContentIds: [],
    dailyPointedContent: [],
    studyActive: false,
    dailyStudyTime: 0,
    totalStudyTime: 0,
    themePreference: 'dark'
  });

  const [allUsersRanking, setAllUsersRanking] = useState<any[]>([]);
  const [activeStudyTime, setActiveStudyTime] = useState(0);
  const [isTabActive, setIsTabActive] = useState(true);
  const studyIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (userStats.themePreference) setTheme(userStats.themePreference);
  }, [userStats.themePreference]);

  // Listener de Visibilidade para Anti-Cheat
  useEffect(() => {
    const handleVisibilityChange = () => {
      const active = document.visibilityState === 'visible';
      setIsTabActive(active);
      if (!active && userStats.studyActive) {
        // Opcional: Notificar que pausou ou apenas reduzir precisão
        console.log("Usuário saiu da aba - Integridade Nexus ativada");
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [userStats.studyActive]);

  useEffect(() => {
    if (userStats.studyActive && userStats.studyStartTime && isTabActive) {
      if (!studyIntervalRef.current) {
        studyIntervalRef.current = window.setInterval(() => {
          const elapsed = Math.floor((Date.now() - (userStats.studyStartTime || 0)) / 1000);
          setActiveStudyTime(elapsed);
        }, 1000);
      }
    } else {
      if (studyIntervalRef.current) {
        clearInterval(studyIntervalRef.current);
        studyIntervalRef.current = null;
      }
    }
    return () => { if (studyIntervalRef.current) clearInterval(studyIntervalRef.current); };
  }, [userStats.studyActive, userStats.studyStartTime, isTabActive]);

  useEffect(() => {
    let unsubStats: (() => void) | undefined;
    let unsubRanking: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const userDocRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          
          if (userSnap.exists() && userSnap.data().setupComplete) {
            setNeedsSetup(false);
            unsubStats = onSnapshot(userDocRef, async (docSnap) => {
              if (docSnap.exists()) {
                const data = docSnap.data();
                const today = new Date().toISOString().split('T')[0];
                let dailyStudyTime = data.dailyStudyTime || 0;

                if (data.lastDailyReset !== today) {
                   dailyStudyTime = 0;
                   await updateDoc(userDocRef, { 
                     questionsToday: 0,
                     dailyStudyTime: 0,
                     lastDailyReset: today,
                     dailyPointedContent: []
                   });
                }

                setUserStats({
                  ...data,
                  displayName: data.displayName || '',
                  plan: data.plan || 'basic',
                  dailyUsage: (data.openedContentIds || []).length,
                  dailyStudyTime
                } as any);
              }
            });

            const q = query(collection(db, "users"));
            unsubRanking = onSnapshot(q, (snapshot) => {
              const allUsers = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data(),
                isCurrentUser: doc.id === currentUser.uid 
              }));
              setAllUsersRanking(allUsers);
            });
          } else {
            setNeedsSetup(true);
          }
          setUser(currentUser);
        } else {
          setUser(null);
          setNeedsSetup(false);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubStats) unsubStats();
      if (unsubRanking) unsubRanking();
    };
  }, []);

  const startStudySession = async () => {
    if (!user) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      const userData = userSnap.data();

      // Ativação do foguinho (streak) logo no início
      let newStreak = userData?.streak || 0;
      const lastActiveDate = userData?.lastActiveDate;
      if (!lastActiveDate) {
        newStreak = 1;
      } else {
        const last = new Date(lastActiveDate);
        const curr = new Date(today);
        const diff = Math.ceil(Math.abs(curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 1) newStreak += 1;
        else if (diff > 1) newStreak = 1;
      }

      await updateDoc(userRef, {
        studyActive: true,
        studyStartTime: Date.now(),
        lastActiveDate: today,
        streak: newStreak
      });
    } catch (err) {
      console.error(err);
    }
  };

  const stopStudySession = async () => {
    if (!user || !userStats.studyStartTime) return;
    try {
      const elapsedSeconds = Math.floor((Date.now() - userStats.studyStartTime) / 1000);
      const minutes = elapsedSeconds / 60;
      
      // Lógica de Pontuação Não-Linear
      // < 20 min = 0 pts
      // 20 min = ~8 pts
      // 40 min = ~28 pts
      // 60 min = ~58 pts
      let earnedPoints = 0;
      if (minutes >= 20) {
        earnedPoints = Math.floor(Math.pow(minutes / 20, 1.8) * 8);
      }

      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        studyActive: false,
        studyStartTime: null,
        dailyStudyTime: increment(elapsedSeconds),
        totalStudyTime: increment(elapsedSeconds),
        points: increment(earnedPoints)
      });

      addActivity({
        id: `estudo_${Date.now()}`,
        type: 'estudo',
        title: 'Sessão de Foco',
        subtitle: `${Math.floor(minutes)} min (+${earnedPoints} pts)`,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const addActivity = async (item: Omit<ActivityItem, 'timestamp'>) => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      const currentHistory = userSnap.data()?.recentActivity || [];
      const newActivity = { ...item, timestamp: new Date() };
      const updated = [newActivity, ...currentHistory.filter((a: any) => a.id !== item.id)].slice(0, 6);
      await updateDoc(userRef, { recentActivity: updated });
    } catch (err) { console.error(err); }
  };

  const handleIncentive = async (targetUserId: string) => {
    if (!user) return;
    try {
      const targetRef = doc(db, "users", targetUserId);
      await updateDoc(targetRef, {
        recentIncentive: {
          fromName: userStats.displayName.split(' ')[0],
          fromId: user.uid,
          timestamp: Date.now()
        }
      });
    } catch (err) { console.error(err); }
  };

  if (loading) return null;
  if (!user) return <AuthView />;
  if (needsSetup) return <CycleSelection onComplete={() => setNeedsSetup(false)} />;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#0a0a0a] text-neutral-900 dark:text-[#f5f5f5] flex flex-col relative overflow-x-hidden transition-colors duration-300">
      <Header 
        currentView={view} 
        onNavigate={setView} 
        userStats={userStats} 
        onOpenProfile={() => setProfileMenuOpen(true)}
        activeStudyTime={activeStudyTime}
      />
      <UserProfileMenu isOpen={profileMenuOpen} onClose={() => setProfileMenuOpen(false)} userStats={userStats} />
      
      <main className="max-w-[1400px] mx-auto pb-20 px-4 md:px-8 w-full flex-grow">
        {view === 'inicio' ? (
          <StatsDashboard stats={userStats} allUsers={allUsersRanking} onNavigate={(v) => setView(v)} />
        ) : (
          <div className="pt-8 md:pt-12">
            {view === 'questoes' && <QuestionsView userStats={userStats} onNavigateToPremium={() => setView('premium')} onAddActivity={addActivity} />}
            {view === 'pbl' && <PBLView userDisplayName={userStats.displayName} userStats={userStats} onNavigateToPremium={() => setView('premium')} onAddActivity={addActivity} />}
            {view === 'morfo' && <MorfoView userStats={userStats} onNavigateToPremium={() => setView('premium')} onAddActivity={addActivity} />}
            {view === 'hp' && <HPView isPremium={userStats.plan === 'premium'} onNavigateToPremium={() => setView('premium')} onAddActivity={addActivity} userStats={userStats} />}
            {view === 'premium' && <PremiumView userStats={userStats} onAddActivity={addActivity} />}
            {view === 'foco' && (
              <StudyView 
                userStats={userStats} 
                onStart={startStudySession} 
                onStop={stopStudySession} 
                allUsers={allUsersRanking}
                currentElapsed={activeStudyTime}
                isTabActive={isTabActive}
                onIncentive={handleIncentive}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
