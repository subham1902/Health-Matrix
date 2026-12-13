
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ShieldCheck, User, ChevronRight, Info } from 'lucide-react';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

interface OnboardingProps {
  setShowOnboarding: (val: boolean) => void;
  onboardingStep: number;
  setOnboardingStep: (val: number) => void;
  profile: UserProfile;
  updateProfile: (p: UserProfile) => void;
  playClick: () => void;
}

const Onboarding = ({ 
  setShowOnboarding, 
  onboardingStep, 
  setOnboardingStep,
  profile,
  updateProfile,
  playClick
}: OnboardingProps) => {
  const steps = [
    { 
      title: "Welcome to The Health Matrix", 
      desc: "Your holistic bridge between Allopathic precision, Homeopathic care, and Herbal wisdom.",
      detail: "We synthesize three distinct medical philosophies to provide a 360° view of your wellness journey.",
      icon: <Sparkles className="w-12 h-12 text-teal-500" />,
      color: "bg-teal-500/10",
      accent: "teal",
      bg: "radial-gradient(circle at 0% 0%, rgba(20, 184, 166, 0.1) 0%, transparent 50%)"
    },
    { 
      title: "The Interaction Shield", 
      desc: "Peace of mind is standard. Our AI scans for deep conflicts between your meds and natural remedies.",
      detail: "Our cross-disciplinary interaction engine is tuned to flag risks that might otherwise go unnoticed in isolated treatment paths.",
      icon: <ShieldCheck className="w-12 h-12 text-purple-500" />,
      color: "bg-purple-500/10",
      accent: "purple",
      bg: "radial-gradient(circle at 100% 0%, rgba(168, 85, 247, 0.1) 0%, transparent 50%)"
    },
    { 
      title: "Initialize Matrix Profile", 
      desc: "We need a few details to calibrate the synthesis engine for your specific biology.",
      detail: "Your data stays local and is used solely to adjust clinical relevance and safety thresholds.",
      icon: <User className="w-12 h-12 text-blue-500" />,
      color: "bg-blue-500/10",
      accent: "blue",
      bg: "radial-gradient(circle at 50% 100%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)"
    },
  ];

  const [isExpanded, setIsExpanded] = useState(false);
  const currentStep = steps[onboardingStep];

  useEffect(() => {
    setIsExpanded(false);
  }, [onboardingStep]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6">
      <motion.div 
        layout
        initial={{ opacity: 0, y: 40, scale: 0.9 }} 
        animate={{ opacity: 1, y: 0, scale: 1 }} 
        exit={{ opacity: 0, scale: 0.9 }}
        className="clay bg-white/95 max-w-md w-full p-8 sm:p-12 rounded-[3.5rem] text-center shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] relative overflow-hidden"
        style={{ backgroundImage: currentStep.bg }}
      >
        {/* Floating background elements */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <motion.div 
            animate={{ 
              x: [0, 20, 0], 
              y: [0, -20, 0],
              rotate: [0, 10, 0]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className={cn("absolute -top-10 -right-10 w-40 h-40 rounded-full blur-[80px] opacity-20", currentStep.accent === 'teal' ? 'bg-teal-500' : currentStep.accent === 'blue' ? 'bg-blue-500' : 'bg-purple-500')}
          />
        </div>

        <div className="absolute top-0 left-0 w-full h-1 bg-slate-100/50">
          <motion.div 
            className={cn("h-full transition-colors duration-700 ease-in-out", 
              currentStep.accent === 'teal' ? 'bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]' : 
              currentStep.accent === 'blue' ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 
              'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]'
            )}
            initial={{ width: "0%" }}
            animate={{ width: `${((onboardingStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="absolute top-8 left-8 right-8 flex justify-between items-center">
          {onboardingStep > 0 ? (
            <button 
              onClick={() => { playClick(); setOnboardingStep(onboardingStep - 1); }}
              className="text-[9px] uppercase font-black px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 tracking-widest text-slate-500 hover:text-slate-800 transition-all flex items-center gap-1.5"
            >
              <ChevronRight className="w-2.5 h-2.5 rotate-180" /> Back
            </button>
          ) : <div />}
          <button 
            onClick={() => { playClick(); setShowOnboarding(false); }}
            className="text-[9px] uppercase font-black px-3 py-1.5 rounded-full bg-slate-100/50 hover:bg-slate-200 tracking-widest text-slate-400 hover:text-slate-700 transition-all"
          >
            Skip
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={onboardingStep}
            initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
            transition={{ duration: 0.5, ease: "circOut" }}
            className="flex flex-col items-center pt-8"
          >
            <motion.div 
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, 0, -5, 0]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className={cn("p-7 rounded-[2rem] mb-10 relative shadow-inner", currentStep.color)}
            >
              <div className="relative z-10">
                {currentStep.icon}
              </div>
              <div className="absolute inset-0 blur-2xl opacity-40 scale-150 -z-10" style={{ backgroundColor: 'currentColor' }} />
            </motion.div>
            
            <h2 className="editorial-title text-4xl mb-5 leading-tight tracking-tight text-slate-800">{currentStep.title}</h2>
            <p className="text-base text-slate-500 leading-relaxed px-4 font-light">
              {currentStep.desc}
            </p>

            {onboardingStep === 2 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 w-full space-y-4 px-4"
              >
                <div className="relative">
                  <input 
                    type="text"
                    value={profile.name}
                    onChange={(e) => updateProfile({...profile, name: e.target.value})}
                    placeholder="Your Name"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-inner"
                  />
                </div>
                <div className="flex gap-4">
                  <input 
                    type="number"
                    value={profile.age}
                    onChange={(e) => updateProfile({...profile, age: e.target.value})}
                    placeholder="Age"
                    className="w-1/2 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-inner"
                  />
                  <select 
                    value={profile.gender}
                    onChange={(e) => updateProfile({...profile, gender: e.target.value})}
                    className="w-1/2 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-inner appearance-none"
                  >
                    <option value="">Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </motion.div>
            ) : (
              <motion.div className="mt-8 mb-10 w-full">
                <button 
                  onClick={() => { playClick(); setIsExpanded(!isExpanded); }}
                  className={cn(
                    "flex items-center gap-2 mx-auto text-[9px] font-black uppercase tracking-widest py-2.5 px-5 rounded-full border transition-all shadow-sm",
                    isExpanded ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-400 border-slate-100 hover:border-slate-300"
                  )}
                >
                  <Info className="w-3 h-3" />
                  {isExpanded ? "Hide Logic" : "Technical Specs"}
                </button>
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <motion.p 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[11px] text-slate-500 italic mt-5 px-6 leading-relaxed font-serif"
                      >
                        {currentStep.detail}
                      </motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex flex-col gap-6 mt-12">
          <motion.button 
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98, y: 0 }}
            onClick={() => {
              playClick();
              if (onboardingStep < steps.length - 1) {
                setOnboardingStep(onboardingStep + 1);
              } else {
                setShowOnboarding(false);
              }
            }}
            className={cn(
              "p-6 w-full clay text-white font-black uppercase tracking-[0.25em] text-[11px] transition-all duration-500 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.1)]",
              currentStep.accent === 'teal' ? 'bg-teal-500 hover:bg-teal-600 shadow-teal-200/50' : 
              currentStep.accent === 'blue' ? 'bg-blue-500 hover:bg-blue-600 shadow-blue-200/50' : 
              'bg-purple-500 hover:bg-purple-600 shadow-purple-200/50'
            )}
          >
            {onboardingStep < steps.length - 1 ? 'Next Sequence' : 'Initialize Synthesis'}
          </motion.button>
          
          <div className="flex justify-center gap-3">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "h-1.5 transition-all duration-500 rounded-full",
                  i === onboardingStep ? "w-8 bg-slate-800" : "w-1.5 bg-slate-200 shadow-inner"
                )}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Onboarding;
