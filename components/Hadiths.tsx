import React, { useState, useEffect } from 'react';
import { HADITHS, formatHadithKurdish, getHadithCategoryKurdish } from '../services/hadithService';

interface HadithsProps {
  onShowSupport: () => void;
  onToggleBookmark?: (id: number) => void;
  bookmarks?: number[];
  initialHadithId?: number | null;
  onClearInitialHadith?: () => void;
}

type BookId = 'all' | 'bukhari' | 'muslim' | 'tirmidhi' | 'nasai' | 'dawood' | 'majha';

const Hadiths: React.FC<HadithsProps> = ({ 
  onShowSupport, 
  onToggleBookmark, 
  bookmarks = [],
  initialHadithId,
  onClearInitialHadith
}) => {
  const [toast, setToast] = useState<string | null>(null);
  const [selectedBook, setSelectedBook] = useState<BookId | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    if (initialHadithId) {
      const hadith = HADITHS.find(h => h.id === initialHadithId);
      if (hadith) {
        setSelectedBook(hadith.bookId as BookId);
        setExpandedId(hadith.id);
        // Scroll to the element after a short delay
        setTimeout(() => {
          const el = document.getElementById(`hadith-card-${hadith.id}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 500);
      }
      if (onClearInitialHadith) onClearInitialHadith();
    }
  }, [initialHadithId]);

  const showLocalToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const formatHadithForSharing = (h: any) => {
    const kurdishText = formatHadithKurdish(h.id);
    return `${h.text}\n\n${kurdishText}\n\nگێڕایەوە: ${h.narrator}\nسەرچاوە: ${h.source}\n\nبەرنامەی نوور - فەرموودە`;
  };

  const handleCopy = (h: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = formatHadithForSharing(h);
    navigator.clipboard.writeText(text);
    showLocalToast("کۆپی کرا");
  };

  const handleShare = async (h: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = formatHadithForSharing(h);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `فەرموودەی ${h.source}`,
          text: text,
        });
      } else {
        handleCopy(h, e);
      }
    } catch (err) {}
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'faith': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'manners': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'worship': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      case 'knowledge': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'dealings': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  const books = [
    { id: 'all', name: 'هەموو فەرموودەکان', icon: '🌐', color: 'from-amber-600 via-amber-800 to-slate-950', desc: 'کۆمەڵە فەرموودەیەکی هەڵبژێردراو' },
    { id: 'bukhari', name: 'صحیح البخاري', icon: '📜', color: 'from-slate-700 via-slate-800 to-slate-950', desc: 'فەرموودە صەحیحەکانی ئیمامی بوخاری' },
    { id: 'muslim', name: 'صحیح مسلم', icon: '🕌', color: 'from-emerald-700 via-emerald-800 to-slate-950', desc: 'فەرموودە صەحیحەکانی ئیمامی مسلم' },
    { id: 'tirmidhi', name: 'سنن الترمذي', icon: '📙', color: 'from-orange-600 via-amber-700 to-slate-950', desc: 'فەرموودەکانی ئیمامی ترمزی' },
    { id: 'nasai', name: 'سنن النسائي', icon: '📖', color: 'from-teal-600 via-teal-800 to-slate-950', desc: 'فەرموودەکانی ئیمامی نسائی' },
    { id: 'dawood', name: 'سنن أبي داود', icon: '📜', color: 'from-indigo-600 via-indigo-800 to-slate-950', desc: 'فەرموودەکانی ئیمامی ئەبو داود' },
    { id: 'majha', name: 'سنن ابن ماجه', icon: '📕', color: 'from-rose-600 via-rose-800 to-slate-950', desc: 'فەرموودەکانی ئیمامی ئیبن ماجە' }
  ];

  const filteredHadiths = selectedBook ? 
    (selectedBook === 'all' ? HADITHS : HADITHS.filter(h => h.bookId === selectedBook)) 
    : [];

  return (
    <div className="animate-in fade-in duration-700 pb-20 max-w-2xl mx-auto" dir="rtl">
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-amber-800 text-white px-8 py-3 rounded-full font-black text-sm">
          {toast}
        </div>
      )}

      {/* Hero Header Section */}
      <div className="mb-4 px-2">
        {!selectedBook ? (
          <div className="bg-gradient-to-br from-amber-600 via-amber-800 to-slate-950 p-10 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden text-right border-b-4 border-amber-500/30">
            <div className="relative z-10 flex justify-between items-center">
              <div>
                <h2 className="text-4xl font-black tracking-tighter mb-1">فەرموودە</h2>
                <p className="text-white text-base font-bold opacity-90">فەرموودە صەحیحەکانی پێغەمبەری خودا (ﷺ)</p>
              </div>
              <button onClick={onShowSupport} className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl shadow-lg border border-white/20 active:scale-90 transition-transform shrink-0">❤️</button>
            </div>
          </div>
        ) : (
          <div className={`bg-gradient-to-br ${books.find(b => b.id === selectedBook)?.color} p-10 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden text-right border-b-4 border-white/10`}>
            <div className="relative z-10">
              <h2 className="text-2xl md:text-4xl font-black tracking-tight mb-1">{books.find(b => b.id === selectedBook)?.name}</h2>
              <p className="text-white text-sm font-bold opacity-80">{books.find(b => b.id === selectedBook)?.desc}</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Row - Integrated with Count Indicator */}
      {selectedBook && (
        <div className="flex justify-between items-center px-4 mb-6 mt-4">
          <button 
            onClick={() => { setSelectedBook(null); }} 
            className="flex items-center gap-3 bg-white dark:bg-slate-900 py-3.5 px-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 active:scale-95 transition-all text-slate-600 dark:text-slate-400 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M9 5l7 7-7 7" />
            </svg>
            <span className="font-black text-sm">گەڕانەوە</span>
          </button>

          <div className="bg-amber-600/10 dark:bg-amber-500/10 py-3 px-5 rounded-2xl border border-amber-500/20 flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
            <span className="text-[10px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest">ڕێژەی فەرموودەکان:</span>
            <span className="text-sm font-black text-amber-600 dark:text-amber-500">
              {filteredHadiths.length} فەرموودە
            </span>
          </div>
        </div>
      )}

      {!selectedBook ? (
        <div className="grid grid-cols-1 gap-6 px-2 mt-4">
          {books.map(book => {
            return (
              <button
                key={book.id}
                onClick={() => setSelectedBook(book.id as BookId)}
                className="group w-full text-right bg-white dark:bg-slate-900 p-8 rounded-[1.8rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all flex items-center gap-6"
              >
                <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-5xl group-hover:scale-110 transition-all shrink-0">{book.icon}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 group-hover:text-amber-700 transition-colors">{book.name}</h3>
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400 truncate">{book.desc}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-200 group-hover:bg-amber-500 group-hover:text-white transition-all shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6 px-2 animate-in slide-in-from-bottom-4 duration-500">
          {filteredHadiths.map((h, index) => (
            <div 
              key={h.id}
              id={`hadith-card-${h.id}`}
              onClick={() => setExpandedId(expandedId === h.id ? null : h.id)}
              className={`bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-all overflow-hidden ${expandedId === h.id ? 'ring-2 ring-amber-500/10 shadow-lg' : ''}`}
            >
              <div className="p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-500 rounded-xl flex items-center justify-center font-black text-base shrink-0">{index + 1}</div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className={`text-[11px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest self-start mb-2.5 ${getCategoryColor(h.category)}`}>{getHadithCategoryKurdish(h.category)}</span>
                    <p className="quran-text text-xl text-slate-800 dark:text-slate-100 font-bold truncate">{h.text}</p>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-7 w-7 text-slate-300 transition-transform ${expandedId === h.id ? 'rotate-180 text-amber-500' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7-7 7-7" /></svg>
              </div>

              {expandedId === h.id && (
                <div className="px-8 pb-12 animate-in slide-in-from-top-2">
                  <div className="h-px bg-slate-100 dark:bg-slate-800 mb-10"></div>
                  <div className="relative p-10 bg-amber-50/40 dark:bg-amber-900/10 border-2 border-double border-amber-200/50 dark:border-amber-800/40 rounded-[3rem] mb-10 text-center">
                    <p className="quran-text text-3xl md:text-4xl text-slate-900 dark:text-white leading-relaxed font-black select-all">{h.text}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800/50 rounded-[2.5rem] p-8 mb-10 border border-amber-50 shadow-inner">
                    <p className="text-xl md:text-2xl text-slate-700 dark:text-slate-200 font-bold leading-relaxed">{formatHadithKurdish(h.id)}</p>
                  </div>
                  <div className="flex items-center justify-between mb-10 px-6 bg-slate-50 dark:bg-slate-800/30 p-6 rounded-2xl">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black text-slate-400 uppercase mb-1.5">گێڕایەوە</span>
                      <span className="text-base font-black text-slate-800 dark:text-slate-300 italic">{h.narrator}</span>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-[11px] font-black text-slate-400 uppercase mb-1.5">سەرچاوە</span>
                      <span className="text-base font-black text-emerald-600 dark:text-emerald-500">{h.source}</span>
                    </div>
                  </div>
                  <div className="flex justify-center items-center gap-4">
                    <button onClick={(e) => handleCopy(h, e)} className="flex-1 h-14 bg-slate-50 dark:bg-slate-800 border rounded-2xl flex items-center justify-center text-slate-400 hover:text-emerald-600 shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg></button>
                    <button onClick={(e) => handleShare(h, e)} className="flex-1 h-14 bg-slate-50 dark:bg-slate-800 border rounded-2xl flex items-center justify-center text-slate-400 hover:text-blue-600 shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg></button>
                    <button onClick={(e) => { e.stopPropagation(); onToggleBookmark?.(h.id); }} className={`flex-1 h-14 rounded-2xl border flex items-center justify-center transition-all shadow-sm ${bookmarks.includes(h.id) ? 'bg-amber-600 border-amber-600 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}><svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill={bookmarks.includes(h.id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg></button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Hadiths;