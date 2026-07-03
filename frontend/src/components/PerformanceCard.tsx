
import React from 'react';
import { motion } from 'framer-motion';

interface PerformanceCardProps {
    title: string;
    value: string | number;
    subtext?: string;
    icon: React.ReactNode;
    color: string;
}

const PerformanceCard: React.FC<PerformanceCardProps> = ({ title, value, subtext, icon, color }) => {
    return (
        <motion.div 
            whileHover={{ y: -5, scale: 1.02 }}
            className="glass-card p-6 flex flex-col justify-between h-36 relative overflow-hidden group cursor-default"
        >
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity ${color}`}></div>
            
            <div className="flex justify-between items-start z-10 relative">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{title}</p>
                    <h3 className="text-3xl font-black text-white tracking-tight">{value}</h3>
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} text-white shadow-xl shadow-indigo-500/10 group-hover:scale-110 transition-transform duration-500`}>
                    {icon}
                </div>
            </div>
            
            <div className="flex items-center gap-2 mt-4 z-10 relative">
                {subtext ? (
                    <span className="text-[11px] font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{subtext}</span>
                ) : (
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Updated just now</span>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default PerformanceCard;

