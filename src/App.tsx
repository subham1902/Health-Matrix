/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import useSound from 'use-sound';
import { 
  ShieldCheck,
  User,
  HeartPulse,
  TrendingUp,
  MessageCircle,
  Sun,
  Moon,
  Loader2,
  CheckCircle,
  Save
} from 'lucide-react';

// New Component Imports
import { AppTab, SymptomLog, UserProfile } from './types';
import Onboarding from './components/Onboarding';
import HomeView from './components/HomeView';
import TrackerView from './components/TrackerView';
import CheckerView from './components/CheckerView';
import ChatAssistant from './components/ChatAssistant';
import ProfileView from './components/ProfileView';

// Services
import { generateHealthAnalysis, checkMedicationInteractions } from './services/geminiService';

// Utilities
import { cn } from './lib/utils';

// --- Hooks ---

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  const setValue = (value: T) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
}

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  age: '',
  gender: '',
  conditions: '',
  preferredPath: 'Allopathy',
  medications: [],
  theme: 'light',
  savedQueries: []
};

export default function App() {
  const [playClick] = useSound('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3', { volume: 0.5 });
  const [playTab] = useSound('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3', { volume: 0.4 });
  const [playSuccess] = useSound('https://assets.mixkit.co/active_storage/sfx/2016/2016-preview.mp3', { volume: 0.5 });

  const [activeTab, setActiveTab ] = useState<AppTab>('home');
  
  const changeTab = (tab: AppTab) => {
    playTab();
    setActiveTab(tab);
  };
  const [showOnboarding, setShowOnboarding] = useLocalStorage('hha_onboarding_shown', true);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [assistantInput, setAssistantInput ] = useState('');
  const [profile, setProfile] = useLocalStorage<UserProfile>('hha_profile', DEFAULT_PROFILE);
  const [logs, setLogs] = useLocalStorage<SymptomLog[]>('hha_symptom_logs', []);
  const [glossarySearches, setGlossarySearches] = useState({
    allopathy: '',
    homeopathy: '',
    ayurveda: ''
  });
  const [isListening, setIsListening] = useState(false);
  const [isTrackerLoading, setIsTrackerLoading] = useState(false);
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const recognitionRef = useRef<any>(null);
  const activeInputTypeRef = useRef<'query' | 'input' | null>(null);

  // Theme application
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.theme || 'light');
  }, [profile.theme]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (activeInputTypeRef.current === 'query') {
          setQuery(transcript);
        } else if (activeInputTypeRef.current === 'input') {
          setAssistantInput(transcript);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = (type: 'query' | 'input') => {
    activeInputTypeRef.current = type;
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const cycleTheme = () => {
    const themes: ('light' | 'dark' | 'high-contrast')[] = ['light', 'dark', 'high-contrast'];
    const currentIndex = themes.indexOf(profile.theme as any);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    updateProfile({ ...profile, theme: nextTheme });
  };

  const [savedSearchQuery, setSavedSearchQuery] = useState('');

  // Analysis State
  const [query, setQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [itemData, setItemData] = useState<any | null>(null);
  const [imageData, setImageData] = useState<{ data: string; mimeType: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Interaction State
  const [checkInput, setCheckInput] = useState('');
  const [interactionResult, setInteractionResult] = useState<string | null>(null);
  const [isCheckingInteractions, setIsCheckingInteractions] = useState(false);

  // Geolocation State
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
          if (error.code === error.PERMISSION_DENIED) {
            console.warn("Location access was denied. Please enable it in your browser settings to see nearby stores.");
          }
        }
      );
    } else {
      console.warn("Geolocation is not supported by your browser.");
    }
  };

  useEffect(() => {
    requestLocation();
  }, []);

  // Symptom Logging Form State
  const [newLog, setNewLog] = useState({ symptom: '', severity: 5, notes: '' });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result?.toString().split(',')[1];
        if (base64) {
          setImageData({ data: base64, mimeType: file.type });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    playClick();
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await generateHealthAnalysis(query, imageData, profile);
      
      // Parse JSON from result
      const jsonMatch = result.match(/\{"itemType":[\s\S]*?\}/);
      if (jsonMatch) {
         try {
           const parsedJson = JSON.parse(jsonMatch[0]);
           setItemData(parsedJson);
           setAnalysis(result.replace(jsonMatch[0], ''));
         } catch (e) {
           console.error("Failed to parse JSON", e);
           setAnalysis(result);
           setItemData(null);
         }
      } else {
         setAnalysis(result);
         setItemData(null);
      }
      
      // Save query
      setProfile({
        ...profile,
        savedQueries: [
          { query, timestamp: new Date().toISOString() },
          ...profile.savedQueries.slice(0, 9) // Keep last 10
        ]
      });
    } catch (err: any) {
      console.error(err);
      setError("An error occurred while generating the analysis.");
    } finally {
      setIsAnalyzing(false);
      playSuccess();
    }
  };

  const updateProfile = async (newProfile: UserProfile) => {
    setIsProfileSaving(true);
    setProfile(newProfile);
    // Simulate sync time
    await new Promise(resolve => setTimeout(resolve, 600));
    setIsProfileSaving(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLog.symptom.trim()) return;
    
    playClick();
    setIsTrackerLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const log: SymptomLog = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...newLog
    };
    
    setLogs([log, ...logs]);
    setNewLog({ symptom: '', severity: 5, notes: '' });
    setIsTrackerLoading(false);
    playSuccess();
  };

  const handleCheckInteractions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkInput.trim()) return;
    
    playClick();
    setIsCheckingInteractions(true);
    try {
      const result = await checkMedicationInteractions([], checkInput, profile);
      setInteractionResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCheckingInteractions(false);
      playSuccess();
    }
  };

  const resetApp = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="min-h-screen font-sans selection:bg-blue-500/20 overflow-x-hidden transition-colors duration-500">
      {/* Onboarding Flow */}
      {showOnboarding && (
        <Onboarding 
          setShowOnboarding={setShowOnboarding} 
          onboardingStep={onboardingStep} 
          setOnboardingStep={setOnboardingStep}
          profile={profile}
          updateProfile={updateProfile}
          playClick={playClick}
        />
      )}
      
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden theme-overlay">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/[0.1] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/[0.1] blur-[120px]" />
      </div>

      {/* Global Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-emerald-600 text-white rounded-full flex items-center gap-2 shadow-xl shadow-emerald-500/20"
          >
            <CheckCircle className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Vault Updated</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 sm:bottom-6 left-0 sm:left-1/2 sm:-translate-x-1/2 z-50 px-0 sm:px-4 w-full max-w-2xl">
        <div className="glass p-2 sm:rounded-full flex gap-1 shadow-2xl pb-6 sm:pb-2">
          {(['home', 'tracker', 'checker', 'assistant', 'profile'] as AppTab[]).map((tab) => (
            <motion.button
              key={tab}
              onClick={() => changeTab(tab)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "flex-1 py-3 px-6 rounded-full flex items-center justify-center gap-2 transition-all relative z-10",
                activeTab === tab 
                  ? "text-[var(--text-primary)] font-bold"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-[var(--surface)] backdrop-blur-md border border-[var(--border)] shadow-[0_0_20px_rgba(155,48,255,0.2),inset_0_0_10px_rgba(255,255,255,0.8)] rounded-full -z-10"
                  transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
                />
              )}
              <motion.div
                animate={activeTab === tab ? { scale: [1, 1.15, 1], rotate: [0, -10, 10, 0] } : {}}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className={cn(
                  "p-2 rounded-xl transition-all duration-300 shadow-sm",
                  activeTab === tab ? "bg-white/90" : "bg-white/10"
                )}
              >
                {tab === 'home' && <HeartPulse className={cn("w-5 h-5", activeTab === tab ? "text-pink-500" : "text-slate-400")} />}
                {tab === 'tracker' && <TrendingUp className={cn("w-5 h-5", activeTab === tab ? "text-violet-500" : "text-slate-400")} />}
                {tab === 'checker' && <ShieldCheck className={cn("w-5 h-5", activeTab === tab ? "text-blue-500" : "text-slate-400")} />}
                {tab === 'assistant' && <MessageCircle className={cn("w-5 h-5", activeTab === tab ? "text-amber-500" : "text-slate-400")} />}
                {tab === 'profile' && <User className={cn("w-5 h-5", activeTab === tab ? "text-emerald-500" : "text-slate-400")} />}
              </motion.div>
              <span className={cn("text-[10px] uppercase tracking-widest font-bold hidden sm:block", activeTab === tab ? "text-violet-500" : "text-[var(--text-secondary)]")}>{tab}</span>
            </motion.button>
          ))}
        </div>
      </nav>

      <header className="relative z-10 px-6 pt-6 pb-2 max-w-7xl mx-auto flex flex-col items-center">
        <button 
          onClick={cycleTheme}
          className="absolute top-6 right-6 p-3 rounded-2xl glass shadow-sm flex items-center gap-2 hover:scale-105 transition-all"
        >
          {profile.theme === 'light' && <Sun className="w-4 h-4 text-amber-500" />}
          {profile.theme === 'dark' && <Moon className="w-4 h-4 text-blue-500" />}
          {profile.theme === 'high-contrast' && <ShieldCheck className="w-4 h-4 text-yellow-400" />}
          <span className="editorial-label hidden sm:block">
            {profile.theme}
          </span>
        </button>

        <h1 className="text-2xl font-light tracking-tighter flex items-center gap-2 mb-1">
          <span className="font-serif italic">The Health</span>
          <span className="relative font-sans font-bold">Matrix</span>
        </h1>
        <div className="editorial-label text-[9px] opacity-60 mb-2">
          {isAnalyzing || isCheckingInteractions || isTrackerLoading || isProfileSaving ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
              {isAnalyzing && "Deconstructing Query..."}
              {isCheckingInteractions && "Scanning Interactions..."}
              {isTrackerLoading && "Processing Timeline..."}
              {isProfileSaving && "Architect Syncing Context..."}
            </span>
          ) : "Architect Idle"}
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pb-32">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <HomeView
              key="home"
              query={query}
              setQuery={setQuery}
              isListening={isListening}
              toggleListening={toggleListening}
              imageData={imageData}
              isAnalyzing={isAnalyzing}
              fileInputRef={fileInputRef}
              handleImageUpload={handleImageUpload}
              handleQuerySubmit={handleQuerySubmit}
              error={error}
              glossarySearches={glossarySearches}
              setGlossarySearches={setGlossarySearches}
              analysis={analysis}
              itemData={itemData}
              coords={coords}
              requestLocation={requestLocation}
              playClick={playClick}
            />
          )}

          {activeTab === 'tracker' && (
            <TrackerView
              key="tracker"
              logs={logs}
              setLogs={setLogs}
              isTrackerLoading={isTrackerLoading}
              handleAddLog={handleAddLog}
              newLog={newLog}
              setNewLog={setNewLog}
            />
          )}

          {activeTab === 'checker' && (
            <CheckerView
              key="checker"
              checkInput={checkInput}
              setCheckInput={setCheckInput}
              isChecking={isCheckingInteractions}
              handleInteractionCheck={handleCheckInteractions}
              interactionResult={interactionResult}
              profile={profile}
            />
          )}

          {activeTab === 'assistant' && (
            <ChatAssistant 
              key="assistant"
              profile={profile} 
              playClick={playClick} 
              playSuccess={playSuccess} 
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              key="profile"
              profile={profile}
              updateProfile={updateProfile}
              isProfileSaving={isProfileSaving}
              savedSearchQuery={savedSearchQuery}
              setSavedSearchQuery={setSavedSearchQuery}
              setActiveTab={setActiveTab}
              setQuery={setQuery}
              resetApp={resetApp}
              playClick={playClick}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Persistence Indicator */}
      <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-3 py-1 bg-black/60 backdrop-blur rounded-full border border-white/5 opacity-50">
        <Save className="w-3 h-3" />
        <span className="text-[8px] uppercase tracking-widest font-bold">Auto-Vault Active</span>
      </div>
    </div>
  );
}
