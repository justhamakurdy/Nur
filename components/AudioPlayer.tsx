// Import React to resolve namespace errors for FC, MouseEvent and ChangeEvent
import React, { useState, useEffect, useRef } from 'react';

interface AudioPlayerProps {
  url: string;
  title: string;
  reciterName: string;
  isOffline: boolean;
  onClose: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  onChangeReciter?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  url, 
  title, 
  reciterName, 
  isOffline,
  onClose, 
  onNext, 
  onPrevious,
  onChangeReciter 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetInactivityTimer = () => {
    setIsMinimized(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsMinimized(true);
    }, 5000); 
  };

  useEffect(() => {
    resetInactivityTimer();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      setIsLoading(true);
      audioRef.current.load();
      audioRef.current.play().catch(() => setIsPlaying(false));
      resetInactivityTimer();
    }
  }, [url]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    resetInactivityTimer();
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    resetInactivityTimer();
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className={`fixed z-[100] transition-all duration-700 ease-in-out ${
        isMinimized 
          ? 'bottom-24 right-6 w-14 h-14' 
          : 'bottom-24 left-4 right-4 md:bottom-8 md:left-1/2 md:-translate-x-1/2 md:w-[360px]'
      }`}
      onClick={() => isMinimized && resetInactivityTimer()}
    >
      {/* Minimized View */}
      {isMinimized ? (
        <div className="w-full h-full bg-white dark:bg-slate-900 rounded-full shadow-2xl border-4 border-emerald-500 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform animate-bounce">
           <span className="text-xl">📖</span>
        </div>
      ) : (
        /* Full View */
        <div 
          className="bg-white/98 dark:bg-slate-900/98 backdrop-blur-md rounded-[2.5rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] border border-slate-100 dark:border-slate-800 overflow-hidden"
          onMouseMove={resetInactivityTimer}
          onTouchStart={resetInactivityTimer}
        >
          {/* Top Bar Actions */}
          <div className="flex justify-between items-center px-6 pt-4">
            <button 
              onClick={(e) => { e.stopPropagation(); onClose(); }} 
              className="text-slate-300 hover:text-red-500 transition-colors p-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            {/* Status Badge integrated with Reciter Change functionality on the Left (visually) */}
            <button 
              onClick={(e) => { e.stopPropagation(); onChangeReciter?.(); }} 
              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm transition-all hover:scale-105 active:scale-95 ${
                isOffline 
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400' 
                  : 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400'
              }`}
            >
              {isOffline ? 'ئۆفڵاین' : 'ئۆنڵاین'}
            </button>
          </div>

          {/* Info Section */}
          <div className="text-center px-6 mt-1 mb-3">
            <h4 className="text-2xl quran-text font-black text-slate-800 dark:text-white leading-tight truncate">{title}</h4>
            <p className="text-[11px] font-bold text-slate-400 mt-0.5 truncate">{reciterName}</p>
          </div>

          {/* Controls Section */}
          <div className="flex items-center justify-center gap-6 mb-4">
            <button 
              onClick={(e) => { e.stopPropagation(); onPrevious?.(); resetInactivityTimer(); }} 
              className="p-2 text-slate-400 hover:text-emerald-500 transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 rotate-180" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 18V6h2v12H6zm3.5-6L18 6v12l-8.5-6z"/>
              </svg>
            </button>

            <button
              onClick={togglePlay}
              className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 active:scale-95 transition-all"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : isPlaying ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button 
              onClick={(e) => { e.stopPropagation(); onNext?.(); resetInactivityTimer(); }} 
              className="p-2 text-slate-400 hover:text-emerald-500 transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 rotate-180" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
              </svg>
            </button>
          </div>

          {/* Progress Section */}
          <div className="w-full bg-slate-50 dark:bg-slate-800/50 px-6 py-4">
            <div className="relative h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full mb-2 group">
              <div 
                className="absolute top-0 right-0 h-full bg-emerald-500 transition-all duration-300 ease-linear rounded-full pointer-events-none"
                style={{ width: `${progressPercent}%` }}
              ></div>
              <input 
                type="range" 
                min="0" 
                max={duration || 0} 
                step="0.1"
                value={currentTime} 
                onChange={handleSeekChange}
                onClick={(e) => e.stopPropagation()}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 appearance-none"
              />
            </div>
            <div className="flex justify-between items-center px-0.5">
              <span className="text-[10px] font-black text-slate-400 font-mono">{formatTime(currentTime)}</span>
              <span className="text-[10px] font-black text-slate-400 font-mono">{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}

      <audio 
        ref={audioRef} 
        src={url} 
        crossOrigin="anonymous"
        onCanPlay={() => setIsLoading(false)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => onNext?.()}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="hidden"
      />
    </div>
  );
};

export default AudioPlayer;