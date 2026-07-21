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
    { key: 'seiri', label: 'Seiri', fullLabel: 'Utilização', value: Math.round(scores.seiri), color: 'bg-[#3b82f6]' },
    { key: 'seiton', label: 'Seiton', fullLabel: 'Arrumação', value: Math.round(scores.seiton), color: 'bg-[#3b82f6]' },
    { key: 'seiso', label: 'Seiso', fullLabel: 'Limpeza', value: Math.round(scores.seiso), color: 'bg-[#10b981]' }, // Emerald green in the design
    { key: 'seiketsu', label: 'Seiketsu', fullLabel: 'Padronização', value: Math.round(scores.seiketsu), color: 'bg-[#3b82f6]' },
    { key: 'shitsuke', label: 'Shitsuke', fullLabel: 'Disciplina', value: Math.round(scores.shitsuke), color: 'bg-[#3b82f6]' },
  ];

  return (
    <div className="w-full bg-white p-6 rounded-xl border border-[#e2e8f0] relative">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="font-sans font-semibold text-lg text-[#0f172a]">Desempenho por Pilar (5S)</h3>
          <p className="text-xs text-[#64748b] mt-0.5">Pontuação média de conformidade global</p>
        </div>
        <div className="flex gap-2">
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
      <div className="flex items-end justify-between h-60 px-2 sm:px-6 md:px-12 relative">
        {pillars.map((p) => {
          const isHovered = hoveredBar === p.key;
          return (
            <div
              key={p.key}
              className="flex flex-col items-center gap-3 w-12 sm:w-16 group relative"
              onMouseEnter={() => setHoveredBar(p.key)}
              onMouseLeave={() => setHoveredBar(null)}
            >
              {/* Tooltip on hover */}
              {isHovered && (
                <div className="absolute -top-12 z-20 bg-[#0f172a] text-white text-xs font-semibold px-2.5 py-1.5 rounded shadow-lg whitespace-nowrap transition-all duration-200">
                  <span className="block font-bold">{p.fullLabel}</span>
                  <span>Média: {p.value}%</span>
                </div>
              )}

              {/* Bar container */}
              <div className="relative w-full bg-[#f1f5f9] rounded-t-lg h-44 flex flex-col justify-end overflow-hidden cursor-pointer border border-[#f1f5f9] hover:border-[#cbd5e1] transition-all">
                {/* Foreground bar */}
                <div
                  className={`${p.color} w-full rounded-t-sm transition-all duration-1000 ease-out origin-bottom`}
                  style={{ height: `${p.value}%` }}
                ></div>
              </div>

              {/* Pillar code label */}
              <span className="text-[11px] font-bold text-[#64748b] uppercase tracking-wider mt-1 select-none">
                {p.label}
              </span>
              
              {/* Pillar percentage value */}
              <span className="text-sm font-semibold text-[#0f172a] font-mono select-none">
                {p.value}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
