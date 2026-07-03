import { useState, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { ChevronDown, TrendingUp } from 'lucide-react';

const data = [
  { name: 'Jan', score: 65 },
  { name: 'Feb', score: 58 },
  { name: 'Mar', score: 72 },
  { name: 'Apr', score: 85 },
  { name: 'May', score: 78 },
  { name: 'Jun', score: 92 },
  { name: 'Jul', score: 88 },
];

const StatChart = () => {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    return (
        <div className="glass-card p-6 h-full flex flex-col group">
            <div className="flex justify-between items-start mb-8">
                <div>
                   <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-white text-lg tracking-tight">Performance Trend</h3>
                      <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <TrendingUp size={10} />
                          <span className="text-[10px] font-black">+12.4%</span>
                      </div>
                   </div>
                   <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">Rolling average of last 10 sessions</p>
                </div>
                <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 bg-white/5 px-3 py-2 rounded-xl border border-white/10 hover:bg-white/10 hover:text-white transition-all">
                    Last 6 Months <ChevronDown size={12} />
                </button>
            </div>

            <div className="flex-1 w-full min-h-[220px]">
                {isMounted && (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                            <XAxis 
                              dataKey="name" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                              dy={10}
                            />
                            <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#0f172a', 
                                border: '1px solid rgba(255,255,255,0.1)', 
                                borderRadius: '12px',
                                boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)'
                              }}
                              itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                              cursor={{ stroke: 'rgba(99, 102, 241, 0.2)', strokeWidth: 2 }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="score" 
                              stroke="#6366f1" 
                              strokeWidth={3}
                              fillOpacity={1} 
                              fill="url(#colorScore)" 
                              animationDuration={2000}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default StatChart;

