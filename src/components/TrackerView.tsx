
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Plus, Trash2, HeartPulse, Sparkles, ChevronRight, Download } from 'lucide-react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, BarChart, Bar } from 'recharts';
import { SymptomLog } from '../types';
import { cn } from '../lib/utils';

const severityEmojis: Record<number, string> = {
  1: '✨',
  2: '🌱',
  3: '🙂',
  4: '😐',
  5: '🧐',
  6: '😣',
  7: '😫',
  8: '🔥',
  9: '🆘',
  10: '🌋'
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glass p-4 min-w-[200px] shadow-2xl rounded-3xl">
        <p className="editorial-label text-[10px] mb-1">{data.date}</p>
        <p className="editorial-title text-base m-0">{data.symptom}</p>
        <div className="flex items-center gap-2 mt-2">
          <div 
            className="h-2 rounded-full flex-1 bg-[var(--surface)] overflow-hidden"
          >
            <div 
              className={cn(
                "h-full transition-all duration-1000",
                data.severity > 7 ? "bg-rose-500" : data.severity > 4 ? "bg-amber-500" : "bg-emerald-500"
              )}
              style={{ width: `${data.severity * 10}%` }}
            />
          </div>
          <span className="text-xs font-black text-[var(--accent)]">S{data.severity}</span>
        </div>
        {data.notes && (
          <p className="text-[10px] text-[var(--text-secondary)] mt-2 italic line-clamp-2">"{data.notes}"</p>
        )}
      </div>
    );
  }
  return null;
};

interface TrackerViewProps {
  logs: SymptomLog[];
  setLogs: (logs: SymptomLog[]) => void;
  isTrackerLoading: boolean;
  handleAddLog: (e: React.FormEvent) => void;
  newLog: { symptom: string; severity: number; notes: string };
  setNewLog: (log: { symptom: string; severity: number; notes: string }) => void;
}

