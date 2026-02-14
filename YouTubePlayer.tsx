import React from 'react';
import { UserMode } from '../types';

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  mode: UserMode;
}

const YouTubePlayer: React.FC<YouTubePlayerProps> = ({ videoId, title, mode }) => {
  const isTeen = mode === UserMode.TEEN;
  
  // Use videoId as key to force iframe recreation when switching videos
  return (
    <div key={videoId} className={`w-full overflow-hidden rounded-[2.5rem] shadow-2xl border-4 ${isTeen ? 'border-indigo-500/20' : 'border-white'}`}>
      <div className="relative pt-[56.25%] bg-black">
        <iframe
          className="absolute top-0 left-0 w-full h-full"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0`}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
};

export default YouTubePlayer;