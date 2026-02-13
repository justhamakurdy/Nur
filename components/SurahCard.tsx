import React from 'react';
import { Surah } from '../types';

interface SurahCardProps {
  surah: Surah;
  onClick: (id: number) => void;
  onPlay: (e: React.MouseEvent) => void;
  onDownload: (e: React.MouseEvent) => void;
  isCached: boolean;
  isDownloading: boolean;
}

const SurahCard: React.FC<SurahCardProps> = ({ surah, onClick, onPlay, onDownload, isCached, isDownloading }) => {
  return (
    <div 
      onClick={() => onClick(surah.id)}
      className="group relative bg-white dark:bg-slate-900 rounded-[2rem] p-5 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl dark:hover:shadow-none hover:shadow-emerald-900/5 hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-black text-xs shadow-inner shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            {surah.id}
          </div>
          
          <div className="flex flex-col truncate">
            <h3 className="font-bold quran-text text-xl text-slate-800 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
              {surah.name_arabic}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                {surah.revelation_place === 'makkah' ? 'مەککی' : 'مەدەننی'}
              </span>
              <span className="w-1 h-1 bg-slate-200 dark:bg-slate-800 rounded-full"></span>
              <span className="text-[10px] font-bold text-emerald-600/80 dark:text-emerald-500/80">{surah.verses_count} ئایەت</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onPlay(e);
              }}
              className="w-9 h-9 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 rounded-xl flex items-center justify-center hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 transition-all shadow-sm"
              title="گوێگرتن"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDownload(e);
              }}
              className={`w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-all shadow-sm ${
                isCached 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-700'
              }`}
              title={isCached ? "لابردن" : "داگرتن"}
            >
              {isDownloading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : isCached ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurahCard;