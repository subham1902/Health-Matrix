
import React, { useState } from 'react';
import { Plus, Pencil, Check, Trash2 } from 'lucide-react';

interface MedManagerProps {
  medications: string[];
  updateMedications: (meds: string[]) => void;
}

const MedManager = ({ medications, updateMedications }: MedManagerProps) => {
  const [newMed, setNewMed] = useState('');
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  const addMed = () => {
    if (newMed) {
      updateMedications([...medications, newMed]);
      setNewMed('');
    }
  };

  const saveEdit = (index: number) => {
    const updated = [...medications];
    updated[index] = editName;
    updateMedications(updated);
    setEditIndex(null);
  };

  return (
    <div className="mb-6">
      <label className="editorial-label text-slate-500 block mb-3">Daily Medications</label>
      <div className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={newMed}
          onChange={e => setNewMed(e.target.value)}
          placeholder="Add medication..."
          className="flex-1 bg-white/5 border border-white/10 rounded-sm p-3 text-sm focus:border-blue-500 outline-none"
          onKeyDown={e => e.key === 'Enter' && addMed()}
        />
        <button onClick={addMed} className="p-3 bg-white/10 rounded-sm hover:bg-white/20 transition-all">
          <Plus className="w-4 h-4 text-slate-500" />
        </button>
      </div>
      <div className="space-y-2">
        {medications.map((med, index) => (
          <div key={index} className="flex items-center gap-2 bg-blue-500/5 p-2 rounded-md">
            {editIndex === index ? (
              <input value={editName} onChange={e => setEditName(e.target.value)} className="flex-1 bg-transparent border-none text-sm outline-none px-2" />
            ) : (
              <span className="flex-1 text-xs text-blue-300 px-2">{med}</span>
            )}
            {editIndex === index ? (
              <button onClick={() => saveEdit(index)}><Check className="w-4 h-4 text-green-500" /></button>
            ) : (
              <button onClick={() => { setEditIndex(index); setEditName(med); }}><Pencil className="w-4 h-4 text-slate-500" /></button>
            )}
            <button onClick={() => updateMedications(medications.filter((_, i) => i !== index))}><Trash2 className="w-4 h-4 text-red-500" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MedManager;
