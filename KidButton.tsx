
import React from 'react';
import { UserMode } from '../types';

interface KidButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  color?: 'yellow' | 'blue' | 'green' | 'red' | 'purple' | 'indigo' | 'slate';
  className?: string;
  disabled?: boolean;
  mode?: UserMode;
}

const KidButton: React.FC<KidButtonProps> = ({ 
  onClick, 
  children, 
  color = 'yellow', 
  className = '', 
  disabled = false,
  mode = UserMode.KID
}) => {
  const isTeen = mode === UserMode.TEEN;
  
  const colors = {
    yellow: 'bg-yellow-400 hover:bg-yellow-500 text-yellow-900 border-yellow-600',
    blue: 'bg-blue-400 hover:bg-blue-500 text-white border-blue-600',
    green: 'bg-green-400 hover:bg-green-500 text-white border-green-600',
    red: 'bg-red-400 hover:bg-red-500 text-white border-red-600',
    purple: 'bg-purple-400 hover:bg-purple-500 text-white border-purple-600',
    indigo: 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-900',
    slate: 'bg-slate-700 hover:bg-slate-800 text-white border-slate-900',
  };

  const buttonClasses = isTeen 
    ? `rounded-xl border-b-2 font-semibold shadow-sm` 
    : `rounded-2xl border-b-4 font-bold shadow-md`;

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`
        ${colors[color]} 
        ${className} 
        ${buttonClasses}
        px-6 py-3 text-lg 
        active:border-b-0 active:translate-y-1 transition-all 
        flex items-center justify-center gap-2
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
    >
      {children}
    </button>
  );
};

export default KidButton;
