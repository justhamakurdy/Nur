import React, { useState } from 'react';

const About: React.FC = () => {
  const [toast, setToast] = useState<string | null>(null);

  const pillars = [
    { 
      title: 'زانستی ئیمانی', 
      desc: 'ئێمە بڕوامان وایە قورئان سەرچاوەی یەکەمی ڕاستییە گەردوونییەکانە. لێرەدا هەوڵ دەدەین بەڵگە زانستییەکان ئاوێتەی دەقە پیرۆزەکان بکەین بۆ تێگەیشتنێکی سەردەمیانە.', 
      icon: '🔬', 
      color: 'from-blue-600 to-indigo-700' 
    },
    { 
      title: 'پەروەردەی کەسایەتی', 
      desc: 'بونیادنانی تاکێکی بەئەخلاق و هۆشیار ئامانجی باڵای ئێمەیە. بەشی ڕوانگە و فەرموودە تەرخانکراون بۆ چاندنی بەها مرۆییەکان و پەروەردەیەکی دروست.', 
      icon: '🎓', 
      color: 'from-emerald-600 to-teal-700' 
    },
    { 
      title: 'ڕەسەنایەتی و وردی', 
      desc: 'هەموو دەق و تەفسیر و زانیارییەکان لە ژێر چاودێرییەکی وردی زمانەوانی و ئایینیدا تێپەڕ دەبن بۆ ئەوەی ڕاستگۆترین پەیام بگاتە دەستی ئێوە.', 
      icon: '🛡️', 
      color: 'from-amber-500 to-orange-600' 
    }
  ];

  const stats = [
    { label: 'سورەت', value: '١١٤', icon: '📖' },
    { label: 'فەرموودە', value: '٤٢٥+', icon: '📜' },
    { label: 'بابەت', value: '١٨٠+', icon: '✨' },
    { label: 'دەنگ', value: '١٩', icon: '🎙️' }
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast("ژمارەکە کۆپی کرا");
    setTimeout(() => setToast(null), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-10 duration-1000" dir="rtl">
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[300] bg-slate-900 text-white px-8 py-3 rounded-full font-black shadow-2xl animate-in slide-in-from-top-6 text-xs border border-white/10">
          {toast}
        </div>
      )}

      {/* Hero Header */}
      <div className="text-center mb-20 relative">
        <div className="absolute inset-0 bg-emerald-500/5 blur-[120px] -z-10 rounded-full"></div>
        <div className="inline-flex relative mb-10">
            <div className="w-32 h-32 bg-gradient-to-br from-[#065f46] to-[#042f23] rounded-[3rem] flex items-center justify-center shadow-2xl border-4 border-white dark:border-slate-800 transform -rotate-6 hover:rotate-0 transition-all duration-700">
                <span className="text-7xl font-black text-white italic drop-shadow-lg">ن</span>
            </div>
            <div className="absolute -bottom-3 -right-3 bg-emerald-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full shadow-xl border-2 border-white dark:border-slate-800">VERSION 2.9</div>
        </div>
        <h1 className="text-6xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter">پڕۆژەی نـوور</h1>
        <div className="flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-emerald-500/30"></div>
          <p className="text-emerald-600 dark:text-emerald-500 font-black text-sm uppercase tracking-[0.25em]">تیشکی زانست و پەیامی پەروەردە</p>
          <div className="h-px w-8 bg-emerald-500/30"></div>
        </div>
      </div>

      {/* Philosophy Section */}
      <div className="mb-16">
        <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-12 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px]"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
              <span className="w-2 h-10 bg-emerald-500 rounded-full"></span>
              فەلسەفەی نـوور
            </h2>
            <p className="text-2xl text-slate-600 dark:text-slate-300 leading-[1.8] font-bold italic">
              "ئێمە لێرە نین تەنها بۆ نیشاندانی دەقەکان، بەڵکو لێرەین بۆ بونیادنانی هۆشیارییەک کە ئایین و زانست وەک یەک تەواوکەری یەکتر دەبینێت. نـوور هەوڵێکە بۆ گۆڕینی زانیاری بۆ حیکمەت و حیکمەت بۆ پەروەردەیەکی کردەیی لە ژیانی تاکی کورددا."
            </p>
          </div>
        </div>
      </div>

      {/* Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        {pillars.map((p, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:-translate-y-3 hover:shadow-xl group">
            <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${p.color} flex items-center justify-center text-5xl shadow-2xl mb-8 text-white transform group-hover:scale-110 transition-transform`}>
              {p.icon}
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-4">{p.title}</h3>
            <p className="text-slate-500 dark:text-slate-400 font-bold text-sm leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats Summary */}
      <div className="bg-slate-900 rounded-[3.5rem] p-12 mb-20 relative overflow-hidden shadow-2xl border border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent)]"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
            {stats.map((s, i) => (
                <div key={i} className="text-center group">
                    <span className="text-4xl mb-3 block transform group-hover:scale-125 transition-transform">{s.icon}</span>
                    <span className="text-3xl font-black text-white block mb-1">{s.value}</span>
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest opacity-70">{s.label}</span>
                </div>
            ))}
        </div>
      </div>

      {/* Developer Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-12 border border-slate-100 dark:border-slate-800 shadow-sm mb-16 flex flex-col md:flex-row items-center gap-10 text-center md:text-right">
        <div className="relative">
          <div className="w-36 h-36 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-8xl font-black text-emerald-600 shadow-inner border-4 border-white dark:border-slate-700 italic">M</div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center text-white">✓</div>
        </div>
        <div className="flex-1">
          <span className="text-slate-400 font-black text-[10px] uppercase tracking-[0.4em] mb-3 block">گەشەپێدەر و بیرۆکەداڕێژ</span>
          <h3 className="text-4xl font-black text-slate-900 dark:text-white mb-8 tracking-tight">محمد مصطفی</h3>
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <a href="https://t.me/k_2FH" target="_blank" rel="noopener noreferrer" className="bg-sky-600/10 text-sky-600 px-8 py-3 rounded-2xl font-black text-xs hover:bg-sky-600 hover:text-white transition-all shadow-sm">تێلیگرام</a>
            <a href="https://www.facebook.com/share/1BiwWdBPyQ/" target="_blank" rel="noopener noreferrer" className="bg-blue-600/10 text-blue-600 px-8 py-3 rounded-2xl font-black text-xs hover:bg-blue-600 hover:text-white transition-all shadow-sm">فەیسبووک</a>
          </div>
        </div>
      </div>

      {/* Support Section */}
      <div className="bg-emerald-50/40 dark:bg-emerald-950/10 rounded-[4rem] p-12 border border-emerald-100 dark:border-emerald-900/50 text-center mb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-20"></div>
        <h2 className="text-3xl font-black text-emerald-800 dark:text-emerald-400 mb-6 tracking-tight">بەردەوامی و سەدەقەی جاریە</h2>
        <p className="text-slate-600 dark:text-slate-400 font-bold mb-12 text-xl leading-relaxed max-w-xl mx-auto">
          "بۆ ئەوەی نـوور وەک پڕۆژەیەکی پەروەردەیی و زانستی بە بێبەرامبەری و سەربەخۆیی بمێنێتەوە، دەتوانیت بە بڕێکی کەمیش بێت هاوکار بیت."
        </p>
        <div className="grid grid-cols-1 gap-5 max-w-sm mx-auto">
          {[
            { label: 'Fastpay', value: '7756294369', icon: '⚡', color: 'bg-emerald-600' },
            { label: 'Asiacell', value: '7756294369', icon: '📞', color: 'bg-rose-600' },
            { label: 'FIB Bank', value: '7756294369', icon: '🏦', color: 'bg-blue-600' }
          ].map((method, idx) => (
            <button 
              key={idx}
              onClick={() => copyToClipboard(method.value)}
              className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:border-emerald-500 hover:shadow-lg transition-all group shadow-sm"
            >
              <div className="flex items-center gap-5">
                <div className={`${method.color} text-white w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg group-hover:rotate-12 transition-transform`}>{method.icon}</div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-black uppercase tracking-widest mb-1">{method.label}</span>
                  <span className="text-xl font-black font-mono text-slate-800 dark:text-white">{method.value}</span>
                </div>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-300 group-hover:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1" /></svg>
            </button>
          ))}
        </div>
      </div>

      <div className="text-center py-16 opacity-30">
        <p className="text-slate-800 dark:text-slate-100 text-xl font-black italic">"اللهم زدنا علماً ووفقنا لما تحبه وترضاه"</p>
      </div>
    </div>
  );
};

export default About;