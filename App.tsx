
import React, { useState, useEffect } from 'react';
import { AppView, CharacterProgress, UserMode, ActiveDownload, MediaAsset } from './types';
import KidButton from './components/KidButton';
import StoryReader from './components/StoryReader';
import QuizGame from './components/QuizGame';
import SermonPlayer from './components/SermonPlayer';
import BibleReader from './components/BibleReader';
import PrayerRoom from './components/PrayerRoom';
import MoviePlayer from './components/MoviePlayer';
import DownloadManager from './components/DownloadManager';
import DailyDevotional from './components/DailyDevotional';
import AdminDashboard from './components/AdminDashboard';
import { STARTER_IDS, EXPANSION_PACKS, CuratedItem } from './data/curatedContent';

const App: React.FC = () => {
  const [userMode, setUserMode] = useState<UserMode>(UserMode.KID);
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [activeDownloads, setActiveDownloads] = useState<ActiveDownload[]>([]);
  
  const [progress, setProgress] = useState<CharacterProgress>(() => {
    const saved = localStorage.getItem('heartspark_v1_progress');
    if (saved) return JSON.parse(saved);
    
    return {
      stat1: 15, stat2: 12, stat3: 10, stat4: 8,
      level: 1, 
      stars: 100,
      customAssets: [],
      unlockedContent: [
        ...STARTER_IDS.movies.slice(0, 3),
        ...STARTER_IDS.songs.slice(0, 3),
        ...STARTER_IDS.sermons.slice(0, 3),
        ...STARTER_IDS.stories.slice(0, 3)
      ],
      installedCounts: { movies: 3, songs: 3, sermons: 3, stories: 3 }
    };
  });
  
  useEffect(() => {
    localStorage.setItem('heartspark_v1_progress', JSON.stringify(progress));
    document.body.style.backgroundColor = userMode === UserMode.TEEN ? '#0f172a' : '#fefaf2';
    document.body.style.color = userMode === UserMode.TEEN ? '#f8fafc' : '#451a03';
  }, [progress, userMode]);

  const isTeen = userMode === UserMode.TEEN;

  const handleDownloadStart = (pack: CuratedItem) => {
    if (progress.stars < pack.cost) return;
    const newDownload: ActiveDownload = { id: pack.id, title: pack.title, progress: 0, category: pack.category };
    setActiveDownloads(prev => [...prev, newDownload]);
    setProgress(p => ({ ...p, stars: p.stars - pack.cost }));

    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 15;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setTimeout(() => {
          setActiveDownloads(prev => prev.filter(d => d.id !== pack.id));
          setProgress(p => ({ ...p, unlockedContent: [...p.unlockedContent, pack.id], stat4: p.stat4 + 5 }));
        }, 500);
      }
      setActiveDownloads(prev => prev.map(d => d.id === pack.id ? { ...d, progress: Math.floor(current) } : d));
    }, 400);
  };

  const handleSermonComplete = (stars: number) => {
    setProgress(p => ({
      ...p,
      stars: p.stars + stars,
      stat4: p.stat4 + 2,
      level: Math.floor((p.stat1 + p.stat2 + p.stat3 + p.stat4) / 10)
    }));
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.HOME:
        return (
          <div className="max-w-7xl mx-auto px-2 md:px-4">
            <div className={`mb-8 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border-4 flex flex-col md:flex-row items-center gap-6 md:gap-10 shadow-xl transition-all ${isTeen ? 'bg-slate-800 border-indigo-500/30' : 'bg-white border-yellow-200'}`}>
              <div className="flex-1 space-y-4 md:space-y-6 w-full">
                <div className="flex justify-between items-start md:items-end">
                   <div>
                      <h2 className="text-2xl md:text-3xl font-black tracking-tighter">Profile</h2>
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-50">Level {progress.level}</p>
                   </div>
                   <div className={`px-3 py-1.5 rounded-xl border-2 font-black text-[9px] uppercase ${isTeen ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-yellow-100 border-yellow-400/20 text-yellow-700'}`}>
                     {progress.level < 5 ? 'Seedling' : progress.level < 15 ? 'Growing Disciple' : 'Warrior'}
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <StatBox label="Kindness" value={progress.stat1} color="pink" />
                  <StatBox label="Honesty" value={progress.stat2} color="green" />
                  <StatBox label="Courage" value={progress.stat3} color="red" />
                  <StatBox label="Faith" value={progress.stat4} color="indigo" />
                </div>
              </div>
              <div className={`w-full md:w-48 aspect-square md:aspect-auto md:h-48 rounded-[1.5rem] md:rounded-[2rem] flex flex-col items-center justify-center p-4 border-2 text-center ${isTeen ? 'bg-indigo-600 text-white' : 'bg-yellow-400 text-yellow-900'}`}>
                 <div className="text-4xl md:text-5xl mb-1">🏆</div>
                 <div className="text-3xl font-black">{progress.stars}</div>
                 <div className="text-[9px] font-black uppercase tracking-widest opacity-80">Stars</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10 pb-20">
              <FeatureCard mode={userMode} icon={isTeen ? "✨" : "☀️"} title="Daily Devo" desc="Message to fuel your character." btnText="Start" color={isTeen ? "indigo" : "yellow"} onClick={() => setCurrentView(AppView.DEVOTIONAL)} />
              {!isTeen && <FeatureCard mode={userMode} icon="📖" title="Stories" desc="Biblical values in tales." btnText="Read" color="green" onClick={() => setCurrentView(AppView.STORIES)} />}
              {isTeen && <FeatureCard mode={userMode} icon="📜" title="Bible Hub" desc="Scripture vault study." btnText="Study" color="indigo" onClick={() => setCurrentView(AppView.BIBLE)} />}
              <FeatureCard mode={userMode} icon="🎮" title="Values Quiz" desc="Test your integrity." btnText="Play" color={isTeen ? "slate" : "red"} onClick={() => setCurrentView(AppView.QUIZ)} />
              <FeatureCard mode={userMode} icon="🙏" title="Prayer Mirror" desc="Space for intercession." btnText="Pray" color={isTeen ? "indigo" : "red"} onClick={() => setCurrentView(AppView.PRAYER)} />
              <FeatureCard mode={userMode} icon="🎙️" title="The Pulpit" desc="Sermons for building inner man." btnText="Listen" color="purple" onClick={() => setCurrentView(AppView.SERMONS)} />
              <FeatureCard mode={userMode} icon="🎬" title="Cinema" desc="Biblical epic adventures." btnText="Watch" color="blue" onClick={() => setCurrentView(AppView.MOVIES)} />
              <FeatureCard mode={userMode} icon="📥" title="Repository" desc="Manage offline vault." btnText="Manage" color={isTeen ? "slate" : "green"} onClick={() => setCurrentView(AppView.DOWNLOADS)} />
              <FeatureCard mode={userMode} icon="⚙️" title="Admin" desc="Parental controls." btnText="Configure" color="slate" onClick={() => setCurrentView(AppView.ADMIN)} />
            </div>
          </div>
        );

      case AppView.ADMIN:
        return <AdminDashboard mode={userMode} assets={progress.customAssets} onAdd={(a) => setProgress(p => ({ ...p, customAssets: [...p.customAssets, a] }))} onRemove={(id) => setProgress(p => ({ ...p, customAssets: p.customAssets.filter(a => a.id !== id) }))} />;
      case AppView.MOVIES:
        return <MoviePlayer mode={userMode} customAssets={progress.customAssets.filter(a => a.category === 'movie')} />;
      case AppView.BIBLE: return <BibleReader mode={userMode} />;
      case AppView.PRAYER: return <PrayerRoom mode={userMode} />;
      case AppView.QUIZ: return <QuizGame topic={isTeen ? "Biblical Values & Integrity" : "Bible Hero Stories"} mode={userMode} onComplete={(s) => { setProgress(p => ({ ...p, stars: p.stars + s, stat2: p.stat2 + 5 })); setCurrentView(AppView.HOME); }} />;
      case AppView.SERMONS: return <SermonPlayer mode={userMode} customAssets={progress.customAssets.filter(a => a.category === 'sermon')} />;
      case AppView.DOWNLOADS: return <DownloadManager mode={userMode} stars={progress.stars} unlockedIds={progress.unlockedContent} onDownloadStart={handleDownloadStart} activeDownloads={activeDownloads} />;
      case AppView.DEVOTIONAL: return <DailyDevotional mode={userMode} onComplete={handleSermonComplete} />;
      case AppView.STORIES: return <StoryReader mode={userMode} topic="Compassion & Sharing" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className={`sticky top-0 z-50 px-4 md:px-10 py-3 md:py-5 border-b-2 flex justify-between items-center backdrop-blur-3xl transition-all duration-500 ${isTeen ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-yellow-100'}`}>
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView(AppView.HOME)}>
          <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl shadow-lg ${isTeen ? 'bg-indigo-600 text-white' : 'bg-yellow-400'}`}>
            {isTeen ? '🔥' : '✨'}
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl md:text-2xl font-black tracking-tighter leading-none">HeartSpark</h1>
            <p className={`text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] ${isTeen ? 'text-indigo-400' : 'text-yellow-600'}`}>Big Character</p>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-6">
          <div className="bg-slate-800/50 p-1 rounded-xl md:rounded-2xl flex gap-1 border border-slate-700">
            <button onClick={() => { setUserMode(UserMode.KID); setCurrentView(AppView.HOME); }} className={`px-3 md:px-4 py-1.5 text-[8px] md:text-[10px] font-black rounded-lg md:rounded-xl transition-all ${!isTeen ? 'bg-yellow-400 text-yellow-900 shadow-sm' : 'text-slate-500'}`}>KID</button>
            <button onClick={() => { setUserMode(UserMode.TEEN); setCurrentView(AppView.HOME); }} className={`px-3 md:px-4 py-1.5 text-[8px] md:text-[10px] font-black rounded-lg md:rounded-xl transition-all ${isTeen ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500'}`}>TEEN</button>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 ${isTeen ? 'bg-slate-800 border-indigo-500/40' : 'bg-yellow-50 border-yellow-400/40'}`}>
            <span className="text-sm md:text-lg">⭐</span>
            <span className={`text-sm md:text-lg font-black ${isTeen ? 'text-indigo-400' : 'text-yellow-600'}`}>{progress.stars}</span>
          </div>
        </div>
      </header>
      <main className="flex-1 py-6 md:py-12 px-4 md:px-6 animate-fade-in">
        {currentView !== AppView.HOME && (
          <div className="max-w-7xl mx-auto mb-6 flex justify-between items-center">
            <KidButton mode={userMode} color={isTeen ? "slate" : "purple"} onClick={() => setCurrentView(AppView.HOME)} className="!py-2 !px-4 text-[10px] uppercase font-black">← Home</KidButton>
            <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border-2 ${isTeen ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-purple-100 border-purple-200 text-purple-600'}`}>Verified</div>
          </div>
        )}
        {renderContent()}
      </main>
    </div>
  );
};

