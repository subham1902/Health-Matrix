
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Zap, ExternalLink, LayoutDashboard, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '../lib/utils';

export const ProtocolCard = ({ title, details, coords, requestLocation, playClick }: { title: string, details: string, coords?: { lat: number, lng: number } | null, requestLocation: () => void, playClick: () => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const getSearchQuery = (category: string) => {
    const text = category.toLowerCase();
    if (text.includes('allopathy')) return 'Pharmacy';
    if (text.includes('homeopathy')) return 'Homeopathic Clinic';
    if (text.includes('ayurveda')) return 'Ayurvedic Store';
    return 'Medical Clinic';
  };

  const getGoogleMapsUrl = (query: string) => {
    if (coords) {
      return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${coords.lat},${coords.lng},14z`;
    }
    return `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
  };
  // Extract AI-generated summary (first 2 sentences)
  const summaryArray = details.split(/[.!?]/).filter(s => s.trim().length > 0);
  const summary = summaryArray.slice(0, 2).join('. ') + (summaryArray.length > 0 ? '.' : '');
  
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        y: 0, 
        scale: 1,
        boxShadow: ["0 0 0px rgba(20, 184, 166, 0)", "0 0 20px rgba(20, 184, 166, 0.4)", "0 0 0px rgba(20, 184, 166, 0)"]
      }}
      transition={{ 
        layout: { duration: 0.3 },
        opacity: { duration: 0.5 },
        y: { duration: 0.5 },
        scale: { duration: 0.5 },
        boxShadow: { duration: 2, times: [0, 0.5, 1], repeat: 0, delay: 1 }
      }}
      className="clay news-card p-6 border-l-4 border-l-teal-500 bg-white/50 space-y-4 rounded-xl relative overflow-hidden"
    >
      <div className="flex justify-between items-start">
        <h3 className="editorial-title text-xl text-slate-800 m-0">{title}</h3>
        <motion.button
          layout
          onClick={() => setIsExpanded(!isExpanded)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-1 px-3 clay-button text-[9px] uppercase font-black tracking-widest text-teal-700 border-none"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </motion.button>
      </div>
      
      <div className="flex justify-between items-center bg-teal-50 p-3 rounded-lg border border-teal-100 italic text-teal-800 text-xs">
        <span className="flex-1">{summary}</span>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            playClick();
            if (coords) {
              window.open(getGoogleMapsUrl(getSearchQuery(title)), '_blank');
            } else {
              requestLocation();
            }
          }}
          className="ml-3 p-2 bg-white/80 rounded-full shadow-sm hover:shadow-md transition-all text-teal-600 border border-teal-200"
          title={`Find Nearby ${getSearchQuery(title)}`}
        >
          <MapPin className="w-3.5 h-3.5" />
        </motion.button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="text-xs text-slate-600 leading-relaxed pt-4 border-t border-teal-500/10">
              <ReactMarkdown>{details}</ReactMarkdown>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const RelationshipChart = ({ content }: { content: string }) => {
  // Simple heuristic: count occurrences of keywords to weight the Radar Chart
  const allopathyCount = (content.match(/ALLOPATHY/gi) || []).length;
  const homeopathyCount = (content.match(/HOMEOPATHY/gi) || []).length;
  const ayurvedaCount = (content.match(/AYURVEDA/gi) || []).length;
  const total = Math.max(allopathyCount + homeopathyCount + ayurvedaCount, 1);
  
  const data = [
    { subject: 'Allopathy', A: (allopathyCount / total) * 100, fullMark: 100 },
    { subject: 'Homeopathy', A: (homeopathyCount / total) * 100, fullMark: 100 },
    { subject: 'Ayurveda', A: (ayurvedaCount / total) * 100, fullMark: 100 },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="clay p-6 bg-white/50 rounded-xl space-y-4 relative overflow-hidden group"
    >
      <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <header className="flex items-center justify-between mb-2">
        <h3 className="editorial-title text-xl text-slate-800 m-0">Approach Emphasis</h3>
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[8px] font-black uppercase tracking-widest">
          <span className="w-1 h-1 rounded-full bg-blue-600 animate-pulse" />
          Live Model
        </span>
      </header>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar name="Emphasis" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.5} />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export const TreatmentProtocolDisplay = ({ content, coords, requestLocation, playClick }: { content: string, coords?: { lat: number, lng: number } | null, requestLocation: () => void, playClick: () => void }) => {
  const [filter, setFilter] = useState<'All' | 'Allopathy' | 'Homeopathy' | 'Ayurveda'>('All');

  // Simple heuristic to split markdown by ### ALLOPATHY, etc.
  const sections = content.split(/###\s+/);
  
  const allProtocols = sections
    .filter(s => s.toLowerCase().startsWith('allopathy') || s.toLowerCase().startsWith('homeopathy') || s.toLowerCase().startsWith('ayurveda'))
    .map(s => {
      const lines = s.split('\n');
      return { title: lines[0], details: lines.slice(1).join('\n') };
    });

  const protocols = filter === 'All' 
    ? allProtocols 
    : allProtocols.filter(p => p.title.toLowerCase().includes(filter.toLowerCase()));

  if (allProtocols.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="mt-12 space-y-6"
    >
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 className="editorial-title text-2xl flex items-center gap-2 m-0">
          Treatment Protocols
          <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
        </h2>
        <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200">
          {(['All', 'Allopathy', 'Homeopathy', 'Ayurveda'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                filter === f ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {protocols.map((p, i) => (
          <motion.div
            key={p.title + i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ProtocolCard title={p.title} details={p.details} coords={coords} requestLocation={requestLocation} playClick={playClick} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export function AnalysisContent({ content, itemData, coords, requestLocation, playClick }: { content: string, itemData?: any, coords?: { lat: number, lng: number } | null, requestLocation: () => void, playClick: () => void }) {
  let disciplineCounter = 0;

  const getGoogleMapsUrl = (query: string) => {
    if (coords) {
      return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${coords.lat},${coords.lng},14z`;
    }
    return `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="prose max-w-none text-[#2D3436] relative"
    >
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: [0, 1, 1, 0], x: 0 }}
        transition={{ duration: 4, times: [0, 0.1, 0.9, 1] }}
        className="absolute -top-10 left-0 bg-emerald-500 text-white text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg z-20 pointer-events-none flex items-center gap-2"
      >
        <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
        New Intelligence Decoded
      </motion.div>
      {itemData && (
        <motion.div 
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           className={cn("clay p-6 mb-10 flex items-center gap-6", itemData.colorCode === 'blue' ? "bg-blue-50" : itemData.colorCode === 'green' ? "bg-emerald-50" : "bg-slate-50")}
        >
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-white text-2xl font-bold">
            {itemData.itemType[0]}
          </div>
          <div>
            <h3 className="text-slate-900 font-bold">{itemData.itemType} Generated</h3>
            <p className="text-slate-700 text-sm">Primary Stream: {itemData.primaryStream}</p>
            <p className="text-xs text-slate-600 mt-2 italic">
               Visualization: A {itemData.colorCode || 'subtle'} ripple effect propagates through the cabinet interface.
            </p>
          </div>
        </motion.div>
      )}
      <div className="markdown-container space-y-10">
        <RelationshipChart content={content} />
        <TreatmentProtocolDisplay content={content} coords={coords} requestLocation={requestLocation} playClick={playClick} />
        <ReactMarkdown
          components={{
            h1: ({ children }) => (
              <div className="flex items-center space-x-3 mb-6 border-b border-black/10 pb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-700 animate-pulse"></div>
                <span className="editorial-label text-blue-900 font-bold">
                  {children}
                </span>
              </div>
            ),
            h2: ({ children }) => {
              const text = String(children).toLowerCase();
              if (text.includes('disclaimer')) {
                return (
                  <div className="bg-red-500/10 border border-red-500/20 p-3 mb-8 rounded-sm text-[10px] text-center border-l-4 border-l-red-500 rounded-l-none">
                    <span className="font-bold text-red-700">MEDICAL SAFETY WARNING:</span> {children}
                  </div>
                );
              }
              return (
                <div className="mt-16 mb-8 border-b border-black/10 pb-4">
                  <h2 className="editorial-title text-4xl text-[#1A1A1A] m-0">
                    {children}
                  </h2>
                </div>
              );
            },
            h3: ({ children }) => {
              const text = String(children).toUpperCase();
              let themeClass = "border-black/10 text-[#000000] bg-white/70";
              let labelColor = "text-slate-900";
              let accentColor = "bg-slate-900";
              disciplineCounter++;
              if (text.includes('ALLOPATHY')) {
                themeClass = "border-blue-700/30 text-blue-950 bg-blue-100/70";
                labelColor = "text-blue-950";
                accentColor = "bg-blue-800";
              } else if (text.includes('HOMEOPATHY')) {
                themeClass = "border-slate-700/20 text-slate-950 bg-slate-200/70";
                labelColor = "text-slate-950";
                accentColor = "bg-slate-800";
              } else if (text.includes('AYURVEDA')) {
                themeClass = "border-emerald-700/30 text-emerald-950 bg-emerald-100/70";
                labelColor = "text-emerald-950";
                accentColor = "bg-emerald-800";
              } else if (text.includes('POSSIBLE')) {
                themeClass = "border-purple-700/30 text-purple-950 bg-purple-100/70";
                labelColor = "text-purple-950";
                accentColor = "bg-purple-800";
              } else if (text.includes('STRATEGIC')) {
                return (
                  <div className="mt-20 mb-8 relative group">
                    <div className="absolute inset-0 bg-blue-600/5 -skew-y-1 rounded-3xl -z-10 group-hover:bg-blue-600/10 transition-colors" />
                    <h3 className="editorial-title text-3xl text-blue-900 m-0 px-8 py-6 flex items-center gap-4">
                      <Zap className="text-blue-600 w-8 h-8 animate-pulse" />
                      <span className="tracking-tight">{children}</span>
                    </h3>
                  </div>
                );
              }
              return (
                <div className={cn("mt-12 mb-4 p-8 rounded-lg border backdrop-blur-md relative overflow-hidden", themeClass)}>
                  <div className={cn("absolute -top-10 -right-10 w-32 h-32 opacity-10 blur-3xl", accentColor)} />
                  <header className="mb-4 border-b border-black/20 pb-2">
                    <span className={cn("editorial-label text-[10px] font-extrabold uppercase tracking-widest", labelColor)}>Discipline 0{disciplineCounter}</span>
                    <h3 className="editorial-title text-3xl m-0 mt-2 tracking-tight font-bold text-black">{children}</h3>
                  </header>
                </div>
              );
            },
            h4: ({ children }) => {
              const text = String(children).toUpperCase();
              if (text.includes('PRIORITY')) {
                return (
                  <div className="bg-slate-900 text-white p-6 rounded-2xl mb-6 shadow-xl border-l-8 border-l-amber-500 transform hover:scale-[1.01] transition-transform">
                    <h4 className="editorial-label text-amber-500 mb-2 font-black tracking-widest text-[9px] uppercase">Intelligence Priority</h4>
                    <h4 className="editorial-title text-xl text-white m-0">{children}</h4>
                  </div>
                );
              }
              if (text.includes('ECONOMIC')) {
                return (
                  <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl mb-6 relative overflow-hidden group hover:border-emerald-400 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                       <LayoutDashboard className="w-16 h-16 text-emerald-900" />
                    </div>
                    <h4 className="editorial-label text-emerald-700 mb-2 font-black tracking-widest text-[9px] uppercase">Value Engineering</h4>
                    <h4 className="editorial-title text-xl text-emerald-900 m-0">{children}</h4>
                  </div>
                );
              }
              if (text.includes('AVAILABILITY')) {
                return (
                  <div className="bg-sky-50 border border-sky-200 p-6 rounded-2xl mb-6 relative overflow-hidden group hover:border-sky-400 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                       <MapPin className="w-16 h-16 text-sky-900" />
                    </div>
                    <h4 className="editorial-label text-sky-700 mb-2 font-black tracking-widest text-[9px] uppercase">Fulfillment Logistics</h4>
                    <h4 className="editorial-title text-xl text-sky-900 m-0">{children}</h4>
                  </div>
                );
              }
              return <h4 className="editorial-title text-lg text-slate-900 mt-8 mb-4 border-l-2 border-slate-900 pl-4 uppercase tracking-wider">{children}</h4>;
            },
            ul: ({ children }) => (
              <ul className="text-sm space-y-3 list-none p-0">
                {children}
              </ul>
            ),
            li: ({ children }) => {
              const text = String(children);
              const isLocationLink = text.includes('Pharmacy') || text.includes('Clinic') || text.includes('Ayurvedic') || text.includes('Organic Store');
              
              return (
                <li className="flex flex-col gap-2 mb-2">
                  <div className="flex items-start gap-3 m-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                    <span className="text-sm leading-relaxed text-[#1A1A1A]">{children}</span>
                  </div>
                  {isLocationLink && (
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        playClick();
                        if (coords) {
                          window.open(getGoogleMapsUrl(text.replace(/\[.*?\]/, '').trim()), '_blank');
                        } else {
                          requestLocation();
                        }
                      }}
                      className="ml-4.5 inline-flex self-start items-center gap-2 text-[9px] font-black uppercase tracking-widest text-sky-600 hover:text-sky-800 bg-sky-500/5 px-4 py-2 rounded-full border border-sky-500/10 transition-all font-sans cursor-pointer focus:outline-none"
                    >
                      <MapPin className="w-2.5 h-2.5" />
                      {coords ? "Find Nearest Location" : "Show On Map"}
                    </motion.button>
                  )}
                </li>
              );
            },
            p: ({ children }) => <p className="text-sm leading-relaxed text-slate-700 m-0 mb-4">{children}</p>,
            strong: ({ children }) => <strong className="font-bold text-slate-900">{children}</strong>
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </motion.div>
  );
}

export default AnalysisContent;