const TrackerView = ({
  logs,
  setLogs,
  isTrackerLoading,
  handleAddLog,
  newLog,
  setNewLog
}: TrackerViewProps) => {
  const [timeRange, setTimeRange] = useState<'all' | '7d'>('all');
  const [filterSymptom, setFilterSymptom] = useState<string>('All');
  const [filterSearch, setFilterSearch] = useState('');
  const [showFilterSuggestions, setShowFilterSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Get unique symptoms for the filter dropdown and suggestions
  const uniqueSymptomsList = Array.from(new Set(logs.map(l => l.symptom)));
  const filterOptions = ['All', ...uniqueSymptomsList];

  const matchingFilterOptions = React.useMemo(() => {
    if (!filterSearch.trim()) return filterOptions;
    return filterOptions.filter(option => 
      option.toLowerCase().includes(filterSearch.toLowerCase())
    );
  }, [filterOptions, filterSearch]);

  const handleSymptomChange = (val: string) => {
    setNewLog({ ...newLog, symptom: val });
    if (val.trim()) {
      const filtered = uniqueSymptomsList.filter(s => 
        s.toLowerCase().includes(val.toLowerCase()) && s.toLowerCase() !== val.toLowerCase()
      );
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (s: string) => {
    setNewLog({ ...newLog, symptom: s });
    setShowSuggestions(false);
  };

  const exportCSV = () => {
    if (filteredLogs.length === 0) return;
    
    // Headers for the CSV
    const headers = ['Date', 'Biological Marker', 'Severity Scalar', 'Qualitative Context'];
    
    // Convert logs to rows
    const rows = filteredLogs.map(log => [
      log.date,
      `"${log.symptom.replace(/"/g, '""')}"`,
      log.severity,
      `"${(log.notes || '').replace(/"/g, '""')}"`
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    link.download = `symptom_logs_${filterSymptom.toLowerCase()}_${dateStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Filter logs based on selection
  const filteredLogs = React.useMemo(() => {
    let result = [...logs].reverse();
    
    if (timeRange === '7d') {
      const now = new Date();
      result = result.filter(l => {
        const d = new Date(l.date);
        return now.getTime() - d.getTime() <= 7 * 24 * 60 * 60 * 1000;
      });
    }

    if (filterSymptom !== 'All') {
      result = result.filter(l => l.symptom === filterSymptom);
    }

    return result;
  }, [logs, timeRange, filterSymptom]);

  // Pattern Identification Insights
  const insights = React.useMemo(() => {
    if (logs.length === 0) return null;

    const symptomCounts: Record<string, number> = {};
    const severitySum: Record<string, number> = {};
    
    logs.forEach(l => {
      symptomCounts[l.symptom] = (symptomCounts[l.symptom] || 0) + 1;
      severitySum[l.symptom] = (severitySum[l.symptom] || 0) + l.severity;
    });

    const mostFrequent = Object.entries(symptomCounts).sort((a, b) => b[1] - a[1])[0];
    const highestAverage = Object.entries(severitySum).sort((a, b) => (b[1]/symptomCounts[b[0]]) - (a[1]/symptomCounts[a[0]]))[0];

    // Simple trend calculation (comparing latest log to previous)
    let trend = 0;
    if (logs.length >= 2) {
      trend = logs[0].severity - logs[1].severity;
    }

    return {
      mostFrequent: mostFrequent ? mostFrequent[0] : null,
      highestAverage: highestAverage ? highestAverage[0] : null,
      trend: trend
    };
  }, [logs]);

  return (
    <motion.div 
      key="tracker" 
      initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }} 
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} 
      exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }} 
      transition={{ type: "spring", stiffness: 300, damping: 30 }} 
      className="space-y-10"
    >
      {/* Intelligence Insights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay p-6 bg-[var(--surface)] border-l-4 border-l-violet-500"
        >
          <p className="editorial-label text-[10px]">Peak Recurrence</p>
          <h3 className="editorial-title text-xl m-0 mt-2">{insights?.mostFrequent || 'N/A'}</h3>
          <p className="text-[10px] text-[var(--text-secondary)] mt-1 uppercase tracking-widest opacity-60">Most common symptom recorded</p>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="clay p-6 bg-[var(--surface)] border-l-4 border-l-rose-500"
        >
          <p className="editorial-label text-[10px]">Intensity Alert</p>
          <h3 className="editorial-title text-xl m-0 mt-2">{insights?.highestAverage || 'N/A'}</h3>
          <p className="text-[10px] text-[var(--text-secondary)] mt-1 uppercase tracking-widest opacity-60">Highest average severity level</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="clay p-6 bg-[var(--surface)] border-l-4 border-l-blue-500"
        >
          <p className="editorial-label text-[10px]">Live Momentum</p>
          <div className="flex items-center gap-2 mt-2">
            <h3 className={cn(
              "editorial-title text-xl m-0",
              (insights?.trend || 0) > 0 ? "text-rose-600" : (insights?.trend || 0) < 0 ? "text-emerald-600" : "text-[var(--text-primary)]"
            )}>
              {(insights?.trend || 0) > 0 ? `+${insights?.trend}` : insights?.trend}
            </h3>
            {(insights?.trend || 0) !== 0 && (
              <span className={cn(
                "text-[9px] font-black p-1 px-2 rounded-full",
                (insights?.trend || 0) > 0 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
              )}>
                {(insights?.trend || 0) > 0 ? "Worsening" : "Improving"}
              </span>
            )}
          </div>
          <p className="text-[10px] text-[var(--text-secondary)] mt-1 uppercase tracking-widest opacity-60">Change vs previous entry</p>
        </motion.div>
      </section>

      <section className="clay p-6 sm:p-10 bg-[var(--surface)]">
        <header className="mb-8 border-b border-[var(--border)] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <span className="editorial-label text-violet-500">Architecture of Health</span>
            <h2 className="editorial-title text-3xl sm:text-5xl m-0 tracking-tight">Timeline Decoder</h2>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            {/* Searchable Symptom Filter */}
            <div className="relative">
              <div className="relative">
                <input 
                  type="text"
                  value={filterSearch || (filterSymptom === 'All' ? '' : filterSymptom)}
                  placeholder={filterSymptom === 'All' ? "Search filter..." : filterSymptom}
                  onFocus={() => setShowFilterSuggestions(true)}
                  onChange={(e) => {
                    setFilterSearch(e.target.value);
                    setShowFilterSuggestions(true);
                    if (e.target.value === '') setFilterSymptom('All');
                  }}
                  onBlur={() => setTimeout(() => setShowFilterSuggestions(false), 200)}
                  className="bg-[var(--surface)] text-[var(--text-primary)] text-[10px] font-black uppercase tracking-widest p-2 px-6 pr-10 rounded-full border border-[var(--border)] outline-none hover:border-violet-500 focus:border-violet-500 transition-all cursor-pointer shadow-sm w-48"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                  <HeartPulse className="w-3 h-3 text-violet-500" />
                </div>
              </div>

              <AnimatePresence>
                {showFilterSuggestions && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute z-50 top-full left-0 right-0 mt-2 bg-[var(--surface)] backdrop-blur-3xl rounded-2xl shadow-xl border border-[var(--border)] overflow-hidden max-h-60 overflow-y-auto CustomScroll"
                  >
                    {matchingFilterOptions.length > 0 ? (
                      matchingFilterOptions.map((option, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setFilterSymptom(option);
                            setFilterSearch('');
                            setShowFilterSuggestions(false);
                          }}
                          className={cn(
                            "w-full px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-between group",
                            filterSymptom === option ? "bg-violet-500/10 text-violet-500" : "text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
                          )}
                        >
                          {option === 'All' ? 'Clear Filter' : option}
                          {filterSymptom === option && <Sparkles className="w-2.5 h-2.5" />}
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] text-center">
                        No matches
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex bg-slate-900/10 p-1 rounded-full border border-[var(--border)] clay-inner">
              <button 
                onClick={() => setTimeRange('7d')}
                className={cn(
                  "px-5 py-2 rounded-full text-[10px] uppercase font-black tracking-widest transition-all",
                  timeRange === '7d' ? "bg-white text-violet-600 shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] opacity-60"
                )}
              >
                7D
              </button>
              <button 
                onClick={() => setTimeRange('all')}
                className={cn(
                  "px-5 py-2 rounded-full text-[10px] uppercase font-black tracking-widest transition-all",
                  timeRange === 'all' ? "bg-white text-violet-600 shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] opacity-60"
                )}
              >
                All
              </button>
            </div>

            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={exportCSV}
              disabled={filteredLogs.length === 0}
              className="clay-button p-2 px-5 flex items-center gap-2 group disabled:opacity-50 disabled:grayscale transition-all"
            >
              <Download className="w-3.5 h-3.5 text-violet-500" />
              <span className="text-[10px] uppercase font-black tracking-widest text-[var(--text-primary)]">Export</span>
            </motion.button>
          </div>
        </header>

        {/* Line Chart */}
        <div className="h-[350px] w-full mt-8 relative">
          {isTrackerLoading && (
            <div className="absolute inset-0 z-10 glass flex items-center justify-center rounded-3xl">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
                <span className="editorial-label text-violet-500 animate-pulse">Syncing Matrix...</span>
              </div>
            </div>
          )}
          <header className="flex items-center gap-3 mb-8">
             <div className="w-1.5 h-6 bg-violet-500 rounded-full" />
             <h3 className="editorial-label font-bold m-0">Dynamic Intensity Mapping</h3>
          </header>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredLogs}>
              <CartesianGrid strokeDasharray="6 6" stroke="currentColor" opacity={0.1} vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="currentColor" 
                opacity={0.5}
                fontSize={10} 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'currentColor', opacity: 0.7, fontWeight: 600 }}
                tickFormatter={(str) => str.split('-').slice(1).join('/')} 
              />
              <YAxis 
                stroke="currentColor" 
                opacity={0.5}
                fontSize={10} 
                domain={[0, 10]} 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'currentColor', opacity: 0.7, fontWeight: 600 }}
              />
              <Tooltip 
                content={<CustomTooltip />} 
                cursor={{ stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '5 5' }} 
              />
              <Line 
                type="monotone" 
                dataKey="severity" 
                stroke="#8b5cf6" 
                strokeWidth={5} 
                dot={{ fill: '#8b5cf6', r: 5, strokeWidth: 3, stroke: '#fff' }} 
                activeDot={{ r: 10, strokeWidth: 0, fill: '#6d28d9' }} 
                animationDuration={2000}
                animationEasing="ease-in-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="clay p-8 sm:p-10 bg-[var(--surface)] space-y-8">
           <header className="space-y-1">
            <span className="editorial-label text-emerald-500">Record Entry</span>
            <h3 className="editorial-title text-2xl tracking-tight">Symptom Ingestion</h3>
          </header>
          
          <form onSubmit={handleAddLog} className="space-y-6">
            <div className="space-y-2 relative">
              <label className="editorial-label flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-violet-400" />
                Biological Marker
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  value={newLog.symptom}
                  onChange={e => handleSymptomChange(e.target.value)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all outline-none text-[var(--text-primary)] font-medium placeholder:text-[var(--text-secondary)] opacity-80 shadow-sm"
                  placeholder="e.g., Joint Inflammation"
                />
                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-50 top-full left-0 right-0 mt-2 bg-[var(--surface)] backdrop-blur-3xl rounded-2xl shadow-xl border border-[var(--border)] overflow-hidden"
                    >
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => selectSuggestion(s)}
                          className="w-full px-4 py-3 text-left text-xs font-bold text-[var(--text-primary)] hover:bg-violet-500/10 hover:text-violet-500 transition-colors flex items-center justify-between group"
                        >
                          {s}
                          <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <label className="editorial-label flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-rose-400" />
                  Severity Scalar
                </label>
                <div className="flex items-center gap-3">
                  <motion.span 
                    key={newLog.severity}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl"
                  >
                    {severityEmojis[newLog.severity]}
                  </motion.span>
                  <span className="text-3xl font-serif italic text-rose-500">{newLog.severity}</span>
                </div>
              </div>
              <input 
                type="range" min="1" max="10" 
                value={newLog.severity}
                onChange={e => setNewLog({...newLog, severity: parseInt(e.target.value)})}
                className="w-full appearance-none h-1.5 bg-[var(--surface)] rounded-lg outline-none cursor-pointer accent-rose-500 border border-[var(--border)]" 
              />
            </div>

            <div className="space-y-2">
              <label className="editorial-label flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-blue-400" />
                Qualitative Context
              </label>
              <textarea 
                value={newLog.notes}
                onChange={e => setNewLog({...newLog, notes: e.target.value})}
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 h-28 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-sm text-[var(--text-primary)] font-medium placeholder:text-[var(--text-secondary)] opacity-80 shadow-sm"
                placeholder="Observed triggers, duration, or specific characteristics..."
              />
            </div>
            
            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit" 
              className="w-full p-4 clay-button news-card bg-violet-600 text-white font-black text-[11px] uppercase tracking-[0.25em] rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-violet-500/20"
            >
              <Plus className="w-4 h-4" /> Commit Record
            </motion.button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="w-1.5 h-6 bg-[var(--text-primary)] rounded-full" />
               <h3 className="editorial-label font-bold m-0">Recent Archives</h3>
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest bg-[var(--surface)] border border-[var(--border)] px-3 py-1 rounded-full text-[var(--text-secondary)]">
              Total: {logs.length}
            </span>
          </div>
          
          <div className="space-y-5 overflow-y-auto max-h-[600px] pr-3 CustomScroll">
            {logs.map((log, idx) => (
              <motion.div 
                key={log.id} 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="clay p-6 relative group overflow-hidden bg-[var(--surface)] hover:bg-white/10 transition-colors border-[var(--border)] news-card"
              >
                <div className="absolute top-0 right-0 p-4 translate-x-10 group-hover:translate-x-0 transition-transform">
                  <motion.button 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setLogs(logs.filter(l => l.id !== log.id))} 
                    className="p-2.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl shadow-sm transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
                
                <div className="flex justify-between items-start mb-4 border-b border-[var(--border)] pb-3">
                  <div className="flex flex-col">
                    <span className="editorial-label text-violet-500 text-[10px] font-black">{new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <h4 className="font-bold text-xl text-[var(--text-primary)] mt-1 tracking-tight">{log.symptom}</h4>
                  </div>
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-serif italic shadow-inner border border-[var(--border)]",
                    log.severity > 7 ? "bg-rose-500/10 text-rose-500" : log.severity > 4 ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"
                  )}>
                    {log.severity}
                  </div>
                </div>
                
                {log.notes && (
                  <div className="bg-[var(--surface)] p-4 rounded-xl relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/4 bg-violet-500/20 rounded-full" />
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic ml-2">"{log.notes}"</p>
                  </div>
                )}
              </motion.div>
            ))}
            
            {logs.length === 0 && (
              <div className="py-32 flex flex-col items-center justify-center text-center opacity-40">
                <div className="p-8 bg-[var(--surface)] rounded-full mb-6">
                  <HeartPulse className="w-12 h-12 text-[var(--text-secondary)]" />
                </div>
                <p className="editorial-title text-xl italic">No archives found.</p>
                <p className="text-[10px] uppercase tracking-widest mt-2 max-w-[180px]">Initiate first entry to begin mapping timeline</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default TrackerView;
