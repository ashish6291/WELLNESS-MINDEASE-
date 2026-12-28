import React, { useState } from 'react';
import { Heart, MessageCircle, Bookmark, Share2, Music, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { INITIAL_REELS } from '../data/initialData';

export const ReelsView: React.FC = () => {
  const [reels, setReels] = useState(INITIAL_REELS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  const currentReel = reels[currentIndex];

  const handleLike = () => {
    setReels((prev) =>
      prev.map((r, i) =>
        i === currentIndex
          ? {
              ...r,
              is_liked: !r.is_liked,
              likes_count: r.is_liked ? r.likes_count - 1 : r.likes_count + 1,
            }
          : r
      )
    );
  };

  const handleSave = () => {
    setReels((prev) =>
      prev.map((r, i) =>
        i === currentIndex ? { ...r, is_saved: !r.is_saved } : r
      )
    );
  };

  const nextReel = () => {
    setCurrentIndex((prev) => (prev + 1) % reels.length);
  };

  return (
    <div className="relative h-[calc(100vh-130px)] max-w-md mx-auto bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
      {/* Background Media Image/Video Poster */}
      <div className="absolute inset-0">
        <img
          src={currentReel.poster_url}
          alt="Reel content"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
      </div>

      {/* Top Overlay Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between text-xs text-white">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 font-medium">
            Following
          </span>
          <span className="font-semibold">{currentReel.username}</span>
        </div>

        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2 rounded-full bg-black/50 backdrop-blur-md text-white"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Right Action Bar */}
      <div className="absolute right-4 bottom-24 z-20 flex flex-col items-center gap-5">
        {/* Like */}
        <button
          onClick={handleLike}
          className="flex flex-col items-center gap-1 text-white group"
        >
          <div
            className={`w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center transition-transform active:scale-125 ${
              currentReel.is_liked ? 'text-red-500 fill-red-500' : 'text-white'
            }`}
          >
            <Heart className={`w-6 h-6 ${currentReel.is_liked ? 'fill-current' : ''}`} />
          </div>
          <span className="text-xs font-bold shadow-sm">
            {(currentReel.likes_count / 1000).toFixed(1)}k
          </span>
        </button>

        {/* Comment */}
        <div className="flex flex-col items-center gap-1 text-white">
          <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
            <MessageCircle className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold">{currentReel.comments_count}</span>
        </div>

        {/* Save */}
        <button onClick={handleSave} className="text-white">
          <div
            className={`w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center ${
              currentReel.is_saved ? 'text-[#4edea3]' : 'text-white'
            }`}
          >
            <Bookmark className={`w-6 h-6 ${currentReel.is_saved ? 'fill-current' : ''}`} />
          </div>
        </button>

        {/* Share */}
        <button className="text-white">
          <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
            <Share2 className="w-6 h-6" />
          </div>
        </button>
      </div>

      {/* Bottom Info Overlay */}
      <div className="absolute bottom-6 left-4 right-20 z-20 space-y-2 text-white">
        <div className="flex items-center gap-2">
          <img
            src={currentReel.user_avatar}
            alt={currentReel.username}
            className="w-8 h-8 rounded-full border border-white/20 object-cover"
          />
          <span className="text-sm font-bold">@{currentReel.username}</span>
          <button className="px-2.5 py-0.5 rounded-full bg-emerald-500/80 text-[#003824] text-[10px] font-bold uppercase">
            Follow
          </button>
        </div>

        <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
          {currentReel.caption}
        </p>

        {/* Audio Track */}
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full w-max max-w-[200px]">
          <Music className="w-3.5 h-3.5 text-[#4edea3] animate-spin" />
          <span className="text-[10px] truncate text-slate-300 font-medium">
            {currentReel.audio_track}
          </span>
        </div>
      </div>

      {/* Swipe Next Reel Control */}
      <button
        onClick={nextReel}
        className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-md"
      >
        Next Reel ↓
      </button>
    </div>
  );
};
