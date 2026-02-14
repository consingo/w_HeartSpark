
import React, { useState, useEffect, useRef } from 'react';
import { Story, UserMode } from '../types';
import { generateStory, generateIllustration, generateSermonAudio } from '../services/geminiService';
import KidButton from './KidButton';

const decodeBase64 = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); }
  return bytes;
};

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) { channelData[i] = dataInt16[i * numChannels + channel] / 32768.0; }
  }
  return buffer;
}

const StoryReader: React.FC<{ topic: string; mode: UserMode }> = ({ topic, mode }) => {
  const [story, setStory] = useState<Story | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReading, setIsReading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const s = await generateStory(topic, mode);
        setStory(s);
        const img = await generateIllustration(s.content[0], mode);
        setImages([img]);
        setLoading(false);
        const remainingPrompts = s.content.slice(1);
        for (const prompt of remainingPrompts) {
          const nextImg = await generateIllustration(prompt, mode);
          setImages(prev => [...prev, nextImg]);
        }
      } catch (err) { console.error(err); }
    };
    loadContent();
  }, [topic, mode]);

  const readPage = async () => {
    if (!story) return;
    setIsReading(true);
    try {
      const base64Audio = await generateSermonAudio(story.content[currentPage], mode);
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
        if (sourceRef.current) sourceRef.current.stop();
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => setIsReading(false);
        source.start();
        sourceRef.current = source;
      }
    } catch (err) { setIsReading(false); }
  };

  const stopReading = () => {
    if (sourceRef.current) { sourceRef.current.stop(); setIsReading(false); }
  };

  const isTeen = mode === UserMode.TEEN;

  if (loading) return (
    <div className="text-center p-10 md:p-20">
      <div className={`w-10 h-10 md:w-12 md:h-12 mx-auto border-4 border-t-transparent rounded-full animate-spin mb-4 ${isTeen ? 'border-indigo-500' : 'border-green-500'}`}></div>
      <p className={`text-xl md:text-2xl font-bold ${isTeen ? 'text-slate-300' : 'text-green-700'}`}>Preparing story...</p>
    </div>
  );

  if (!story) return <div>Failed to load.</div>;

  return (
    <div className={`max-w-5xl mx-auto rounded-[2rem] shadow-xl overflow-hidden border-2 flex flex-col md:flex-row min-h-[500px] transition-all ${isTeen ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-green-100 text-gray-800'}`}>
      <div className={`md:w-1/2 relative aspect-square md:aspect-auto ${isTeen ? 'bg-slate-900' : 'bg-green-50'}`}>
        <img src={images[currentPage] || 'https://picsum.photos/600/600'} alt="Illustration" className="w-full h-full object-cover p-2 md:p-4 rounded-[1.5rem] md:rounded-[2.5rem]" />
      </div>
      <div className="md:w-1/2 p-6 md:p-10 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-4 md:mb-6">
            <h2 className={`text-2xl md:text-4xl font-bold ${isTeen ? 'text-indigo-400' : 'text-green-800'}`}>{story.title}</h2>
            <button onClick={isReading ? stopReading : readPage} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-lg md:text-xl shadow-lg transition-all ${isTeen ? 'bg-indigo-600 text-white' : 'bg-yellow-400 text-yellow-900'} ${isReading ? 'animate-pulse scale-105' : 'active:scale-95'}`}>
              {isReading ? '⏹' : '🔊'}
            </button>
          </div>
          <p className="text-lg md:text-xl leading-relaxed font-medium max-h-[200px] md:max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {story.content[currentPage]}
          </p>
        </div>
        <div className="mt-6">
          {currentPage === story.content.length - 1 && (
            <div className={`p-4 rounded-xl mb-6 border-2 text-sm ${isTeen ? 'bg-indigo-900/30 border-indigo-700' : 'bg-yellow-50 border-yellow-200'}`}>
              <p className="font-bold">{isTeen ? "💡 Reflection:" : "✨ Moral:"}</p>
              <p className="italic opacity-80">{story.moral}</p>
            </div>
          )}
          <div className="flex justify-between items-center">
            <KidButton mode={mode} color={isTeen ? "slate" : "green"} onClick={() => { setCurrentPage(p => Math.max(0, p - 1)); stopReading(); }} disabled={currentPage === 0} className="!px-4 !py-2 !text-xs">Prev</KidButton>
            <span className="font-black text-xs opacity-50">{currentPage + 1} / {story.content.length}</span>
            <KidButton mode={mode} color={isTeen ? "indigo" : "green"} onClick={() => { setCurrentPage(p => Math.min(story.content.length - 1, p + 1)); stopReading(); }} disabled={currentPage === story.content.length - 1} className="!px-4 !py-2 !text-xs">Next</KidButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryReader;
