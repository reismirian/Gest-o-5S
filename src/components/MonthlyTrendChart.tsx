import React, { useState } from 'react';
import { Audit } from '../types';

interface MonthlyTrendChartProps {
  audits: Audit[];
}

export default function MonthlyTrendChart({ audits }: MonthlyTrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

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

  const monthList = [
    { label: 'Jul/26', monthIndex: 6, year: 2026, name: 'Julho', target: 85, disregarded: false },
    { label: 'Ago/26', monthIndex: 7, year: 2026, name: 'Agosto', target: 85, disregarded: false },
    { label: 'Set/26', monthIndex: 8, year: 2026, name: 'Setembro', target: 85, disregarded: true },
    { label: 'Out/26', monthIndex: 9, year: 2026, name: 'Outubro', target: 85, disregarded: false },
    { label: 'Nov/26', monthIndex: 10, year: 2026, name: 'Novembro', target: 85, disregarded: false },
    { label: 'Dez/26', monthIndex: 11, year: 2026, name: 'Dezembro', target: 85, disregarded: false },
  ];

  const chartData = monthList.map(item => {
    if (item.disregarded) {
      return {
        ...item,
        avg: 0,
        count: 0
      };
    }

    const monthAudits = audits.filter(a => {
      const my = getMonthAndYearFromDateStr(a.date);
      return my && my.month === item.monthIndex && my.year === item.year;
    });

    const evaluatedAudits = monthAudits.filter(a => !a.isJustified && a.status !== 'Justificada');

    let avg = 0;
    if (evaluatedAudits.length > 0) {
      const sum = evaluatedAudits.reduce((acc, curr) => acc + curr.percentage, 0);
      avg = Math.round(sum / evaluatedAudits.length);
    }

    return {
      ...item,
      avg,
      count: evaluatedAudits.length
    };
  });

  return (
    <div className="w-full bg-white p-6 rounded-xl border border-[#e2e8f0] relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-sans font-semibold text-lg text-[#0f172a]">Evolução de Conformidade Mensal</h3>
          <p className="text-xs text-[#64748b] mt-0.5">Histórico e metas de conformidade 5S (Julho/2026 em diante)</p>
        </div>
        <div className="flex gap-3">
          <span className="flex items-center gap-1.5 text-xs text-[#64748b]">
            <span className="w-2.5 h-2.5 bg-black rounded-full inline-block"></span>
            Realizado
          </span>
          <span className="flex items-center gap-1.5 text-xs text-[#64748b]">
            <span className="w-2.5 h-1 border-t-2 border-dashed border-[#94a3b8] inline-block"></span>
            Meta de Excelência (85%)
          </span>
        </div>
      </div>

      {/* Grid container of bars */}
      <div className="flex items-end justify-between h-48 px-2 sm:px-6 relative border-b border-[#e2e8f0] pb-2">
        {chartData.map((d, idx) => {
          const isHovered = hoveredIndex === idx;
          const displayVal = d.avg > 0 ? d.avg : 0;
          const targetPercent = d.target;

          return (
            <div
              key={d.label}
              className="flex flex-col items-center gap-2 flex-1 group relative cursor-pointer"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Tooltip on hover */}
              {isHovered && (
                <div className="absolute -top-16 z-20 bg-[#0f172a] text-white text-[11px] font-semibold p-2 rounded shadow-lg whitespace-nowrap transition-all duration-200">
                  <span className="block font-bold text-center border-b border-white/20 pb-1 mb-1">{d.name}</span>
                  {d.disregarded ? (
                    <p className="text-amber-400 font-bold">Ciclo desconsiderado</p>
                  ) : (
                    <>
                      <p className="flex justify-between gap-4"><span>Realizado:</span> <span className="font-mono font-black">{d.avg > 0 ? `${d.avg}%` : 'Sem dados'}</span></p>
                      <p className="flex justify-between gap-4"><span>Meta:</span> <span className="font-mono text-[#cbd5e1]">{d.target}%</span></p>
                      <p className="text-[10px] text-[#94a3b8] mt-1">{d.count} auditoria(s) realizada(s)</p>
                    </>
                  )}
                </div>
              )}

              {/* Bar and Target overlay container */}
              <div className="relative w-12 sm:w-16 bg-[#f1f5f9] rounded-t-lg h-32 flex flex-col justify-end overflow-hidden border border-[#f1f5f9] hover:border-[#cbd5e1] transition-all">
                {/* Realized bar */}
                {d.avg > 0 ? (
                  <div
                    className="bg-black w-full rounded-t-sm transition-all duration-700 ease-out origin-bottom"
                    style={{ height: `${displayVal}%` }}
                  ></div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center p-1">
                    <span className="text-[9px] font-bold text-[#94a3b8] tracking-tight text-center uppercase rotate-12">
                      {d.disregarded ? 'Desconsiderado' : 'Pendente'}
                    </span>
                  </div>
                )}

                {/* Dotted Target Line inside each bar */}
                <div
                  className="absolute left-0 right-0 border-t-2 border-dashed border-[#94a3b8]/60 z-10"
                  style={{ bottom: `${targetPercent}%` }}
                  title={`Meta: ${targetPercent}%`}
                ></div>
              </div>

              {/* Month label */}
              <span className="text-[10px] font-bold text-[#475569] uppercase mt-1">
                {d.label}
              </span>

              {/* Percent text or placeholder */}
              <span className="text-[11px] font-black font-mono text-[#0f172a]">
                {d.avg > 0 ? `${d.avg}%` : '--'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
