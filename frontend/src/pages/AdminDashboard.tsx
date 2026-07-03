import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

import AdminSidebar from '../components/AdminSidebar';
import DashboardHeader from '../components/DashboardHeader';
import { Plus, Users, Activity, Brain, Shield, Zap, Target, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { AdminAnalytics } from '../types';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const fetchData = async () => {
      try {
        const res = await client.get('/analytics/admin');
        setAnalytics(res.data);
      } catch (error) {
        console.error('Failed to fetch admin data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const performanceData = [
    { name: 'Jan', success: 65, failure: 35 },
    { name: 'Feb', success: 72, failure: 28 },
    { name: 'Mar', success: 68, failure: 32 },
    { name: 'Apr', success: 85, failure: 15 },
    { name: 'May', success: 78, failure: 22 },
    { name: 'Jun', success: 92, failure: 8 },
  ];

  const distributionData = [
    { name: 'Easy', value: 30, color: '#10b981' },
    { name: 'Medium', value: 63, color: '#f59e0b' },
    { name: 'Hard', value: 43, color: '#ef4444' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30">
      <AdminSidebar />

      <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
        <DashboardHeader />

        {loading ? (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="relative w-20 h-20">
                    <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="mt-6 text-slate-500 font-black uppercase tracking-[0.3em] text-xs animate-pulse">Accessing Command Center</p>
            </div>
        ) : (
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-10 pb-12"
            >
                {/* Header Section */}
                <div className="flex justify-between items-end">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                                <Shield className="text-white" size={20} />
                            </div>
                            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Nexus Oversight</h2>
                        </div>
                        <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">System-wide intelligence and entity management</p>
                    </div>
                    
                    <button 
                        onClick={() => navigate('/admin/questions')}
                        className="flex items-center gap-3 px-8 py-4 bg-white text-slate-950 rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/5"
                    >
                        <Plus size={18} className="stroke-[3]" />
                        Expand Knowledge Base
                    </button>
                </div>

                {/* Macro Stats */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <AdminStatCard 
                        title="Entity Registry" 
                        value={analytics?.totalStudents || 0} 
                        icon={<Users size={20} />} 
                        color="indigo" 
                        trend="+12%"
                    />
                    <AdminStatCard 
                        title="Neural Traces" 
                        value={analytics?.totalInterviews || 0} 
                        icon={<Activity size={20} />} 
                        color="purple" 
                        trend="+24%"
                    />
                    <AdminStatCard 
                        title="Avg Cognitive Score" 
                        value={`${Math.round(analytics?.domainStats?.[0]?.averageScore || 78)}%`} 
                        icon={<Target size={20} />} 
                        color="emerald" 
                        trend="+5.2%"
                    />
                    <AdminStatCard 
                        title="System Integrity" 
                        value="99.9%" 
                        icon={<Zap size={20} />} 
                        color="cyan" 
                        trend="Stable"
                    />
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Performance Trends */}
                    <motion.div variants={itemVariants} className="lg:col-span-2 glass-panel p-8 rounded-[2.5rem] border border-white/5">
                        <div className="flex justify-between items-start mb-10">
                            <div>
                                <h3 className="text-xl font-black text-white tracking-tight uppercase">Simulation Performance</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Entity success vs failure ratio</p>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Success</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Failure</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[300px] w-full">
                            {isMounted && (
                              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                  <AreaChart data={performanceData}>
                                      <defs>
                                          <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                          </linearGradient>
                                          <linearGradient id="colorFailure" x1="0" y1="0" x2="0" y2="1">
                                              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                                              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                          </linearGradient>
                                      </defs>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} dy={10} />
                                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                                      <Tooltip content={<CustomTooltip />} />
                                      <Area type="monotone" dataKey="success" stroke="#6366f1" strokeWidth={3} fill="url(#colorSuccess)" />
                                      <Area type="monotone" dataKey="failure" stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" fill="url(#colorFailure)" />
                                  </AreaChart>
                              </ResponsiveContainer>
                            )}
                        </div>
                    </motion.div>

                    {/* Question Distribution */}
                    <motion.div variants={itemVariants} className="lg:col-span-1 glass-panel p-8 rounded-[2.5rem] border border-white/5 flex flex-col">
                        <div className="mb-8">
                            <h3 className="text-xl font-black text-white tracking-tight uppercase">Knowledge Balance</h3>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Complexity distribution</p>
                        </div>

                        <div className="flex-1 flex items-center justify-center relative">
                            {isMounted && (
                              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                  <PieChart>
                                      <Pie
                                          data={distributionData}
                                          innerRadius={70}
                                          outerRadius={90}
                                          paddingAngle={8}
                                          dataKey="value"
                                      >
                                          {distributionData.map((_, index) => (
                                              <Cell key={`cell-${index}`} fill={distributionData[index].color} stroke="none" />
                                          ))}
                                      </Pie>
                                      <Tooltip content={<CustomPieTooltip />} />
                                  </PieChart>
                              </ResponsiveContainer>
                            )}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-3xl font-black text-white">136</span>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Nodes</span>
                            </div>
                        </div>

                        <div className="mt-8 space-y-4">
                            {distributionData.map((item) => (
                                <div key={item.name} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{item.name}</span>
                                    </div>
                                    <span className="text-sm font-black text-white">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Detailed Insights */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                     <div className="lg:col-span-2 glass-panel p-8 rounded-[2.5rem] border border-white/5">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black text-white tracking-tight uppercase">System Logs</h3>
                            <button className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-white transition-colors">Audit All</button>
                        </div>
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/[0.08] transition-all cursor-default">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                                            <Brain size={18} className="text-slate-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-white tracking-tight">New Candidate Session Logged</p>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Frontend • Developer Intern</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-600 uppercase">2m ago</span>
                                </div>
                            ))}
                        </div>
                     </div>

                     <div className="lg:col-span-1 space-y-6">
                        <div className="bg-rose-500/10 border border-rose-500/20 p-8 rounded-[2.5rem] flex flex-col gap-4">
                            <div className="flex items-center gap-3 text-rose-400">
                                <AlertTriangle size={24} />
                                <h4 className="font-black uppercase text-xs tracking-[0.2em]">High Alert Areas</h4>
                            </div>
                            <p className="text-rose-400/70 text-sm font-medium leading-relaxed">Full Stack Developer roles are showing a 15% drop in candidate mastery across recent mocks.</p>
                            <button className="mt-2 w-full py-3 bg-rose-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-600 transition-all">Adjust Difficulty</button>
                        </div>
                        
                        <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-600/20 relative overflow-hidden group">
                            <div className="relative z-10 flex flex-col gap-2">
                                <h4 className="text-white font-black uppercase text-xs tracking-widest">AI Oversight Active</h4>
                                <p className="text-indigo-100 text-sm font-medium leading-relaxed">Sarah is currently analyzing 14 live simulations in parallel.</p>
                                <div className="mt-4 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-white animate-ping"></div>
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Processing Data</span>
                                </div>
                            </div>
                        </div>
                     </div>
                </motion.div>
            </motion.div>
        )}
      </main>
    </div>
  );
};

const AdminStatCard = ({ title, value, icon, color, trend }: { title: string, value: string | number, icon: React.ReactNode, color: string, trend: string }) => (
    <div className="glass-panel p-6 rounded-[2rem] border border-white/5 hover:bg-white/[0.08] transition-all group">
        <div className="flex items-center justify-between mb-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <span className={`text-[10px] font-black uppercase tracking-widest ${trend === 'Stable' ? 'text-slate-500' : 'text-emerald-400'}`}>{trend}</span>
        </div>
        <p className="text-3xl font-black text-white tracking-tighter mb-1">{value}</p>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">{title}</p>
    </div>
);

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900 border border-white/10 p-3 rounded-xl shadow-2xl">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{payload[0].payload.name}</p>
                <div className="space-y-1">
                    <p className="text-xs font-bold text-indigo-400">Success: {payload[0].value}%</p>
                    <p className="text-xs font-bold text-rose-400">Failure: {payload[1].value}%</p>
                </div>
            </div>
        );
    }
    return null;
};

const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900 border border-white/10 p-3 rounded-xl shadow-2xl">
                <p className="text-xs font-black text-white uppercase tracking-widest">{payload[0].name}: {payload[0].value} Nodes</p>
            </div>
        );
    }
    return null;
};

export default AdminDashboard;

