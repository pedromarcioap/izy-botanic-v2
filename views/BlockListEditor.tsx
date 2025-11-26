import React, { useState } from 'react';
import type { BlockList } from '../types';
import { Button } from '../components/common/Button';

interface BlockListEditorProps {
  list: BlockList;
  onSave: (list: BlockList) => void;
  onCancel: () => void;
}

export const BlockListEditor = ({ list, onSave, onCancel }: BlockListEditorProps) => {
  const [currentList, setCurrentList] = useState(list);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    onSave(currentList);
  };

  return (
    <div className="view-scroll animate-in">
      <h2 className="h1-hero">Editar Lista</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
        <div>
          <label className="h2-section">Nome</label>
          <input className="input-field" placeholder="Ex: Redes Sociais" value={currentList.name} onChange={e => setCurrentList({...currentList, name: e.target.value})} required autoFocus />
        </div>
        <div>
          <label className="h2-section">Tipo de Lista</label>
          <div className="grid grid-cols-2 gap-3">
            <div className={`card card-interactive flex flex-col items-center p-3 border ${currentList.type === 'block' ? 'border-danger bg-danger-dim/20' : 'border-subtle'}`} onClick={() => setCurrentList({...currentList, type: 'block'})}>
              <span className="text-danger text-lg mb-1">⛔</span>
              <span className="text-xs font-bold text-white">Bloqueio</span>
            </div>
            <div className={`card card-interactive flex flex-col items-center p-3 border ${currentList.type === 'allow' ? 'border-primary bg-primary-dim/20' : 'border-subtle'}`} onClick={() => setCurrentList({...currentList, type: 'allow'})}>
              <span className="text-primary text-lg mb-1">✅</span>
              <span className="text-xs font-bold text-white">Whitelist</span>
            </div>
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          <label className="h2-section">Sites (separados por vírgula)</label>
          <textarea className="input-field flex-1" style={{resize: 'none', minHeight: '150px'}} placeholder="facebook.com, twitter.com" value={currentList.sites.join(', ')} onChange={e => setCurrentList({...currentList, sites: e.target.value.split(',').map(s => s.trim())})} />
        </div>
        <div className="flex gap-3 mt-4">
          <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
          <Button type="submit">Salvar</Button>
        </div>
      </form>
    </div>
  );
};
