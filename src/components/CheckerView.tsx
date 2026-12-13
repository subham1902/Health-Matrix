
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Loader2, Sparkles, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';
import { UserProfile } from '../types';

interface CheckerViewProps {
  checkInput: string;
  setCheckInput: (val: string) => void;
  isChecking: boolean;
  handleInteractionCheck: (e: React.FormEvent) => void;
  interactionResult: string | null;
  profile: UserProfile;
}

const CheckerView = ({
  checkInput,
  setCheckInput,
  isChecking,
  handleInteractionCheck,
  interactionResult,
  profile
}: CheckerViewProps) => {
  return (
    <motion.div 
      key="checker" 
      initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }} 
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} 
      exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }} 
      transition={{ type: "spring", stiffness: 300, damping: 30 }} 
      className="max-w-4xl mx-auto"
    >
      <div className="clay p-8 sm:p-12 mb-12 bg-[var(--surface)] border-[var(--border)] relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
          <ShieldCheck className="w-48 h-48 text-blue-500" />
        </div>
        
        <div className="relative z-10">
          <header className="mb-10">
            <div className="flex items-center gap-3 mb-2">
              <span className="editorial-label text-blue-500 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" /> Synthesis Safety Guard
              </span>
            </div>
            <h2 className="editorial-title text-4xl m-0 tracking-tight text-[var(--text-primary)]">Remedy Interaction Decoder</h2>
            <p className="mt-4 text-[var(--text-secondary)] text-sm leading-relaxed max-w-2xl font-light italic opacity-80">
              Our interaction engine cross-references allopathic pharmacokinetics with homeopathic remedy profiles and botanical constituent logic.
            </p>
          </header>

          <form onSubmit={handleInteractionCheck} className="space-y-6">
            <div className="relative group">
              <textarea 
                value={checkInput}
                onChange={e => setCheckInput(e.target.value)}
                placeholder="Enter meds & remedies (e.g., 'Metformin and Berberine' or 'St. John's Wort and SSRIs')..."
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-8 h-48 focus:border-blue-500 transition-all outline-none text-base font-medium shadow-inner text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] backdrop-blur-sm opacity-90"
              />
              <div className="absolute bottom-6 right-6">
                 <Sparkles className={cn("w-6 h-6 transition-all duration-700", isChecking ? "text-blue-500 animate-spin" : "text-[var(--text-secondary)] opacity-30")} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <motion.button 
                whileHover={!isChecking && checkInput.trim() ? { scale: 1.02, y: -2 } : {}}
                whileTap={!isChecking && checkInput.trim() ? { scale: 0.98, y: 0 } : {}}
                disabled={isChecking || !checkInput.trim()}
                type="submit" 
                className={cn(
                  "p-5 px-12 clay-button border-none font-black text-[11px] uppercase tracking-[0.25em] transition-all flex items-center gap-3 w-full sm:w-auto",
                  isChecking || !checkInput.trim() ? "opacity-50 grayscale cursor-not-allowed text-[var(--text-secondary)]" : "text-blue-500"
                )}
              >
                {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {isChecking ? 'Deep-Scanning...' : 'Execute Safety Check'}
              </motion.button>
              
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => <div key={i} className="w-5 h-5 rounded-full bg-[var(--surface)] border-2 border-[var(--border)] shadow-sm" />)}
                </div>
                <span className="text-[10px] uppercase font-black tracking-widest text-[var(--text-secondary)] opacity-60">Trusted by {profile.medications.length} Profile Meds</span>
              </div>
            </div>
          </form>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {interactionResult && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-8 sm:p-12 clay bg-[var(--surface)] border-[var(--border)] rounded-[3rem] relative overflow-hidden"
          >
            {/* Visual indicators for safety level */}
            <div className="absolute top-0 left-0 w-full h-2 flex">
              <div className={cn("h-full transition-all duration-1000", interactionResult.includes('CRITICAL') || interactionResult.includes('DANGER') ? "w-full bg-rose-500" : interactionResult.includes('CAUTION') ? "w-full bg-amber-500" : "w-full bg-emerald-500")} />
            </div>

            <div className="markdown-container prose prose-sm max-w-none text-[var(--text-primary)]">
              <ReactMarkdown
                components={{
                  h1: ({ children }) => (
                    <h2 className="editorial-title text-2xl mb-8 flex items-center gap-3 text-[var(--text-primary)]">
                      <AlertTriangle className={cn("w-6 h-6", (String(children).includes('CRITICAL') || String(children).includes('DANGER')) ? "text-rose-500" : "text-amber-500")} />
                      {children}
                    </h2>
                  ),
                  h2: ({ children }) => (
                    <h3 className="editorial-title text-xl text-[var(--text-primary)] mt-10 mb-4 border-b border-[var(--border)] pb-2">{children}</h3>
                  ),
                  p: ({ children }) => {
                    const text = String(children);
                    if (text.includes('Verified') || text.includes('Safe')) {
                       return (
                         <p className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl text-emerald-500 flex items-center gap-3">
                           <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                           {children}
                         </p>
                       );
                    }
                    return <p className="mb-4 leading-relaxed font-light opacity-90">{children}</p>;
                  },
                  blockquote: ({ children }) => (
                    <div className="bg-[var(--text-primary)]/[0.05] p-6 rounded-2xl border-l-4 border-[var(--text-primary)] text-[10px] uppercase font-black tracking-widest text-[var(--text-secondary)] mb-6 flex items-center gap-3">
                       <Info className="w-4 h-4 text-[var(--text-primary)] opacity-80" />
                       {children}
                    </div>
                  )
                }}
              >
                {interactionResult}
              </ReactMarkdown>
            </div>

            <div className="mt-12 flex justify-center border-t border-[var(--border)] pt-8">
               <button 
                onClick={() => window.print()} 
                className="text-[10px] uppercase font-black tracking-widest px-8 py-3 rounded-full bg-[var(--text-primary)] text-[var(--surface)] hover:scale-105 active:scale-95 transition-all shadow-xl"
               >
                 Print Safety Protocol
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CheckerView;
