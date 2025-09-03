'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';

interface AnalyticsGraphProps {
  data: {
    month: string;
    spent: number;
  }[];
  totalSpent: number;
  changePercent: number;
}

export default function AnalyticsGraph({ data, totalSpent, changePercent }: AnalyticsGraphProps) {
  const maxSpent = Math.max(...data.map(d => d.spent));
  const minSpent = Math.min(...data.map(d => d.spent));
  const range = maxSpent - minSpent;
  const isPositive = changePercent >= 0;

  // Generate SVG path for line chart
  const width = 200;
  const height = 80;
  const padding = 10;
  const chartWidth = width - (padding * 2);
  const chartHeight = height - (padding * 2);

  const points = data.map((item, index) => {
    const x = padding + (index / (data.length - 1)) * chartWidth;
    const y = padding + ((maxSpent - item.spent) / range) * chartHeight;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="financial-card p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-black">Spending</h3>
          <p className="text-sm text-black/60">6 months</p>
        </div>
        <div className="text-right">
          <div className="flex items-center space-x-1">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-red-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className="text-sm font-semibold text-red-500">
              {isPositive ? '+' : ''}{changePercent.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Total Spent */}
      <div className="mb-4">
        <p className="text-2xl font-bold text-black">
          ${totalSpent.toLocaleString()}
        </p>
      </div>

      {/* Line Chart */}
      <div className="relative">
        <svg width={width} height={height} className="w-full">
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="40" height="20" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 20" fill="none" stroke="#E5E7EB" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Line */}
          <polyline
            fill="none"
            stroke="#E60023"
            strokeWidth="2"
            points={points}
            className="drop-shadow-sm"
          />
          
          {/* Data points */}
          {data.map((item, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = padding + ((maxSpent - item.spent) / range) * chartHeight;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="3"
                fill="#E60023"
                className="hover:r-4 transition-all duration-200"
              />
            );
          })}
        </svg>
        
        {/* Month labels */}
        <div className="flex justify-between mt-2 text-xs text-black/60">
          {data.map((item, index) => (
            <span key={index}>{item.month}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
