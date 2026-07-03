import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import PerformanceCard from '../components/PerformanceCard';
import WeakConcepts from '../components/WeakConcepts';
import RecentInterviewsTable from '../components/RecentInterviewsTable';
import RecommendationBox from '../components/RecommendationBox';
import StatChart from '../components/StatChart';
import { 
    TrendingUp, AlertTriangle, Play, History, 
    Clock, ChevronRight, Sparkles, Flame, Trophy 
} from 'lucide-react';
import { motion } from 'framer-motion';

import type { StudentAnalytics } from '../types';

interface UserProgress {
    xp: number;
    level: number;
    streak: number;
    badges: any[];
}

const StudentDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, progressRes] = await Promise.all([
            client.get('/analytics/student'),
            client.get('/analytics/progress')
        ]);
        setAnalytics(analyticsRes.data);
        setProgress(progressRes.data);
      } catch (err: unknown) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30">
      <Sidebar />
      
      <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
        <DashboardHeader />

        {loading ? (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="relative w-20 h-20">
                    <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="mt-6 text-slate-500 font-black uppercase tracking-[0.3em] text-xs animate-pulse">Initializing Dashboard</p>
            </div>
        ) : (
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-10 pb-12"
            >
                {/* 0. Gamification Progress Row */}
                {progress && (
                    <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-panel p-6 rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-indigo-500/10 to-transparent flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                                <span className="text-2xl font-black">{progress.level}</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Current Level</p>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xl font-black text-white">{progress.xp % 100} / 100 XP</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-indigo-500 h-full" style={{ width: `${progress.xp % 100}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="glass-panel p-6 rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-orange-500/10 to-transparent flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-orange-500/20 flex items-center justify-center text-orange-500 border border-orange-500/20">
                                <Flame size={32} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Learning Streak</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{progress.streak} <span className="text-sm text-slate-500 uppercase">Days</span></p>
                            </div>
                        </div>

                        <div className="glass-panel p-6 rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-amber-500/10 to-transparent flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-500 border border-amber-500/20">
                                <Trophy size={32} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">Badges Earned</p>
                                <p className="text-3xl font-black text-white tracking-tighter">{progress.badges.length} <span className="text-sm text-slate-500 uppercase">Achievements</span></p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* 1. Performance Overview Cards */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <PerformanceCard 
                        title="Simulations" 
                        value={analytics?.performance?.totalInterviews || 0} 
                        icon={<History size={20} />} 
                        color="bg-indigo-600" 
                    />
                     <PerformanceCard 
                        title="Active Sessions" 
                        value={analytics?.performance?.inProgressCount || 0}
                        subtext="Pending Review"
                        icon={<Clock size={20} />} 
                        color="bg-purple-600" 
                    />
                    <PerformanceCard 
                        title="Success Rate" 
                        value={`${analytics?.performance?.averageScore || 0}%`} 
                        icon={<TrendingUp size={20} />} 
                        color="bg-emerald-600" 
                    />
                    <PerformanceCard 
                        title="Risk Area" 
                        value={analytics?.performance?.weakestDomain?.split('_')[0] || 'N/A'} 
                        icon={<AlertTriangle size={20} />} 
                        color="bg-rose-600" 
                    />
                </motion.div>

                {/* 2. Recommendation & Actions */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 min-h-[320px]">
                        {analytics?.recommendation && (
                            <RecommendationBox recommendation={analytics.recommendation} />
                        )}
                    </div>
                    
                    <div className="lg:col-span-2 flex flex-col gap-4">
                        <div 
                            onClick={() => navigate('/interview/new')}
                            className="flex-1 glass-card p-8 group cursor-pointer relative overflow-hidden flex items-center justify-between"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/10 transition-all"></div>
                            <div className="relative z-10 flex items-center gap-6">
                                <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 group-hover:scale-110 transition-transform">
                                    <Play size={32} className="text-white ml-1 fill-white" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white mb-1 tracking-tight">Initiate New Simulation</h3>
                                    <p className="text-slate-400 font-medium">Generate a real-world technical scenario tailored to your level.</p>
                                </div>
                            </div>
                            <ChevronRight size={24} className="text-slate-700 group-hover:text-indigo-400 group-hover:translate-x-2 transition-all relative z-10" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                              <ActionButton 
                                label="Resume Latest" 
                                icon={<Clock size={18} />}
                                onClick={() => {
                                    const latestActive = analytics?.history?.find(s => s.status === 'IN_PROGRESS' || s.status === 'CREATED');
                                    if (latestActive) navigate(`/interview/${latestActive.id}`);
                                    else navigate('/interview/new');
                                }}
                              />
                             <ActionButton 
                                label="Review Feedback" 
                                icon={<Sparkles size={18} />}
                                onClick={() => navigate('/feedback-reports')}
                             />
                        </div>
                    </div>
                </motion.div>

                {/* 3. Analytics Detail Grid */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 min-h-[400px]">
                        <StatChart />
                    </div>
                    <div className="lg:col-span-1 min-h-[400px]">
                        <WeakConcepts concepts={analytics?.weakConcepts || []} />
                    </div>
                </motion.div>

                {/* 4. Recent History */}
                <motion.div variants={itemVariants}>
                    <RecentInterviewsTable sessions={analytics?.history || []} />
                </motion.div>
            </motion.div>
        )}
      </main>
    </div>
  );
};

const ActionButton = ({ label, icon, onClick }: { label: string, icon: React.ReactNode, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="flex items-center justify-center gap-3 glass-card py-5 font-black text-xs uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:bg-white/5 transition-all active:scale-95"
    >
        {icon}
        {label}
    </button>
)

export default StudentDashboard;
