
export enum AppView {
  HOME = 'home',
  STORIES = 'stories',
  SERMONS = 'sermons',
  MOVIES = 'movies',
  QUIZ = 'quiz',
  BIBLE = 'bible',
  PRAYER = 'prayer',
  MUSIC = 'music',
  STORE = 'store',
  DOWNLOADS = 'downloads',
  DEVOTIONAL = 'devotional',
  ADMIN = 'admin'
}

export enum UserMode {
  KID = 'kid',
  TEEN = 'teen'
}

export interface Story {
  title: string;
  content: string[];
  illustrations: string[];
  moral: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Quiz {
  title: string;
  questions: QuizQuestion[];
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  type: 'video' | 'audio';
  category: 'movie' | 'sermon' | 'music';
  minister?: string;
  mode: UserMode;
  // Added topic property to support movie filtering and resolve TypeScript error in MoviePlayer
  topic?: string;
}

export interface CharacterProgress {
  stat1: number; // Kindness / Empathy
  stat2: number; // Honesty / Integrity
  stat3: number; // Courage / Leadership
  stat4: number; // Faith / Conviction
  level: number;
  stars: number;
  unlockedContent: string[]; // IDs of "downloaded" items
  customAssets: MediaAsset[]; // Admin-added content
  installedCounts: {
    songs: number;
    movies: number;
    sermons: number;
    stories: number;
  };
}

export type BibleVersion = 'KJV' | 'NIV' | 'AMP';

export interface ActiveDownload {
  id: string;
  title: string;
  progress: number;
  category: string;
}

export interface Devotional {
  scripture: string;
  reference: string;
  reflection: string;
  prayerPrompt: string;
}

export interface ScriptureSlide {
  text: string;
  reference: string;
}