
import React from 'react';
import { Target, ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface Recommendation {
    domain: string;
    difficulty: string;
    reason: string;
}

const RecommendationBox: React.FC<{ recommendation: Recommendation }> = ({ recommendation }) => {
    const navigate = useNavigate();

    return (
        <motion.div 
            whileHover={{ y: -5 }}
            className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-8 rounded-[2rem] shadow-2xl text-white relative overflow-hidden flex flex-col justify-between h-full group"
        >
            {/* Background Effects */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-white/20 transition-all duration-700"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/20 rounded-full blur-[60px] group-hover:bg-purple-500/30 transition-all duration-700"></div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xl border border-white/20 shadow-inner">
                            <Target className="text-white" size={22} />
                        </div>
                        <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-100/70">Recommended for you</span>
                            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                                AI Suggested <Sparkles size={12} className="text-indigo-200" />
                            </h4>
                        </div>
                    </div>
                </div>
                
                <h3 className="text-3xl font-black mb-3 tracking-tight leading-tight">Master {recommendation.domain.replace('_', ' ')}</h3>
                <p className="text-indigo-100/80 text-sm font-medium mb-6 leading-relaxed line-clamp-2">{recommendation.reason}</p>
                
                <div className="flex gap-2 mb-8">
                    <Badge label={recommendation.difficulty} />
                    <Badge label="30 MINS" />
                    <Badge label="+50 XP" />
                </div>
            </div>

            <button 
                onClick={() => navigate('/interview/new')}
                className="relative z-10 w-full bg-white text-indigo-950 font-black py-4 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-950/20 group/btn"
            >
                Start Focused Session 
                <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
            </button>
        </motion.div>
    );
};

const Badge = ({ label }: { label: string }) => (
    <span className="text-[10px] font-black bg-black/20 px-3 py-1.5 rounded-lg border border-white/10 uppercase tracking-widest backdrop-blur-sm">
        {label}
    </span>
);

export default RecommendationBox;

