
import React from 'react';
import { Target, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface Concept {
    concept: string;
    score: number;
}

const WeakConcepts: React.FC<{ concepts: Concept[] }> = ({ concepts }) => {
    return (
        <div className="glass-card p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                        <Target className="text-orange-400" size={18} />
                    </div>
                    <h3 className="font-bold text-white text-lg tracking-tight">Growth Areas</h3>
                </div>
                <Sparkles size={16} className="text-slate-600" />
            </div>

            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {concepts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                            <Target size={24} className="text-slate-700" />
                        </div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">No focus areas yet</p>
                    </div>
                ) : (
                    concepts.map((item, index) => (
                        <motion.div 
                            key={index}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="space-y-2 group"
                        >
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-slate-300 uppercase tracking-wider group-hover:text-white transition-colors">{item.concept}</span>
                                <span className="text-[10px] font-black text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">{Math.round(item.score)}% Mastery</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${item.score}%` }}
                                    transition={{ duration: 1, ease: "easeOut", delay: index * 0.1 }}
                                    className="h-full bg-gradient-to-r from-orange-500 to-rose-500 rounded-full" 
                                />
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
            
            <div className="mt-6 pt-4 border-t border-white/5">
                <button className="w-full text-center text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] hover:text-indigo-400 transition-colors">
                    View full report
                </button>
            </div>
        </div>
    );
};

export default WeakConcepts;