const StatBox = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="p-3 rounded-xl bg-black/5 border border-black/5">
    <div className="text-[8px] font-black uppercase tracking-widest opacity-40 mb-1">{label}</div>
    <div className="flex items-center gap-2">
      <span className={`text-lg font-black text-${color}-500`}>{value}</span>
      <div className="flex-1 h-1 bg-black/10 rounded-full overflow-hidden">
        <div className={`h-full bg-${color}-500 transition-all duration-1000`} style={{ width: `${Math.min(value, 100)}%` }}></div>
      </div>
    </div>
  </div>
);

const FeatureCard = ({ icon, title, desc, btnText, color, onClick, mode }: any) => {
  const isTeen = mode === UserMode.TEEN;
  return (
    <div onClick={onClick} className={`group cursor-pointer p-6 md:p-8 transition-all duration-300 active:scale-95 flex flex-col items-center text-center ${isTeen ? 'bg-slate-800/80 rounded-[2rem] border-2 border-slate-700 active:border-indigo-500' : 'bg-white rounded-[2rem] border-b-4 border-gray-100 active:bg-yellow-50 shadow-lg'}`}>
      <div className="text-5xl md:text-6xl mb-4 transition-transform group-hover:scale-110">{icon}</div>
      <h3 className={`text-xl md:text-2xl font-black mb-2 tracking-tighter ${isTeen ? 'text-white' : 'text-gray-800'}`}>{title}</h3>
      <p className={`text-xs mb-6 font-medium opacity-60 px-2 ${isTeen ? 'text-slate-300' : 'text-gray-600'}`}>{desc}</p>
      <KidButton mode={mode} color={color} onClick={onClick} className="w-full mt-auto !py-2.5 !text-sm">{btnText}</KidButton>
    </div>
  );
};

export default App;
