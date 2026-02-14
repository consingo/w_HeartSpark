
import React, { useState, useMemo } from 'react';
import { UserMode, MediaAsset } from '../types';
import KidButton from './KidButton';
import YouTubePlayer from './YouTubePlayer';

const TOPICS = ["All Topics", "Parables", "Miracles", "Faith", "End Times"];

interface MoviePlayerProps {
  mode: UserMode;
  customAssets: MediaAsset[];
}

const MoviePlayer: React.FC<MoviePlayerProps> = ({ mode, customAssets }) => {
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [filterTopic, setFilterTopic] = useState("All Topics");

  const isTeen = mode === UserMode.TEEN;

  const movies = useMemo(() => {
    const starters = Array.from({ length: 20 }, (_, i) => ({
      id: `starter-mv-${i}`,
      title: `Faith Hero Part ${i + 1}`,
      minister: "Mount Zion",
      topic: TOPICS[1 + (i % (TOPICS.length - 1))],
      thumbnail: `https://picsum.photos/seed/movie-${i}/800/450`,
      url: "9mY3_W3lQpE" // Placeholder YouTube ID
    }));
    
    return [...customAssets, ...starters].filter(m => 
      filterTopic === "All Topics" || m.topic === filterTopic
    );
  }, [customAssets, filterTopic]);

  const isYouTube = (url: string) => !url.includes('.') || url.length < 15;

  return (
    <div className={`max-w-7xl mx-auto p-10 rounded-[3.5rem] border-4 shadow-2xl ${isTeen ? 'bg-slate-800 border-indigo-900/50' : 'bg-blue-50 border-blue-100'}`}>
      <div className="text-center mb-12">
        <h2 className="text-5xl font-black mb-6">Character Cinema 🎬</h2>
        <div className="flex justify-center gap-4">
          <select 
            value={filterTopic} 
            onChange={e => setFilterTopic(e.target.value)}
            className="bg-slate-900 border-2 border-slate-700 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest outline-none focus:border-indigo-500"
          >
            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {selectedMovie ? (
        <div className="animate-fade-in space-y-8">
          <div className="rounded-[2.5rem] overflow-hidden border-8 border-slate-900 shadow-2xl bg-black aspect-video relative">
            {isYouTube(selectedMovie.url) ? (
              <YouTubePlayer videoId={selectedMovie.url} title={selectedMovie.title} mode={mode} />
            ) : (
              <video 
                src={selectedMovie.url} 
                controls 
                autoPlay 
                className="w-full h-full"
              />
            )}
          </div>
          <div className="text-center">
            <h3 className="text-3xl font-black mb-2">{selectedMovie.title}</h3>
            <p className="text-indigo-400 font-black uppercase tracking-[0.2em] text-[10px] mb-8">{selectedMovie.minister || "Official Release"}</p>
            <KidButton mode={mode} color="indigo" onClick={() => setSelectedMovie(null)} className="!px-12">Back to Library</KidButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
          {movies.map(movie => (
            <div 
              key={movie.id} 
              onClick={() => setSelectedMovie(movie)}
              className="group cursor-pointer rounded-[2rem] overflow-hidden border-2 border-slate-700 hover:border-indigo-500 transition-all hover:scale-[1.03]"
            >
              <div className="aspect-video relative overflow-hidden bg-slate-900">
                <img src={movie.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={movie.title} />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-3xl">▶️</div>
                </div>
              </div>
              <div className="p-6">
                <h4 className="font-black text-lg mb-1 truncate">{movie.title}</h4>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{movie.minister}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MoviePlayer;
