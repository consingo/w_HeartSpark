
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { BibleVersion, UserMode } from '../types';
import { GoogleGenAI } from "@google/genai";
import KidButton from './KidButton';

const BIBLE_BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel", 
  "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", 
  "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", 
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi",
  "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", 
  "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", 
  "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation"
];

const BIBLE_CATEGORIES = {
  "Pentateuch": ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"],
  "History": ["Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther"],
  "Wisdom": ["Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon"],
  "Prophets": ["Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi"],
  "Gospels": ["Matthew", "Mark", "Luke", "John"],
  "Acts": ["Acts"],
  "Epistles": ["Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude"],
  "Revelation": ["Revelation"]
};

interface Verse {
  number: number;
  text: string;
}

const BibleReader: React.FC<{ mode: UserMode }> = ({ mode }) => {
  const [version, setVersion] = useState<BibleVersion>('KJV');
  const [book, setBook] = useState('John');
  const [chapter, setChapter] = useState(1);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [studyInsight, setStudyInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchScripture = async () => {
    setLoading(true);
    setHighlightedVerse(null);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Bible book ${book} Chapter ${chapter} in ${version} version. Bracketed numbers like [1] Verse text... plus STUDY INSIGHT at end.`,
      });
      const rawText = response.text || '';
      const insightMarker = "STUDY INSIGHT:";
      const insightIndex = rawText.indexOf(insightMarker);
      let scripturalText = insightIndex !== -1 ? rawText.substring(0, insightIndex).trim() : rawText;
      setStudyInsight(insightIndex !== -1 ? rawText.substring(insightIndex + insightMarker.length).trim() : '');
      const verseRegex = /\[(\d+)\]\s*([^[]+)/g;
      const matches = [...scripturalText.matchAll(verseRegex)];
      setVerses(matches.map(m => ({ number: parseInt(m[1]), text: m[2].trim() })));
    } catch (err) { setVerses([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchScripture(); }, [version, chapter, book]);

  return (
    <div className="max-w-4xl mx-auto bg-slate-900 border-2 border-indigo-900 rounded-[2rem] p-4 md:p-8 text-slate-100 shadow-2xl overflow-hidden flex flex-col h-[85vh]">
      <div className="flex justify-between items-center mb-4 gap-2">
        <button onClick={() => setShowCategories(!showCategories)} className="flex-1 bg-slate-800 p-3 rounded-xl font-black text-indigo-400 text-sm border border-slate-700 truncate">
          {book} {chapter} {showCategories ? '▲' : '▼'}
        </button>
        <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
          {(['KJV', 'NIV'] as const).map(v => (
            <button key={v} onClick={() => setVersion(v as BibleVersion)} className={`px-3 py-2 rounded-lg text-[10px] font-black ${version === v ? 'bg-indigo-600' : 'opacity-40'}`}>{v}</button>
          ))}
        </div>
      </div>

      {showCategories && (
        <div className="absolute top-24 left-4 right-4 z-50 bg-slate-900 border-2 border-slate-700 rounded-2xl p-4 shadow-2xl max-h-[60vh] overflow-y-auto">
          {Object.entries(BIBLE_CATEGORIES).map(([cat, books]) => (
            <div key={cat} className="mb-4">
              <h4 className="text-[10px] font-black uppercase text-indigo-500 mb-2 border-b border-white/5 pb-1">{cat}</h4>
              <div className="grid grid-cols-2 gap-2">
                {books.map(b => (
                  <button key={b} onClick={() => { setBook(b); setChapter(1); setShowCategories(false); }} className={`p-2 text-left text-xs font-bold rounded-lg ${book === b ? 'bg-indigo-600/30 text-indigo-400' : 'text-slate-400 active:bg-slate-800'}`}>{b}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto custom-scrollbar relative bg-slate-950/30 rounded-xl p-4 md:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase tracking-widest">Unlocking Scripture...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {verses.map(v => (
              <div key={v.number} className={`flex gap-4 group ${highlightedVerse === v.number ? 'bg-indigo-500/10 -mx-4 px-4 py-2 rounded-lg' : ''}`} onClick={() => setHighlightedVerse(v.number)}>
                <span className="text-xs font-black text-indigo-600 shrink-0 mt-1">{v.number}</span>
                <p className="text-lg md:text-xl font-serif leading-relaxed text-slate-200">{v.text}</p>
              </div>
            ))}
            {studyInsight && (
              <div className="mt-10 p-6 bg-indigo-900/20 border-l-4 border-indigo-600 rounded-xl">
                <p className="text-xs font-black uppercase text-indigo-400 mb-2">Insight</p>
                <p className="italic text-sm opacity-80">{studyInsight}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={() => setChapter(c => Math.max(1, c - 1))} className="flex-1 p-4 bg-slate-800 rounded-xl text-[10px] font-black uppercase">Prev</button>
        <button onClick={() => setChapter(c => c + 1)} className="flex-1 p-4 bg-slate-800 rounded-xl text-[10px] font-black uppercase">Next</button>
      </div>
    </div>
  );
};

export default BibleReader;
