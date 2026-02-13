import { Verse } from '../types';
import React, { useState } from 'react';

interface VerseItemProps {
  verse: Verse;
  surahName: string;
  isBookmarked: boolean;
  isKhatm: boolean;
  onBookmark: () => void;
  onSetKhatm: () => void;
  showTranslation: boolean;
}

const VerseItem: React.FC<VerseItemProps> = ({ 
  verse, 
  surahName, 
  isBookmarked, 
  isKhatm,
  onBookmark, 
  onSetKhatm, 
  showTranslation 
}) => {
  const [toast, setToast] = useState<string | null>(null);

  const formatShareText = () => {
    return `سورة ${surahName} - ئایەتی ${verse.verse_number}\n\n${verse.text_indopak}\n\n${verse.translation}\n\nبەرنامەی نوور - قورئانی پیرۆز`;
  };

  const showLocalToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(formatShareText());
    showLocalToast("کۆپی کرا");
  };

  const handleShare = async () => {
    const shareData = { title: `سورة ${surahName}`, text: formatShareText() };
    try {
      if (navigator.share) await navigator.share(shareData);
      else handleCopy();
    } catch (err) {}
  };

  return (
    <div 
      id={`verse-${verse.verse_key}`}
      className={`py-12 px-6 border-b border-slate-100 dark:border-slate-800 last:border-0 relative transition-all duration-500 ${isBookmarked || isKhatm ? 'bg-emerald-50/30 dark:bg-emerald-950/20' : ''}`}
    >
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-[#065f46] text-white px-8 py-3 rounded-full font-black shadow-xl text-sm">
          {toast}
        </div>
      )}
      
      {/* Verse Info Bar */}
      <div className="flex justify-end items-center mb-8">
        <div className="flex items-center gap-3">
          <div className={`text-xs px-5 py-2.5 rounded-xl font-black border tracking-widest uppercase transition-colors ${!showTranslation ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-100/50 dark:border-emerald-800/50'}`}>
            {verse.verse_key}
          </div>
          <div className={`w-12 h-12 rounded-xl border flex items-center justify-center text-sm font-black shadow-sm transition-colors ${!showTranslation ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-500'}`}>
            {verse.verse_number}
          </div>
        </div>
      </div>

      {/* Decorative Quran Text Frame - Background remains consistent */}
      <div className="relative mb-10">
        <div 
          className={`relative p-10 md:p-14 transition-all duration-700 rounded-[3rem] shadow-sm border-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm border-emerald-200/60 dark:border-emerald-900/40 ${
            !showTranslation ? 'scale-[1.01]' : ''
          }`}
        >
          <p 
            className={`quran-text text-center leading-[2.2] select-all transition-all duration-700 relative z-10 text-slate-900 dark:text-slate-100 ${
              !showTranslation 
                ? 'text-4xl md:text-5xl' 
                : 'text-3xl md:text-4xl'
            }`} 
            dir="rtl"
          >
            {verse.text_indopak}
          </p>
        </div>
      </div>

      {/* Kurdish Interpretation */}
      {showTranslation && (
        <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="bg-white/60 dark:bg-slate-900/60 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm text-right">
            <div className="relative z-10">
              {/* Header moved to Right (justify-start in RTL) */}
              <div className="flex items-center justify-start gap-3 mb-5">
                <div className="w-2.5 h-6 bg-emerald-500 rounded-full shadow-sm shadow-emerald-500/20"></div>
                <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest opacity-80">واتای ئایەت</span>
              </div>
              <p className="text-xl md:text-2xl text-slate-700 dark:text-slate-300 leading-relaxed font-bold">
                {verse.translation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Compact Action Bar */}
      <div className="flex justify-center items-center gap-4">
        <button 
          onClick={handleCopy}
          className="flex-1 max-w-[80px] h-14 rounded-2xl border flex items-center justify-center transition-all shadow-sm bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 hover:text-emerald-600"
          title="کۆپی"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
        </button>
        
        <button 
          onClick={handleShare}
          className="flex-1 max-w-[80px] h-14 rounded-2xl border flex items-center justify-center transition-all shadow-sm bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 hover:text-blue-600"
          title="ناردن"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
        </button>

        <button 
          onClick={onSetKhatm}
          className={`flex-1 max-w-[80px] h-14 rounded-2xl border flex items-center justify-center transition-all shadow-sm ${isKhatm ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'}`}
          title="خەتم"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill={isKhatm ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
        </button>

        <button 
          onClick={onBookmark}
          className={`flex-1 max-w-[80px] h-14 rounded-2xl border flex items-center justify-center transition-all shadow-sm ${isBookmarked ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'}`}
          title="پاشەکەوت"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill={isBookmarked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
        </button>
      </div>
    </div>
  );
};

export default VerseItem;