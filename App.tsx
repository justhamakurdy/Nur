import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import SurahCard from './components/SurahCard';
import VerseItem from './components/VerseItem';
import AudioPlayer from './components/AudioPlayer';
import About from './components/About';
import Rwanga from './components/Rwanga';
import Hadiths from './components/Hadiths';
import SupportModal from './components/SupportModal';
import { fetchSurahs, fetchVerses, getAudioUrl, RECITERS, isSurahCached, downloadSurah, deleteCachedSurah, getAudioBlobUrl } from './services/quranService';
import { RWANGA_ARTICLES, RwangaCategory, Article } from './services/rwangaService';
import { HADITHS, formatHadithKurdish, getHadithCategoryKurdish } from './services/hadithService';
import { Surah, Verse, Reciter, Bookmark, AppTab } from './types';

const KHATM_KEY = 'noor-khatm-pointer';
const SAVED_VERSES_KEY = 'noor-saved-verses';
const SAVED_HADITHS_KEY = 'noor-saved-hadiths';
const R_BOOKMARK_KEY = 'noor-rwanga-bookmarks';
const SAVED_RECITER_KEY = 'noor-selected-reciter-id';
const SHOW_TAFSIR_KEY = 'noor-show-tafsir';

const App: React.FC = () => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurahId, setSelectedSurahId] = useState<number | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeAudio, setActiveAudio] = useState<{url: string, title: string, reciter: Reciter, surahId: number, isOffline: boolean} | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [hadithBookmarks, setHadithBookmarks] = useState<number[]>([]);
  const [rwangaBookmarks, setRwangaBookmarks] = useState<number[]>([]);
  const [khatmPointer, setKhatmPointer] = useState<string | null>(null);
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(RECITERS[0]); 
  const [isReciterModalOpen, setIsReciterModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedRwangaArticle, setSelectedRwangaArticle] = useState<Article | null>(null);
  const [selectedHadithId, setSelectedHadithId] = useState<number | null>(null);
  const [targetVerseKey, setTargetVerseKey] = useState<string | null>(null);
  
  const [cachedSurahs, setCachedSurahs] = useState<Record<string, boolean>>({});
  const [downloadingSurahId, setDownloadingSurahId] = useState<number | null>(null);
  const [bookmarkTab, setBookmarkTab] = useState<'verses' | 'hadiths' | 'rwanga'>('verses');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    
    const savedBookmarks = localStorage.getItem(SAVED_VERSES_KEY);
    if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));

    const savedHadithBookmarks = localStorage.getItem(SAVED_HADITHS_KEY);
    if (savedHadithBookmarks) setHadithBookmarks(JSON.parse(savedHadithBookmarks));
    
    const savedRwangaBookmarks = localStorage.getItem(R_BOOKMARK_KEY);
    if (savedRwangaBookmarks) setRwangaBookmarks(JSON.parse(savedRwangaBookmarks));
    
    const savedKhatm = localStorage.getItem(KHATM_KEY);
    if (savedKhatm) setKhatmPointer(savedKhatm);
    
    const savedTafsirPref = localStorage.getItem(SHOW_TAFSIR_KEY);
    if (savedTafsirPref !== null) setShowTranslation(savedTafsirPref === 'true');

    const savedReciterId = localStorage.getItem(SAVED_RECITER_KEY);
    if (savedReciterId) {
      const rec = RECITERS.find(r => r.id === savedReciterId);
      if (rec) setSelectedReciter(rec);
    }
    fetchSurahs().then(setSurahs);
  }, [isDarkMode]);

  useEffect(() => {
    const checkCache = async () => {
      const status: Record<string, boolean> = {};
      for (const s of surahs) {
        status[`${s.id}-${selectedReciter.id}`] = await isSurahCached(s.id, selectedReciter.id);
      }
      setCachedSurahs(status);
    };
    if (surahs.length > 0) checkCache();
  }, [surahs, selectedReciter]);

  useEffect(() => {
    if (selectedSurahId) {
      window.scrollTo(0, 0);
      setLoading(true);
      fetchVerses(selectedSurahId).then(data => {
        setVerses(data);
        setLoading(false);
        
        // Scroll logic for either targetVerseKey (from bookmarks) or khatmPointer
        const scrollKey = targetVerseKey || (khatmPointer && khatmPointer.startsWith(`${selectedSurahId}:`) ? khatmPointer : null);
        
        if (scrollKey) {
          setTimeout(() => {
            const element = document.getElementById(`verse-${scrollKey}`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              // Highlight the targeted verse briefly
              element.classList.add('bg-emerald-500/10');
              setTimeout(() => element.classList.remove('bg-emerald-500/10'), 2000);
            }
            setTargetVerseKey(null); // Reset after scrolling
          }, 500);
        }
      });
    }
  }, [selectedSurahId]);

  const showGlobalToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'home') {
      setSelectedSurahId(null);
      setTargetVerseKey(null);
    }
  };

  const toggleTafsir = () => {
    const newVal = !showTranslation;
    setShowTranslation(newVal);
    localStorage.setItem(SHOW_TAFSIR_KEY, String(newVal));
    showGlobalToast(newVal ? "تەفسیر چالاک کرا" : "تەفسیر ناچالاک کرا");
  };

  const playSurah = async (s: Surah, recOverride?: Reciter) => {
    const reciter = recOverride || selectedReciter;
    const offlineUrl = await getAudioBlobUrl(s.id, reciter);
    setActiveAudio({
      url: offlineUrl || getAudioUrl(s.id, reciter),
      title: s.name_arabic,
      reciter: reciter,
      surahId: s.id,
      isOffline: !!offlineUrl
    });
    setSelectedSurahId(s.id);
  };

  const handleNextSurah = () => {
    if (!activeAudio || surahs.length === 0) return;
    const currentIndex = surahs.findIndex(s => s.id === activeAudio.surahId);
    if (currentIndex !== -1) {
      const nextIndex = (currentIndex + 1) % surahs.length;
      playSurah(surahs[nextIndex]);
    }
  };

  const handlePreviousSurah = () => {
    if (!activeAudio || surahs.length === 0) return;
    const currentIndex = surahs.findIndex(s => s.id === activeAudio.surahId);
    if (currentIndex !== -1) {
      const prevIndex = (currentIndex - 1 + surahs.length) % surahs.length;
      playSurah(surahs[prevIndex]);
    }
  };

  const handleDownload = async (s: Surah, recOverride?: Reciter) => {
    const reciter = recOverride || selectedReciter;
    const cacheKey = `${s.id}-${reciter.id}`;
    if (cachedSurahs[cacheKey]) {
      const deleted = await deleteCachedSurah(s.id, reciter);
      if (deleted) {
        setCachedSurahs(prev => ({ ...prev, [cacheKey]: false }));
        showGlobalToast("لە بیرگەی ئامێرەکە لادرا");
      }
    } else {
      setDownloadingSurahId(s.id);
      const success = await downloadSurah(s.id, reciter);
      setDownloadingSurahId(null);
      if (success) {
        setCachedSurahs(prev => ({ ...prev, [cacheKey]: true }));
        showGlobalToast("بە سەرکەوتوویی داگیرا");
      }
    }
  };

  const toggleBookmark = (v: Verse, s: Surah) => {
    let newB: Bookmark[];
    if (bookmarks.some(b => b.verseKey === v.verse_key)) {
      newB = bookmarks.filter(b => b.verseKey !== v.verse_key);
      showGlobalToast("لە پاشەکەوت لادرا");
    } else {
      newB = [...bookmarks, { 
        surahId: s.id, 
        surahName: s.name_arabic, 
        verseKey: v.verse_key, 
        verseNumber: v.verse_number 
      }];
      showGlobalToast("پاشەکەوت کرا");
    }
    setBookmarks(newB);
    localStorage.setItem(SAVED_VERSES_KEY, JSON.stringify(newB));
  };

  const handleSetKhatm = (v: Verse) => {
    if (khatmPointer === v.verse_key) {
      setKhatmPointer(null);
      localStorage.removeItem(KHATM_KEY);
      showGlobalToast("نیشانەی خەتم لادرا");
    } else {
      setKhatmPointer(v.verse_key);
      localStorage.setItem(KHATM_KEY, v.verse_key);
      showGlobalToast("نیشانەی خەتم دانرا");
    }
  };

  const goToKhatm = () => {
    if (!khatmPointer) return;
    const surahIdStr = khatmPointer.split(':')[0];
    const surahId = parseInt(surahIdStr);
    setSelectedSurahId(surahId);
    setActiveTab('home');
  };

  const renderBookmarks = () => {
    const tabs = [
      { id: 'verses', name: 'ئایەتەکان', icon: '📖' },
      { id: 'hadiths', name: 'فەرموودەکان', icon: '📜' },
      { id: 'rwanga', name: 'ڕوانگە', icon: '✨' }
    ];

    return (
      <div className="space-y-6 pb-20 animate-in slide-in-from-bottom-6" dir="rtl">
        <div className="bg-gradient-to-br from-[#065f46] via-[#043326] to-slate-950 p-10 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden text-right">
          <div className="relative z-10">
            <h2 className="text-4xl font-black mb-1">پاشەکەوتەکان</h2>
            <p className="text-emerald-100/70 text-sm font-bold">هەرچییەکت پاراستبێت لێرە دەیدۆزیتەوە</p>
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="flex bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setBookmarkTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-all ${
                bookmarkTab === tab.id 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
                  : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4">
          {bookmarkTab === 'verses' && (
            bookmarks.length === 0 ? (
              <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-5xl mb-4 block">🔖</span>
                <p className="text-slate-400 text-xl font-bold">هیچ ئایەتێک پاشەکەوت نەکراوە</p>
              </div>
            ) : (
              bookmarks.map((b, i) => (
                <div key={i} onClick={() => { setTargetVerseKey(b.verseKey); setSelectedSurahId(b.surahId); setActiveTab('home'); }} className="group bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:shadow-lg transition-all">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 font-black text-base">{b.verseNumber}</div>
                    <div className="text-right">
                      <h4 className="font-black text-slate-800 dark:text-white text-xl">سورة {b.surahName}</h4>
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{b.verseKey}</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-200 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              ))
            )
          )}

          {bookmarkTab === 'hadiths' && (
            hadithBookmarks.length === 0 ? (
              <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-5xl mb-4 block">📜</span>
                <p className="text-slate-400 text-xl font-bold">هیچ فەرموودەیەک پاشەکەوت نەکراوە</p>
              </div>
            ) : (
              hadithBookmarks.map((id) => {
                const h = HADITHS.find(item => item.id === id);
                if (!h) return null;
                return (
                  <div key={id} onClick={() => { setSelectedHadithId(id); setActiveTab('hadiths'); }} className="group bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:shadow-lg transition-all">
                    <div className="flex items-center gap-5 flex-1 min-w-0">
                      <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center text-amber-600 text-xl shrink-0">📜</div>
                      <div className="text-right flex-1 min-w-0">
                        <h4 className="font-black text-slate-800 dark:text-white text-lg truncate">فەرموودەی {h.source}</h4>
                        <p className="text-[12px] font-bold text-slate-400 truncate">{h.text}</p>
                      </div>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-200 group-hover:bg-amber-500 group-hover:text-white transition-all shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                    </div>
                  </div>
                );
              })
            )
          )}

          {bookmarkTab === 'rwanga' && (
            rwangaBookmarks.length === 0 ? (
              <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-5xl mb-4 block">✨</span>
                <p className="text-slate-400 text-xl font-bold">هیچ بابەتێک پاشەکەوت نەکراوە</p>
              </div>
            ) : (
              rwangaBookmarks.map((id) => {
                const art = RWANGA_ARTICLES.find(item => item.id === id);
                if (!art) return null;
                return (
                  <div key={id} onClick={() => { setSelectedRwangaArticle(art); setActiveTab('rwanga'); }} className="group bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:shadow-lg transition-all">
                    <div className="flex items-center gap-5 flex-1 min-w-0">
                      <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">{art.icon}</div>
                      <div className="text-right flex-1 min-w-0">
                        <h4 className="font-black text-slate-800 dark:text-white text-lg truncate">{art.title}</h4>
                        <p className="text-[12px] font-bold text-slate-400 truncate">{art.content.substring(0, 40)}...</p>
                      </div>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-200 group-hover:bg-emerald-500 group-hover:text-white transition-all shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                    </div>
                  </div>
                );
              })
            )
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (activeTab !== 'home') {
      switch (activeTab) {
        case 'hadiths': return <Hadiths 
          onShowSupport={() => setIsSupportModalOpen(true)} 
          initialHadithId={selectedHadithId}
          onClearInitialHadith={() => setSelectedHadithId(null)}
          onToggleBookmark={(id) => {
            let newB;
            if (hadithBookmarks.includes(id)) {
              newB = hadithBookmarks.filter(b => b !== id);
              showGlobalToast("لە پاشەکەوت لادرا");
            } else {
              newB = [...hadithBookmarks, id];
              showGlobalToast("پاشەکەوت کرا");
            }
            setHadithBookmarks(newB);
            localStorage.setItem(SAVED_HADITHS_KEY, JSON.stringify(newB));
          }} 
          bookmarks={hadithBookmarks} 
        />;
        case 'rwanga': return <Rwanga 
          onShowSupport={() => setIsSupportModalOpen(true)} 
          bookmarks={rwangaBookmarks} 
          initialArticle={selectedRwangaArticle} 
          onClearInitialArticle={() => setSelectedRwangaArticle(null)} 
          onToggleBookmark={(id) => {
            let newB;
            if (rwangaBookmarks.includes(id)) {
              newB = rwangaBookmarks.filter(b => b !== id);
              showGlobalToast("لە پاشەکەوت لادرا");
            } else {
              newB = [...rwangaBookmarks, id];
              showGlobalToast("پاشەکەوت کرا");
            }
            setRwangaBookmarks(newB);
            localStorage.setItem(R_BOOKMARK_KEY, JSON.stringify(newB));
          }}
        />;
        case 'bookmarks': return renderBookmarks();
        case 'about': return <About />;
        default: return null;
      }
    }

    if (selectedSurahId) {
      const currentSurah = surahs.find(s => s.id === selectedSurahId);
      return (
        <div className="animate-in fade-in duration-500 pb-20">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-xl border border-slate-100 dark:border-slate-800 p-8 md:p-12 mb-8 relative text-right overflow-hidden" dir="rtl">
            <div className="flex justify-between items-center mb-10 relative z-20">
              <button 
                onClick={() => setSelectedSurahId(null)} 
                className="flex items-center gap-3 bg-white dark:bg-slate-900 py-3 px-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 active:scale-95 transition-all text-slate-600 dark:text-slate-400 group"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M9 5l7 7-7 7" />
                </svg>
                <span className="font-black text-sm">گەڕانەوە</span>
              </button>
              
              <button 
                onClick={toggleTafsir}
                className={`px-5 py-2.5 rounded-xl flex items-center gap-3 transition-all border font-black text-xs uppercase tracking-widest ${showTranslation ? 'bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:border-emerald-800' : 'bg-slate-50 border-slate-100 text-slate-400 dark:bg-slate-800 dark:border-slate-700'}`}
              >
                <span>تەفسیر</span>
                <div className={`w-10 h-5 rounded-full relative transition-colors p-0.5 ${showTranslation ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                  {/* Fixed unquoted tailwind classes that caused JS reference errors */}
                  <div className={`w-4 h-4 bg-white rounded-full transition-all duration-300 transform ${showTranslation ? 'translate-x-0' : '-translate-x-4'}`}></div>
                </div>
              </button>
            </div>

            <div className="text-center mb-12 relative z-10 animate-in slide-in-from-top-4 duration-700">
              <span className="text-xs font-black text-slate-300 dark:text-slate-600 uppercase tracking-[0.5em] mb-3 block">سورة</span>
              <h2 className="text-6xl quran-text text-slate-900 dark:text-white leading-tight drop-shadow-sm">{currentSurah?.name_arabic}</h2>
            </div>

            <div className="max-w-xs mx-auto mb-12 relative z-10">
              <button onClick={() => setIsReciterModalOpen(true)} className="w-full bg-slate-50 dark:bg-slate-800/50 py-5 px-6 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-800 group transition-all hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:border-emerald-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300 group-hover:text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7 7" /></svg>
                <span className="text-slate-700 dark:text-slate-300 font-bold text-base truncate ml-3">{selectedReciter.name}</span>
              </button>
            </div>

            <div className="flex items-center gap-5 max-w-sm mx-auto relative z-10">
              <button onClick={() => playSurah(currentSurah!)} className="flex-[4] bg-emerald-600 hover:bg-emerald-700 text-white py-6 rounded-[2rem] flex items-center justify-center gap-4 text-3xl font-black shadow-lg shadow-emerald-600/20 active:scale-95 transition-all">
                <span>لێدان</span>
              </button>
              <button onClick={() => handleDownload(currentSurah!)} className={`flex-1 h-[80px] rounded-[2rem] flex items-center justify-center transition-all active:scale-95 shadow-md ${cachedSurahs[`${selectedSurahId}-${selectedReciter.id}`] ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700'}`}>
                {downloadingSurahId === selectedSurahId ? <div className="w-6 h-6 border-3 border-current border-t-transparent rounded-full animate-spin"></div> : cachedSurahs[`${selectedSurahId}-${selectedReciter.id}`] ? <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            {loading ? <div className="p-32 text-center"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div> : <div className="divide-y-0">{verses.map(v => <VerseItem key={v.id} verse={v} surahName={currentSurah?.name_arabic || ""} isBookmarked={bookmarks.some(b => b.verseKey === v.verse_key)} isKhatm={khatmPointer === v.verse_key} onBookmark={() => toggleBookmark(v, currentSurah!)} onSetKhatm={() => handleSetKhatm(v)} showTranslation={showTranslation} />)}</div>}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-8 pb-20 animate-in fade-in duration-1000" dir="rtl">
        <div className="bg-gradient-to-br from-[#065f46] via-[#043326] to-slate-950 p-12 rounded-[3rem] shadow-xl text-white relative overflow-hidden text-right border-b-4 border-emerald-500/20">
          <div className="relative z-10 flex justify-between items-center">
            <div>
              <h2 className="text-6xl font-black mb-2 tracking-tighter">قورئانی پیرۆز</h2>
              <p className="text-emerald-100/80 text-lg font-bold italic">ڕێبەری مرۆڤایەتی و تیشکی دڵەکان، ڕووناکی ژیان و شیفای دەروونەکان</p>
            </div>
            <button 
              onClick={() => setIsSupportModalOpen(true)} 
              className="w-24 h-24 bg-white/10 rounded-[2rem] flex items-center justify-center text-5xl border border-white/20 active:scale-90 transition-transform shadow-lg shadow-black/20"
            >
              ❤️
            </button>
          </div>
        </div>

        {khatmPointer && (
          <button 
            onClick={goToKhatm}
            className="w-full relative group"
          >
            <div className="relative bg-emerald-600/10 dark:bg-emerald-500/10 backdrop-blur-xl rounded-[2.5rem] p-8 border border-emerald-500/20 dark:border-emerald-500/30 shadow-md text-right flex items-center justify-between group-active:scale-[0.98] transition-all">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/20">📖</div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-white">بەردەوام بوون لە خوێندنەوە</h3>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">گەڕانەوە بۆ ئایەتی {khatmPointer}</p>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
              </div>
            </div>
          </button>
        )}

        <div className="space-y-6">
          <div className="relative group">
            <input 
              type="text" 
              placeholder="گەڕان بەدوای ناوی سورەت..." 
              className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] py-6 px-16 text-right font-black text-xl focus:border-emerald-500 outline-none transition-all shadow-sm" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              dir="rtl" 
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 absolute right-6 top-1/2 -translate-y-1/2 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {surahs
              .filter(s => s.name_simple.toLowerCase().includes(searchQuery.toLowerCase()) || s.name_arabic.includes(searchQuery))
              .map(s => (
                <SurahCard 
                  key={s.id} 
                  surah={s} 
                  onClick={setSelectedSurahId} 
                  onPlay={(e) => { e.stopPropagation(); playSurah(s); }} 
                  onDownload={(e) => { e.stopPropagation(); handleDownload(s); }} 
                  isCached={cachedSurahs[`${s.id}-${selectedReciter.id}`] || false} 
                  isDownloading={downloadingSurahId === s.id} 
                />
              ))
            }
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange} isDarkMode={isDarkMode} toggleDarkMode={() => setIsDarkMode(!isDarkMode)} onBack={selectedSurahId ? () => setSelectedSurahId(null) : undefined} onShowSupport={() => setIsSupportModalOpen(true)}>
      {toast && <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[300] bg-slate-900/95 backdrop-blur-xl text-white px-8 py-4 rounded-full font-black shadow-2xl text-sm border border-white/10 animate-in slide-in-from-top-6">{toast}</div>}
      {renderContent()}
      {isReciterModalOpen && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsReciterModalOpen(false)}></div>
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border dark:border-slate-800 flex flex-col max-h-[70vh]">
            <div className="p-8 border-b dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50" dir="rtl">
              <h3 className="text-2xl font-black">قورئانخوێنەکان</h3>
              <button onClick={() => setIsReciterModalOpen(false)} className="w-10 h-10 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar" dir="rtl">
              <div className="grid grid-cols-1 gap-4">
                {RECITERS.map((rec) => (
                  <button key={rec.id} onClick={() => {
                    setSelectedReciter(rec);
                    localStorage.setItem(SAVED_RECITER_KEY, rec.id);
                    setIsReciterModalOpen(false);
                    showGlobalToast(`قورئانخوێن: ${rec.name}`);
                  }} className={`flex items-center gap-5 p-6 rounded-2xl transition-all text-right border-2 ${selectedReciter.id === rec.id ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' : 'hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-50 dark:border-slate-800'}`}>
                    <span className="font-black block text-lg truncate flex-1">{rec.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <SupportModal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} />
      {activeAudio && <AudioPlayer url={activeAudio.url} title={activeAudio.title} reciterName={activeAudio.reciter.name} isOffline={activeAudio.isOffline} onClose={() => setActiveAudio(null)} onNext={handleNextSurah} onPrevious={handlePreviousSurah} onChangeReciter={() => setIsReciterModalOpen(true)} />}
    </Layout>
  );
};

export default App;