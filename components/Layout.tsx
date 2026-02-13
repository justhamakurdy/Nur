import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeSurah?: string;
  onBack?: () => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  onShowSupport: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  onBack, 
  activeTab, 
  onTabChange, 
  onShowSupport
}) => {
  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0 transition-colors duration-500 bg-slate-50 dark:bg-slate-950">
      <header className="bg-[#065f46] text-white sticky top-0 z-40 h-20 shadow-[0_10px_40px_-15px_rgba(6,95,70,0.4)]">
        <div className="max-w-4xl mx-auto px-6 h-full flex items-center justify-between" dir="rtl">
          {/* Right Side: Back Button or Logo */}
          <div className="flex items-center gap-4">
            {onBack ? (
              <button 
                onClick={onBack} 
                className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all active:scale-90 border border-white/5 shadow-inner"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-black text-xl italic border border-white/10">ن</div>
                <h1 className="text-3xl font-black tracking-tighter">نـوور</h1>
              </div>
            )}
          </div>

          {/* Left Side: Support Button */}
          <div className="flex items-center">
            <button 
              onClick={onShowSupport}
              className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center active:scale-90 transition-transform border border-white/5 shadow-inner group"
              title="پاڵپشتی و هاوکاری"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-white group-hover:scale-110 transition-transform" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 px-4 py-4 flex justify-around items-center z-50 shadow-[0_-15px_50px_rgba(0,0,0,0.1)] safe-bottom rounded-t-[3rem] md:rounded-none">
        <button onClick={() => onTabChange('home')} className={`flex flex-col items-center gap-1.5 flex-1 transition-all ${activeTab === 'home' ? 'text-[#065f46] scale-110' : 'text-slate-400'}`}>
          <div className={`p-2 rounded-2xl ${activeTab === 'home' ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={activeTab === 'home' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">قورئان</span>
        </button>
        <button onClick={() => onTabChange('hadiths')} className={`flex flex-col items-center gap-1.5 flex-1 transition-all ${activeTab === 'hadiths' ? 'text-[#065f46] scale-110' : 'text-slate-400'}`}>
          <div className={`p-2 rounded-2xl ${activeTab === 'hadiths' ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={activeTab === 'hadiths' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">فەرموودە</span>
        </button>
        <button onClick={() => onTabChange('rwanga')} className={`flex flex-col items-center gap-1.5 flex-1 transition-all ${activeTab === 'rwanga' ? 'text-[#065f46] scale-110' : 'text-slate-400'}`}>
          <div className={`p-2 rounded-2xl ${activeTab === 'rwanga' ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={activeTab === 'rwanga' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">ڕوانگە</span>
        </button>
        <button onClick={() => onTabChange('bookmarks')} className={`flex flex-col items-center gap-1.5 flex-1 transition-all ${activeTab === 'bookmarks' ? 'text-[#065f46] scale-110' : 'text-slate-400'}`}>
          <div className={`p-2 rounded-2xl ${activeTab === 'bookmarks' ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={activeTab === 'bookmarks' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">پاشەکەوت</span>
        </button>
        <button onClick={() => onTabChange('about')} className={`flex flex-col items-center gap-1.5 flex-1 transition-all ${activeTab === 'about' ? 'text-[#065f46] scale-110' : 'text-slate-400'}`}>
          <div className={`p-2 rounded-2xl ${activeTab === 'about' ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={activeTab === 'about' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">دەربارە</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;