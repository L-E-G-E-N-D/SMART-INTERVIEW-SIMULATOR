import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { Search, Clock, Award, ChevronRight, Target, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

interface HistoryRecord {
    id: string;
    date: string;
    type: string;
    domain: string;
    difficulty: string;
    score: number | null;
    status: string;
}

const HistoryPage: React.FC = () => {
    const [history, setHistory] = useState<HistoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await client.get('/analytics/student');
                setHistory(res.data.history || []);
            } catch (err) {
                console.error('Failed to fetch history', err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    const filteredHistory = history.filter(record => 
        record.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30">
            <Sidebar />
            
            <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
                <DashboardHeader />

                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="max-w-6xl mx-auto space-y-12 pb-20"
                >
                    {/* Hero Header */}
                    <motion.div variants={itemVariants} className="flex justify-between items-end">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                    <Clock size={20} className="text-indigo-400" />
                                </div>
                                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Operational Archives</span>
                            </div>
                            <h1 className="text-4xl font-black text-white tracking-tighter leading-none">
                                Performance Vault
                            </h1>
                            <p className="text-slate-400 text-lg font-medium">A historical log of your elite simulations and evaluations.</p>
                        </div>

                        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                                <input 
                                    type="text" 
                                    placeholder="Search Archives..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-12 pr-6 py-3 bg-white/5 rounded-xl border border-white/5 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/[0.08] transition-all min-w-[320px] placeholder:text-slate-600"
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Active & Historical Split */}
                    <div className="grid grid-cols-1 gap-12">
                        {/* Section: Active Sessions */}
                        {history.filter(s => s.status !== 'EVALUATED' && s.status !== 'COMPLETED').length > 0 && (
                            <motion.section variants={itemVariants} className="space-y-6">
                                <div className="flex items-center gap-4 ml-1">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Live & In-Progress</h3>
                                </div>
                                <div className="glass-card overflow-hidden">
                                    <div className="divide-y divide-white/5">
                                        {history.filter(s => s.status !== 'EVALUATED' && s.status !== 'COMPLETED').map(session => (
                                            <HistoryRow key={session.id} session={session} />
                                        ))}
                                    </div>
                                </div>
                            </motion.section>
                        )}

                        {/* Section: Completed Records */}
                        <motion.section variants={itemVariants} className="space-y-6">
                            <div className="flex items-center gap-4 ml-1">
                                <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Finalized Reports</h3>
                            </div>
                            <div className="glass-card overflow-hidden min-h-[400px]">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-40 space-y-4">
                                        <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Retrieving Vault Data</p>
                                    </div>
                                ) : filteredHistory.filter(s => s.status === 'EVALUATED' || s.status === 'COMPLETED').length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-40 space-y-6">
                                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                                            <Search size={24} className="text-slate-700" />
                                        </div>
                                        <div className="text-center">
                                            <h4 className="text-lg font-black text-white tracking-tight">No Records Located</h4>
                                            <p className="text-slate-500 text-sm mt-1">Complete your first interview to populate the vault.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-white/5">
                                        {filteredHistory.filter(s => s.status === 'EVALUATED' || s.status === 'COMPLETED').map(session => (
                                            <HistoryRow key={session.id} session={session} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.section>
                    </div>
                </motion.div>
            </main>
        </div>
    );
};

const HistoryRow = ({ session }: { session: HistoryRecord }) => {
    const navigate = useNavigate();
    const isComplete = session.status === 'EVALUATED' || session.status === 'COMPLETED';
    
    return (
        <motion.div 
            whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
            className="flex items-center justify-between p-8 group transition-all"
        >
            <div className="flex items-center gap-8 flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${
                    isComplete 
                        ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 group-hover:scale-110' 
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse'
                }`}>
                     {isComplete ? <Award size={28} /> : <Activity size={28} />}
                </div>
                
                <div className="flex-1 space-y-1">
                    <h4 className="text-xl font-black text-white tracking-tight group-hover:text-indigo-400 transition-colors">
                        {session.domain.replace('_', ' ')}
                    </h4>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Target size={12} className="text-slate-500" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{session.type}</span>
                        </div>
                        <div className="w-1 h-1 rounded-full bg-slate-700" />
                        <div className="flex items-center gap-2">
                            <Clock size={12} className="text-slate-500" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                {new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-16 px-12">
                <div className="text-right flex flex-col items-end">
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Score Matrix</div>
                    <div className={`text-2xl font-black tracking-tighter ${session.score !== null ? 'text-white' : 'text-slate-800'}`}>
                        {session.score !== null ? (
                            <>
                                {Math.round(session.score)}<span className="text-indigo-500 text-sm ml-0.5">%</span>
                            </>
                        ) : '---'}
                    </div>
                </div>
                
                <div className="text-right flex flex-col items-end min-w-[140px]">
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Node Status</div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                        isComplete 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                    }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-amber-500 animate-ping'}`} />
                        {session.status}
                    </div>
                </div>
            </div>

            <button 
                onClick={() => navigate(isComplete ? `/feedback/${session.id}` : `/interview/${session.id}`)}
                className="flex items-center gap-3 px-8 py-4 bg-white text-slate-950 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5"
            >
                 {isComplete ? 'Access Report' : 'Resume Session'}
                 <ChevronRight size={14} className="stroke-[3]" />
            </button>
        </motion.div>
    );
};

export default HistoryPage;

