import React, { useState } from 'react';
import { PendingAction } from '../types';

interface PendingActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  actions: PendingAction[];
  onResolve: (actionId: string, resolutionText?: string) => void;
}

export default function PendingActionsModal({ isOpen, onClose, actions, onResolve }: PendingActionsModalProps) {
  const [resolutions, setResolutions] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const activeActions = actions.filter((a) => !a.resolved);
  const resolvedActions = actions.filter((a) => a.resolved);

  return (
    <div className="fixed inset-0 bg-[#0f172a]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all animate-fadeIn">
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xl w-full max-w-xl overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex justify-between items-center bg-[#f8fafc]">
          <div>
            <h3 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ef4444] text-xl">assignment_late</span>
              Plano de Ação - Não-Conformidades 5S
            </h3>
            <p className="text-xs text-[#64748b]">Acompanhe e encerre as pendências de campo</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#eceef0] rounded-lg text-[#64748b] hover:text-[#0f172a] transition-all"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Active Pending list */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#ef4444] uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#ef4444]"></span>
              Pendências em Aberto ({activeActions.length})
            </h4>

            {activeActions.length === 0 ? (
              <div className="text-center py-8 text-[#94a3b8] border border-dashed rounded-xl bg-[#fafafa]">
                <span className="material-symbols-outlined text-3xl text-[#10b981] mb-1">check_circle</span>
                <p className="text-sm font-semibold text-[#475569]">Excelente! Nenhuma pendência em aberto</p>
                <p className="text-xs text-[#94a3b8] mt-0.5">Sua planta está com 100% de resolutividade.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeActions.map((action) => (
                  <div
                    key={action.id}
                    className={`border p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:bg-[#fbfbfb] ${
                      action.severity === 'Crítico' ? 'border-[#fecaca] bg-[#fffafb]' : 'border-[#fde68a] bg-[#fffdf6]'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide ${
                          action.severity === 'Crítico' ? 'bg-[#ef4444] text-white' : 'bg-[#f59e0b] text-white'
                        }`}>
                          {action.severity}
                        </span>
                        <span className="text-xs font-bold text-[#0f172a]">{action.areaName}</span>
                        <span className="text-[10px] text-[#94a3b8] font-mono">{action.dateCreated}</span>
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed">{action.description}</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 shrink-0 w-full sm:w-auto">
                      <input
                        type="text"
                        placeholder="Descreva a resolução..."
                        value={resolutions[action.id] || ''}
                        onChange={(e) => setResolutions(prev => ({ ...prev, [action.id]: e.target.value }))}
                        className="bg-white border border-[#cbd5e1] text-xs py-1 px-2.5 rounded-lg focus:outline-hidden focus:border-[#10b981] text-black w-full sm:w-40"
                      />
                      <button
                        onClick={() => {
                          onResolve(action.id, resolutions[action.id]);
                          setResolutions(prev => {
                            const copy = { ...prev };
                            delete copy[action.id];
                            return copy;
                          });
                        }}
                        disabled={!(resolutions[action.id]?.trim())}
                        className={`shrink-0 text-xs font-extrabold py-1.5 px-3 border rounded-lg transition-all flex items-center justify-center gap-1 shadow-xs ${
                          resolutions[action.id]?.trim()
                            ? 'bg-[#10b981] border-[#10b981] text-white hover:bg-[#059669]'
                            : 'bg-slate-50 border-[#cbd5e1] text-[#94a3b8] cursor-not-allowed'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm font-black">done</span>
                        Resolver
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resolved list */}
          {resolvedActions.length > 0 && (
            <div className="space-y-2.5 pt-4">
              <h4 className="text-xs font-bold text-[#64748b] uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10b981]"></span>
                Concluídas Recentemente ({resolvedActions.length})
              </h4>
              <div className="space-y-2 max-h-[160px] overflow-y-auto">
                {resolvedActions.map((action) => (
                  <div
                    key={action.id}
                    className="border border-[#e2e8f0] p-3 rounded-xl bg-[#f8fafc] flex flex-col gap-1 opacity-75"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#475569]">{action.areaName}</span>
                        <span className="text-[10px] text-[#94a3b8] font-mono">Resolvida em: {action.resolvedDate}</span>
                      </div>
                      <span className="material-symbols-outlined text-[#10b981] text-lg select-none">check_circle</span>
                    </div>
                    <p className="text-xs text-[#64748b] line-through">{action.description}</p>
                    {action.resolution && (
                      <p className="text-[10px] text-[#64748b] bg-white p-1.5 rounded-md border border-slate-100 font-medium mt-0.5">
                        <span className="font-bold text-[#475569]">Resolução:</span> {action.resolution}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-[#e2e8f0] flex justify-end bg-[#f8fafc]">
          <button
            onClick={onClose}
            className="py-2 px-5 bg-[#0f172a] hover:opacity-90 active:scale-98 text-white text-xs font-bold rounded-lg transition-all"
          >
            Fechar Janela
          </button>
        </div>
      </div>
    </div>
  );
}
