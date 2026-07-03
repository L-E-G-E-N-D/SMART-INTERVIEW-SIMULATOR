import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { CheckCircle2, AlertCircle, TrendingUp, ChevronLeft, Sparkles, Target, Zap, Award, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Session, SessionQuestion, EvaluationData } from '../types';

const SessionFeedbackPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await client.get(`/sessions/${id}`);
        setSession(res.data);
      } catch (error) {
        console.error('Failed to fetch session', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
        fetchSession();
    }
  }, [id]);

  if (loading) return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Processing Evaluation</p>
    </div>
  );

  if (!session) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Evaluation not found.</div>;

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
      <Sidebar />
      
      <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
        <DashboardHeader />

        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-6xl mx-auto space-y-12 pb-20"
        >
          {/* Back Action */}
          <motion.button
            variants={itemVariants}
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-white transition-all group font-black text-[10px] uppercase tracking-widest"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Return to Command Center
          </motion.button>

          {/* Hero Performance Section */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 glass-card p-12 relative overflow-hidden flex flex-col justify-center">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
                  
                  <div className="relative z-10 space-y-6">
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                              <Sparkles size={20} className="text-indigo-400" />
                          </div>
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">AI Executive Summary</span>
                      </div>
                      
                      <h1 className="text-4xl font-black text-white tracking-tighter leading-none">
                          Performance Insight
                      </h1>
                      
                      <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-2xl">
                          {session.feedback || "Your evaluation is complete. Below is a detailed breakdown of your technical proficiency and communication style during this simulation."}
                      </p>
                      
                      <div className="flex gap-4 pt-4">
                          <Badge icon={<Target size={12} />} label={`${session.domain} Track`} />
                          <Badge icon={<Zap size={12} />} label={`${session.difficulty} Difficulty`} />
                      </div>
                  </div>
              </div>

              <div className="lg:col-span-1 glass-card p-12 flex flex-col items-center justify-center text-center relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Mastery Score</div>
                      <div className="text-8xl font-black text-white tracking-tighter mb-2">
                          {Math.round(session.score || 0)}<span className="text-indigo-500 text-4xl">%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 mt-4">
                          <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${session.score}%` }}
                              transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          />
                      </div>
                      <p className="mt-6 text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center justify-center gap-2">
                          <Award size={14} /> Top 15% of Candidates
                      </p>
                  </div>
              </div>
          </motion.div>

          {/* Detailed Question Analysis */}
          <motion.div variants={itemVariants} className="space-y-8">
              <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                          <BookOpen size={24} className="text-slate-400" />
                      </div>
                      <div>
                          <h2 className="text-2xl font-black text-white tracking-tight">Step-by-Step Analysis</h2>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Granular feedback per interaction</p>
                      </div>
                  </div>
              </div>

              <div className="grid grid-cols-1 gap-8">
                {session.questions.map((sq: SessionQuestion, idx: number) => {
                    const evalData: EvaluationData | null = sq.evaluation ? (typeof sq.evaluation === 'string' ? JSON.parse(sq.evaluation) : sq.evaluation) : null;
                    return (
                        <motion.div 
                            key={sq.id} 
                            variants={itemVariants}
                            className="glass-card overflow-hidden group border-white/5 hover:border-indigo-500/30 transition-colors"
                        >
                            {/* Header */}
                            <div className="p-8 border-b border-white/5 bg-white/[0.01] flex items-start justify-between gap-8">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 uppercase tracking-widest">Question {idx + 1}</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-700" />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Logic & Implementation</span>
                                    </div>
                                    <h3 className="text-xl font-black text-white tracking-tight leading-tight max-w-3xl">
                                        {sq.question.content}
                                    </h3>
                                </div>
                                <div className="text-right flex flex-col items-end">
                                    <div className="text-3xl font-black text-white">{sq.score || 0}%</div>
                                    <div className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">Accuracy</div>
                                </div>
                            </div>

                            <div className="p-10 space-y-12">
                                {/* Answer Comparison Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                            Candidate Implementation
                                        </h4>
                                        <div className="bg-black/40 rounded-2xl p-6 border border-white/5 font-mono text-xs text-slate-300 leading-relaxed min-h-[160px] relative">
                                            {sq.userAnswer ? (
                                                <pre className="whitespace-pre-wrap">{sq.userAnswer}</pre>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center h-full text-slate-700 space-y-2">
                                                    <AlertCircle size={24} />
                                                    <span className="italic">No substantial input detected</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            Architect's Perspective
                                        </h4>
                                        <div className="bg-emerald-500/[0.03] rounded-2xl p-6 border border-emerald-500/10 font-mono text-xs text-emerald-100/70 leading-relaxed min-h-[160px]">
                                            <pre className="whitespace-pre-wrap italic opacity-80">{sq.question.idealAnswer}</pre>
                                        </div>
                                    </div>
                                </div>

                                {/* Evaluation Pillars */}
                                {evalData && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-white/5">
                                        <EvaluationPillar 
                                            title="Distinguished Strengths" 
                                            items={evalData.strengths} 
                                            icon={<CheckCircle2 size={16} className="text-emerald-400" />}
                                            color="emerald"
                                        />
                                        <EvaluationPillar 
                                            title="Technical Gaps" 
                                            items={evalData.weaknesses} 
                                            icon={<AlertCircle size={16} className="text-rose-400" />}
                                            color="rose"
                                        />
                                        <EvaluationPillar 
                                            title="Strategic Evolution" 
                                            items={evalData.improvementTips} 
                                            icon={<TrendingUp size={16} className="text-indigo-400" />}
                                            color="indigo"
                                        />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
              </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

const Badge = ({ icon, label }: { icon: React.ReactNode, label: string }) => (
    <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 text-[10px] font-black text-slate-300 uppercase tracking-widest">
        {icon}
        {label}
    </div>
);

const EvaluationPillar = ({ title, items, icon, color }: { title: string, items: string[], icon: React.ReactNode, color: string }) => (
    <div className="space-y-5">
        <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-${color}-500/10 flex items-center justify-center border border-${color}-500/20 shadow-sm`}>
                {icon}
            </div>
            <h4 className={`text-[10px] font-black text-${color}-400 uppercase tracking-[0.2em]`}>{title}</h4>
        </div>
        <ul className="space-y-3">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 group">
                    <div className="mt-1.5 w-1 h-1 rounded-full bg-slate-700 group-hover:bg-indigo-400 transition-colors shrink-0" />
                    <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200 transition-colors leading-relaxed">
                        {item}
                    </span>
                </li>
            ))}
            {items.length === 0 && (
                <li className="text-xs italic text-slate-700">No data point detected</li>
            )}
        </ul>
    </div>
);

export default SessionFeedbackPage;

