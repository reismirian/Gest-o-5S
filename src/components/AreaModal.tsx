import React, { useState } from 'react';
import { Area } from '../types';

interface AreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (area: Area) => void;
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600';

export default function AreaModal({ isOpen, onClose, onSave }: AreaModalProps) {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [manager, setManager] = useState('');
  const [icon, setIcon] = useState('warehouse');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !department || !manager) return;

    const newArea: Area = {
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      icon,
      department,
      manager,
      visualReferenceUrl: FALLBACK_IMAGE,
    };

    onSave(newArea);
    // Reset form
    setName('');
    setDepartment('');
    setManager('');
    setIcon('warehouse');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all animate-fadeIn">
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xl w-full max-w-lg overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex justify-between items-center bg-[#f8fafc]">
          <h3 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">add_box</span>
            Configurar Nova Área Operacional
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#eceef0] rounded-lg text-[#64748b] hover:text-[#0f172a] transition-all"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
              Nome da Área
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Área de Descarte, Linha B, Almoxarifado"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-[#cbd5e1] text-sm py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-[#191c1e] transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
                Departamento
              </label>
              <select
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-white border border-[#cbd5e1] text-sm py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-[#191c1e] transition-all cursor-pointer"
              >
                <option value="">Selecione...</option>
                <option value="Administrativas">Administrativo</option>
                <option value="Armazém">Armazém</option>
                <option value="Banheiros">Banheiros</option>
                <option value="Veículos">Veículos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
                Líder da Área / Gerente
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Marcelo Dias"
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                className="w-full bg-white border border-[#cbd5e1] text-sm py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-[#191c1e] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
              Ícone Representativo
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { name: 'warehouse', label: 'Armazém' },
                { name: 'commute', label: 'Frota' },
                { name: 'business', label: 'Escritório' },
                { name: 'wc', label: 'Banheiro' },
                { name: 'restaurant', label: 'Refeitório' },
              ].map((iconObj) => (
                <button
                  type="button"
                  key={iconObj.name}
                  onClick={() => setIcon(iconObj.name)}
                  className={`py-3 px-2 border rounded-lg flex flex-col items-center gap-1 transition-all ${
                    icon === iconObj.name
                      ? 'border-[#3b82f6] bg-[#f0f9ff] text-[#3b82f6]'
                      : 'border-[#e2e8f0] bg-white text-[#64748b] hover:bg-[#f8fafc]'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">{iconObj.name}</span>
                  <span className="text-[10px] font-semibold">{iconObj.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer actions */}
          <div className="pt-4 border-t border-[#e2e8f0] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 border border-[#cbd5e1] text-xs font-bold text-[#475569] rounded-lg hover:bg-[#f8fafc] transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-2 px-5 bg-black hover:opacity-90 active:scale-98 text-xs font-bold text-white rounded-lg transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">save</span>
              Salvar Área
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
