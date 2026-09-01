import React, { useState, useEffect } from 'react';
import { Audit, Area } from '../types';
import { getTemplateForArea } from '../questions';

interface AuditDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  audit: Audit | null;
  area: Area | null;
  onUpdateAuditDate?: (auditId: string, newDateStr: string) => void;
  onUpdateAuditAuditor?: (auditId: string, newAuditor: string) => void;
  onDeleteAudit?: (auditId: string) => void;
}

const PILLAR_INFO = {
  seiri: { title: '1S Seiri', subtitle: 'Senso de Utilização', desc: 'Existem apenas materiais e ferramentas necessários no local de trabalho?' },
  seiton: { title: '2S Seiton', subtitle: 'Senso de Organização', desc: 'Cada item possui um local definido e devidamente identificado?' },
  seiso: { title: '3S Seiso', subtitle: 'Senso de Limpeza', desc: 'As superfícies, máquinas e pisos estão limpos e sem resíduos?' },
  seiketsu: { title: '4S Seiketsu', subtitle: 'Senso de Padronização', desc: 'As regras visuais e etiquetas estão sendo seguidas por todos?' },
  shitsuke: { title: '5S Shitsuke', subtitle: 'Senso de Disciplina', desc: 'As correções apontadas na auditoria anterior foram mantidas?' }
};

