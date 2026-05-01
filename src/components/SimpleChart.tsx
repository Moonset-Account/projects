import { formatCurrency } from '../data/mockData';

interface SimpleChartProps {
  data: { date: string; cost: number; count: number }[];
  type: 'line' | 'bar';
  yKey: 'cost' | 'count';
  label: string;
}

export default function SimpleChart({ data, type, yKey, label }: SimpleChartProps) {
  if (data.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
        暂无数据
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d[yKey]));
  const minValue = 0;
  const range = maxValue - minValue || 1;

  const chartHeight = 200;
  const chartWidth = 100;
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  const getY = (value: number) => {
    return padding.top + innerHeight - ((value - minValue) / range) * innerHeight;
  };

  const getX = (index: number) => {
    return padding.left + (index / (data.length - 1)) * innerWidth;
  };

  const points = data.map((d, i) => ({
    x: getX(i),
    y: getY(d[yKey]),
    value: d[yKey],
    date: d.date
  }));

  return (
    <div style={{ position: 'relative', width: '100%', height: '250px' }}>
      <svg 
        viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
        style={{ width: '100%', height: '100%' }}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding.top + innerHeight * (1 - ratio);
          const value = minValue + range * ratio;
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth="0.5"
                strokeDasharray="1,1"
              />
              <text
                x={padding.left - 5}
                y={y + 2}
                textAnchor="end"
                fontSize="3"
                fill="#6b7280"
              >
                {yKey === 'cost' ? formatCurrency(value) : value}
              </text>
            </g>
          );
        })}

        {points.map((p, i) => (
          <text
            key={`x-${i}`}
            x={p.x}
            y={chartHeight - padding.bottom + 12}
            textAnchor="middle"
            fontSize="3"
            fill="#6b7280"
          >
            {p.date}
          </text>
        ))}

        {type === 'line' && points.length > 1 && (
          <>
            <path
              d={`
                M ${points[0].x} ${padding.top + innerHeight}
                ${points.map(p => `L ${p.x} ${p.y}`).join(' ')}
                L ${points[points.length - 1].x} ${padding.top + innerHeight}
                Z
              `}
              fill="url(#lineGradient)"
            />
            <polyline
              points={points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {type === 'bar' && (
          <>
            {points.map((p, i) => {
              const barWidth = innerWidth / data.length * 0.6;
              const x = p.x - barWidth / 2;
              const height = padding.top + innerHeight - p.y;
              return (
                <rect
                  key={`bar-${i}`}
                  x={x}
                  y={p.y}
                  width={barWidth}
                  height={height}
                  fill="#3b82f6"
                  rx="1"
                />
              );
            })}
          </>
        )}

        {points.map((p, i) => (
          <circle
            key={`dot-${i}`}
            cx={p.x}
            cy={p.y}
            r="2"
            fill="#3b82f6"
            stroke="white"
            strokeWidth="1"
          />
        ))}
      </svg>

      <div style={{ 
        position: 'absolute', 
        top: '0', 
        right: '20px', 
        fontSize: '12px', 
        color: '#6b7280',
        fontWeight: 500
      }}>
        {label}
      </div>
    </div>
  );
}
