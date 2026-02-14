
import React, { useState, useEffect } from 'react';
import { UserMode, QuizQuestion } from '../types';
import { generateQuiz } from '../services/geminiService';
import KidButton from './KidButton';

const QuizGame: React.FC<{ topic: string; mode: UserMode; onComplete: (stars: number) => void }> = ({ topic, mode, onComplete }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);

  useEffect(() => {
    const fetchBatch = async () => {
      try {
        const data = await generateQuiz(topic, mode);
        setQuestions(data.questions);
      } catch (err) { 
        setQuestions(Array(5).fill(null).map((_, i) => ({
          question: `Sample Question ${i + 1}?`,
          options: ["Option A", "Option B", "Option C", "Option D"],
          correctAnswer: 0,
          explanation: "In-depth explanation would appear here."
        })));
      } finally { setLoading(false); }
    };
    fetchBatch();
  }, [topic, mode]);

  const isTeen = mode === UserMode.TEEN;

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-10 space-y-4 text-center">
      <div className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin ${isTeen ? 'border-indigo-500' : 'border-yellow-400'}`}></div>
      <p className="text-lg font-black opacity-60">Preparing Questions...</p>
    </div>
  );

  if (finished) {
    return (
      <div className={`max-w-3xl mx-auto rounded-[2rem] p-6 md:p-10 border-2 shadow-xl ${isTeen ? 'bg-slate-800 border-indigo-900/50 text-slate-100' : 'bg-white border-yellow-100'}`}>
        <div className="text-center mb-6">
          <h2 className="text-3xl font-black mb-2">Review</h2>
          <div className="flex justify-center gap-4 mb-4">
            <div className="text-center bg-black/5 p-3 rounded-2xl flex-1">
              <div className="text-2xl font-black text-green-500">{score}</div>
              <div className="text-[8px] font-black uppercase opacity-50">Correct</div>
            </div>
            <div className="text-center bg-black/5 p-3 rounded-2xl flex-1">
              <div className="text-2xl font-black text-indigo-500">{Math.round((score / questions.length) * 100)}%</div>
              <div className="text-[8px] font-black uppercase opacity-50">Score</div>
            </div>
          </div>
        </div>
        <div className="max-h-[40vh] overflow-y-auto space-y-3 mb-8 pr-2 custom-scrollbar">
          {questions.map((q, i) => (
            <div key={i} className={`p-4 rounded-xl border-2 text-xs ${userAnswers[i] === q.correctAnswer ? 'border-green-500/20' : 'border-red-500/20'}`}>
              <p className="font-bold mb-1">{q.question}</p>
              <p className="opacity-60 italic">{q.explanation}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center">
          <div className="text-3xl font-black text-yellow-500 mb-6">+ {score * 10} ⭐</div>
          <KidButton mode={mode} color="indigo" onClick={() => onComplete(score * 10)} className="w-full">Collect & Finish</KidButton>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === currentQuestion.correctAnswer) setScore(s => s + 1);
    setTimeout(() => {
      setUserAnswers(prev => [...prev, idx]);
      if (currentIdx + 1 < questions.length) {
        setCurrentIdx(i => i + 1);
        setSelected(null);
      } else { setFinished(true); }
    }, 400); 
  };

  return (
    <div className={`max-w-2xl mx-auto p-6 md:p-10 rounded-[2rem] border-2 shadow-xl ${isTeen ? 'bg-slate-800 border-indigo-900/50 text-slate-100' : 'bg-white border-yellow-200'}`}>
      <div className="flex justify-between items-center mb-8">
        <div className="text-xs font-black uppercase tracking-widest opacity-50">Question {currentIdx + 1} of {questions.length}</div>
        <div className="w-24 h-1.5 bg-black/10 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-500 transition-all" style={{ width: `${((currentIdx)/questions.length)*100}%` }}></div>
        </div>
      </div>
      <p className="text-xl md:text-2xl font-bold mb-8 leading-snug">{currentQuestion.question}</p>
      <div className="grid gap-3">
        {currentQuestion.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleAnswer(i)}
            disabled={selected !== null}
            className={`text-left p-4 md:p-5 rounded-2xl border-2 font-bold text-sm md:text-lg transition-all active:scale-95 ${
              selected === null ? (isTeen ? 'border-slate-700 active:border-indigo-500' : 'border-yellow-100 active:bg-yellow-50') :
              i === currentQuestion.correctAnswer ? 'bg-green-500 border-green-400 text-white' :
              selected === i ? 'bg-red-500 border-red-400 text-white' : 'opacity-20 grayscale border-transparent'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuizGame;
