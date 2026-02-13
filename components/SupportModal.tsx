import React from 'react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const supportMethods = [
    { label: 'FIB (First Iraqi Bank)', value: '7756294369', icon: '🏦', color: 'bg-blue-600' },
    { label: 'Fastpay', value: '7756294369', icon: '⚡', color: 'bg-emerald-600' },
    { label: 'Asiacell Transfer', value: '7756294369', icon: '📞', color: 'bg-rose-600' }
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={onClose}
      ></div>
      
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-300 flex flex-col" dir="rtl">
        {/* Header */}
        <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-emerald-500/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/20">
              ❤️
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">پاڵپشتی پڕۆژە</h3>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">صدقة جاریة</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-all active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[70vh]">
          <div className="mb-8 text-center">
            <p className="text-lg text-slate-600 dark:text-slate-300 font-bold leading-relaxed italic">
              "بەخشینەکانتان تەنها هاوکارییەکی مادی نییە، بەڵکو مایەی بەردەوامی و گەشەپێدانی ئەم ڕووناکییەیە بۆ هەمووان."
            </p>
          </div>

          <div className="space-y-4">
            {supportMethods.map((method, idx) => (
              <button 
                key={idx}
                onClick={() => copyToClipboard(method.value)}
                className="w-full group relative bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:border-emerald-500 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${method.color} text-white rounded-xl flex items-center justify-center text-2xl shadow-md group-hover:rotate-12 transition-transform`}>
                    {method.icon}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">{method.label}</span>
                    <span className="text-xl font-black text-slate-900 dark:text-white font-mono">{method.value}</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-8 p-6 bg-amber-50 dark:bg-amber-900/10 rounded-[2rem] border border-amber-100 dark:border-amber-900/30 text-center">
            <p className="text-xs font-bold text-amber-700 dark:text-amber-500 leading-relaxed">
              تێبینی: دوای کۆپیکردنی ژمارەکە، دەتوانیت لە ڕێگەی بەرنامەی پەیوەندیدارەوە بڕی ویستراو بنێریت.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/30 text-center border-t dark:border-slate-800">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 tracking-[0.3em] uppercase">
            پڕۆژەی نوور • ٢٠٢٦
          </p>
        </div>
      </div>
    </div>
  );
};

export default SupportModal;