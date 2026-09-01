import React from 'react';

interface RadarChart5SProps {
  scores: {
    seiri: number;
    seiton: number;
    seiso: number;
    seiketsu: number;
    shitsuke: number;
  };
}

export default function RadarChart5S({ scores }: RadarChart5SProps) {
  const width = 360;
  const height = 320;
  const cx = width / 2;
  const cy = height / 2 - 10;
  const rMax = 90; // maximum radius

  const pillars = [
    { key: 'seiri', label: '1S - SEIRI', desc: 'Utilização' },
    { key: 'seiton', label: '2S - SEITON', desc: 'Organização' },
    { key: 'seiso', label: '3S - SEISO', desc: 'Limpeza' },
    { key: 'seiketsu', label: '4S - SEIKETSU', desc: 'Padronização' },
    { key: 'shitsuke', label: '5S - SHITSUKE', desc: 'Disciplina' },
  ];

  // Calculate angles (in radians) for a 5-star polygon
  // Start from the top: -Math.PI / 2
  const getCoordinates = (index: number, radius: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    return { x, y };
  };

  // Concentric ring levels: 2, 4, 6, 8, 10 (corresponding to points)
  const levels = [2, 4, 6, 8, 10];

  // Generate path string for a given score level across all 5 dimensions
  const getGridPolygonPath = (levelValue: number) => {
    const points = pillars.map((_, i) => {
      const radius = (levelValue / 10) * rMax;
      const { x, y } = getCoordinates(i, radius);
      return `${x},${y}`;
    });
    return points.join(' ');
  };

  // Generate path for the actual scores
  const getScorePolygonPath = () => {
    const points = pillars.map((p, i) => {
      const val = scores[p.key as keyof typeof scores] || 0;
      const radius = (val / 10) * rMax;
      const { x, y } = getCoordinates(i, radius);
      return `${x},${y}`;
    });
    return points.join(' ');
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-white rounded-lg">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto max-w-full">
        <defs>
          <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1e40af" stopOpacity="0.1" />
          </radialGradient>
        </defs>

        {/* Concentric grid lines (Pentagons) */}
        {levels.map((level, i) => (
          <polygon
            key={i}
            points={getGridPolygonPath(level)}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray={level === 10 ? 'none' : '4,4'}
          />
        ))}

        {/* Level indicators numbers (along Seiri axis) */}
        {levels.map((level, i) => {
          const { x, y } = getCoordinates(0, (level / 10) * rMax);
          return (
            <text
              key={i}
              x={x + 6}
              y={y + 4}
              fontSize="10"
              fontFamily="monospace"
              fill="#94a3b8"
              className="select-none font-medium"
            >
              {level * 10}%
            </text>
          );
        })}

        {/* Radial axes from center to vertices */}
        {pillars.map((_, i) => {
          const { x, y } = getCoordinates(i, rMax);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          );
        })}

        {/* Data area (score polygon) */}
        <polygon
          points={getScorePolygonPath()}
          fill="url(#radar-glow)"
          stroke="#3b82f6"
          strokeWidth="2.5"
          className="transition-all duration-500 ease-in-out"
        />

        {/* Interactive dots representing scores */}
        {pillars.map((p, i) => {
          const val = scores[p.key as keyof typeof scores] || 0;
          const radius = (val / 10) * rMax;
          const { x, y } = getCoordinates(i, radius);
          return (
            <g key={i} className="group cursor-pointer">
              <circle
                cx={x}
                cy={y}
                r="5"
                fill="#3b82f6"
                stroke="#ffffff"
                strokeWidth="2"
                className="transition-all duration-300 transform group-hover:scale-150 shadow-md"
              />
              <circle
                cx={x}
                cy={y}
                r="10"
                fill="#3b82f6"
                fillOpacity="0"
                className="group-hover:fill-opacity-10 transition-all duration-300"
              />
            </g>
          );
        })}

        {/* Labels around the radar chart */}
        {pillars.map((p, i) => {
          // Push labels slightly further out than rMax for readability
          const { x, y } = getCoordinates(i, rMax + 24);
          
          // Align labels correctly depending on their quadrant
          let textAnchor = 'middle';
          if (x < cx - 10) textAnchor = 'end';
          if (x > cx + 10) textAnchor = 'start';

          // Vertical alignment adjustments
          let dy = '0.35em';
          if (y < cy - rMax + 10) dy = '-0.5em';
          if (y > cy + rMax - 10) dy = '1.2em';

          return (
            <g key={i}>
              <text
                x={x}
                y={y}
                textAnchor={textAnchor}
                dy={dy}
                fontSize="12"
                fontWeight="700"
                fill="#0f172a"
                className="select-none font-sans tracking-wide"
              >
                {p.label}
              </text>
              <text
                x={x}
                y={y}
                textAnchor={textAnchor}
                dy={parseInt(dy) ? `${parseFloat(dy) + 1.1}em` : '1.5em'}
                fontSize="10"
                fill="#64748b"
                className="select-none font-sans font-medium"
              >
                {p.desc}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
