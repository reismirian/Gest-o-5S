import React, { useState } from 'react';

interface BarChart5SProps {
  scores: {
    seiri: number;  // average percentage (0 - 100)
    seiton: number;
    seiso: number;
    seiketsu: number;
    shitsuke: number;
  };
}

export default function BarChart5S({ scores }: BarChart5SProps) {
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  const pillars = [
    { key: 'seiri', prefix: '1S', label: 'Seiri', meaning: 'Utilização', value: Math.round(scores.seiri), color: 'bg-[#3b82f6]' },
    { key: 'seiton', prefix: '2S', label: 'Seiton', meaning: 'Organização', value: Math.round(scores.seiton), color: 'bg-[#3b82f6]' },
    { key: 'seiso', prefix: '3S', label: 'Seiso', meaning: 'Limpeza', value: Math.round(scores.seiso), color: 'bg-[#10b981]' }, // Emerald green in the design
    { key: 'seiketsu', prefix: '4S', label: 'Seiketsu', meaning: 'Padronização', value: Math.round(scores.seiketsu), color: 'bg-[#3b82f6]' },
    { key: 'shitsuke', prefix: '5S', label: 'Shitsuke', meaning: 'Disciplina', value: Math.round(scores.shitsuke), color: 'bg-[#3b82f6]' },
  ];

  return (
    <div className="w-full bg-white p-6 rounded-xl border border-[#e2e8f0] relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h3 className="font-sans font-semibold text-lg text-[#0f172a]">Desempenho por Pilar (5S)</h3>
          <p className="text-xs text-[#64748b] mt-0.5">Pontuação média de conformidade global por senso</p>
        </div>
        <div className="flex gap-3">
          <span className="flex items-center gap-1.5 text-xs text-[#64748b]">
            <span className="w-2.5 h-2.5 bg-[#3b82f6] rounded-full inline-block"></span>
            Geral
          </span>
          <span className="flex items-center gap-1.5 text-xs text-[#64748b]">
            <span className="w-2.5 h-2.5 bg-[#10b981] rounded-full inline-block"></span>
            Destaque (Limpeza)
          </span>
        </div>
      </div>

      {/* Bar graph area */}
      <div className="flex items-end justify-between min-h-[290px] pt-4 pb-2 px-1 sm:px-6 md:px-10 relative">
        {pillars.map((p) => {
          const isHovered = hoveredBar === p.key;
          return (
            <div
              key={p.key}
              className="flex flex-col items-center gap-2 w-16 sm:w-20 md:w-24 group relative text-center"
              onMouseEnter={() => setHoveredBar(p.key)}
              onMouseLeave={() => setHoveredBar(null)}
            >
              {/* Tooltip on hover */}
              {isHovered && (
                <div className="absolute -top-14 z-20 bg-[#0f172a] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap transition-all duration-200 pointer-events-none">
                  <span className="block font-bold">{p.prefix} {p.label} ({p.meaning})</span>
                  <span className="text-[11px] text-slate-300">Conformidade: {p.value}%</span>
                </div>
              )}

              {/* Bar container */}
              <div className="relative w-full max-w-[50px] bg-[#f1f5f9] rounded-t-lg h-36 sm:h-40 flex flex-col justify-end overflow-hidden cursor-pointer border border-[#f1f5f9] hover:border-[#cbd5e1] transition-all">
                {/* Foreground bar */}
                <div
                  className={`${p.color} w-full rounded-t-sm transition-all duration-1000 ease-out origin-bottom`}
                  style={{ height: `${p.value}%` }}
                ></div>
              </div>

              {/* Pillar percentage value */}
              <span className="text-xs sm:text-sm font-bold text-[#0f172a] font-mono select-none">
                {p.value}%
              </span>

              {/* Pillar code label with Japanese & Portuguese */}
              <div className="flex flex-col items-center select-none leading-tight">
                <span className="text-[11px] sm:text-xs font-black text-slate-800 uppercase tracking-tight">
                  {p.prefix} {p.label}
                </span>
                <span className="text-[10px] sm:text-[11px] font-semibold text-blue-700 mt-0.5 truncate max-w-full">
                  {p.meaning}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

