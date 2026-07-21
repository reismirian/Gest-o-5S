import React, { useState } from 'react';
import { Area } from '../types';

interface CreateActionPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  areas: Area[];
  onSave: (description: string, severity: 'Crítico' | 'Alerta', areaId: string) => void;
}

export default function CreateActionPlanModal({ isOpen, onClose, areas, onSave }: CreateActionPlanModalProps) {
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'Crítico' | 'Alerta'>('Alerta');
  const [areaId, setAreaId] = useState(areas[0]?.id || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !areaId) return;

    onSave(description, severity, areaId);

    // Reset state
    setDescription('');
    setSeverity('Alerta');
    if (areas[0]) setAreaId(areas[0].id);

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all animate-fadeIn">
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xl w-full max-w-lg overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex justify-between items-center bg-[#f8fafc]">
          <h3 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
            <span className="material-symbols-outlined text-black text-xl">add_circle</span>
            Criar Novo Plano de Ação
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
              Selecione a Área Operacional
            </label>
            <select
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="w-full bg-white border border-[#cbd5e1] text-sm py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#0f172a] font-bold"
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
              Nível de Gravidade / Severidade
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'Alerta', label: 'Alerta', icon: 'warning', color: 'text-[#f59e0b] bg-[#fffbeb] border-[#fde68a]' },
                { key: 'Crítico', label: 'Crítico', icon: 'error', color: 'text-[#ef4444] bg-[#fef2f2] border-[#fecaca]' }
              ].map((sev) => {
                const isSelected = severity === sev.key;
                return (
                  <button
                    type="button"
                    key={sev.key}
                    onClick={() => setSeverity(sev.key as 'Crítico' | 'Alerta')}
                    className={`py-3 px-3 border rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-xs ${
                      isSelected
                        ? sev.color + ' ring-1 ring-current'
                        : 'border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">{sev.icon}</span>
                    {sev.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#45464d] uppercase tracking-wider mb-1.5">
              Descrição do Plano de Ação (Não Conformidade)
            </label>
            <textarea
              required
              rows={4}
              placeholder="Descreva a não conformidade encontrada no campo e as ações imediatas ou corretivas planejadas para resolvê-la..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-[#cbd5e1] text-sm py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#191c1e] placeholder-[#94a3b8] transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#f1f5f9]">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 bg-white border border-[#cbd5e1] hover:bg-[#f8fafc] text-xs font-bold text-[#475569] rounded-lg transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-2.5 px-5 bg-black hover:opacity-90 text-white text-xs font-bold rounded-lg transition-all"
            >
              Confirmar e Criar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
