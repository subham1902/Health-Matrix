
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Info, 
  Droplets, 
  Zap, 
  User, 
  Activity, 
  Stethoscope, 
  Sparkle, 
  Leaf, 
  ShieldCheck, 
  Sun, 
  History, 
  TrendingUp, 
  ChevronRight, 
  Sparkles 
} from 'lucide-react';
import { cn } from '../lib/utils';

const PhilosophyComparison = () => {
  const categories = [
    { id: 'philosophy', label: 'Philosophy', icon: Info },
    { id: 'origin', label: 'Remedy Origin', icon: Droplets },
    { id: 'mechanism', label: 'Mechanism', icon: Zap },
    { id: 'patientView', label: 'Patient View', icon: User },
    { id: 'speed', label: 'Response Speed', icon: Activity },
  ];

  const comparisonData = {
    philosophy: {
      feature: 'Core Philosophy',
      allopathy: { text: 'Symptom suppression & target biology', detail: 'Focuses on identifying specific diseases and using drugs or surgery to counteract symptoms or the causative agents.', icon: Stethoscope, color: 'text-blue-500', bg: 'bg-blue-50' },
      homeopathy: { text: 'Individualized synergy & vital force', detail: 'Treats the whole person based on the "Law of Similars"—using highly diluted substances to trigger the body\'s healing response.', icon: Sparkle, color: 'text-indigo-500', bg: 'bg-indigo-50' },
      ayurveda: { text: 'Holistic balance & plant synergy', detail: 'Uses whole plants or extracts to support systemic balance and leverage the complex synergy of botanical compounds.', icon: Leaf, color: 'text-emerald-500', bg: 'bg-emerald-50' }
    },
    origin: {
      feature: 'Remedy Origin',
      allopathy: { text: 'Synthetic/Isolated compounds', detail: 'Laboratory-synthesized molecules or purified components designed for maximum potency and specific receptor targeting.', icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-50/50' },
      homeopathy: { text: 'Highly diluted nano-preparations', detail: 'Substances from plants, minerals, or animals diluted until they contain only the energetic memory of the original material.', icon: Sparkle, color: 'text-indigo-400', bg: 'bg-indigo-50/50' },
      ayurveda: { text: 'Whole plant/Crude extracts', detail: 'Utilizes leaves, roots, barks, or flowers in their natural complexity to provide multi-targeted health benefits.', icon: Leaf, color: 'text-emerald-400', bg: 'bg-emerald-50/50' }
    },
    mechanism: {
      feature: 'Mechanism',
      allopathy: { text: 'Chemical receptor interaction', detail: 'Direct intervention in biochemical pathways to block, enhance, or mimic specific physiological processes.', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-100' },
      homeopathy: { text: 'Law of Similars (Energetic)', detail: 'Transfers biological information to the organism to stimulate its innate vital force and self-regulation mechanisms.', icon: Zap, color: 'text-indigo-600', bg: 'bg-indigo-100' },
      ayurveda: { text: 'Multi-constituent support', detail: 'A broad-spectrum approach where hundreds of plant compounds work together to modulate various body systems.', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-100' }
    },
    patientView: {
      feature: 'Patient View',
      allopathy: { text: 'Standardized protocols', detail: 'Diagnostic focuses on matching symptoms to recognized disease categories and applying evidence-based cures.', icon: User, color: 'text-blue-700', bg: 'bg-blue-200/20' },
      homeopathy: { text: 'Deep psycho-physical profiling', detail: 'Comprehensive intake exploring personality, dreams, cravings, and subtle sensations beyond physical symptoms.', icon: Droplets, color: 'text-indigo-700', bg: 'bg-indigo-200/20' },
      ayurveda: { text: 'Constitutional context', detail: 'Evaluates the individual\'s unique temperament (e.g., hot/cold, dry/damp) relative to their environment and habits.', icon: Sun, color: 'text-emerald-700', bg: 'bg-emerald-200/20' }
    },
    speed: {
      feature: 'Response Speed',
      allopathy: { text: 'Rapid / Acute focus', detail: 'Optimized for fast-acting results in emergency, acute pain, or life-threatening systemic infections.', icon: Zap, color: 'text-blue-800', bg: 'bg-blue-300/10' },
      homeopathy: { text: 'Deep acting / Gradual', detail: 'Focuses on long-term resolution of chronic patterns; healing can be subtle and requires patient observation.', icon: History, color: 'text-indigo-800', bg: 'bg-indigo-300/10' },
      ayurveda: { text: 'Moderate / Cumulative', detail: 'Effectiveness builds over time as the body integrates nutritional and physiological support from the plants.', icon: TrendingUp, color: 'text-emerald-800', bg: 'bg-emerald-300/10' }
    }
  };

  const [activeCat, setActiveCat] = useState<string>('philosophy');

  const currentData = comparisonData[activeCat as keyof typeof comparisonData];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mt-20 clay p-8 sm:p-12 bg-white/30 backdrop-blur-md relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <Sparkles className="w-32 h-32" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
          <span className="editorial-label text-blue-500">Comparative Study</span>
          <h2 className="editorial-title text-3xl sm:text-4xl text-slate-900 m-0 mt-1">Philosophy Matrix</h2>
        </div>

        <div className="flex flex-wrap gap-2 bg-white/40 p-1.5 rounded-3xl border border-white/60 shadow-sm backdrop-blur-sm self-start">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              className={cn(
                "px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                activeCat === cat.id 
                  ? "bg-white text-blue-600 shadow-md scale-105" 
                  : "text-slate-500 hover:text-slate-800 hover:bg-white/20"
              )}
            >
              <cat.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <AnimatePresence mode="wait">
          {(['allopathy', 'homeopathy', 'ayurveda'] as const).map((discipline, idx) => {
            const data = currentData[discipline];
            const DisciplineIcon = data.icon;
            
            return (
              <motion.div
                key={`${activeCat}-${discipline}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="group relative"
              >
                <div className={cn(
                  "h-full p-8 rounded-[2.5rem] bg-white/80 border border-white/60 shadow-lg clay transition-all duration-500 hover:shadow-2xl hover:-translate-y-2",
                  activeCat === 'philosophy' ? "bg-white/95" : ""
                )}>
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner",
                    data.bg
                  )}>
                    <DisciplineIcon className={cn("w-7 h-7", data.color)} />
                  </div>

                  <h3 className="editorial-title text-xl mb-2 text-slate-800 capitalize">{discipline}</h3>
                  <div className={cn("h-1 w-12 rounded-full mb-4", 
                    discipline === 'allopathy' ? "bg-blue-400" : 
                    discipline === 'homeopathy' ? "bg-indigo-400" : "bg-emerald-400"
                  )} />
                  
                  <p className="text-sm font-bold text-slate-900 leading-relaxed min-h-[3rem]">
                    {data.text}
                  </p>
                  
                  <p className="mt-4 text-xs text-slate-600 leading-loose italic">
                    {data.detail}
                  </p>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Deep Integration</span>
                    <button className={cn("p-2 rounded-full transition-colors", data.bg)}>
                      <ChevronRight className={cn("w-4 h-4", data.color)} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="mt-12 flex justify-center">
        <div className="px-6 py-3 bg-slate-900/5 rounded-full border border-slate-900/10 flex items-center gap-3">
          <div className="flex -space-x-2">
            <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white" />
            <div className="w-6 h-6 rounded-full bg-indigo-500 border-2 border-white" />
            <div className="w-6 h-6 rounded-full bg-emerald-500 border-2 border-white" />
          </div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Unified Synthesis Protocol</p>
        </div>
      </div>
    </motion.div>
  );
};

export default PhilosophyComparison;
