import React, { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import AdminSidebar from '../components/AdminSidebar';
import DashboardHeader from '../components/DashboardHeader';
import { 
    Users, TrendingUp, Activity, 
    BarChart3, AlertTriangle, ShieldCheck, Flame, Layers,
    BrainCircuit, Sparkles, Globe
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer, Cell, PieChart, Pie,
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

interface AnalyticsData {
  performance: {
      totalInterviews: number;
      averageScore: number;
      successRate: number;
      growthRate: number;
      consistencyIndex: number;
      peerPercentile: number;
      inProgressCount: number;
      completedCount: number;
  };
  skills: {
      skill: string;
      score: number;
      trend: 'Improving' | 'Stable' | 'Declining';
      stability: 'High' | 'Medium' | 'Low';
      insight: string;
  }[];
  patterns: {
      consistentStrength: string;
      recurringWeakness: string;
      fastestImproving: string;
      highestRisk: string;
  };
  trend: { date: string, score: number }[];
  history: {
      id: string;
      type: string;
      domain: string;
      difficulty: string;
      outcome: string;
      score: number;
      date: string;
  }[];
}

const PerformanceAnalyticsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const fetchAnalytics = async () => {
       try {
           const endpoint = isAdmin ? '/analytics/admin' : '/analytics/student';
           const res = await client.get(endpoint);
           setAnalyticsData(res.data);
       } catch (err) {
           console.error("Failed to fetch analytics", err);
       } finally {
           setLoading(false);
       }
    };
    fetchAnalytics();
  }, [isAdmin]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  if (loading) {
    return (
        <div className="flex bg-slate-950 min-h-screen">
            {isAdmin ? <AdminSidebar /> : <Sidebar />}
            <main className="flex-1 ml-72 p-8 lg:p-12">
                <div className="animate-pulse space-y-10">
                    <div className="h-20 bg-white/5 rounded-[2rem]" />
                    <div className="grid grid-cols-4 gap-6">
                        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white/5 rounded-[2rem]" />)}
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                        <div className="col-span-2 h-96 bg-white/5 rounded-[2.5rem]" />
                        <div className="h-96 bg-white/5 rounded-[2.5rem]" />
                    </div>
                </div>
            </main>
        </div>
    );
  }

  const renderAdminView = () => {
    const adminData = analyticsData as any;
    const stats = [
        { label: 'Total Entities', value: adminData?.totalStudents || 0, icon: <Users />, color: 'indigo' },
        { label: 'Total Traces', value: adminData?.totalInterviews || 0, icon: <Activity />, color: 'emerald' },
        { label: 'Mean Resonance', value: `${Math.round(adminData?.averageScore || 0)}%`, icon: <BrainCircuit />, color: 'purple' },
        { label: 'System Growth', value: '+12.5%', icon: <TrendingUp />, color: 'blue' }
    ];

    const chartData = [
        { name: 'DSA', value: 400 },
        { name: 'System Design', value: 300 },
        { name: 'Behavioral', value: 300 },
        { name: 'Core CS', value: 200 },
    ];

    return (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-10">
            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <motion.div key={i} variants={itemVariants} className="glass-panel p-6 rounded-[2rem] border border-white/5 group hover:bg-white/[0.08] transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                                {stat.icon}
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{stat.value}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Trend Chart */}
                <motion.div variants={itemVariants} className="lg:col-span-2 glass-panel p-8 rounded-[2.5rem] border border-white/5">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight uppercase">Resonance Distribution</h3>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aggregate performance trends across all neural nodes</p>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        {isMounted && (
                          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                              <AreaChart data={analyticsData?.trend || []}>
                                  <defs>
                                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                      </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                  <XAxis dataKey="date" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                                  <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                                  <Tooltip 
                                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '1rem', fontSize: '12px' }}
                                      itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                  />
                                  <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
                              </AreaChart>
                          </ResponsiveContainer>
                        )}
                    </div>
                </motion.div>

                {/* Pie Chart / Sector Analysis */}
                <motion.div variants={itemVariants} className="glass-panel p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-black text-white tracking-tight uppercase mb-8">Sector Density</h3>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        {isMounted && (
                          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                              <PieChart>
                                  <Pie
                                      data={chartData}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={60}
                                      outerRadius={100}
                                      paddingAngle={5}
                                      dataKey="value"
                                  >
                                      {chartData.map((_, index) => (
                                          <Cell key={`cell-${index}`} fill={[ '#6366f1', '#a855f7', '#ec4899', '#f43f5e' ][index % 4]} />
                                      ))}
                                  </Pie>
                                  <Tooltip />
                              </PieChart>
                          </ResponsiveContainer>
                        )}
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                        {chartData.map((d, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${['bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-rose-500'][i]}`} />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{d.name}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Neural Observations Panel */}
            <motion.div variants={itemVariants} className="glass-panel p-10 rounded-[3rem] border border-white/5 bg-gradient-to-br from-indigo-500/[0.03] to-transparent relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] -mr-48 -mt-48" />
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400">
                        <Sparkles size={28} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-white tracking-tight uppercase">Neural Observations</h3>
                        <p className="text-[10px] font-black text-indigo-400/60 uppercase tracking-widest">AI generated system intelligence reports</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                        "Frontend Intern performance clusters show 12% improvement in React proficiency.",
                        "Backend bottlenecks detected in REST API design scenarios among 40% of users.",
                        "Average communication clarity has reached record peaks in Full Stack assessments.",
                        "Anomaly detected: 15% increase in high-latency responses during Android sessions."
                    ].map((insight, i) => (
                        <div key={i} className="flex gap-4 p-5 bg-white/5 rounded-[2rem] border border-white/5 hover:bg-white/[0.08] transition-all">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                                <Activity size={18} />
                            </div>
                            <p className="text-sm font-medium text-slate-300 leading-relaxed">{insight}</p>
                        </div>
                    ))}
                </div>
            </motion.div>
        </motion.div>
    );
  };

  const renderStudentView = () => {
    const data = analyticsData!;
    
    const radarData = data.skills; // Backend already returns { subject, score, fullMark }

    // Mock Heatmap Data (Topics across weeks)
    const heatMapData = [
        { topic: 'Frontend Intern', mon: 80, tue: 90, wed: 85, thu: 95, fri: 88, sat: 92, sun: 90 },
        { topic: 'Backend Intern', mon: 60, tue: 65, wed: 70, thu: 75, fri: 72, sat: 80, sun: 85 },
        { topic: 'Full Stack Dev', mon: 40, tue: 45, wed: 50, thu: 55, fri: 60, sat: 65, sun: 70 },
        { topic: 'Android Dev', mon: 30, tue: 35, wed: 40, thu: 45, fri: 50, sat: 55, sun: 60 },
        { topic: 'HR Behavioral', mon: 90, tue: 92, wed: 95, thu: 94, fri: 96, sat: 98, sun: 95 },
    ];

    return (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-10">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Success Index" value={`${data.performance.successRate}%`} icon={<ShieldCheck />} color="emerald" subtext="Clear Verdict Ratio" />
                <StatCard label="Readiness Flux" value={`${data.performance.growthRate}%`} icon={<TrendingUp />} color="indigo" subtext="Growth Velocity" />
                <StatCard label="Peer Ranking" value={`${data.performance.peerPercentile}%`} icon={<Users />} color="purple" subtext="Top Percentile" />
                <StatCard label="Stability" value={data.performance.consistencyIndex.toString()} icon={<Activity />} color="blue" subtext="Performance Consistency" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Radar Skill Map */}
                <motion.div variants={itemVariants} className="glass-panel p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-black text-white tracking-tight uppercase mb-8">Skill Blueprint</h3>
                    <div className="h-[350px] w-full flex items-center justify-center">
                        {isMounted && (
                          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                  <PolarGrid stroke="#ffffff10" />
                                  <PolarAngleAxis dataKey="subject" stroke="#ffffff40" fontSize={10} />
                                  <PolarRadiusAxis stroke="#ffffff10" fontSize={10} />
                                  <Radar name="Capabilities" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '1rem' }} />
                              </RadarChart>
                          </ResponsiveContainer>
                        )}
                    </div>
                </motion.div>

                {/* Topic Mastery Heatmap */}
                <motion.div variants={itemVariants} className="lg:col-span-2 glass-panel p-8 rounded-[2.5rem] border border-white/5">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight uppercase">Topic Mastery Heatmap</h3>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mastery resonance across key technical domains</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="grid grid-cols-8 gap-2 mb-2">
                            <div className="col-span-1" />
                            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(day => (
                                <div key={day} className="text-center text-[10px] font-black text-slate-700 uppercase">{day}</div>
                            ))}
                        </div>
                        {heatMapData.map((row, i) => (
                            <div key={i} className="grid grid-cols-8 gap-2 items-center">
                                <div className="col-span-1 text-[10px] font-black text-slate-500 uppercase tracking-widest truncate">{row.topic}</div>
                                {[row.mon, row.tue, row.wed, row.thu, row.fri, row.sat, row.sun].map((val, j) => (
                                    <div 
                                        key={j} 
                                        className={`aspect-square rounded-lg border border-white/5 transition-all hover:scale-110 cursor-pointer`}
                                        style={{ 
                                            backgroundColor: `rgba(99, 102, 241, ${val / 100})`,
                                            boxShadow: val > 80 ? '0 0 15px rgba(99, 102, 241, 0.3)' : 'none'
                                        }}
                                        title={`${row.topic}: ${val}%`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* AI Pattern Recognition */}
            <motion.div variants={itemVariants} className="glass-panel p-10 rounded-[3rem] border border-white/5 bg-gradient-to-br from-indigo-500/[0.03] to-transparent relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] -mr-48 -mt-48" />
                <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 shadow-2xl shadow-indigo-500/20">
                            <Sparkles size={28} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-white tracking-tight uppercase">Cognitive Insights</h3>
                            <p className="text-[10px] font-black text-indigo-400/60 uppercase tracking-widest">Neural pattern recognition analysis</p>
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <InsightCard label="Primary Strength" value={data.patterns.consistentStrength} icon={<ShieldCheck />} color="emerald" />
                    <InsightCard label="Adaptive Weakness" value={data.patterns.recurringWeakness} icon={<AlertTriangle />} color="rose" />
                    <InsightCard label="Growth Burst" value={data.patterns.fastestImproving} icon={<Flame />} color="orange" />
                    <InsightCard label="Critical Risk" value={data.patterns.highestRisk} icon={<Layers />} color="indigo" />
                </div>
                
                <div className="mt-10 p-6 bg-white/5 rounded-[2rem] border border-white/5">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <BrainCircuit size={14} className="text-indigo-400" /> AI Neural Conclusion
                    </p>
                    <p className="text-sm font-medium text-slate-300 leading-relaxed italic">
                        "Your neural pathway in <span className="text-indigo-400 font-bold">{data.patterns.fastestImproving}</span> is expanding rapidly. However, we've detected recurring decay in <span className="text-rose-400 font-bold">{data.patterns.recurringWeakness}</span>. Prioritize secondary reinforcement cycles to maintain peak resonance."
                    </p>
                </div>
            </motion.div>
        </motion.div>
    );
  };

  return (
    <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30">
      {isAdmin ? <AdminSidebar /> : <Sidebar />}

      <main className={`flex-1 ${isAdmin ? 'ml-72' : 'ml-64'} p-8 lg:p-12 overflow-y-auto`}>
        <DashboardHeader />

        <div className="max-w-[1600px] mx-auto space-y-10">
            {/* Header Area */}
            <div className="flex justify-between items-end">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                            <BarChart3 className="text-white" size={20} />
                        </div>
                        <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Nexus Analytics</h2>
                    </div>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">Neural performance and system resonance telemetry</p>
                </div>
                <div className="flex gap-4">
                    <button className="p-4 bg-white/5 text-slate-400 rounded-2xl hover:text-white transition-all border border-white/5"><Globe size={20} /></button>
                    <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-indigo-600/20">Export Telemetry</button>
                </div>
            </div>

            {!analyticsData ? (
                <div className="h-96 glass-panel rounded-[3rem] flex flex-col items-center justify-center border border-white/5">
                    <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center text-slate-700 mb-6">
                        <AlertTriangle size={40} />
                    </div>
                    <p className="text-lg font-black text-white uppercase tracking-tighter">No Active Telemetry</p>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Initialize a neural trace to generate performance data</p>
                </div>
            ) : (
                isAdmin ? renderAdminView() : renderStudentView()
            )}
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, icon, subtext }: any) => (
    <motion.div variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="glass-panel p-6 rounded-[2rem] border border-white/5 group hover:bg-white/[0.08] transition-all">
        <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform shadow-2xl shadow-indigo-500/10">
                {icon}
            </div>
        </div>
        <div>
            <p className="text-3xl font-black text-white tracking-tighter mb-1">{value}</p>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{label}</p>
            <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{subtext}</p>
        </div>
    </motion.div>
);

const InsightCard = ({ label, value, icon }: any) => (
    <div className="p-6 bg-white/5 rounded-[2.5rem] border border-white/5 group hover:bg-white/[0.08] transition-all">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            {icon}
        </div>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-lg font-black text-white tracking-tight truncate">{value}</p>
    </div>
);

export default PerformanceAnalyticsPage;
