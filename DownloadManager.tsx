
import React, { useState } from 'react';
import { UserMode, ActiveDownload } from '../types';
import { EXPANSION_PACKS, CuratedItem } from '../data/curatedContent';
import KidButton from './KidButton';

interface DownloadManagerProps {
  mode: UserMode;
  stars: number;
  unlockedIds: string[];
  onDownloadStart: (item: CuratedItem) => void;
  activeDownloads: ActiveDownload[];
}

const DownloadManager: React.FC<DownloadManagerProps> = ({ mode, stars, unlockedIds, onDownloadStart, activeDownloads }) => {
  const [tab, setTab] = useState<'available' | 'active' | 'installed'>('available');
  const isTeen = mode === UserMode.TEEN;

  const availablePacks = EXPANSION_PACKS.filter(p => !unlockedIds.includes(p.id) && !activeDownloads.find(d => d.id === p.id));
  const installedPacks = EXPANSION_PACKS.filter(p => unlockedIds.includes(p.id));

  return (
    <div className={`max-w-6xl mx-auto rounded-[3.5rem] p-8 md:p-12 border-4 shadow-2xl transition-all ${isTeen ? 'bg-slate-800 border-indigo-900/50 text-slate-100' : 'bg-white border-blue-100'}`}>
      <div className="text-center mb-10">
        <h2 className={`text-5xl font-black mb-4 ${isTeen ? 'text-indigo-400' : 'text-blue-600'}`}>Repository Vault 📥</h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Manage your character-building assets</p>
      </div>

      <div className="flex justify-center gap-4 mb-12">
        {(['available', 'active', 'installed'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-8 py-3 rounded-2xl font-black text-sm transition-all border-2 ${
              tab === t
                ? (isTeen ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-blue-500 border-blue-600 text-white shadow-lg')
                : (isTeen ? 'bg-slate-900/50 border-slate-700 text-slate-500' : 'bg-gray-50 border-gray-200 text-gray-500')
            }`}
          >
            {t === 'available' ? 'Expansion Store' : t === 'active' ? 'Active Sync' : 'Offline Vault'} 
            {t === 'active' && activeDownloads.length > 0 && ` (${activeDownloads.length})`}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {tab === 'available' && (
          <div className="grid md:grid-cols-2 gap-6">
            {availablePacks.length > 0 ? (
              availablePacks.map((pack) => (
                <div key={pack.id} className={`p-6 rounded-[2.5rem] border-2 flex items-center gap-6 group hover:scale-[1.02] transition-all ${isTeen ? 'bg-slate-900/40 border-slate-700 hover:border-indigo-500' : 'bg-blue-50/50 border-blue-100 hover:border-blue-300'}`}>
                  <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-lg bg-slate-200">
                    <img src={pack.thumbnail} className="w-full h-full object-cover" alt={pack.title} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-black text-lg mb-1">{pack.title}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">{pack.category} Expansion Pack</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-lg">⭐</span>
                        <span className="font-black text-sm">{pack.cost}</span>
                      </div>
                      <KidButton 
                        mode={mode} 
                        color={isTeen ? "indigo" : "blue"} 
                        onClick={() => onDownloadStart(pack)}
                        disabled={stars < pack.cost}
                        className="!py-2 !text-xs"
                      >
                        Sync Now
                      </KidButton>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-20 opacity-50 font-bold uppercase tracking-widest italic">
                You've cleared the store! Check back later for new character modules.
              </div>
            )}
          </div>
        )}

        {tab === 'active' && (
          <div className="space-y-6">
            {activeDownloads.length > 0 ? (
              activeDownloads.map((dl) => (
                <div key={dl.id} className={`p-8 rounded-[2.5rem] border-2 ${isTeen ? 'bg-slate-900 border-slate-700' : 'bg-white border-blue-100 shadow-xl'}`}>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h4 className="font-black text-xl">{dl.title}</h4>
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Syncing character module...</p>
                    </div>
                    <div className="text-2xl font-black">{dl.progress}%</div>
                  </div>
                  <div className="h-6 bg-slate-900 rounded-full overflow-hidden p-1.5 border border-slate-700">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ease-out ${isTeen ? 'bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]' : 'bg-blue-500'}`} 
                      style={{ width: `${dl.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 opacity-50 font-bold uppercase tracking-widest italic">
                All character data is currently in sync.
              </div>
            )}
          </div>
        )}

        {tab === 'installed' && (
          <div className="grid md:grid-cols-2 gap-6">
            {installedPacks.length > 0 ? (
              installedPacks.map((pack) => (
                <div key={pack.id} className={`p-6 rounded-[2.5rem] border-2 flex items-center gap-6 ${isTeen ? 'bg-slate-900/40 border-slate-700' : 'bg-green-50 border-green-200'}`}>
                  <img src={pack.thumbnail} className="w-24 h-24 rounded-2xl object-cover opacity-80" alt={pack.title} />
                  <div className="flex-1">
                    <h4 className="font-black text-lg mb-1">{pack.title}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest text-green-500 mb-2">Verified Offline • Vault Asset</p>
                    <div className="inline-block px-3 py-1 rounded-full bg-green-500 text-[8px] font-black text-white uppercase tracking-widest">
                      Installed
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-20 opacity-50 font-bold uppercase tracking-widest italic">
                Vault empty. Visit the Expansion Store to begin.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DownloadManager;
