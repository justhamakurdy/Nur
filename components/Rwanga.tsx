import React from 'react';
import { useState, useEffect } from 'react';
import { RWANGA_ARTICLES, RwangaCategory, Article, getArticlesByCategory } from '../services/rwangaService';

interface RwangaProps {
  onShowSupport: () => void;
  onToggleBookmark?: (id: number) => void;
  bookmarks?: number[];
  initialArticle?: Article | null;
  onClearInitialArticle?: () => void;
}

const R_BOOKMARK_KEY = 'noor-rwanga-bookmarks';

const Rwanga: React.FC<RwangaProps> = ({ 
  onShowSupport, 
  onToggleBookmark, 
  bookmarks: externalBookmarks,
  initialArticle,
  onClearInitialArticle
}) => {
  const [selectedCategory, setSelectedCategory] = useState<RwangaCategory | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [internalBookmarks, setInternalBookmarks] = useState<number[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [scientificFilter, setScientificFilter] = useState<'all' | 'quran' | 'hadith' | null>(null);

  const activeBookmarks = externalBookmarks || internalBookmarks;

  useEffect(() => {
    if (initialArticle) {
      setSelectedArticle(initialArticle);
      setSelectedCategory(initialArticle.category);
      
      // Auto scroll to the top of article content
      setTimeout(() => {
        const titleEl = document.getElementById('article-title');
        if (titleEl) titleEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);

      if (onClearInitialArticle) onClearInitialArticle();
    }
  }, [initialArticle]);

  useEffect(() => {
    if (!externalBookmarks) {
      const saved = localStorage.getItem(R_BOOKMARK_KEY);
      if (saved) {
        try {
          setInternalBookmarks(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to load rwanga bookmarks");
        }
      }
    }
  }, [externalBookmarks]);

  const showLocalToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const toggleBookmark = (id: number) => {
    if (onToggleBookmark) {
      onToggleBookmark(id);
      return;
    }

    let newBookmarks;
    if (internalBookmarks.includes(id)) {
      newBookmarks = internalBookmarks.filter(bid => bid !== id);
      showLocalToast("لە پاشەکەوت لادرا");
    } else {
      newBookmarks = [...internalBookmarks, id];
      showLocalToast("پاشەکەوت کرا");
    }
    setInternalBookmarks(newBookmarks);
    localStorage.setItem(R_BOOKMARK_KEY, JSON.stringify(newBookmarks));
  };

  const handleCopy = (art: Article) => {
    const text = `${art.title}\n\n${art.content}\n\nبەرنامەی نوور - بەشی ڕوانگە`;
    navigator.clipboard.writeText(text);
    showLocalToast("کۆپی کرا");
  };

  const handleShare = async (art: Article) => {
    const text = `${art.title}\n\n${art.content}\n\nبەرنامەی نوور - بەشی ڕوانگە`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: art.title,
          text: text,
        });
      } else {
        handleCopy(art);
      }
    } catch (err) {
      console.error("Share failed", err);
    }
  };

  const getCategoryInfo = (cat: RwangaCategory | null) => {
    switch (cat) {
      case 'allah_names':
        return {
          name: 'ناوەکانی خودای گەورە',
          subtitle: 'ژیان لەگەڵ ناوە جوان و پیرۆزەکانی خودا',
          theme: 'from-rose-600 via-rose-900 to-slate-950'
        };
      case 'scientific': 
        return { 
          name: 'ئایین و زانست', 
          subtitle: 'ئاوێتەبوونی ڕاستییەکان لە قورئان و فەرموودەدا',
          theme: 'from-blue-600 via-blue-900 to-slate-950'
        };
      case 'education': 
        return { 
          name: 'پەروەردە', 
          subtitle: 'بونیادنانی کەسایەتی بەها گەورەکان',
          theme: 'from-emerald-600 via-emerald-900 to-slate-950'
        };
      case 'prophets': 
        return { 
          name: 'پێغەمبەران', 
          subtitle: 'ژیاننامە و چیرۆکی پێغەمبەران',
          theme: 'from-indigo-600 via-indigo-900 to-slate-950'
        };
      default: 
        return { name: 'ڕوانگە', subtitle: 'ئایین، پەروەردە، و مێژوو', theme: 'from-[#065f46] via-[#043326] to-slate-950' };
    }
  };

  const getFilteredArticles = () => {
    if (!selectedCategory) return [];
    let articles = getArticlesByCategory(selectedCategory);
    if (selectedCategory === 'scientific') {
      if (scientificFilter === 'quran') return articles.filter(a => a.sourceType === 'quran');
      if (scientificFilter === 'hadith') return articles.filter(a => a.sourceType === 'hadith');
    }
    return articles;
  };

  const getCategoryArticlesCount = (categoryId: string) => {
    return RWANGA_ARTICLES.filter(art => art.category === categoryId).length;
  };

  if (selectedArticle) {
    const isBookmarked = activeBookmarks.includes(selectedArticle.id);
    return (
      <div className="animate-in slide-in-from-bottom-6 pb-20 max-w-2xl mx-auto" dir="rtl">
        {toast && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-[#065f46] text-white px-8 py-3 rounded-full font-black text-xs shadow-xl">
            {toast}
          </div>
        )}
        
        <div className="mb-8 flex items-center justify-start px-2">
            <button 
              onClick={() => setSelectedArticle(null)} 
              className="flex items-center gap-3 bg-white dark:bg-slate-900 py-3.5 px-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 active:scale-95 transition-all text-slate-600 dark:text-slate-400 group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M9 5l7 7-7 7" />
              </svg>
              <span className="font-black text-sm">گەڕانەوە</span>
            </button>
        </div>

        <div className="space-y-6">
            <div id="article-title" className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 md:p-12 shadow-sm border border-slate-100 dark:border-slate-800 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[1.8rem] flex items-center justify-center text-5xl mx-auto mb-6 shadow-inner transform rotate-3">
                    {selectedArticle.icon}
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white leading-tight">
                    {selectedArticle.title}
                </h2>
            </div>

            {selectedArticle.content.split('\n\n').map((para, i) => {
                if (para.startsWith('تیشکی حیکمەت:')) {
                    return (
                        <div key={i} className={`p-10 rounded-[3rem] shadow-xl text-white relative overflow-hidden bg-gradient-to-br ${selectedArticle.category === 'allah_names' ? 'from-rose-700 to-rose-950' : 'from-[#065f46] to-[#043326]'}`}>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-2xl">✨</span>
                                <span className="text-xl font-black text-emerald-200">تیشکی حیکمەت</span>
                            </div>
                            <p className="text-xl md:text-2xl font-bold leading-relaxed italic opacity-95">
                                {para.replace('تیشکی حیکمەت:', '').trim()}
                            </p>
                        </div>
                    );
                }
                return (
                    <div key={i} className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 md:p-12 shadow-sm border border-slate-100 dark:border-slate-800 relative group">
                        <p className="text-2xl md:text-3xl text-slate-800 dark:text-slate-100 leading-[1.8] font-bold">
                            {para}
                        </p>
                    </div>
                );
            })}

            <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-100 dark:border-slate-800 rounded-[2.5rem] p-6 flex justify-around items-center shadow-sm">
                <button 
                    onClick={() => handleCopy(selectedArticle)} 
                    className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-600 active:scale-90 transition-all border border-slate-100 dark:border-slate-800"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                </button>
                <button 
                    onClick={() => handleShare(selectedArticle)} 
                    className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-blue-600 active:scale-90 transition-all border border-slate-100 dark:border-slate-800"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                </button>
                <button 
                    onClick={() => toggleBookmark(selectedArticle.id)} 
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all active:scale-90 border ${isBookmarked ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill={isBookmarked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                </button>
            </div>
        </div>
      </div>
    );
  }

  const info = getCategoryInfo(selectedCategory);

  const sciSubCategories = [
    { id: 'all', name: 'هەموو بابەتەکان', icon: '🌐', color: 'from-blue-600 via-blue-800 to-slate-950', desc: 'کۆکراوەی تەواوی بابەتە زانستییەکان', count: getCategoryArticlesCount('scientific') },
    { id: 'quran', name: 'زانست لە قورئان', icon: '📖', color: 'from-emerald-600 via-emerald-800 to-slate-950', desc: 'موعجیزە گەردوونی و مرۆییەکان', count: RWANGA_ARTICLES.filter(a => a.category === 'scientific' && a.sourceType === 'quran').length },
    { id: 'hadith', name: 'زانست لە فەرموودە', icon: '🔬', color: 'from-amber-600 via-amber-800 to-slate-950', desc: 'ڕاستییە پزیشکی و زانستییەکان', count: RWANGA_ARTICLES.filter(a => a.category === 'scientific' && a.sourceType === 'hadith').length }
  ];

  return (
    <div className="animate-in fade-in duration-700 pb-20">
      <div className="mb-4 px-2">
        <div className={`bg-gradient-to-br ${info.theme} p-10 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden text-right transition-all border-b-4 border-white/10`}>
          <div className="relative z-10 flex justify-between items-center">
            <div>
              <h2 className="text-2xl md:text-4xl font-black mb-1 tracking-tighter">{info.name}</h2>
              <p className="text-emerald-100/70 text-base font-bold">{info.subtitle}</p>
            </div>
            {!selectedCategory && (
              <button 
                onClick={onShowSupport} 
                className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-3xl border border-white/20 active:scale-90 transition-transform shrink-0"
              >
                ❤️
              </button>
            )}
          </div>
        </div>
      </div>

      {selectedCategory && (
        <div className="flex justify-between items-center px-4 mb-6 mt-4">
          <button 
            onClick={() => {
              if (selectedCategory === 'scientific' && scientificFilter) {
                setScientificFilter(null);
              } else {
                setSelectedCategory(null);
              }
            }} 
            className="flex items-center gap-3 bg-white dark:bg-slate-900 py-3.5 px-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 active:scale-95 transition-all text-slate-600 dark:text-slate-400 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M9 5l7 7-7 7" />
            </svg>
            <span className="font-black text-sm">گەڕانەوە</span>
          </button>

          <div className="bg-emerald-600/10 dark:bg-emerald-500/10 py-3 px-5 rounded-2xl border border-emerald-500/20 flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
            <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">ڕێژەی بابەتەکان:</span>
            <span className="text-sm font-black text-emerald-600 dark:text-emerald-500">
              {getFilteredArticles().length} بابەت
            </span>
          </div>
        </div>
      )}

      {!selectedCategory ? (
        <div className="grid grid-cols-1 gap-6 px-2 mt-4">
          {[
            { id: 'allah_names', name: 'ناوەکانی خودای گەورە', icon: '📿', desc: 'ژیان لەگەڵ ناوە جوان و پیرۆزەکان', color: 'from-rose-600 via-rose-800 to-slate-950' },
            { id: 'scientific', name: 'ئایین و زانست', icon: '🔬', desc: 'ئاوێتەبوونی قورئان و فەرموودە و زانست', color: 'from-blue-600 via-blue-800 to-slate-950' },
            { id: 'education', name: 'پەروەردە', icon: '🎓', desc: 'بونیادنانی ڕەوشتی جوان', color: 'from-emerald-600 via-emerald-800 to-slate-950' },
            { id: 'prophets', name: 'پێغەمبەران', icon: '🕌', desc: 'ژیان و چیرۆکی پێغەمبەران', color: 'from-indigo-600 via-indigo-800 to-slate-950' }
          ].map((cat) => {
            const articleCount = getCategoryArticlesCount(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as RwangaCategory)}
                className="group w-full text-right bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all flex items-center gap-6 active:scale-[0.98]"
              >
                <div className={`w-20 h-20 rounded-[1.8rem] bg-gradient-to-br ${cat.color} flex items-center justify-center text-5xl shrink-0 transform group-hover:rotate-6 transition-all shadow-lg text-white`}>
                  {cat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 mb-1 group-hover:text-emerald-600 transition-colors">{cat.name}</h3>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100/50 dark:border-emerald-800/50">
                      {articleCount} بابەت
                    </span>
                  </div>
                  <p className="text-slate-500 font-bold text-sm italic">{cat.desc}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-200 group-hover:bg-emerald-500 group-hover:text-white transition-all shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="animate-in slide-in-from-bottom-6">
          {selectedCategory === 'scientific' && !scientificFilter ? (
            <div className="grid grid-cols-1 gap-6 px-2 animate-in slide-in-from-bottom-4">
              {sciSubCategories.map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setScientificFilter(sub.id as any)}
                  className={`group w-full text-right bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all flex items-center gap-6 active:scale-[0.98]`}
                >
                  <div className={`w-20 h-20 rounded-[1.8rem] bg-gradient-to-br ${sub.color} flex items-center justify-center text-5xl shrink-0 transform group-hover:rotate-6 transition-all shadow-lg text-white`}>
                    {sub.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 mb-1 group-hover:text-emerald-600 transition-colors">{sub.name}</h3>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border border-amber-100/50 dark:border-amber-800/50">
                        {sub.count} بابەت
                      </span>
                    </div>
                    <p className="text-slate-500 font-bold text-sm italic">{sub.desc}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-200 group-hover:bg-amber-500 group-hover:text-white transition-all shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 px-2">
              {getFilteredArticles().map((art, index) => (
                <div 
                  key={art.id} 
                  onClick={() => setSelectedArticle(art)} 
                  className="group bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all flex items-center gap-6 cursor-pointer relative overflow-hidden active:scale-[0.99]" 
                  dir="rtl"
                >
                  <div className="relative">
                    <div className="w-18 h-18 rounded-2xl bg-slate-50 dark:bg-slate-800 text-4xl flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                      {art.icon}
                    </div>
                    <div className={`absolute -top-3 -right-3 w-10 h-10 text-white rounded-full flex items-center justify-center text-lg font-black border-4 border-white dark:border-slate-900 shadow-xl transform group-hover:scale-110 transition-transform z-10 ${art.category === 'allah_names' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-2xl font-black text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 transition-colors leading-tight">{art.title}</h4>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-300 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Rwanga;