import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { ArrowLeft, CheckCircle2, AlertTriangle, Lightbulb, Sparkles } from 'lucide-react';

interface Analysis {
  id: string;
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  confidenceScore: number;
  clarityScore: number;
  domainKnowledgeScore: number;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  improvementAreas: string[];
  suggestedTopics: string[];
  verdict: string;
}

interface Session {
  id: string;
  role: string;
  difficulty: string;
  status: string;
  startedAt: string;
  endedAt: string | null;
  score: number | null;
  analysis: Analysis | null;
}

const AiInterviewReport: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await client.get<Session>(`/interview/${sessionId}`);
        setSession(res.data);
      } catch (error) {
        console.error('Failed to fetch interview report', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center space-y-4 text-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">
          Generating Recruiter Hiring Report
        </p>
      </div>
    );
  }

  if (!session || !session.analysis) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center space-y-6 text-slate-100">
        <div className="text-rose-450">
          <AlertTriangle size={48} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black">Report Not Found</h2>
          <p className="text-slate-500 max-w-sm text-sm">
            We could not retrieve an evaluation report for this session. It may not have been completed or evaluated yet.
          </p>
        </div>
        <button
          onClick={() => navigate('/interview/ai/dashboard')}
          className="bg-white text-slate-950 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-105 transition-all"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const { analysis } = session;

  const chartData = [
    { subject: 'Technical Depth', value: analysis.technicalScore * 10 },
    { subject: 'Communication', value: analysis.communicationScore * 10 },
    { subject: 'Problem Solving', value: analysis.problemSolvingScore * 10 },
    { subject: 'Confidence', value: analysis.confidenceScore * 10 },
    { subject: 'Clarity', value: analysis.clarityScore * 10 },
    { subject: 'Domain Depth', value: analysis.domainKnowledgeScore * 10 },
  ];

  return (
    <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30 text-slate-100">
      <Sidebar />

      <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-12 pb-24">
          {/* Header navigation bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/interview/ai/dashboard')}
              className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2"
            >
              <ArrowLeft size={14} />
              Return to Dashboard
            </button>

            <div className="flex items-center gap-4 bg-indigo-500/10 border border-indigo-500/20 px-6 py-3 rounded-2xl">
              <Sparkles size={16} className="text-indigo-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
                Verified Recruiter-Style Evaluation
              </span>
            </div>
          </div>

          {/* Title Hero */}
          <div className="space-y-4">
            <h1 className="text-4xl font-black text-white tracking-tighter leading-none">
              Recruiter-Style Hiring Report
            </h1>
            <p className="text-slate-400 text-lg font-medium">
              Detailed assessment of target role: <span className="text-white font-bold">{session.role}</span> ({session.difficulty}).
            </p>
          </div>

          {/* Recruiter Verdict & Overview Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recommendation Verdict Card */}
            <div className="lg:col-span-2 bg-slate-900/50 border border-white/5 backdrop-blur-xl p-8 rounded-[2rem] flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                    <Sparkles size={20} className="text-indigo-400" />
                  </div>
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Hiring Decision Matrix</span>
                </div>
                <h2 className="text-2xl font-black text-white tracking-tighter leading-none">
                  Recruiter Recommendation
                </h2>
                <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xl">
                  Based on candidate performance across technical evaluations, real-time responses, confidence benchmarks, and domain proficiency.
                </p>
              </div>
              
              <div className="flex items-center gap-6 mt-6">
                <div className={`px-8 py-4 rounded-2xl font-black text-lg uppercase tracking-wider shadow-lg border ${
                  analysis.verdict === 'Strong Hire' 
                    ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/30 shadow-emerald-500/5' 
                    : analysis.verdict === 'Hire'
                    ? 'bg-indigo-950/20 text-indigo-400 border-indigo-500/30 shadow-indigo-500/5'
                    : analysis.verdict === 'Borderline'
                    ? 'bg-amber-950/20 text-amber-500 border-amber-500/30 shadow-amber-500/5'
                    : 'bg-rose-950/20 text-rose-500 border-rose-500/30 shadow-rose-500/5'
                }`}>
                  {analysis.verdict}
                </div>
                <p className="text-xs text-slate-500 font-semibold max-w-[200px]">
                  {analysis.verdict === 'Strong Hire' ? 'Excellent fit. Proceeds directly to team matching.' :
                   analysis.verdict === 'Hire' ? 'Strong candidate. Recommended for onboarding.' :
                   analysis.verdict === 'Borderline' ? 'Passable performance. Gaps need further assessment.' :
                   'Candidate fails to meet current experience bar.'}
                </p>
              </div>
            </div>

            {/* Overall Score Circle */}
            <div className="bg-slate-900/50 border border-white/5 backdrop-blur-xl p-8 rounded-[2rem] flex flex-col items-center justify-center text-center">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6">
                Overall Score
              </h3>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="absolute w-full h-full -rotate-90">
                  <circle
                    cx="88"
                    cy="88"
                    r="80"
                    className="stroke-white/5 stroke-[8] fill-none"
                  />
                  <motion.circle
                    cx="88"
                    cy="88"
                    r="80"
                    className="stroke-indigo-500 stroke-[8] fill-none"
                    strokeDasharray="502.4"
                    initial={{ strokeDashoffset: 502.4 }}
                    animate={{ strokeDashoffset: 502.4 - (502.4 * analysis.overallScore) / 10 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                  />
                </svg>
                <div className="flex flex-col items-center">
                  <span className="text-5xl font-black text-white tracking-tighter">{analysis.overallScore.toFixed(1)}</span>
                  <span className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">out of 10</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 font-semibold mt-6 max-w-[200px]">
                Target role proficiency index compiled from adaptive responses.
              </p>
            </div>
          </div>

          {/* Scores Overview & Radar Chart Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Subscores breakdown */}
            <div className="bg-slate-900/50 border border-white/5 backdrop-blur-xl p-8 rounded-[2rem] space-y-6">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-2">
                Pillar Matrices
              </h3>
              {[
                { label: 'Technical Knowledge', val: analysis.technicalScore, color: 'bg-emerald-500' },
                { label: 'Communication', val: analysis.communicationScore, color: 'bg-indigo-500' },
                { label: 'Confidence', val: analysis.confidenceScore, color: 'bg-rose-500' },
                { label: 'Problem Solving', val: analysis.problemSolvingScore, color: 'bg-sky-500' },
                { label: 'Clarity', val: analysis.clarityScore, color: 'bg-amber-500' },
                { label: 'Domain Knowledge', val: analysis.domainKnowledgeScore, color: 'bg-fuchsia-500' },
              ].map((m) => (
                <div key={m.label} className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-400">{m.label}</span>
                    <span className="text-white font-bold">{m.val.toFixed(1)}/10.0</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${m.val * 10}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className={`h-full ${m.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Recharts Radar Graphic */}
            <div className="bg-slate-900/50 border border-white/5 backdrop-blur-xl p-8 rounded-[2rem] flex flex-col items-center justify-center">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">
                Proficiency Spectrum
              </h3>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                    <PolarGrid stroke="rgba(255, 255, 255, 0.05)" />
                    <PolarAngleAxis
                      dataKey="subject"
                      stroke="#94a3b8"
                      tick={{ fontSize: 10, fontWeight: 700 }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Candidate"
                      dataKey="value"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.25}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Qualitative Insights Row */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Strengths Card */}
            <div className="bg-emerald-950/10 border border-emerald-500/20 p-6 rounded-[2rem] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                  <CheckCircle2 size={16} />
                </div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider">Strengths</h3>
              </div>
              <ul className="space-y-3">
                {(analysis.strengths || []).map((strength, i) => (
                  <li key={i} className="text-slate-300 text-xs font-medium leading-relaxed flex gap-2">
                    <span className="text-emerald-500 font-bold select-none">•</span>
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses Card */}
            <div className="bg-rose-950/10 border border-rose-500/20 p-6 rounded-[2rem] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20 text-rose-400">
                  <AlertTriangle size={16} />
                </div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider">Weaknesses</h3>
              </div>
              <ul className="space-y-3">
                {(analysis.weaknesses || []).map((weakness, i) => (
                  <li key={i} className="text-slate-300 text-xs font-medium leading-relaxed flex gap-2">
                    <span className="text-rose-500 font-bold select-none">•</span>
                    <span>{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Improvement Areas Card */}
            <div className="bg-amber-950/10 border border-amber-500/20 p-6 rounded-[2rem] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-500">
                  <Lightbulb size={16} />
                </div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider">Improvement Areas</h3>
              </div>
              <ul className="space-y-3">
                {(analysis.improvementAreas || []).map((area, i) => (
                  <li key={i} className="text-slate-300 text-xs font-medium leading-relaxed flex gap-2">
                    <span className="text-amber-500 font-bold select-none">•</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Suggested Topics Card */}
            <div className="bg-indigo-950/10 border border-indigo-500/20 p-6 rounded-[2rem] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
                  <Sparkles size={16} />
                </div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider">Suggested Topics</h3>
              </div>
              <ul className="space-y-3">
                {(analysis.suggestedTopics || []).map((topic, i) => (
                  <li key={i} className="text-slate-300 text-xs font-medium leading-relaxed flex gap-2">
                    <span className="text-indigo-400 font-bold select-none">•</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AiInterviewReport;
