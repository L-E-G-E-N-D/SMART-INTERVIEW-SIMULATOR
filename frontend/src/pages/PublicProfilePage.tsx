import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { motion } from 'framer-motion';
import { 
    Trophy, Flame, 
    Star, Zap, Share2, Globe, MapPin
} from 'lucide-react';
import { 
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
    Radar, ResponsiveContainer, Tooltip 
} from 'recharts';

interface PublicProfile {
    user: {
        name: string;
        avatar: string | null;
        role: string;
        createdAt: string;
    };
    progress: {
        xp: number;
        level: number;
        streak: number;
        badges: any[];
    };
    analytics: {
        performance: {
            averageScore: number;
            successRate: number;
            totalInterviews: number;
        };
        skills: { subject: string, score: number, fullMark: number }[];
    };
}

const PublicProfilePage: React.FC = () => {
    const { userId } = useParams();
    const [profile, setProfile] = useState<PublicProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const fetchProfile = async () => {
            try {
                // In a real app, this would be a public endpoint. 
                // For now, we'll fetch student analytics and progress for the current user or specific ID
                const [progressRes, analyticsRes] = await Promise.all([
                    client.get(`/analytics/progress`), // Would need userId param in real public API
                    client.get(`/analytics/student`)
                ]);
                
                // Mocking user data from context or local source if not in API yet
                setProfile({
                    user: {
                        name: 'Candidate Trace',
                        avatar: null,
                        role: 'Advanced Neural Node',
                        createdAt: new Date().toISOString(),
                    },
                    progress: progressRes.data,
                    analytics: analyticsRes.data
                });
            } catch (err) {
                console.error("Failed to fetch public profile", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [userId]);

    if (loading) return null;

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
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
                    className="max-w-6xl mx-auto space-y-8 pb-20"
                >
                    {/* Hero Profile Card */}
                    <motion.div variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="relative glass-panel rounded-[3rem] border border-white/5 overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-r from-indigo-600/20 to-purple-600/20" />
                        
                        <div className="relative z-10 p-10 pt-24 flex flex-col md:flex-row items-end gap-8">
                            <div className="w-40 h-40 rounded-[2.5rem] bg-slate-900 border-4 border-[#0B0E14] overflow-hidden shadow-2xl relative">
                                {profile?.user.avatar ? (
                                    <img src={profile.user.avatar} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-indigo-600/20 text-indigo-400 text-5xl font-black">
                                        {profile?.user.name[0]}
                                    </div>
                                )}
                                <div className="absolute bottom-2 right-2 w-8 h-8 bg-emerald-500 rounded-xl border-4 border-[#0B0E14]" />
                            </div>

                            <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-4">
                                    <h1 className="text-4xl font-black text-white tracking-tighter">{profile?.user.name}</h1>
                                    <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-lg border border-indigo-500/20">
                                        Level {profile?.progress.level}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-6 text-slate-500 font-bold text-sm">
                                    <div className="flex items-center gap-2"><Globe size={16} /> simulation.nexus/p/trace</div>
                                    <div className="flex items-center gap-2"><MapPin size={16} /> Neural Node 0x72</div>
                                    <div className="flex items-center gap-2"><Zap size={16} className="text-amber-500" /> {profile?.progress.xp.toLocaleString()} XP</div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button className="p-4 bg-white/5 text-slate-400 rounded-2xl hover:text-white transition-all border border-white/5"><Share2 size={20} /></button>
                                <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-indigo-600/20">Endorse Trace</button>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Stats & Badges */}
                        <div className="space-y-8">
                            <motion.div variants={{ hidden: { x: -20, opacity: 0 }, visible: { x: 0, opacity: 1 } }} className="glass-panel p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                                    <Trophy size={16} className="text-amber-500" /> Achievements
                                </h3>
                                <div className="grid grid-cols-4 gap-4">
                                    {[1, 2, 3, 4, 5, 6].map(i => (
                                        <div key={i} className={`aspect-square rounded-2xl flex items-center justify-center border-2 transition-all group cursor-help ${i <= (profile?.progress.badges.length || 0) ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/5 text-slate-800'}`}>
                                            <Star size={24} className={i <= (profile?.progress.badges.length || 0) ? 'fill-indigo-500/20' : ''} />
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            <motion.div variants={{ hidden: { x: -20, opacity: 0 }, visible: { x: 0, opacity: 1 } }} className="glass-panel p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                                    <Flame size={16} className="text-orange-500" /> Resonance Metrics
                                </h3>
                                <div className="space-y-4">
                                    <MetricRow label="Interview Success" value={`${profile?.analytics.performance.successRate}%`} progress={profile?.analytics.performance.successRate || 0} color="bg-emerald-500" />
                                    <MetricRow label="Code Clarity" value="92%" progress={92} color="bg-indigo-500" />
                                    <MetricRow label="Cognitive Speed" value="88%" progress={88} color="bg-purple-500" />
                                </div>
                            </motion.div>
                        </div>

                        {/* Skill Radar */}
                        <motion.div variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="lg:col-span-2 glass-panel p-10 rounded-[3rem] border border-white/5 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px]" />
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h3 className="text-xl font-black text-white tracking-tight uppercase">Capability Matrix</h3>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Neural skill distribution across all domains</p>
                                </div>
                                <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
                                    <Zap size={24} />
                                </div>
                            </div>

                            <div className="h-[400px] w-full">
                                {isMounted && (
                                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={profile?.analytics.skills}>
                                            <PolarGrid stroke="#ffffff10" />
                                            <PolarAngleAxis dataKey="subject" stroke="#ffffff40" fontSize={10} fontWeight="bold" />
                                            <PolarRadiusAxis stroke="#ffffff10" fontSize={10} />
                                            <Radar name="Candidate" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '1rem' }} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </main>
        </div>
    );
};

const MetricRow = ({ label, value, progress, color }: any) => (
    <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-slate-500">{label}</span>
            <span className="text-white">{value}</span>
        </div>
        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: `${progress}%` }} />
        </div>
    </div>
);

export default PublicProfilePage;
