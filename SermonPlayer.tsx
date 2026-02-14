
import React, { useState, useMemo } from 'react';
import { UserMode, MediaAsset } from '../types';
import KidButton from './KidButton';
import { CURATED_SERMONS } from '../data/curatedContent';
import YouTubePlayer from './YouTubePlayer';

const MINISTERS = ["All Ministries", "Christ Embassy (Pastor Chris)", "The SCOAN (Official)"];
const TOPICS = ["All Topics", "Faith", "Miracles", "Mind Power", "Prophecy", "Love", "Victory", "Salvation"];

interface SermonPlayerProps {
  mode: UserMode;
  customAssets: MediaAsset[];
}

const SermonPlayer: React.FC<SermonPlayerProps> = ({ mode, customAssets }) => {
  const [selectedSermon, setSelectedSermon] = useState<any | null>(null);
  const [filterMinister, setFilterMinister] = useState("All Ministries");
  const [filterTopic, setFilterTopic] = useState("All Topics");
  
  const isTeen = mode === UserMode.TEEN;
  
  const filteredSermons = useMemo(() => {
    const curated = CURATED_SERMONS
      .filter(s => s.mode === mode)
      .filter(s => {
        if (filterMinister === "All Ministries") return true;
        if (filterMinister.includes("Christ Embassy") && s.minister?.includes("Christ Embassy")) return true;
        if (filterMinister.includes("SCOAN") && s.minister?.includes("SCOAN")) return true;
        return false;
      })
      .filter(s => filterTopic === "All Topics" || s.title.toLowerCase().includes(filterTopic.toLowerCase()));

    const custom = customAssets.map(a => ({
      id: a.id,
      title: a.title,
      minister: a.minister || "Added Asset",
      thumbnail: a.thumbnail,
      url: a.url,
      type: a.type
    }));

    return [...custom, ...curated];
  }, [mode, filterMinister, filterTopic, customAssets]);

  const handlePlaySermon = (sermon: any) => {
    setSelectedSermon(sermon);
  };

  const isYouTube = (url: string) => !url.includes('.') || url.length < 15;

  return (
    <div className={`max-w-6xl mx-auto rounded-[3.5rem] p-12 border-4 shadow-2xl transition-all ${isTeen ? 'bg-slate-800 border-indigo-900/50 text-slate-100' : 'bg-purple-50 border-purple-200'}`}>
      <div className="text-center mb-16">
        <h2 className={`text-6xl font-black mb-6 tracking-tighter ${isTeen ? 'text-indigo-400' : 'text-purple-800'}`}>
          The Sermon Hub 🎙️
        </h2>
        
        <div className="flex flex-col md:flex-row justify-center items-center gap-6">
          <select 
            value={filterMinister}
            onChange={(e) => setFilterMinister(e.target.value)}
            className="px-8 py-3 rounded-2xl text-xs font-black uppercase bg-slate-900 border-2 border-slate-700 outline-none focus:border-indigo-500"
          >
            {MINISTERS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select 
            value={filterTopic}
            onChange={(e) => setFilterTopic(e.target.value)}
            className="px-8 py-3 rounded-2xl text-xs font-black uppercase bg-slate-900 border-2 border-slate-700 outline-none focus:border-indigo-500"
          >
            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {selectedSermon ? (
        <div className="animate-fade-in space-y-10">
           <div className={`relative aspect-video rounded-[3rem] overflow-hidden border-8 bg-black ${isTeen ? 'border-indigo-500/30' : 'border-white shadow-2xl'}`}>
              {isYouTube(selectedSermon.id || selectedSermon.url) ? (
                <YouTubePlayer videoId={selectedSermon.id || selectedSermon.url} title={selectedSermon.title} mode={mode} />
              ) : (
                selectedSermon.type === 'video' ? (
                  <video src={selectedSermon.url} controls autoPlay className="w-full h-full" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-10 bg-slate-900">
                    <div className="text-6xl mb-6">🎵</div>
                    <audio src={selectedSermon.url} controls autoPlay className="w-full max-w-md" />
                  </div>
                )
              )}
           </div>
           <div className="text-center">
              <h3 className="text-4xl font-black mb-3">{selectedSermon.title}</h3>
              <p className="text-indigo-500 font-black uppercase tracking-[0.3em] text-xs">{selectedSermon.minister}</p>
              <div className="mt-10 flex justify-center">
                 <KidButton mode={mode} color={isTeen ? "slate" : "purple"} onClick={() => setSelectedSermon(null)} className="!px-12">Close Library</KidButton>
              </div>
           </div>
        </div>
      ) : (
        <div className="max-h-[60vh] overflow-y-auto pr-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {filteredSermons.map(v => (
              <div 
                key={v.id} 
                onClick={() => handlePlaySermon(v)}
                className={`cursor-pointer group overflow-hidden rounded-[3rem] border-4 transition-all hover:scale-[1.03] ${isTeen ? 'bg-slate-900 border-slate-700 hover:border-indigo-500' : 'bg-white border-purple-100'}`}
              >
                <div className="relative aspect-video">
                  <img src={v.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={v.title} />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 flex items-center justify-center">
                    <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-4xl border border-white/20 group-hover:scale-110 transition-transform">
                      {v.type === 'audio' ? '🔊' : '▶️'}
                    </div>
                  </div>
                </div>
                <div className="p-10">
                  <h4 className="font-black text-2xl mb-3 line-clamp-1">{v.title}</h4>
                  <p className="text-xs font-black uppercase tracking-widest text-indigo-400">{v.minister}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SermonPlayer;
