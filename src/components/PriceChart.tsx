'use client';

import { PricePoint } from '@/data/types';
import { formatTRY } from '@/lib/catalog';

interface PriceChartProps {
  history: PricePoint[];
  marketAvgPrice: number;
}

export function PriceChart({ history, marketAvgPrice }: PriceChartProps) {
  if (!history || history.length < 2) return null;

  const prices = history.map((p) => p.minPrice);
  const allVals = [...prices, marketAvgPrice];
  const minVal = Math.min(...allVals) * 0.96;
  const maxVal = Math.max(...allVals) * 1.03;
  const range = Math.max(maxVal - minVal, 1);

  const width = 560;
  const height = 180;
  const padX = 24;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const getX = (idx: number) => padX + (idx / (history.length - 1)) * innerW;
  const getY = (val: number) => padY + innerH - ((val - minVal) / range) * innerH;

  const linePoints = history.map((pt, idx) => `${getX(idx)},${getY(pt.minPrice)}`).join(' ');
  const areaPoints = `${padX},${padY + innerH} ${linePoints} ${padX + innerW},${padY + innerH}`;
  const avgY = getY(marketAvgPrice);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-white">30 Günlük En Düşük Fiyat Geçmişi</h3>
          <p className="text-xs text-slate-400">
            Piyasa ortalaması: <span className="text-amber-400 font-semibold tabular-nums">{formatTRY(marketAvgPrice)}</span>
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
          Düşüş Trendinde
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="fpAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Market Avg Line */}
        <line
          x1={padX}
          y1={avgY}
          x2={width - padX}
          y2={avgY}
          stroke="#f59e0b"
          strokeWidth="1.25"
          strokeDasharray="5 5"
          opacity="0.7"
        />

        {/* Area */}
        <polygon points={areaPoints} fill="url(#fpAreaGrad)" />

        {/* Line */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />

        {/* Points */}
        {history.map((pt, idx) => {
          const x = getX(idx);
          const y = getY(pt.minPrice);
          const isLast = idx === history.length - 1;
          return (
            <g key={pt.date}>
              <circle
                cx={x}
                cy={y}
                r={isLast ? 5.5 : 3.5}
                fill={isLast ? '#34d399' : '#0f172a'}
                stroke="#10b981"
                strokeWidth="2"
              />
              <text
                x={x}
                y={height - 2}
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                {pt.date}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
        <span>30 gün önce: <strong className="text-slate-200 tabular-nums">{formatTRY(history[0].minPrice)}</strong></span>
        <span>Bugün en ucuz: <strong className="text-emerald-400 tabular-nums">{formatTRY(history[history.length - 1].minPrice)}</strong></span>
      </div>
    </div>
  );
}
