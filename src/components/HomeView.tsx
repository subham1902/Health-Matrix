
import React from 'react';
import { motion } from 'motion/react';
import { Mic, Camera, Loader2, Send, Search, Stethoscope, Droplets, Leaf } from 'lucide-react';
import { cn } from '../lib/utils';
import AnalysisContent from './AnalysisContent';
import PhilosophyComparison from './PhilosophyComparison';
import VideoLearning from './VideoLearning';
import Glossary from './Glossary';
import { UserProfile } from '../types';

interface HomeViewProps {
  query: string;
  setQuery: (q: string) => void;
  isListening: boolean;
  toggleListening: (type: 'query' | 'input') => void;
  imageData: { data: string; mimeType: string } | null;
  isAnalyzing: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleQuerySubmit: (e: React.FormEvent) => void;
  error: string | null;
  glossarySearches: { allopathy: string; homeopathy: string; ayurveda: string };
  setGlossarySearches: (s: { allopathy: string; homeopathy: string; ayurveda: string }) => void;
  analysis: string | null;
  itemData: any;
  coords: { lat: number; lng: number } | null;
  requestLocation: () => void;
  playClick: () => void;
}

const HomeView = ({
  query,
  setQuery,
  isListening,
  toggleListening,
  imageData,
  isAnalyzing,
  fileInputRef,
  handleImageUpload,
  handleQuerySubmit,
  error,
  glossarySearches,
  setGlossarySearches,
  analysis,
  itemData,
  coords,
  requestLocation,
  playClick
}: HomeViewProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }} 
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} 
      exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }} 
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Analysis UI */}
      <div className="mb-20">
        <form 
          onSubmit={handleQuerySubmit}
          className="group relative p-2 sm:p-4 transition-all rounded-[2.5rem] clay bg-[var(--surface)] flex items-center gap-3"
        >
          <div className="flex-1 w-full px-3 sm:px-6">
            <input 
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Inquire about symptoms..."
              className="w-full bg-transparent border-none outline-none text-base sm:text-lg py-3 px-2 placeholder:text-[var(--text-secondary)] font-medium tracking-tight text-[var(--text-primary)]"
            />
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 px-2">
            <motion.button 
              type="button" 
              onClick={() => toggleListening('query')}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                "p-3 rounded-full transition-all duration-300 clay-button border-none", 
                isListening ? "bg-rose-500 text-white animate-pulse" : "text-emerald-600"
              )}
            >
              <Mic className="w-5 h-5" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "p-3.5 rounded-[1.2rem] transition-all flex items-center gap-2 text-xs uppercase tracking-widest font-bold clay-button border-none",
                imageData ? "text-blue-600" : "text-emerald-600"
              )}
            >
              <Camera className="w-5 h-5" />
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
            </motion.button>

            <motion.button
              type="submit"
              whileHover={!isAnalyzing && query.trim() ? { scale: 1.02, x: 2 } : {}}
              whileTap={!isAnalyzing && query.trim() ? { scale: 0.98 } : {}}
              disabled={isAnalyzing || !query.trim()}
              className={cn(
                "p-4 px-6 sm:px-10 rounded-full text-xs uppercase tracking-widest font-black transition-all duration-300 flex items-center gap-2 outline-none clay-button border-none",
                isAnalyzing || !query.trim() 
                  ? "opacity-50 grayscale cursor-not-allowed text-[var(--text-secondary)]" 
                  : "text-emerald-700 hover:text-emerald-800"
              )}
            >
              {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              <span className="hidden sm:inline">Architect</span>
            </motion.button>
          </div>
        </form>
        {error && <p className="mt-4 text-rose-500 editorial-label px-2 text-xs">{error}</p>}
      </div>

      {/* Search Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { id: 'allopathy', title: 'Allopathy', icon: Stethoscope, color: 'text-blue-500', bg: 'bg-blue-500/10', ring: 'focus:border-blue-400 focus:ring-blue-500/5', iconColor: 'text-blue-600' },
          { id: 'homeopathy', title: 'Homeopathy', icon: Droplets, color: 'text-purple-500', bg: 'bg-purple-500/10', ring: 'focus:border-purple-400 focus:ring-purple-500/5', iconColor: 'text-purple-600' },
          { id: 'ayurveda', title: 'Ayurveda', icon: Leaf, color: 'text-emerald-500', bg: 'bg-emerald-500/10', ring: 'focus:border-emerald-400 focus:ring-emerald-500/5', iconColor: 'text-emerald-600' },
        ].map((lex) => (
          <motion.div 
            key={lex.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="clay p-5 bg-[var(--surface)] relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
              <lex.icon className={cn("w-10 h-10", lex.iconColor)} />
            </div>
            <div className="flex items-center gap-2 mb-4">
              <div className={cn("p-1.5 rounded-lg", lex.bg)}>
                <Search className={cn("w-4 h-4", lex.iconColor)} />
              </div>
              <h3 className="editorial-title text-sm m-0 leading-tight truncate">{lex.title}</h3>
            </div>
            <div className="relative">
              <input 
                type="text"
                value={glossarySearches[lex.id as keyof typeof glossarySearches]}
                onChange={(e) => setGlossarySearches({ ...glossarySearches, [lex.id]: e.target.value })}
                placeholder={`Search ${lex.title.toLowerCase()}...`}
                className={cn(
                  "w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl p-2.5 pl-9 text-[11px] outline-none transition-all shadow-inner text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]",
                  lex.ring
                )}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[var(--text-secondary)] opacity-50" />
            </div>
          </motion.div>
        ))}
      </div>

      {analysis ? (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <AnalysisContent content={analysis} itemData={itemData} coords={coords} requestLocation={requestLocation} playClick={playClick} />
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[
            { icon: Stethoscope, title: "Allopathy", desc: "Clinical Standards", color: "text-blue-500" },
            { icon: Droplets, title: "Homeopathy", desc: "Vibrant Dilutions", color: "text-purple-500" },
            { icon: Leaf, title: "Ayurveda", desc: "Holistic Vitality", color: "text-emerald-500" }
          ].map((item, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.03, transition: { duration: 0.2 } }}
              className="p-6 rounded-3xl glass shadow-md flex flex-row items-center cursor-pointer gap-4"
            >
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-white/20 shadow-sm border border-white/20 shrink-0 backdrop-blur-sm">
                <item.icon className={cn("w-8 h-8 shrink-0 drop-shadow-md", item.color)} />
              </div>
              <div className="flex flex-col">
                <h3 className="editorial-title text-base font-bold">{item.title}</h3>
                <p className="editorial-label text-[10px] tracking-widest uppercase font-medium">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      <PhilosophyComparison />
      <VideoLearning />
      <Glossary searches={glossarySearches} />
    </motion.div>
  );
};

export default HomeView;
