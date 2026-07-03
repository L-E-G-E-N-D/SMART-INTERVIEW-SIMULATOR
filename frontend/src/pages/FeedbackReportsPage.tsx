import React, { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import AdminSidebar from '../components/AdminSidebar';
import DashboardHeader from '../components/DashboardHeader';
import { 
  X, Brain, Target, Calendar, ArrowRight, Terminal, BrainCircuit, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Interfaces ---
interface SkillMetric {
  score: number;
  status: 'Strong' | 'Average' | 'Needs Improvement';
  explanation: string;
}

interface BehaviorMetric {
  status: 'Strong' | 'Average' | 'Needs Improvement';
  explanation: string;
}

interface Complexity {
  time: string;
  space: string;
}

interface DetailedReport {
  score: number;
  summary: string;
  verdict: 'Strong Hire' | 'Hire' | 'Lean Hire' | 'No Hire';
  confidenceScore: number;
  skills: {
    problemSolving: SkillMetric;
    dataStructures: SkillMetric;
    algorithmicThinking: SkillMetric;
    codeQuality: SkillMetric;
    timeSpaceComplexity: SkillMetric;
    communication: SkillMetric;
  };
  behavior: {
    problemUnderstanding: BehaviorMetric;
    explanationClarity: BehaviorMetric;
    handlingHints: BehaviorMetric;
    timeManagement: BehaviorMetric;
    confidenceUnderPressure: BehaviorMetric;
  };
  codeReview: {
    selectedSnippet: string;
    reviewComments: string[];
    optimizedSolution: string;
    complexityComparison: {
      student: Complexity;
      optimized: Complexity;
    };
  };
  improvementPlan: {
    priorityFixes: string[];
    recommendedTopics: string[];
    practiceStrategy: string;
  };
}

interface InterviewSession {
  id: string;
  type: string;
  domain: string;
  difficulty: string;
  status: string;
  score: number;
  feedback: string;
  createdAt: string;
  duration?: string;
  studentName?: string;
}

const FeedbackReports: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<InterviewSession | null>(null);
  const [report, setReport] = useState<DetailedReport | null>(null);
  const [sendingReport, setSendingReport] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const endpoint = isAdmin ? '/analytics/admin/sessions' : '/sessions/history';
        const res = await client.get(endpoint);
        
        let filtered = res.data;
        if (isAdmin) {
          filtered = res.data.filter((s: InterviewSession) => s.status === 'PENDING_REVIEW' || s.status === 'EVALUATED');
        } else {
          filtered = res.data.filter((s: InterviewSession) => s.status === 'REPORTED' || s.status === 'COMPLETED' || s.status === 'EVALUATED');
        }
        setSessions(filtered);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  useEffect(() => {
    if (selectedSession?.feedback) {
      try {
        const parsed = typeof selectedSession.feedback === 'string' 
          ? JSON.parse(selectedSession.feedback) 
          : selectedSession.feedback;
        
        const safeReport: DetailedReport = {
          ...parsed,
          skills: parsed.skills || {
            problemSolving: { score: 0, status: 'Needs Improvement', explanation: 'N/A' },
            dataStructures: { score: 0, status: 'Needs Improvement', explanation: 'N/A' },
            algorithmicThinking: { score: 0, status: 'Needs Improvement', explanation: 'N/A' },
            codeQuality: { score: 0, status: 'Needs Improvement', explanation: 'N/A' },
            timeSpaceComplexity: { score: 0, status: 'Needs Improvement', explanation: 'N/A' },
            communication: { score: 0, status: 'Needs Improvement', explanation: 'N/A' }
          },
          improvementPlan: parsed.improvementPlan || {
            priorityFixes: ['Analysis incomplete'],
            recommendedTopics: [],
            practiceStrategy: 'Review required'
          },
          confidenceScore: parsed.confidenceScore || 0,
          verdict: parsed.verdict || 'No Hire'
        };
        setReport(safeReport);
      } catch (e) {
        console.error("Failed to parse report", e);
        setReport(null);
      }
    } else {
      setReport(null);
    }
  }, [selectedSession]);

  const handleSendReport = async () => {
    if (!selectedSession) return;
    setSendingReport(true);
    try {
      await client.patch(`/sessions/${selectedSession.id}/status`, { status: 'REPORTED' });
      setSessions(prev => prev.filter(s => s.id !== selectedSession.id));
      setSelectedSession(null);
      setReport(null);
    } catch (err) {
      console.error("Failed to send report:", err);
    } finally {
      setSendingReport(false);
    }
  };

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
      {isAdmin ? <AdminSidebar /> : <Sidebar />}

      <main className={`flex-1 ${isAdmin ? 'ml-72' : 'ml-64'} p-8 lg:p-12 overflow-y-auto`}>
        <DashboardHeader />

        <div className="max-w-[1600px] mx-auto space-y-10">
          {/* Header Area */}
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                  <BrainCircuit className="text-white" size={20} />
                </div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Intelligence Briefs</h2>
              </div>
              <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">AI generated performance telemetry and verdicts</p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-64 bg-white/5 rounded-[2.5rem]" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="h-96 glass-panel rounded-[3rem] flex flex-col items-center justify-center border border-white/5">
              <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center text-slate-700 mb-6">
                <FileText size={40} />
              </div>
              <p className="text-lg font-black text-white uppercase tracking-tighter">No Active Briefs</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Neural trace evaluation reports will appear here</p>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {sessions.map(session => (
                <motion.div 
                  key={session.id} 
                  variants={itemVariants}
                  onClick={() => setSelectedSession(session)}
                  className="glass-panel p-8 rounded-[2.5rem] border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Brain size={120} className="text-indigo-400" />
                  </div>
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-black uppercase tracking-widest rounded-lg">
                      {session.domain}
                    </div>
                    <div className="text-slate-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <Calendar size={14} />
                      {new Date(session.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <h3 className="text-2xl font-black text-white mb-2 tracking-tight">
                    {isAdmin ? (session.studentName || 'Entity Record') : `${session.type} Trace`}
                  </h3>
                  
                  <div className="flex items-center gap-3 mb-8">
                    <div className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest border ${
                      session.difficulty === 'HARD' ? 'text-rose-400 bg-rose-400/5 border-rose-400/10' :
                      session.difficulty === 'MEDIUM' ? 'text-amber-400 bg-amber-400/5 border-amber-400/10' :
                      'text-emerald-400 bg-emerald-400/5 border-emerald-400/10'
                    }`}>
                      {session.difficulty}
                    </div>
                    <div className="text-indigo-400 text-sm font-black tracking-tight">{session.score || 0}% Score</div>
                  </div>

                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">Initialize Full Access</span>
                    <ArrowRight className="text-slate-700 group-hover:text-indigo-400 transition-all translate-x-0 group-hover:translate-x-2" size={18} />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedSession && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-xl overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glass-panel border border-white/10 w-full max-w-6xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col h-[90vh]"
            >
              <div className="px-10 py-8 border-b border-white/5 bg-white/[0.02] flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
                    <Brain size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white tracking-tight uppercase">Performance Intelligence</h3>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{selectedSession.domain} &mdash; {selectedSession.studentName || 'Entity Trace'}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedSession(null)} className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-12">
                {report ? (
                  <>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 glass-panel p-10 rounded-[3rem] border border-white/5 bg-gradient-to-br from-indigo-500/[0.03] to-transparent relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] -mr-32 -mt-32" />
                        <div className="relative">
                          <div className="flex gap-3 mb-6">
                            <span className="px-4 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-slate-500 uppercase tracking-widest">Neural Assessment</span>
                            <span className="px-4 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-indigo-400 uppercase tracking-widest">Confidence: {Math.round(report.confidenceScore * 100)}%</span>
                          </div>
                          <h4 className={`text-6xl font-black tracking-tighter mb-6 ${
                            report.verdict === 'Strong Hire' ? 'text-emerald-400' : 
                            report.verdict === 'Hire' ? 'text-indigo-400' : 'text-rose-400'
                          }`}>{report.verdict}</h4>
                          <p className="text-lg font-medium text-slate-300 leading-relaxed italic">"{report.summary}"</p>
                        </div>
                      </div>
                      <div className="glass-panel p-10 rounded-[3rem] border border-white/5 flex flex-col items-center justify-center text-center">
                        <div className="w-32 h-32 rounded-full border-[10px] border-white/5 flex items-center justify-center mb-6 relative">
                          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="transparent" stroke="rgba(255,255,255,0.02)" strokeWidth="10" />
                            <circle cx="50" cy="50" r="45" fill="transparent" stroke="#6366f1" strokeWidth="10" strokeDasharray="282.7" strokeDashoffset={282.7 * (1 - report.score/100)} strokeLinecap="round" />
                          </svg>
                          <span className="text-4xl font-black text-white">{report.score}</span>
                        </div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Final Resonance</p>
                      </div>
                    </div>

                    <div className="space-y-8">
                      <h5 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                        <Target size={16} className="text-indigo-400" /> Sector Analysis
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(report.skills).map(([key, metric]) => (
                          <div key={key} className="p-6 bg-white/[0.02] border border-white/5 rounded-[2rem] hover:bg-white/[0.05] transition-all group">
                            <div className="flex justify-between items-start mb-4">
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">{key.replace(/([A-Z])/g, ' $1')}</span>
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                                metric.status === 'Strong' ? 'text-emerald-400 bg-emerald-400/5' : 'text-rose-400 bg-rose-400/5'
                              }`}>{metric.status}</span>
                            </div>
                            <div className="text-3xl font-black text-white tracking-tighter mb-3">{metric.score}</div>
                            <p className="text-[11px] font-medium text-slate-400 leading-relaxed">{metric.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {report.codeReview && (
                      <div className="space-y-8">
                        <h5 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                          <Terminal size={16} className="text-indigo-400" /> Neural Code Review
                        </h5>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Trace Log</p>
                            <div className="bg-slate-950/50 border border-white/5 p-6 rounded-[2rem] font-mono text-xs text-slate-400 h-64 overflow-y-auto leading-relaxed">
                              {report.codeReview.selectedSnippet}
                            </div>
                          </div>
                          <div className="space-y-4">
                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-2">Optimized Path</p>
                            <div className="bg-indigo-500/[0.03] border border-indigo-500/10 p-6 rounded-[2rem] font-mono text-xs text-indigo-300 h-64 overflow-y-auto leading-relaxed">
                              {report.codeReview.optimizedSolution}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Decrypting Neural Data</p>
                  </div>
                )}
              </div>

              {isAdmin && (
                <div className="px-10 py-8 border-t border-white/5 bg-white/[0.02] flex justify-between items-center shrink-0">
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest max-w-sm">Publishing this telemetry will transmit the final verdict to the entity record.</p>
                  <div className="flex gap-4">
                    <button onClick={() => setSelectedSession(null)} className="px-8 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/10">Abort</button>
                    <button onClick={handleSendReport} disabled={sendingReport} className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                      {sendingReport ? 'Transmitting...' : 'Authorize Verdict'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FeedbackReports;
