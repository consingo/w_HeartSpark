
import React, { useState, useEffect, useRef } from 'react';
import { UserMode, Devotional } from '../types';
import { generateDevotional } from '../services/geminiService';
import KidButton from './KidButton';

interface DailyDevotionalProps {
  mode: UserMode;
  onComplete: (stars: number) => void;
}

const DailyDevotional: React.FC<DailyDevotionalProps> = ({ mode, onComplete }) => {
  const [devotional, setDevotional] = useState<Devotional | null>(null);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const isTeen = mode === UserMode.TEEN;

  useEffect(() => {
    const fetchDevo = async () => {
      try {
        const data = await generateDevotional(mode);
        setDevotional(data);
      } catch (err) {
        console.error("Failed to load devotional", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDevo();
  }, [mode]);

  // Microphone and Sound Driver Integration (Web Audio API)
  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyzerRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyzerRef.current);
        
        analyzerRef.current.fftSize = 256;
        setIsRecording(true);
        drawWaveform();
      } catch (err) {
        console.error("Microphone access denied", err);
      }
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    // Simulate transcription for demo
    setTranscription("Thank you for this word of encouragement today. Help me to be a light in my school and family. Amen.");
  };

  const drawWaveform = () => {
    if (!canvasRef.current || !analyzerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const bufferLength = analyzerRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyzerRef.current!.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        ctx.fillStyle = isTeen ? `rgba(99, 102, 241, ${dataArray[i]/255})` : `rgba(34, 197, 94, ${dataArray[i]/255})`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
    };
    draw();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-8 text-center">
        <div className={`w-24 h-24 border-8 border-t-transparent rounded-full animate-spin ${isTeen ? 'border-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.2)]' : 'border-yellow-400'}`}></div>
        <p className={`text-2xl font-black uppercase tracking-widest ${isTeen ? 'text-slate-400' : 'text-yellow-600'}`}>
          Aligning character modules...
        </p>
      </div>
    );
  }

  if (!devotional) return <div>Hardware Sync Failure. Check Repository.</div>;

  return (
    <div className={`max-w-4xl mx-auto rounded-[4rem] p-12 md:p-20 border-4 shadow-2xl animate-fade-in relative transition-all duration-500 ${isTeen ? 'bg-slate-800 border-indigo-900/50 text-slate-100' : 'bg-white border-yellow-100'}`}>
      <div className="text-center mb-16">
        <div className="text-7xl mb-6 transform hover:scale-110 transition-transform duration-500 cursor-default">{isTeen ? '✨' : '☀️'}</div>
        <h2 className={`text-6xl font-black mb-4 tracking-tighter ${isTeen ? 'text-indigo-400' : 'text-yellow-600'}`}>
          Daily Devotional
        </h2>
        <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-[10px]">Vault Asset • Decrypted Successfully</p>
      </div>

      <div className="space-y-16">
        <section className={`p-10 rounded-[3rem] border-2 transition-all duration-500 hover:shadow-xl ${isTeen ? 'bg-slate-900/50 border-slate-700 hover:border-indigo-500/50' : 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100/50'}`}>
          <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400 mb-8 flex items-center gap-3">
            <span className="text-2xl">📖</span> The Sacred Word
          </h3>
          <p className="text-3xl font-serif leading-relaxed mb-6 italic text-indigo-100">"{devotional.scripture}"</p>
          <p className={`font-black uppercase tracking-[0.3em] text-sm ${isTeen ? 'text-indigo-400' : 'text-yellow-600'}`}>— {devotional.reference}</p>
        </section>

        <section className="px-6">
          <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400 mb-6 flex items-center gap-3">
            <span className="text-2xl">💡</span> Spiritual Insight
          </h3>
          <p className="text-2xl leading-relaxed font-medium opacity-90">
            {devotional.reflection}
          </p>
        </section>

        {/* Voice Reflection Integration (Mic + Sound Visualizer) */}
        <section className={`p-10 rounded-[3rem] border-2 border-dashed relative overflow-hidden transition-all ${isRecording ? 'border-pink-500 bg-pink-500/5' : isTeen ? 'bg-indigo-900/10 border-indigo-500/30' : 'bg-green-50/50 border-green-300'}`}>
          <div className="flex justify-between items-start mb-8">
            <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400 flex items-center gap-3">
              <span className="text-2xl">🎙️</span> Voice Reflection
            </h3>
            {isRecording && <div className="px-3 py-1 bg-pink-600 rounded-full text-[8px] font-black text-white animate-pulse">ON AIR</div>}
          </div>

          <div className="mb-10 text-center">
             <p className="text-xl font-bold italic mb-8 leading-relaxed opacity-80">
               "{devotional.prayerPrompt}"
             </p>
             <button 
               onClick={toggleRecording}
               className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl transition-all shadow-2xl border-4 ${isRecording ? 'bg-pink-600 border-pink-400 animate-pulse scale-110' : 'bg-indigo-600 border-indigo-400 hover:scale-105'}`}
             >
               {isRecording ? '⏹' : '🎤'}
             </button>
          </div>

          <canvas 
            ref={canvasRef} 
            className={`w-full h-20 rounded-2xl transition-opacity duration-500 ${isRecording ? 'opacity-100' : 'opacity-0'}`} 
            width={800} 
            height={100} 
          />
          
          {transcription && !isRecording && (
            <div className="mt-8 p-6 bg-black/20 rounded-2xl border border-white/10 animate-fade-in">
               <p className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Transcribed Prayer</p>
               <p className="text-sm italic opacity-70">"{transcription}"</p>
            </div>
          )}
        </section>
      </div>

      <div className="mt-20 flex flex-col items-center">
        {!completed ? (
          <KidButton 
            mode={mode} 
            color={isTeen ? "indigo" : "green"} 
            onClick={() => {
              setCompleted(true);
              onComplete(50);
            }}
            className="w-full max-w-md !py-6 !text-2xl shadow-2xl active:translate-y-2 border-b-8"
          >
            Mark as Completed (+50 ⭐)
          </KidButton>
        ) : (
          <div className="text-center animate-bounce-slow">
            <div className="text-8xl mb-4">👑</div>
            <p className="font-black text-green-500 uppercase tracking-[0.3em] text-sm">Character Crown Secured • Stars Claimed</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyDevotional;
