
import React from 'react';
import { motion } from 'motion/react';
import { User, Activity, History, Trash2, Send, ChevronRight, Sun, Moon, ShieldCheck } from 'lucide-react';
import { UserProfile, AppTab } from '../types';
import MedManager from './MedManager';
import { cn } from '../lib/utils';

interface ProfileViewProps {
  profile: UserProfile;
  updateProfile: (p: UserProfile) => void;
  isProfileSaving: boolean;
  savedSearchQuery: string;
  setSavedSearchQuery: (s: string) => void;
  setActiveTab: (t: AppTab) => void;
  setQuery: (q: string) => void;
  resetApp: () => void;
  playClick: () => void;
}

const ProfileView = ({
  profile,
  updateProfile,
  isProfileSaving,
  savedSearchQuery,
  setSavedSearchQuery,
  setActiveTab,
  setQuery,
  resetApp,
  playClick,
}: ProfileViewProps) => {

  const handleReRunQuery = (query: string) => {
    playClick();
    setQuery(query);
    setActiveTab('home');
  };
  return (
    <motion.div 
      key="profile" 
      initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }} 
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} 
      exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }} 
      transition={{ type: "spring", stiffness: 300, damping: 30 }} 
      className="max-w-5xl mx-auto space-y-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="clay p-8 sm:p-10 bg-[var(--surface)] text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <User className="w-24 h-24 text-[var(--text-primary)]" />
            </div>
            
            <div className="w-24 h-24 mx-auto mb-6 p-1.5 rounded-[2rem] bg-gradient-to-br from-blue-500 to-indigo-600 shadow-xl relative">
              <div className="w-full h-full rounded-[1.8rem] bg-white flex items-center justify-center">
                <User className="w-10 h-10 text-blue-600" />
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-emerald-500 border-4 border-[var(--surface)] flex items-center justify-center"
              >
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </motion.div>
            </div>
            
            <h2 className="editorial-title text-2xl text-[var(--text-primary)] m-0">{profile.name || 'Anonymous User'}</h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="editorial-label text-[10px]">Biological ID: #{profile.id?.slice(-5) || '54321'}</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-10">
              <div className="p-4 bg-[var(--surface)] rounded-2xl border border-[var(--border)] text-center clay-inner">
                <p className="editorial-label text-[10px] mb-1">Age</p>
                <p className="text-xl font-bold text-[var(--text-primary)] italic">{profile.age || '—'}</p>
              </div>
              <div className="p-4 bg-[var(--surface)] rounded-2xl border border-[var(--border)] text-center clay-inner">
                <p className="editorial-label text-[10px] mb-1">Gender</p>
                <p className="text-xl font-bold text-[var(--text-primary)] capitalize">{profile.gender || '—'}</p>
              </div>
            </div>

            <button 
              onClick={() => { playClick(); resetApp(); }}
              className="mt-10 w-full p-4 clay-button text-rose-500 font-extrabold text-[10px] uppercase tracking-widest border-rose-500/20 hover:bg-rose-500/10 rounded-2xl flex items-center justify-center gap-2 transition-all"
            >
              <Trash2 className="w-4 h-4" /> Reset Identity Matrix
            </button>
          </div>
        </div>

        {/* Clinical Settings */}
        <div className="lg:col-span-2 space-y-8">
          <div className="clay p-8 sm:p-10 bg-[var(--surface)]">
            <header className="mb-8 flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="editorial-title text-xl text-[var(--text-primary)] m-0">Biological Context</h3>
                <p className="editorial-label text-[10px]">Clinical Data points</p>
              </div>
            </header>

            <div className="space-y-6">
              <div>
                <label className="editorial-label text-[var(--text-secondary)] block mb-3">Core Health Conditions</label>
                <textarea 
                  value={profile.conditions}
                  onChange={e => updateProfile({...profile, conditions: e.target.value})}
                  placeholder="e.g., Hypertension, seasonal allergies, chronic focus patterns..."
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[2rem] p-6 h-32 focus:border-blue-500 transition-all outline-none text-sm font-medium shadow-inner text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] opacity-80"
                />
              </div>

              <div>
                 <label className="editorial-label text-[var(--text-secondary)] block mb-4">Primary Healing Path</label>
                 <div className="flex flex-wrap gap-3">
                   {['Allopathy', 'Homeopathy', 'Ayurveda', 'Integrative'].map(path => (
                     <button
                       key={path}
                       onClick={() => { playClick(); updateProfile({...profile, preferredPath: path}); }}
                       className={cn(
                        "px-6 py-3 rounded-2xl text-[10px] uppercase font-black tracking-widest transition-all",
                        profile.preferredPath === path 
                          ? "bg-[var(--text-primary)] text-[var(--surface)] shadow-xl scale-105" 
                          : "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)] hover:bg-white/10"
                       )}
                     >
                       {path}
                     </button>
                   ))}
                 </div>
              </div>

              <div className="pt-4">
                 <label className="editorial-label text-[var(--text-secondary)] block mb-4">Application Interface Theme</label>
                 <div className="grid grid-cols-3 gap-3">
                   {[
                     { id: 'light', label: 'Light Mode', icon: Sun, color: 'text-amber-500' },
                     { id: 'dark', label: 'Dark Mode', icon: Moon, color: 'text-blue-500' },
                     { id: 'high-contrast', label: 'High Contrast', icon: ShieldCheck, color: 'text-yellow-500' }
                   ].map(themeItem => (
                     <button
                       key={themeItem.id}
                       onClick={() => { playClick(); updateProfile({...profile, theme: themeItem.id as any}); }}
                       className={cn(
                        "p-4 rounded-2xl flex flex-col items-center gap-3 transition-all border",
                        profile.theme === themeItem.id 
                          ? "bg-[var(--text-primary)] text-[var(--surface)] shadow-xl scale-105 border-[var(--text-primary)]" 
                          : "bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-white/10"
                       )}
                     >
                       <themeItem.icon className={cn("w-6 h-6", profile.theme === themeItem.id ? "text-[var(--surface)]" : themeItem.color)} />
                       <span className="text-[9px] uppercase font-black tracking-widest">{themeItem.label}</span>
                     </button>
                   ))}
                 </div>
              </div>

              <div className="pt-4">
                <MedManager 
                  medications={profile.medications} 
                  updateMedications={(meds) => updateProfile({...profile, medications: meds})} 
                />
              </div>
            </div>
          </div>

          {/* History / Saved Queries */}
          <div className="clay p-8 sm:p-10 bg-[var(--surface)] border-[var(--border)] h-full">
            <header className="mb-8 flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center">
                <History className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="editorial-title text-xl text-[var(--text-primary)] m-0">Cognitive History</h3>
                <p className="editorial-label text-[10px]">Saved synthesis inquiries</p>
              </div>
            </header>

            <div className="space-y-4">
              {profile.savedQueries.map((item, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
                  <div className="flex flex-col gap-1">
                    <span className="editorial-label text-[9px]">{item.timestamp}</span>
                    <span className="text-sm font-bold text-[var(--text-primary)]">{item.query}</span>
                  </div>
                  <button 
                    onClick={() => handleReRunQuery(item.query)}
                    className="p-2 rounded-full bg-[var(--surface)] group-hover:bg-blue-500 group-hover:text-white transition-all border border-[var(--border)]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {profile.savedQueries.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                  <Send className="w-12 h-12 mb-4 text-[var(--text-secondary)]" />
                  <p className="editorial-label text-[10px]">No saved history</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default ProfileView;
