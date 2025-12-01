import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Candle } from '../types';
import { COLORS } from '../constants';
import { BrainCircuit } from 'lucide-react';

interface MarketChartProps {
  data: Candle[];
  symbol: string;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  analysisResult: string | null;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 p-2 rounded shadow-lg text-xs font-mono">
        <p className="text-gray-400">{label}</p>
        <p className="text-yellow-500">Price: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const MarketChart: React.FC<MarketChartProps> = ({ data, symbol, onAnalyze, isAnalyzing, analysisResult }) => {
  return (
    <div className="flex flex-col h-full bg-[#161a1e] border-b" style={{ borderColor: COLORS.border }}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div className="flex gap-4">
            <span className="text-sm font-semibold text-gray-300">Price Chart</span>
            <div className="flex gap-2 text-xs text-gray-500">
                <span className="cursor-pointer hover:text-yellow-400">15m</span>
                <span className="cursor-pointer text-yellow-400 font-bold">1H</span>
                <span className="cursor-pointer hover:text-yellow-400">4H</span>
                <span className="cursor-pointer hover:text-yellow-400">1D</span>
            </div>
        </div>
        <button 
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 rounded transition-all disabled:opacity-50"
        >
          <BrainCircuit size={14} />
          {isAnalyzing ? 'Analyzing...' : 'AI Insight'}
        </button>
      </div>

      <div className="flex-1 w-full min-h-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.2}/>
                <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2b3139" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#848e9c" 
              tick={{fontSize: 10}} 
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />
            <YAxis 
              domain={['auto', 'auto']} 
              orientation="right" 
              stroke="#848e9c" 
              tick={{fontSize: 10}} 
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => val.toFixed(0)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="close" 
              stroke={COLORS.primary} 
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
        
        {analysisResult && (
          <div className="absolute top-4 left-4 right-16 bg-gray-800/90 backdrop-blur border-l-4 border-indigo-500 p-3 rounded shadow-xl animate-in fade-in slide-in-from-top-2">
            <h4 className="text-indigo-400 text-xs font-bold mb-1 flex items-center gap-1">
              <BrainCircuit size={12}/> Gemini Technical Analysis
            </h4>
            <p className="text-xs text-gray-200 leading-relaxed">{analysisResult}</p>
            <button 
               onClick={() => {}} // In a real app, close or minimize
               className="absolute top-1 right-2 text-gray-500 hover:text-white"
            >
              &times;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketChart;