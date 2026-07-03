import React, { useState, useEffect } from 'react';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { motion } from 'framer-motion';
import { 
    Trophy, Flame, 
    Crown, Users, Search,
    ChevronRight, Sparkles
} from 'lucide-react';

interface LeaderboardEntry {
    id: string;
    xp: number;
    level: number;
    streak: number;
    user: {
        name: string;
        avatar: string | null;
    }
}

const LeaderboardPage: React.FC = () => {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await client.get('/analytics/leaderboard');
                setLeaderboard(res.data);
            } catch (err) {
                console.error("Failed to fetch leaderboard", err);
            }
        };
        fetchLeaderboard();
    }, []);

    const filteredLeaderboard = leaderboard.filter(entry => 
        entry.user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { x: -20, opacity: 0 },
        visible: { x: 0, opacity: 1 }
    };

    return (
        <div className="flex bg-[#0B0E14] min-h-screen font-sans selection:bg-indigo-500/30">
            <Sidebar />

            <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
                <DashboardHeader />

                <motion.div 
                    initial="hidden" 
                    animate="visible" 
                    variants={containerVariants}
                    className="max-w-6xl mx-auto space-y-12 pb-20"
                >
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                                    <Trophy size={20} className="text-white" />
                                </div>
                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">Global Rankings</span>
                            </div>
                            <h1 className="text-4xl font-black text-white tracking-tighter">Elite Leaderboard</h1>
                            <p className="text-slate-400 font-medium">The most dedicated minds in the simulation network.</p>
                        </div>

                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                            <input 
                                type="text"
                                placeholder="Search candidates..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-sm focus:outline-none focus:border-indigo-500/50 transition-all"
                            />
                        </div>
                    </div>

                    {/* Top 3 Podiums */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
                        <PodiumCard entry={filteredLeaderboard[1]} rank={2} color="slate-400" />
                        <PodiumCard entry={filteredLeaderboard[0]} rank={1} color="amber-400" featured />
                        <PodiumCard entry={filteredLeaderboard[2]} rank={3} color="orange-400" />
                    </div>

                    {/* Full List */}
                    <div className="glass-panel rounded-[2.5rem] border border-white/5 overflow-hidden">
                        <div className="p-8 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Users size={18} className="text-indigo-400" />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Candidate Manifest</span>
                            </div>
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                                {filteredLeaderboard.length} Traceable Nodes
                            </span>
                        </div>

                        <div className="divide-y divide-white/5">
                            {filteredLeaderboard.slice(3).map((entry, idx) => (
                                <motion.div 
                                    key={entry.id}
                                    variants={itemVariants}
                                    className="p-6 hover:bg-white/[0.03] transition-all flex items-center gap-6 group"
                                >
                                    <div className="w-12 text-center">
                                        <span className="text-xl font-black text-slate-600 group-hover:text-indigo-400 transition-colors">#{idx + 4}</span>
                                    </div>

                                    <div className="flex-1 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-white/10 overflow-hidden border border-white/10 relative group-hover:scale-110 transition-transform">
                                            {entry.user.avatar ? (
                                                <img src={entry.user.avatar} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-indigo-600/20 text-indigo-400 font-black">
                                                    {entry.user.name[0].toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-white font-black tracking-tight">{entry.user.name}</h4>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Level {entry.level}</span>
                                                <div className="w-1 h-1 bg-slate-700 rounded-full" />
                                                <div className="flex items-center gap-1">
                                                    <Flame size={10} className="text-orange-500" />
                                                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{entry.streak} Day Streak</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end">
                                        <span className="text-2xl font-black text-white tracking-tighter">{entry.xp.toLocaleString()}</span>
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Simulation XP</span>
                                    </div>

                                    <div className="pl-6">
                                        <button className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-500 hover:bg-indigo-600 hover:text-white transition-all">
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </main>
        </div>
    );
};

const PodiumCard = ({ entry, rank, featured }: any) => {
    if (!entry) return null;
    return (
        <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`relative flex flex-col items-center gap-6 p-8 rounded-[3rem] border transition-all ${
                featured 
                    ? 'bg-gradient-to-b from-indigo-600/20 to-transparent border-indigo-500/30 h-[450px] shadow-2xl shadow-indigo-600/10' 
                    : 'bg-white/[0.02] border-white/5 h-[380px]'
            }`}
        >
            <div className={`absolute -top-6 w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl ${
                rank === 1 ? 'bg-amber-500' : rank === 2 ? 'bg-slate-400' : 'bg-orange-500'
            }`}>
                {rank === 1 ? <Crown size={24} /> : `#${rank}`}
            </div>

            <div className={`rounded-full p-1 border-2 ${featured ? 'border-indigo-500 shadow-2xl shadow-indigo-500/50' : 'border-white/10'} relative`}>
                <div className={`${featured ? 'w-32 h-32' : 'w-24 h-24'} rounded-full bg-slate-900 overflow-hidden relative`}>
                    {entry.user.avatar ? (
                        <img src={entry.user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-indigo-600/20 text-indigo-400 text-3xl font-black">
                            {entry.user.name[0].toUpperCase()}
                        </div>
                    )}
                </div>
                {featured && (
                    <div className="absolute -right-2 bottom-0 w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                        <Sparkles size={20} />
                    </div>
                )}
            </div>

            <div className="text-center space-y-1">
                <h3 className={`font-black tracking-tighter ${featured ? 'text-3xl' : 'text-xl'} text-white`}>{entry.user.name}</h3>
                <div className="flex items-center justify-center gap-4">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Level {entry.level}</span>
                    <div className="w-1 h-1 bg-slate-700 rounded-full" />
                    <div className="flex items-center gap-1">
                        <Flame size={12} className="text-orange-500" />
                        <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{entry.streak}</span>
                    </div>
                </div>
            </div>

            <div className="w-full space-y-4 mt-auto">
                <div className="flex justify-between items-end">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">XP Balance</span>
                        <span className="text-2xl font-black text-white tracking-tighter">{entry.xp.toLocaleString()}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Success</span>
                        <span className="text-lg font-black text-white">98%</span>
                    </div>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full w-[85%]" />
                </div>
            </div>
        </motion.div>
    );
};

export default LeaderboardPage;