export default function AuditDetailsModal({
  isOpen,
  onClose,
  audit,
  area,
  onUpdateAuditDate,
  onUpdateAuditAuditor,
  onDeleteAudit
}: AuditDetailsModalProps) {
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [editingDateValue, setEditingDateValue] = useState('');
  const [isEditingAuditor, setIsEditingAuditor] = useState(false);
  const [editingAuditorValue, setEditingAuditorValue] = useState('');

  const convertToIsoDate = (dateStr: string) => {
    if (!dateStr) return new Date().toISOString().split('T')[0];
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }
    return dateStr;
  };

  useEffect(() => {
    if (audit) {
      setEditingDateValue(convertToIsoDate(audit.date));
      setEditingAuditorValue(audit.auditor || '');
      setIsEditingDate(false);
      setIsEditingAuditor(false);
    }
  }, [audit]);

  if (!isOpen || !audit) return null;

  const handleSaveDate = () => {
    if (!editingDateValue) return;
    let formatted = editingDateValue;
    if (editingDateValue.includes('-')) {
      const [y, m, d] = editingDateValue.split('-');
      if (y && m && d) {
        formatted = `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
      }
    }
    if (onUpdateAuditDate && audit) {
      onUpdateAuditDate(audit.id, formatted);
    }
    setIsEditingDate(false);
  };

  const handleSaveAuditor = () => {
    if (!editingAuditorValue.trim()) return;
    if (onUpdateAuditAuditor && audit) {
      onUpdateAuditAuditor(audit.id, editingAuditorValue.trim());
    }
    setIsEditingAuditor(false);
  };

  const scoreColor = (score: number) => {
    if (score >= 40) return 'text-[#10b981] bg-[#ecfdf5] border-[#a7f3d0]';
    if (score >= 30) return 'text-[#f59e0b] bg-[#fffbeb] border-[#fde68a]';
    return 'text-[#ef4444] bg-[#fef2f2] border-[#fecaca]';
  };

  const badgeColor = (score: number) => {
    if (score === 10) return 'bg-[#10b981] text-white';
    if (score === 5) return 'bg-[#f59e0b] text-white';
    return 'bg-[#ef4444] text-white';
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!audit) return;
    let csvContent = "data:text/csv;charset=utf-8," 
      + `Relatorio de Auditoria 5S\n`
      + `ID da Auditoria,${audit.id}\n`
      + `Area,${area?.name || 'N/A'}\n`
      + `Setor,${area?.department || 'N/A'}\n`
      + `Auditor,${audit.auditor}\n`
      + `Data,${audit.date}\n`
      + `Resultado,${audit.percentage}%\n\n`
      + `Pilar,Pontos\n`
      + `Seiri,${audit.scores.seiri}\n`
      + `Seiton,${audit.scores.seiton}\n`
      + `Seiso,${audit.scores.seiso}\n`
      + `Seiketsu,${audit.scores.seiketsu}\n`
      + `Shitsuke,${audit.scores.shitsuke}\n\n`
      + `Observacoes,"${(audit.comments || '').replace(/"/g, '""')}"\n`;
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `relatorio_auditoria_5s_${audit.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto transition-all animate-fadeIn print:p-0 print:bg-white print:static print:block print:overflow-visible print:z-auto">
      {/* High-fidelity Print styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 12mm;
          }
          html, body {
            background-color: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* Hide non-modal elements during print */
          header, aside, #root > div > main > header, #root > div > aside {
            display: none !important;
          }
          body * {
            visibility: hidden;
          }
          #audit-print-modal, #audit-print-modal * {
            visibility: visible;
          }
          #audit-print-modal {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 1px solid #e2e8f0 !important;
            border-radius: 12px !important;
            box-shadow: none !important;
            background: #ffffff !important;
            overflow: visible !important;
            page-break-inside: avoid;
          }
          .print-scroll-expand {
            max-height: none !important;
            overflow: visible !important;
          }
          .print-avoid-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .print-show-block {
            display: block !important;
          }
          .print-show-flex {
            display: flex !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}} />
      <div id="audit-print-modal" className="bg-white rounded-xl border border-[#e2e8f0] shadow-xl w-full max-w-2xl overflow-hidden animate-scaleIn print:border print:border-[#cbd5e1] print:shadow-none print:w-full print:rounded-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex justify-between items-center bg-[#f8fafc] print:bg-[#f8fafc] print:border-b-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-xs print:bg-blue-600 print:text-white">
              5S
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
                Relatório Detalhado de Auditoria 5S
              </h3>
              <p className="text-xs text-[#64748b]">ID da Auditoria: <span className="font-mono font-bold text-slate-700">{audit.id}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            {onDeleteAudit && (
              <button
                onClick={() => onDeleteAudit(audit.id)}
                className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all flex items-center gap-1 text-xs font-bold cursor-pointer"
                title="Excluir esta auditoria"
              >
                <span className="material-symbols-outlined text-lg">delete</span>
                <span>Excluir</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-[#eceef0] rounded-lg text-[#64748b] hover:text-[#0f172a] transition-all cursor-pointer"
              title="Fechar"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-6 print:space-y-5 print-scroll-expand">
          {/* Top Info Grid */}
          <div className="grid grid-cols-3 gap-4 border border-[#e2e8f0] rounded-xl p-4 bg-[#f8fafc] print:grid-cols-3 print:bg-[#f8fafc] print-avoid-break">
            <div>
              <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Área Auditada</p>
              <p className="text-sm font-bold text-[#0f172a] mt-0.5">{area?.name || 'Área Desconhecida'}</p>
              <p className="text-xs text-[#64748b]">{area?.department}</p>
              <p className="text-[10px] text-slate-500 mt-1">Líder: <strong className="text-slate-700">{area?.manager || '-'}</strong></p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Auditor / Supervisor</p>
              {!isEditingAuditor ? (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-sm font-bold text-[#0f172a]">{audit.auditor}</p>
                  {onUpdateAuditAuditor && (
                    <button
                      onClick={() => setIsEditingAuditor(true)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 underline font-extrabold flex items-center gap-0.5 print:hidden cursor-pointer ml-1"
                      title="Alterar o auditor responsável"
                    >
                      <span className="material-symbols-outlined text-xs">edit</span>
                      Alterar
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-1 flex items-center gap-1.5 print:hidden">
                  <input
                    type="text"
                    value={editingAuditorValue}
                    onChange={(e) => setEditingAuditorValue(e.target.value)}
                    placeholder="Nome do Auditor"
                    className="text-xs border border-blue-400 rounded px-2 py-1 bg-white text-black font-semibold focus:outline-none w-full max-w-[170px]"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveAuditor}
                    className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded hover:bg-blue-700 cursor-pointer shadow-xs"
                  >
                    Salvar
                  </button>
                  <button
                    onClick={() => setIsEditingAuditor(false)}
                    className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-1 rounded hover:bg-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {/* Date with edit option */}
              {!isEditingDate ? (
                <div className="flex items-center gap-1.5 mt-1">
                  <p className="text-xs text-[#64748b]">Data: <span className="font-bold text-[#0f172a]">{audit.date}</span></p>
                  {onUpdateAuditDate && (
                    <button
                      onClick={() => setIsEditingDate(true)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 underline font-extrabold flex items-center gap-0.5 print:hidden cursor-pointer ml-1"
                      title="Alterar data do lançamento da auditoria"
                    >
                      <span className="material-symbols-outlined text-xs">edit_calendar</span>
                      Alterar
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-1 flex items-center gap-1.5 print:hidden">
                  <input
                    type="date"
                    value={editingDateValue}
                    onChange={(e) => setEditingDateValue(e.target.value)}
                    className="text-xs border border-blue-400 rounded px-2 py-1 bg-white text-black font-semibold focus:outline-none"
                  />
                  <button
                    onClick={handleSaveDate}
                    className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded hover:bg-blue-700 cursor-pointer shadow-xs"
                  >
                    Salvar
                  </button>
                  <button
                    onClick={() => setIsEditingDate(false)}
                    className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-1 rounded hover:bg-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider text-right">Resultado Final</p>
              <div className="mt-1 flex items-center justify-end gap-1.5">
                {audit.isJustified || audit.status === 'Justificada' ? (
                  <span className="text-xs font-bold font-mono py-1 px-2.5 rounded-lg text-amber-700 bg-amber-50 border border-amber-200 uppercase">
                    Dispensada (N/A)
                  </span>
                ) : (
                  <span className={`text-base font-bold font-mono py-1 px-2.5 border rounded-lg ${scoreColor(audit.totalScore)}`}>
                    {audit.percentage}%
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 mt-1 font-semibold">
                Status: <strong className="text-slate-800">{audit.status}</strong>
              </p>
            </div>
          </div>

          {/* Justified Audit Explanation Banner */}
          {(audit.isJustified || audit.status === 'Justificada') && (
            <div className="p-4 bg-[#fffbeb] border border-[#fef3c7] rounded-xl text-amber-900 space-y-2 print-avoid-break">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
                <span className="material-symbols-outlined text-base text-amber-600">verified</span>
                Auditoria Não Realizada — Justificativa Operacional Aprovada
              </div>
              <p className="text-xs leading-relaxed font-medium pl-6">
                "{audit.justificationReason || audit.comments.replace(/^\[Justificativa de Não Realização\]:\s*/, '')}"
              </p>
              <div className="pl-6 text-[10px] text-amber-700 font-semibold">
                ℹ️ Esta auditoria não contabiliza pontos para a média geral nem impacta os índices de conformidade da empresa.
              </div>
            </div>
          )}

          {/* Pillars Breakdown - Only show if not justified */}
          {!(audit.isJustified || audit.status === 'Justificada') && (
            <div className="space-y-3 print-avoid-break">
              <h4 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider border-b pb-1">
                Avaliação por Pilar 5S
              </h4>
              <div className="divide-y border border-[#e2e8f0] rounded-xl overflow-hidden bg-white">
                {Object.entries(audit.scores).map(([key, value]) => {
                  const p = PILLAR_INFO[key as keyof typeof PILLAR_INFO];
                  if (!p) return null;
                  return (
                    <div key={key} className="p-3 flex items-center justify-between gap-4 hover:bg-[#f8fafc] transition-all">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-[#0f172a] text-white text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide print:bg-[#0f172a] print:text-white">
                            {p.title}
                          </span>
                          <span className="text-xs font-bold text-[#0f172a]">{p.subtitle}</span>
                        </div>
                        <p className="text-xs text-[#64748b] mt-0.5">{p.desc}</p>
                      </div>
                      <div>
                        <span className={`text-xs font-bold py-1 px-3.5 rounded-full font-mono shrink-0 shadow-xs ${badgeColor(value)}`}>
                          {value} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question-level inspection checklist if answers exist */}
          {audit.answers && (
            <div className="space-y-3 print-avoid-break">
              <h4 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider border-b pb-1 flex justify-between items-center">
                <span>Itens de Inspeção Detalhados</span>
                <span className="text-[10px] font-medium text-slate-500">
                  {Object.keys(audit.answers).length} itens avaliados
                </span>
              </h4>
              <div className="max-h-[220px] print:max-h-none overflow-y-auto print:overflow-visible border border-[#e2e8f0] rounded-xl divide-y bg-[#f8fafc] text-xs">
                {(() => {
                  const template = getTemplateForArea(audit.areaId, area?.department || '');
                  return template.questions.map((q) => {
                    const ans = audit.answers?.[q.id];
                    if (!ans) return null;
                    const isPositive = ans === q.positiveAnswer;
                    const pillarTagMap: Record<string, string> = {
                      seiri: '1S',
                      seiton: '2S',
                      seiso: '3S',
                      seiketsu: '4S',
                      shitsuke: '5S'
                    };
                    return (
                      <div key={q.id} className="p-2.5 flex items-start justify-between gap-4 hover:bg-[#fafbfb] transition-all bg-white print-avoid-break">
                        <div className="flex gap-2 items-start">
                          <span className="shrink-0 text-[10px] font-black font-mono bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-700 mt-0.5">
                            {pillarTagMap[q.pillar] || q.pillar.toUpperCase()}
                          </span>
                          <span className="text-[#334155] font-semibold leading-normal">{q.text}</span>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase shrink-0 ${
                          isPositive
                            ? 'bg-[#ecfdf5] text-[#10b981] border border-[#a7f3d0]'
                            : 'bg-[#fef2f2] text-[#ef4444] border border-[#fecaca]'
                        }`}>
                          {ans}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* Observations and Image Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4 print-avoid-break">
            {/* Observations */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider border-b pb-1">
                Observações de Campo
              </h4>
              <div className="border border-[#e2e8f0] rounded-xl p-4 bg-[#f8fafc] min-h-[140px] text-xs text-[#475569] leading-relaxed">
                {audit.comments || <em className="text-[#94a3b8]">Nenhuma observação ou não-conformidade registrada nesta auditoria.</em>}
              </div>
            </div>

            {/* Photo evidence / reference */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider border-b pb-1">
                Evidência Visual Anexada
              </h4>
              <div className="border border-[#e2e8f0] rounded-xl overflow-hidden aspect-video relative bg-[#f1f5f9] flex items-center justify-center">
                <img
                  src={audit.photoUrl || area?.visualReferenceUrl}
                  alt="Evidência da Auditoria"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                />
                <div className="absolute bottom-0 inset-x-0 bg-black/60 py-1.5 px-3 flex justify-between items-center print:bg-black/80">
                  <span className="text-[10px] text-white font-medium">
                    {audit.photoUrl ? 'Foto Real Anexada' : 'Padrão Visual de Referência'}
                  </span>
                  <span className="text-[9px] text-[#cbd5e1]">Padrão Operacional 5S</span>
                </div>
              </div>
            </div>
          </div>

          {/* Signatures for Print version */}
          <div className="hidden print:grid print:grid-cols-2 gap-8 pt-8 border-t border-slate-300 print-avoid-break mt-6">
            <div className="text-center space-y-1">
              <div className="border-b border-slate-400 w-4/5 mx-auto h-8"></div>
              <p className="text-xs font-bold text-slate-800">{audit.auditor}</p>
              <p className="text-[10px] text-slate-500 uppercase">Auditor / Supervisor Responsável</p>
            </div>
            <div className="text-center space-y-1">
              <div className="border-b border-slate-400 w-4/5 mx-auto h-8"></div>
              <p className="text-xs font-bold text-slate-800">{area?.manager || 'Líder da Área'}</p>
              <p className="text-[10px] text-slate-500 uppercase">Responsável pela Área / Setor</p>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-[#e2e8f0] flex flex-wrap gap-2 justify-between items-center bg-[#f8fafc] print:hidden">
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="py-2 px-4 border border-[#cbd5e1] text-xs font-bold text-[#475569] rounded-lg hover:bg-[#eceef0] transition-all flex items-center gap-1.5 bg-white cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-sm text-blue-600">print</span>
              Imprimir Relatório
            </button>
            <button
              onClick={handleExportCSV}
              className="py-2 px-4 border border-[#cbd5e1] text-xs font-bold text-[#475569] rounded-lg hover:bg-[#eceef0] transition-all flex items-center gap-1.5 bg-white cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-sm text-emerald-600">download</span>
              Extrair Relatório (CSV)
            </button>
          </div>
          <button
            onClick={onClose}
            className="py-2 px-5 bg-[#0f172a] text-white text-xs font-bold rounded-lg hover:opacity-90 active:scale-98 transition-all cursor-pointer"
          >
            Fechar Relatório
          </button>
        </div>
      </div>
    </div>
  );
}

