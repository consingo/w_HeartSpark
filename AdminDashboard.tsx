
import React, { useState } from 'react';
import { UserMode, MediaAsset } from '../types';
import KidButton from './KidButton';

interface AdminDashboardProps {
  mode: UserMode;
  assets: MediaAsset[];
  onAdd: (asset: MediaAsset) => void;
  onRemove: (id: string) => void;
}

const ADMIN_PASSWORD = "SparkAdmin"; // In a real app, this would be managed securely

const AdminDashboard: React.FC<AdminDashboardProps> = ({ mode, assets, onAdd, onRemove }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [error, setError] = useState(false);
  
  const [newAsset, setNewAsset] = useState<Partial<MediaAsset>>({
    type: 'video',
    category: 'movie',
    mode: UserMode.KID
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPasswordInput('');
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.title || !newAsset.url) return;

    const asset: MediaAsset = {
      id: Date.now().toString(),
      title: newAsset.title,
      url: newAsset.url,
      thumbnail: newAsset.thumbnail || `https://picsum.photos/seed/${Date.now()}/600/400`,
      type: newAsset.type as 'video' | 'audio',
      category: newAsset.category as 'movie' | 'sermon' | 'music',
      minister: newAsset.minister,
      mode: newAsset.mode || UserMode.KID
    };

    onAdd(asset);
    setNewAsset({ type: 'video', category: 'movie', mode: UserMode.KID });
  };

  const isTeen = mode === UserMode.TEEN;

  if (!isAuthenticated) {
    return (
      <div className={`max-w-md mx-auto p-12 rounded-[3rem] border-4 shadow-2xl animate-fade-in ${isTeen ? 'bg-slate-800 border-indigo-900/50' : 'bg-white border-yellow-100'}`}>
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔐</div>
          <h2 className="text-3xl font-black mb-2">Admin Access</h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Enter password to manage repository</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <input 
              type="password" 
              placeholder="Enter Password..." 
              autoFocus
              className={`w-full bg-slate-900 border-2 rounded-2xl px-6 py-4 outline-none transition-all text-center text-xl font-black ${error ? 'border-red-500 animate-shake' : 'border-slate-700 focus:border-indigo-500 text-white'}`}
              value={passwordInput}
              onChange={e => setPasswordInput(e.target.value)}
            />
            {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center mt-2">Incorrect Password</p>}
          </div>
          
          <KidButton mode={mode} color="indigo" onClick={() => {}} className="w-full !py-4">Unlock Hub</KidButton>
          
          <div className="text-center pt-4">
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic opacity-50">Default password is: SparkAdmin</p>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`max-w-4xl mx-auto p-10 rounded-[3rem] border-4 shadow-2xl animate-fade-in ${isTeen ? 'bg-slate-800 border-indigo-900/50' : 'bg-white border-slate-200'}`}>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-4xl font-black">Admin Content Hub 🛠️</h2>
        <button 
          onClick={() => setIsAuthenticated(false)}
          className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:text-white transition-all"
        >
          Lock Hub
        </button>
      </div>
      
      <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 p-8 bg-slate-900/30 rounded-[2rem] border-2 border-slate-700/30">
        <div className="md:col-span-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Asset Title</label>
          <input 
            type="text" 
            placeholder="e.g. The Story of David" 
            className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-white"
            value={newAsset.title || ''}
            onChange={e => setNewAsset({...newAsset, title: e.target.value})}
          />
        </div>
        
        <div className="md:col-span-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Media URL (MP4, MP3, or YouTube ID)</label>
          <input 
            type="text" 
            placeholder="https://example.com/video.mp4" 
            className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-white"
            value={newAsset.url || ''}
            onChange={e => setNewAsset({...newAsset, url: e.target.value})}
          />
        </div>

        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Type</label>
          <select 
            className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-white"
            value={newAsset.type}
            onChange={e => setNewAsset({...newAsset, type: e.target.value as any})}
          >
            <option value="video">Video</option>
            <option value="audio">Audio</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Category</label>
          <select 
            className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-white"
            value={newAsset.category}
            onChange={e => setNewAsset({...newAsset, category: e.target.value as any})}
          >
            <option value="movie">Movie</option>
            <option value="sermon">Sermon</option>
            <option value="music">Music</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Audience</label>
          <select 
            className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all text-white"
            value={newAsset.mode}
            onChange={e => setNewAsset({...newAsset, mode: e.target.value as UserMode})}
          >
            <option value={UserMode.KID}>Kids</option>
            <option value={UserMode.TEEN}>Teens</option>
          </select>
        </div>

        <div className="flex items-end">
          <KidButton mode={mode} color="indigo" onClick={() => {}} className="w-full !py-3">Add to System</KidButton>
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="font-black text-xl mb-4">Manage Added Content ({assets.length})</h3>
        {assets.length === 0 ? (
          <p className="text-center py-10 opacity-40 italic">No custom content added yet.</p>
        ) : (
          <div className="grid gap-3">
            {assets.map(asset => (
              <div key={asset.id} className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-700 rounded-2xl">
                <div>
                  <h4 className="font-bold text-white">{asset.title}</h4>
                  <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400">{asset.category} • {asset.type}</p>
                </div>
                <button 
                  onClick={() => onRemove(asset.id)}
                  className="px-4 py-2 bg-red-600/20 text-red-500 rounded-xl text-xs font-black hover:bg-red-600 hover:text-white transition-all"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
