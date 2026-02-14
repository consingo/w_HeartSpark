
import { UserMode, ScriptureSlide } from "../types";

export interface CuratedItem {
  id: string;
  title: string;
  thumbnail: string;
  minister?: string;
  mode: UserMode;
  cost: number;
  category: 'movie' | 'sermon' | 'music' | 'story';
  // Added type property to distinguish between audio and video content in SermonPlayer
  type?: 'video' | 'audio';
}

const generateStarterIds = (prefix: string, count: number) => 
  Array.from({ length: count }, (_, i) => `${prefix}-starter-${i + 1}`);

export const STARTER_IDS = {
  movies: generateStarterIds('m', 100),
  songs: generateStarterIds('mu', 100),
  sermons: generateStarterIds('s', 100),
  stories: generateStarterIds('st', 200),
};

export const EXPANSION_PACKS: CuratedItem[] = [
  { id: "exp-mv-1", title: "Mount Zion Classics Pack", thumbnail: "https://img.youtube.com/vi/9mY3_W3lQpE/0.jpg", mode: UserMode.TEEN, cost: 500, category: 'movie' },
  { id: "exp-sr-1", title: "Pastor Chris Kids World 2", thumbnail: "https://img.youtube.com/vi/g75bF6pP6tA/0.jpg", mode: UserMode.KID, cost: 300, category: 'sermon' },
  { id: "exp-mu-1", title: "Ultimate Worship Collection", thumbnail: "https://img.youtube.com/vi/R_C7Wz3_H9Q/0.jpg", mode: UserMode.TEEN, cost: 200, category: 'music' },
  { id: "exp-st-1", title: "50 New Moral Parables", thumbnail: "https://picsum.photos/seed/story/400/400", mode: UserMode.KID, cost: 400, category: 'story' }
];

// Official YouTube content from Christ Embassy and The SCOAN
// Added type: 'video' to curated sermons for type safety in SermonPlayer component
export const CURATED_SERMONS: CuratedItem[] = [
  { id: "g75bF6pP6tA", title: "The Power of Your Mind", minister: "Pastor Chris (Christ Embassy)", mode: UserMode.TEEN, cost: 0, category: 'sermon', thumbnail: "https://img.youtube.com/vi/g75bF6pP6tA/0.jpg", type: 'video' },
  { id: "uYqM8vN9z1E", title: "Atmosphere for Miracles", minister: "Pastor Chris (Christ Embassy)", mode: UserMode.KID, cost: 0, category: 'sermon', thumbnail: "https://img.youtube.com/vi/uYqM8vN9z1E/0.jpg", type: 'video' },
  { id: "5g1zO9YpT0Q", title: "Distance is Not a Barrier", minister: "The SCOAN (TB Joshua)", mode: UserMode.TEEN, cost: 0, category: 'sermon', thumbnail: "https://img.youtube.com/vi/5g1zO9YpT0Q/0.jpg", type: 'video' },
  { id: "6C_6Z0Q8XzY", title: "Prophetic Insight", minister: "The SCOAN (TB Joshua)", mode: UserMode.KID, cost: 0, category: 'sermon', thumbnail: "https://img.youtube.com/vi/6C_6Z0Q8XzY/0.jpg", type: 'video' },
  { id: "8B_6vP1z0_k", title: "Victory over Circumstances", minister: "Pastor Chris (Christ Embassy)", mode: UserMode.TEEN, cost: 0, category: 'sermon', thumbnail: "https://img.youtube.com/vi/8B_6vP1z0_k/0.jpg", type: 'video' }
];

export const PRAYER_SESSIONS = [
  { id: "uYqM8vN9z1E", title: "Global Intercession", minister: "Pastor Chris Oyakhilome", thumbnail: "https://img.youtube.com/vi/uYqM8vN9z1E/0.jpg", season: "Winter/Advent" },
  { id: "5g1zO9YpT0Q", title: "Miracle Prayer Night", minister: "The SCOAN Official", thumbnail: "https://img.youtube.com/vi/5g1zO9YpT0Q/0.jpg", season: "Spring/Renewal" },
  { id: "g75bF6pP6tA", title: "Worship & Prayer Session", minister: "Christ Embassy Music", thumbnail: "https://img.youtube.com/vi/g75bF6pP6tA/0.jpg", season: "Summer/Harvest" },
  { id: "6C_6Z0Q8XzY", title: "Faith Revival Session", minister: "The SCOAN Ministry", thumbnail: "https://img.youtube.com/vi/6C_6Z0Q8XzY/0.jpg", season: "Autumn/Reflection" }
];

export const PRAYER_INSTRUMENTALS = [
  { id: "inst-1", title: "Deep Worship Medley", artist: "Loveworld Orchestra", url: "https://picsum.photos/seed/inst1/800/800" },
  { id: "inst-2", title: "Peaceful Presence", artist: "Healing Streams Music", url: "https://picsum.photos/seed/inst2/800/800" },
  { id: "inst-3", title: "Prophetic Atmosphere", artist: "SCOAN Worship Team", url: "https://picsum.photos/seed/inst3/800/800" }
];

export const INTERCESSION_SLIDES: ScriptureSlide[] = [
  { text: "Be anxious for nothing, but in everything by prayer and supplication...", reference: "Philippians 4:6" },
  { text: "The effective, fervent prayer of a righteous man avails much.", reference: "James 5:16" },
  { text: "Call to Me, and I will answer you, and show you great and mighty things...", reference: "Jeremiah 33:3" },
  { text: "If My people who are called by My name will humble themselves, and pray...", reference: "2 Chronicles 7:14" },
  { text: "But you, when you pray, go into your room, and when you have shut your door...", reference: "Matthew 6:6" }
];