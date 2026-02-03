
export interface Question {
  id: string;
  ciclo: string;
  modalidade: string;
  modulo: string;
  tema: string;
  problema: number;
  enunciado: string;
  alternativas: string[];
  gabarito: number;
}

export interface VideoLesson {
  id: string;
  title: string;
}

export interface LastWatched {
  lessonId: string;
  lessonTitle: string;
  courseName: string;
  platformId: string;
}

export interface ActivityItem {
  id: string;
  type: 'aula' | 'questoes' | 'apostila' | 'estudo';
  title: string;
  subtitle: string;
  timestamp: Date;
  metadata?: any;
}

export interface UserStats {
  displayName: string;
  photoURL?: string;
  totalAnswered: number;
  totalCorrect: number;
  totalErrors: number;
  streak: number;
  points: number;
  ciclo: string;
  isPremium: boolean;
  plan: 'basic' | 'premium';
  premiumEmoji?: string;
  dailyUsage: number;
  openedContentIds?: string[];
  lastDailyReset?: string;
  watchedLessons?: string[];
  lastWatched?: LastWatched;
  recentActivity?: ActivityItem[];
  dailyPointedContent?: string[];
  recentIncentive?: {
    fromName: string;
    fromId: string;
    timestamp: number;
  };
  // Novos campos de estudo
  studyActive: boolean;
  studyStartTime?: number | null;
  dailyStudyTime: number; // em segundos
  totalStudyTime: number; // em segundos
  themePreference?: 'dark' | 'light';
  weakestTheme?: {
    theme: string;
    errorCount: number;
    moduleId?: number;
  };
}
