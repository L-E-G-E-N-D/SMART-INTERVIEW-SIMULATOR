
import React from 'react';
import { ArrowUpRight, Calendar, Layers, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

interface Session {
    id: string;
    date: string;
    type: string;
    domain: string;
    difficulty: string;
    score: number | null;
    status: string;
}

const RecentInterviewsTable: React.FC<{ sessions: Session[] }> = ({ sessions }) => {
    return (
        <div className="glass-card overflow-hidden">
            <div className="p-8 flex justify-between items-center border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                        <Activity className="text-indigo-400" size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-lg tracking-tight">Recent Sessions</h3>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-0.5">Live simulation history</p>
                    </div>
                </div>
                <button className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-2 group transition-all">
                    View full history <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
            </div>
            
            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left">
                    <thead className="bg-white/[0.02] text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">
                        <tr>
                            <th className="px-8 py-5">Date</th>
                            <th className="px-8 py-5">Type / Domain</th>
                            <th className="px-8 py-5">Complexity</th>
                            <th className="px-8 py-5">Score</th>
                            <th className="px-8 py-5">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm font-medium">
                        {sessions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-8 py-20 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <Layers className="text-slate-700" size={40} />
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No recent activity detected</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            sessions.map((session, index) => (
                                <motion.tr 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    key={session.id} 
                                    className="hover:bg-white/[0.03] transition-colors group cursor-default"
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="text-slate-600" size={14} />
                                            <span className="text-slate-300 font-bold">{new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="space-y-1">
                                            <p className="text-white font-bold tracking-tight">{session.type}</p>
                                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{session.domain.replace('_', ' ')}</p>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest border ${
                                            session.difficulty === 'HARD' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                                            session.difficulty === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                        }`}>
                                            {session.difficulty}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 font-black text-white text-lg">
                                        {session.score !== null ? (
                                            <span className={session.score > 80 ? 'text-emerald-400' : session.score > 60 ? 'text-amber-400' : 'text-rose-400'}>
                                                {Math.round(session.score)}%
                                            </span>
                                        ) : (
                                            <span className="text-slate-700">—</span>
                                        )}
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                            session.status === 'COMPLETED' || session.status === 'EVALUATED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                            session.status === 'PENDING_REVIEW' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                                session.status === 'COMPLETED' || session.status === 'EVALUATED' ? 'bg-emerald-400' : 
                                                session.status === 'PENDING_REVIEW' ? 'bg-purple-400' : 'bg-amber-400'
                                            }`}></span>
                                            {session.status === 'PENDING_REVIEW' ? 'Review' : session.status}
                                        </div>
                                    </td>
                                </motion.tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentInterviewsTable;

