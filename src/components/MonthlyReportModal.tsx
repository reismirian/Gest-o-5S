import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Area, Audit } from '../types';
import { getTemplateForArea } from '../questions';

interface MonthlyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  audits: Audit[];
  areas: Area[];
  availableMonths: string[];
  initialMonth?: string;
}

export default function MonthlyReportModal({
  isOpen,
  onClose,
  audits,
  areas,
  availableMonths,
  initialMonth = 'Todos'
}: MonthlyReportModalProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    initialMonth !== 'Todos' ? initialMonth : (availableMonths[0] || 'Todos')
  );
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const monthNamesPT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const getMonthAndYearFromDateStr = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return {
        month: parseInt(parts[1], 10) - 1,
        year: parseInt(parts[2], 10)
      };
    }
    const partsHyphen = dateStr.split('-');
    if (partsHyphen.length === 3) {
      return {
        month: parseInt(partsHyphen[1], 10) - 1,
        year: parseInt(partsHyphen[0], 10)
      };
    }
    return null;
  };

  const getAuditMonthYearLabel = (dateStr: string) => {
    const my = getMonthAndYearFromDateStr(dateStr);
    if (!my) return 'Outro';
    return `${monthNamesPT[my.month]}/${my.year}`;
  };

  // Filter audits by selected month
  const filteredAudits = audits.filter(audit => {
    if (selectedMonth === 'Todos') return true;
    if (!audit.date) return false;
    return getAuditMonthYearLabel(audit.date) === selectedMonth;
  });

  // Helper to format date
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return dateStr;
  };

  const getPillarLabel = (pillar: string) => {
    switch (pillar) {
      case 'seiri': return '1S - Seiri (Utilização)';
      case 'seiton': return '2S - Seiton (Arrumação)';
      case 'seiso': return '3S - Seiso (Limpeza)';
      case 'seiketsu': return '4S - Seiketsu (Padronização)';
      case 'shitsuke': return '5S - Shitsuke (Disciplina)';
      default: return pillar;
    }
  };

  const handleDownloadExcel = () => {
    if (filteredAudits.length === 0) {
      alert('Não existem auditorias no período selecionado para baixar.');
      return;
    }

    const detailedRows: any[] = [];
    const summaryRows: any[] = [];

    filteredAudits.forEach((audit) => {
      const area = areas.find(a => a.id === audit.areaId);
      const template = getTemplateForArea(area?.id || '', area?.department || '');
      const isJustified = audit.isJustified || audit.status === 'Justificada';

      summaryRows.push({
        'Mês de Referência': selectedMonth,
        'Data da Auditoria': formatDate(audit.date),
        'Área Auditada': area?.name || 'Desconhecida',
        'Departamento': area?.department || '-',
        'Auditor': audit.auditor || 'Não especificado',
        'Pontuação Final (%)': isJustified ? 'Dispensada (N/A)' : `${audit.percentage}%`,
        '1S - Seiri (0-10)': isJustified ? 'N/A' : audit.scores.seiri,
        '2S - Seiton (0-10)': isJustified ? 'N/A' : audit.scores.seiton,
        '3S - Seiso (0-10)': isJustified ? 'N/A' : audit.scores.seiso,
        '4S - Seiketsu (0-10)': isJustified ? 'N/A' : audit.scores.seiketsu,
        '5S - Shitsuke (0-10)': isJustified ? 'N/A' : audit.scores.shitsuke,
        'Observações': isJustified ? `[Justificada] ${audit.justificationReason || audit.comments}` : (audit.comments || '')
      });

      if (!isJustified) {
        template.questions.forEach((q) => {
          const answer = audit.answers?.[q.id] || 'Sim';
          const isConform = answer === q.positiveAnswer;
          const itemValue = isConform ? 'Conforme (100%)' : 'Não Conforme (0%)';

          detailedRows.push({
            'Mês de Referência': selectedMonth,
            'Data da Auditoria': formatDate(audit.date),
            'Área Auditada': area?.name || 'Desconhecida',
            'Departamento': area?.department || '-',
            'Auditor': audit.auditor || 'Não especificado',
            'Senso / Pilar': getPillarLabel(q.pillar),
            'Item / Pergunta Avaliada': q.text,
            'Resposta': answer,
            'Resultado / Valor': itemValue,
            'Pontuação da Área (%)': `${audit.percentage}%`,
            'Observações': audit.comments || ''
          });
        });
      }
    });

    const wb = XLSX.utils.book_new();

    const wsDetailed = XLSX.utils.json_to_sheet(detailedRows);
    XLSX.utils.book_append_sheet(wb, wsDetailed, 'Itens Avaliados');

    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumo das Auditorias');

    const sanitizeMonth = selectedMonth.replace(/[^a-zA-Z0-9]/g, '_');
    XLSX.writeFile(wb, `Relatorio_5S_${sanitizeMonth}.xlsx`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:border-none print:w-full print:rounded-none">
        
        {/* Header bar (Hidden when printing) */}
        <div className="p-5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-xl">
              <span className="material-symbols-outlined text-white text-xl">description</span>
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Relatório Mensal de Auditorias 5S</h2>
              <p className="text-xs text-slate-400">Emissão de relatório detalhado por mês com itens e valores</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Month Filter Selector */}
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <span className="text-xs font-bold text-slate-300">Mês:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-xs font-black text-white focus:outline-none cursor-pointer"
              >
                <option value="Todos" className="bg-slate-900 text-white">Todos os Meses</option>
                {availableMonths.map(m => (
                  <option key={m} value={m} className="bg-slate-900 text-white">{m}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleDownloadExcel}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
              title="Baixar planilha do relatório mensal em Excel"
            >
              <span className="material-symbols-outlined text-base">table_chart</span>
              Baixar Excel (.xlsx)
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
              title="Fechar"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* Printable Content Area */}
        <div ref={printRef} className="p-8 overflow-y-auto flex-1 space-y-8 bg-slate-50 print:bg-white print:p-0 print:overflow-visible">
          
          {/* Report Header */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:border-b-2 print:border-black print:rounded-none print:shadow-none print:p-0 print:pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-black text-white text-xs font-black rounded-md">5S</span>
                <h1 className="text-lg font-black text-slate-900 tracking-tight">RELATÓRIO MENSAL DE AUDITORIAS DE EXCELÊNCIA</h1>
              </div>
              <p className="text-xs font-bold text-slate-500 mt-1">
                Período de Referência: <span className="text-blue-600 uppercase font-extrabold">{selectedMonth}</span>
              </p>
            </div>
            <div className="text-right text-xs text-slate-500 space-y-0.5">
              <p><span className="font-bold">Total de Auditorias:</span> {filteredAudits.length}</p>
              <p><span className="font-bold">Data de Emissão:</span> {new Date().toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          {filteredAudits.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-3">
              <span className="material-symbols-outlined text-4xl text-slate-300">find_in_page</span>
              <h3 className="text-sm font-bold text-slate-700">Nenhuma auditoria encontrada</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Não existem registros de auditoria 5S concluídas para o período de <span className="font-bold">{selectedMonth}</span>.
              </p>
            </div>
          ) : (
            filteredAudits.map((audit) => {
              const area = areas.find(a => a.id === audit.areaId);
              const template = getTemplateForArea(area?.id || '', area?.department || '');
              
              return (
                <div key={audit.id} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden break-inside-avoid print:shadow-none print:border-slate-300 print:mb-8">
                  
                  {/* Audit Card Summary Header */}
                  <div className="p-5 bg-slate-900 text-white flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-blue-400">Área Auditada</span>
                      <h3 className="text-base font-black">{area?.name || 'Área Desconhecida'}</h3>
                      <p className="text-xs text-slate-300 mt-0.5">Departamento: <span className="font-semibold text-slate-100">{area?.department || '-'}</span></p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Data</span>
                        <span className="font-bold text-white">{formatDate(audit.date)}</span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Auditor</span>
                        <span className="font-bold text-white">{audit.auditor || 'Não especificado'}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Pontuação Final</span>
                        {audit.isJustified || audit.status === 'Justificada' ? (
                          <span className="text-xs font-black px-2.5 py-0.5 rounded bg-amber-500 text-white">
                            Dispensada (N/A)
                          </span>
                        ) : (
                          <span className={`text-base font-black px-2.5 py-0.5 rounded ${
                            audit.percentage >= 80 ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                          }`}>
                            {audit.percentage}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {audit.isJustified || audit.status === 'Justificada' ? (
                    <div className="p-5 bg-amber-50 border-b border-amber-200 text-amber-900 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-800">
                        <span className="material-symbols-outlined text-base">verified</span>
                        Auditoria Não Realizada com Justificativa Operacional Aprovada
                      </div>
                      <p className="text-xs font-medium pl-6">
                        "{audit.justificationReason || audit.comments.replace(/^\[Justificativa de Não Realização\]:\s*/, '')}"
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Pillars Score Summary */}
                      <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                        <div className="p-2 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">1S - Seiri</span>
                          <span className="text-sm font-black text-slate-800">{audit.scores.seiri}/10 pts</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">2S - Seiton</span>
                          <span className="text-sm font-black text-slate-800">{audit.scores.seiton}/10 pts</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">3S - Seiso</span>
                          <span className="text-sm font-black text-slate-800">{audit.scores.seiso}/10 pts</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">4S - Seiketsu</span>
                          <span className="text-sm font-black text-slate-800">{audit.scores.seiketsu}/10 pts</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">5S - Shitsuke</span>
                          <span className="text-sm font-black text-slate-800">{audit.scores.shitsuke}/10 pts</span>
                        </div>
                      </div>

                      {/* Detail Table of Items/Questions */}
                      <div className="p-5 space-y-4">
                        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base text-blue-600">checklist</span>
                          Detalhamento dos Itens Avaliados na Auditoria
                        </h4>

                        <div className="overflow-x-auto border border-slate-200 rounded-lg">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-100 text-slate-700 font-extrabold text-[10px] uppercase tracking-wider border-b border-slate-200">
                              <tr>
                                <th className="py-2.5 px-3">Item / Pergunta Avaliada</th>
                                <th className="py-2.5 px-3 w-36">Senso (Pilar)</th>
                                <th className="py-2.5 px-3 w-28 text-center">Resposta</th>
                                <th className="py-2.5 px-3 w-28 text-right">Valor / Peso</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium">
                              {template.questions.map((q, idx) => {
                                const answer = audit.answers?.[q.id] || 'Sim';
                                const isConform = answer === q.positiveAnswer;
                                const itemValue = isConform ? 'Conforme (100%)' : 'Não Conforme (0%)';

                                return (
                                  <tr key={q.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                                    <td className="py-2 px-3 text-slate-800">{q.text}</td>
                                    <td className="py-2 px-3 text-slate-500 text-[11px] font-bold">
                                      {getPillarLabel(q.pillar)}
                                    </td>
                                    <td className="py-2 px-3 text-center">
                                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                        isConform 
                                          ? 'bg-emerald-100 text-emerald-800' 
                                          : 'bg-rose-100 text-rose-800'
                                      }`}>
                                        {answer}
                                      </span>
                                    </td>
                                    <td className={`py-2 px-3 text-right font-bold ${
                                      isConform ? 'text-emerald-600' : 'text-rose-600'
                                    }`}>
                                      {itemValue}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        {audit.comments && (
                          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 mt-3">
                            <span className="font-extrabold uppercase text-[10px] text-amber-700 block mb-0.5">Observações e Apontamentos do Auditor:</span>
                            <p>{audit.comments}</p>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
