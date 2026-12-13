
import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface GlossaryProps {
  searches: { allopathy: string; homeopathy: string; ayurveda: string };
}

const Glossary = ({ searches }: GlossaryProps) => {
  const [selectedDiscipline, setSelectedDiscipline] = useState<string | null>(null);
  const terms = [
    { discipline: 'Allopathy', term: 'Drug', definition: 'A chemical substance introduced into the body to alter physiological processes, often targeted at specific symptoms or disease mechanisms.' },
    { discipline: 'Allopathy', term: 'Biologics', definition: 'Complex medicines derived from living organisms, such as vaccines, blood components, or recombinant proteins, used for targeted therapy.' },
    { discipline: 'Allopathy', term: 'Prophylaxis', definition: 'Action taken to prevent disease, especially by specified means or against a specified disease, such as vaccinations or preventative medication.' },
    { discipline: 'Allopathy', term: 'Pharmacokinetics', definition: 'The study of how a substance moves through the body, including its absorption, distribution, metabolism, and excretion (ADME).' },
    { discipline: 'Allopathy', term: 'Evidence-Based Medicine', definition: 'The conscientious, explicit, and judicious use of current best evidence in making decisions about the care of individual patients.' },
    { discipline: 'Homeopathy', term: 'Potentization', definition: 'A process involving sequential dilution and succussion (shaking), believed to increase a remedy\'s biological activity while removing toxicity.' },
    { discipline: 'Homeopathy', term: 'Like Cures Like', definition: 'The primary law of homeopathy (Similia Similibus Curentur), where a substance that causes symptoms in health treats them in illness.' },
    { discipline: 'Homeopathy', term: 'Vital Force', definition: 'The self-regulating energy that Animates the living organism and maintains health; homeopathy aims to stimulate this force when it is deranged.' },
    { discipline: 'Homeopathy', term: 'Simillimum', definition: 'The single remedy that most accurately matches the patient\'s entire symptom picture (physical, mental, and emotional).' },
    { discipline: 'Homeopathy', term: 'Miasm', definition: 'A fundamental predisposition to chronic disease, which homeopaths believe must be addressed to achieve deep and lasting healing.' },
    { discipline: 'Ayurveda', term: 'Adaptogen', definition: 'Plants that help the body resist stressors (physical, chemical, or biological) and promote overall physiological homeostasis.' },
    { discipline: 'Ayurveda', term: 'Synergy', definition: 'The concept that the combine effect of whole plant constituents is greater and safer than the sum of its individual isolated chemical parts.' },
    { discipline: 'Ayurveda', term: 'Infusion', definition: 'A method of extraction where hot water is poured over soft plant parts (leaves, flowers) and steeped to extract volatile oils and nutrients.' },
    { discipline: 'Ayurveda', term: 'Decoction', definition: 'A process of boiling tougher plant materials (roots, bark, berries) in water to extract their active constituents and minerals.' },
    { discipline: 'Ayurveda', term: 'Mucilage', definition: 'A thick, gluey substance produced by nearly all plants, used in Ayurveda for its soothing and demulcent effects on mucous membranes.' },
  ];

  const data = [
    { name: 'Allopathy', value: terms.filter(t => t.discipline === 'Allopathy').length, color: '#3b82f6' },
    { name: 'Homeopathy', value: terms.filter(t => t.discipline === 'Homeopathy').length, color: '#a855f7' },
    { name: 'Ayurveda', value: terms.filter(t => t.discipline === 'Ayurveda').length, color: '#10b981' },
  ];

  const filteredTerms = terms.filter(t => {
    const matchesDiscipline = selectedDiscipline ? t.discipline === selectedDiscipline : true;
    
    const disciplineKey = t.discipline.toLowerCase() as keyof typeof searches;
    const currentSearch = searches[disciplineKey];
    
    if (currentSearch) {
        return t.term.toLowerCase().includes(currentSearch.toLowerCase());
    }
    
    return matchesDiscipline;
  });

  const hasActiveSearch = searches.allopathy || searches.homeopathy || searches.ayurveda;

  return (
    <div className="clay p-8 space-y-8 mt-12 bg-[var(--surface)] border border-[var(--border)] relative opacity-95">
      <div className="flex justify-between items-center">
        <h2 className="editorial-title text-2xl text-[var(--text-primary)] m-0">Grounded Knowledge Glossary</h2>
        {hasActiveSearch && (
          <span className="text-[10px] uppercase font-black tracking-widest text-blue-500 bg-blue-500/10 px-3 py-1 rounded-full animate-pulse">
            Active Filtering
          </span>
        )}
      </div>
      
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="w-full md:w-1/3 h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                onClick={(entry) => setSelectedDiscipline(selectedDiscipline === entry.name ? null : entry.name)}
                stroke="none"
              >
                {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} className="cursor-pointer" />)}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--surface)', 
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                  borderRadius: '1rem',
                  fontSize: '10px'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-center text-xs text-[var(--text-secondary)] opacity-60">Select a discipline to filter</p>
        </div>
        
        <div className="w-full md:w-2/3 grid grid-cols-1 gap-4 max-h-[300px] overflow-y-auto CustomScroll pr-2">
          {filteredTerms.map((item, idx) => (
            <div key={idx} className="p-4 bg-[var(--surface)] rounded-xl border border-[var(--border)] shadow-sm">
              <div className="flex justify-between items-center mb-2">
                 <span className="font-bold text-[var(--text-primary)] text-sm">{item.term}</span>
                 <span className="text-[9px] uppercase tracking-wider bg-slate-900/10 px-2 py-0.5 rounded-full text-[var(--text-secondary)] font-bold">{item.discipline}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed opacity-80">{item.definition}</p>
            </div>
          ))}
          {filteredTerms.length === 0 && (
            <div className="py-10 text-center text-xs text-[var(--text-secondary)] italic">
              No matching terms found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Glossary;
