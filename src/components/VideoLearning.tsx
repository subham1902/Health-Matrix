
import React from 'react';
import { motion } from 'motion/react';
import { Stethoscope, Droplets, Leaf, Play, Youtube, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

const VideoLearning = () => {
  const videos = [
    {
      discipline: 'Allopathy',
      title: 'Modern Science & Medical Protocols',
      description: 'Understanding the diagnostic accuracy and clinical evidence behind modern medicine with Dr. Pal Manickam.',
      url: 'https://www.youtube.com/watch?v=F3v6I3wUv2U',
      icon: Stethoscope,
      color: 'text-blue-500',
      bg: 'bg-blue-50'
    },
    {
      discipline: 'Homeopathy',
      title: 'The Logic of individualised Care',
      description: 'A critical analysis of homeopathic principles and the concept of potentization by Science is Dope.',
      url: 'https://www.youtube.com/watch?v=T1XIdV_w7uQ',
      icon: Droplets,
      color: 'text-indigo-500',
      bg: 'bg-indigo-50'
    },
    {
      discipline: 'Ayurveda',
      title: 'Ayurveda & Plant-Based Resilience',
      description: 'How traditional botanical wisdom aligns with modern wellness to support natural body harmony by Fit Tuber.',
      url: 'https://www.youtube.com/watch?v=68e7nIsG2N4',
      icon: Leaf,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50'
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="mt-16 sm:mt-24 space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
        <div>
          <span className="editorial-label text-slate-400">Curated Library</span>
          <h2 className="editorial-title text-3xl text-slate-900 m-0">Learning Academy</h2>
        </div>
        <p className="max-w-md text-xs text-slate-500 leading-relaxed font-light">
          Explore expert insights and visual deep-dives into the foundational concepts of each medical discipline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {videos.map((vid, i) => (
          <motion.div 
            key={i}
            whileHover={{ y: -5 }}
            className="group relative h-full flex flex-col glass news-card overflow-hidden rounded-[2rem] border-white/40 shadow-sm"
          >
            <div className="aspect-video bg-slate-100 flex items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent z-10" />
               <vid.icon className="w-12 h-12 text-white/20" />
               <motion.a 
                href={vid.url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute z-20 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-xl group-hover:bg-rose-500 group-hover:text-white transition-colors"
               >
                 <Play className="w-5 h-5 ml-1 fill-current" />
               </motion.a>
               <div className="absolute bottom-4 left-6 z-20">
                 <span className={cn("px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest bg-white/20 backdrop-blur-md text-white border border-white/30")}>
                    {vid.discipline}
                 </span>
               </div>
            </div>

            <div className="p-8 flex flex-col flex-1">
              <h3 className="editorial-title text-lg mb-2 text-slate-800">{vid.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed flex-1 italic">
                {vid.description}
              </p>
              
              <div className="mt-6 pt-6 border-t border-slate-100/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Youtube className="w-3.5 h-3.5 text-rose-500" />
                  <span className="text-[10px] font-bold text-slate-400 capitalize">Video Session</span>
                </div>
                <a 
                  href={vid.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl h-9 w-9 flex items-center justify-center bg-slate-900/5 hover:bg-slate-900 text-slate-400 hover:text-white transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default VideoLearning;
