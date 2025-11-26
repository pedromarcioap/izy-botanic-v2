import React, { useState } from 'react';
import type { FocusList, BlockList } from '../types';
import { Button } from '../components/common/Button';

interface FocusListEditorProps {
  list: FocusList;
  blockLists: BlockList[];
  onSave: (list: FocusList) => void;
  onCancel: () => void;
}

export const FocusListEditor = ({ list, blockLists, onSave, onCancel }: FocusListEditorProps) => {
  const [currentList, setCurrentList] = useState(list);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    onSave(currentList);
  };

  return (
    <div className="view-scroll animate-in">
      <h2 className="h1-hero">Editar Ciclo</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
        <div>
          <label className="h2-section">Nome</label>
          <input className="input-field" placeholder="Ex: Pomodoro" value={currentList.name} onChange={e => setCurrentList({...currentList, name: e.target.value})} required autoFocus />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="h2-section">Foco (min)</label>
            <input type="number" className="input-field text-center font-bold text-lg" value={currentList.focusMinutes} onChange={e => setCurrentList({...currentList, focusMinutes: parseInt(e.target.value) || 0})} />
          </div>
          <div className="flex-1">
            <label className="h2-section">Pausa (min)</label>
            <input type="number" className="input-field text-center font-bold text-lg" value={currentList.breakMinutes} onChange={e => setCurrentList({...currentList, breakMinutes: parseInt(e.target.value) || 0})} />
          </div>
        </div>
        <div>
          <label className="h2-section">Lista de Sites</label>
          <select className="input-field" style={{appearance: 'none', color: currentList.blockListId ? 'white' : 'gray'}} value={currentList.blockListId} onChange={e => setCurrentList({...currentList, blockListId: e.target.value})}>
            {blockLists.map(bl => <option key={bl.id} value={bl.id} style={{color: '#000'}}>{bl.type === 'allow' ? '✅ ' : '⛔ '} {bl.name}</option>)}
          </select>
        </div>
        <div className="flex gap-3 mt-auto pt-4">
          <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
          <Button type="submit">Salvar</Button>
        </div>
      </form>
    </div>
  );
};
