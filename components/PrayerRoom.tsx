
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UserMode, ScriptureSlide } from '../types';
import { PRAYER_SESSIONS, PRAYER_INSTRUMENTALS, INTERCESSION_SLIDES } from '../data/curatedContent';
import YouTubePlayer from './YouTubePlayer';
import KidButton from './KidButton';

const PrayerRoom: React.FC<{ mode: UserMode }> = ({ mode }) => {
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [intercessionMode, setIntercessionMode] = useState(false);
  const [useCamera, setUseCamera] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeInstrumental, setActiveInstrumental] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const isTeen = mode === UserMode.TEEN;

  const currentSeason = useMemo(() => {
    const month = new Date().getMonth();
    if (month >= 11 || month <= 1) return "Winter/Advent";
    if (month >= 2 && month <= 4) return "Spring/Renewal";
    if (month >= 5 && month <= 7) return "Summer/Harvest";
    return "Autumn/Reflection";
  }, []);

  const seasonalSessions = useMemo(() => {
    return [...PRAYER_SESSIONS].sort((a, b) => {
      if (a.season === currentSeason) return -1;
      if (b.season === currentSeason) return 1;
      return 0;
    });
  }, [currentSeason]);

  useEffect(() => {
    let interval: any;
    if (intercessionMode) {
      interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % INTERCESSION_SLIDES.length);
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [intercessionMode]);

  // Camera integration
  useEffect(() => {
    const startCamera = async () => {
      if (useCamera && intercessionMode) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (err) {
          console.error("Camera access denied", err);
          setUseCamera(false);
        }
      } else {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      }
    };
    startCamera();
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    };
  }, [useCamera, intercessionMode]);

  const toggleIntercession = () => {
    setIntercessionMode(!intercessionMode);
    if (!intercessionMode) {
      setActiveInstrumental(PRAYER_INSTRUMENTALS[Math.floor(Math.random() * PRAYER_INSTRUMENTALS.length)]);
    } else {
      setActiveInstrumental(null);
      setUseCamera(false);
    }
  };

  if (intercessionMode) {
    const slide = INTERCESSION_SLIDES[currentSlide];
    return (
      <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-10 animate-fade-in ${isTeen ? 'bg-slate-950 text-slate-100' : 'bg-pink-900 text-white'}`}>
        {/* Background Camera Feed (Prayer Mirror) */}
        {useCamera && (
          <div className="absolute inset-0 z-0 overflow-hidden">
             <video 
               ref={videoRef} 
               autoPlay 
               playsInline 
               muted 
               className="w-full h-full object-cover opacity-30 blur-[2px] scale-105"
               style={{ filter: 'sepia(0.2) saturate(1.2) brightness(0.8)' }}
             />
             <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60"></div>
          </div>
        )}

        <div className="absolute top-10 right-10 z-20 flex gap-4">
          <button 
            onClick={() => setUseCamera(!useCamera)}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${useCamera ? 'bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]' : 'bg-white/10 border-white/20 text-white/60'}`}
          >
            {useCamera ? 'Mirror On • Live' : 'Enable Prayer Mirror'}
          </button>
          <KidButton mode={mode} color="red" onClick={toggleIntercession}>End Intercession</KidButton>
        </div>

        {/* Audio Visualizer (Sound Driver Integration) */}
        <div className="absolute bottom-40 w-full flex justify-center gap-1 opacity-40 z-10">
          {[...Array(30)].map((_, i) => (
            <div key={i} className="w-1.5 bg-pink-400 rounded-full animate-pulse" style={{ height: `${Math.random() * 60 + 20}px`, animationDelay: `${i * 0.05}s` }}></div>
          ))}
        </div>

        <div className="max-w-4xl text-center space-y-12 animate-fade-in z-10 relative" key={currentSlide}>
           <div className="text-pink-500 text-8xl mb-12 animate-pulse drop-shadow-[0_0_30px_rgba(236,72,153,0.6)]">🙏</div>
           <p className="text-4xl md:text-6xl font-serif italic leading-relaxed tracking-tight drop-shadow-lg">
             "{slide.text}"
           </p>
           <p className="text-2xl font-black uppercase tracking-[0.5em] text-pink-400 opacity-90 drop-shadow-md">
             — {slide.reference}
           </p>
        </div>

        <div className="fixed bottom-12 w-full flex flex-col items-center gap-6 z-20">
           <div className="flex items-center gap-4 bg-black/40 backdrop-blur-2xl px-8 py-3 rounded-full border border-white/20 shadow-2xl">
              <div className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Atmosphere: {activeInstrumental?.title}</p>
           </div>
           <div className="flex gap-4">
              {[...Array(INTERCESSION_SLIDES.length)].map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-1000 ${currentSlide === i ? 'bg-pink-500 w-16' : 'bg-white/20 w-6'}`}></div>
              ))}
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-6xl mx-auto rounded-[4rem] p-12 border-4 shadow-2xl transition-all duration-700 ${isTeen ? 'bg-slate-900 border-indigo-900/40 text-slate-100' : 'bg-pink-50 border-pink-200'}`}>
      <div className="text-center mb-16">
        <div className="flex justify-center mb-10">
           <div className="px-6 py-2 bg-pink-500/10 border border-pink-500/20 rounded-full text-[10px] font-black text-pink-500 uppercase tracking-[0.3em] shadow-sm">
             Vault Verified • Current Season: {currentSeason}
           </div>
        </div>
        <h2 className={`text-7xl font-black mb-8 tracking-tighter ${isTeen ? 'text-indigo-400' : 'text-pink-600'}`}>
          Intercession Room
        </h2>
        <p className={`text-2xl font-medium mb-14 max-w-3xl mx-auto opacity-70 leading-relaxed ${isTeen ? 'text-slate-300' : 'text-pink-900'}`}>
          "Pray without ceasing." Connect with global intercession sessions and utilize the Prayer Mirror for focused presence.
        </p>
        
        <KidButton 
          mode={mode} 
          color={isTeen ? "indigo" : "red"} 
          onClick={toggleIntercession}
          className="mx-auto !px-20 !py-10 text-4xl shadow-[0_30px_60px_rgba(236,72,153,0.3)] hover:shadow-pink-500/50 transition-all border-b-[12px] active:border-b-0 hover:-translate-y-2"
        >
          Enter Deep Prayer
        </KidButton>
      </div>

      <div className="border-t border-slate-700/10 pt-20">
        <h3 className="text-sm font-black uppercase tracking-[0.5em] mb-12 text-center opacity-40">Official Character Repositories</h3>
        {activeSession ? (
          <div className="space-y-12 animate-fade-in">
            <div className="rounded-[3rem] overflow-hidden border-8 border-white/5 shadow-2xl">
               <YouTubePlayer videoId={activeSession} title="Prayer Session" mode={mode} />
            </div>
            <div className="flex justify-center">
              <KidButton mode={mode} color={isTeen ? "slate" : "red"} onClick={() => setActiveSession(null)} className="!px-12">Back to Repository</KidButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {seasonalSessions.map(session => (
              <div 
                key={session.id}
                onClick={() => setActiveSession(session.id)}
                className={`cursor-pointer group rounded-[3rem] overflow-hidden border-4 transition-all duration-500 hover:scale-[1.03] ${isTeen ? 'bg-slate-800 border-slate-700 hover:border-indigo-500' : 'bg-white border-pink-100 hover:border-pink-300'}`}
              >
                <div className="relative aspect-video">
                  <img src={session.thumbnail} className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-700" alt={session.title} />
                  <div className={`absolute top-6 left-6 px-5 py-2 rounded-full text-[10px] font-black text-white uppercase tracking-widest backdrop-blur-xl border border-white/20 shadow-lg ${session.season === currentSeason ? 'bg-pink-600' : 'bg-black/60'}`}>
                    {session.season} Session {session.season === currentSeason && "• ACTIVE NOW"}
                  </div>
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 flex items-center justify-center transition-all">
                    <div className="w-24 h-24 bg-white/10 backdrop-blur-2xl rounded-full flex items-center justify-center text-5xl border border-white/30 transform group-hover:scale-110 shadow-2xl transition-transform">▶️</div>
                  </div>
                </div>
                <div className="p-10">
                  <h3 className="font-black text-3xl mb-3 tracking-tight">{session.title}</h3>
                  <p className={`text-xs font-black uppercase tracking-widest opacity-60 ${isTeen ? 'text-indigo-400' : 'text-pink-500'}`}>{session.minister}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrayerRoom;
