import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { ArrowRight, Check, Sparkles, Terminal } from 'lucide-react';

interface PastInterview {
  id: string;
  role: string;
  difficulty: string;
  score: number | null;
  status: string;
  startedAt: string;
  endedAt: string | null;
}

const ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'React Developer',
  'Node.js Developer',
  'Python Developer',
  'Java Developer',
  'DSA Interview',
  'HR Interview'
];

const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard'];

const AiInterviewDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string>(ROLES[0]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>(DIFFICULTY_LEVELS[1]);
  const [history, setHistory] = useState<PastInterview[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await client.get<PastInterview[]>('/interview/history');
      setHistory(res.data);
    } catch (error) {
      console.error('Failed to fetch AI interview history', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleStartInterview = async () => {
    if (isStarting) return;
    setIsStarting(true);
    try {
      const res = await client.post<{ sessionId: string }>('/interview/start', {
        role: selectedRole,
        difficulty: selectedDifficulty,
      });
      navigate(`/interview/ai/live/${res.data.sessionId}`);
    } catch (error) {
      console.error('Failed to start AI interview', error);
      alert('Failed to initialize AI Interview. Please try again.');
    } finally {
      setIsStarting(false);
    }
  };

  const filteredHistory = history.filter((h) =>
    h.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30 text-slate-100">
      <Sidebar />

      <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
        <DashboardHeader searchValue={searchTerm} onSearchChange={setSearchTerm} />

        <div className="max-w-7xl mx-auto space-y-12 pb-24 mt-6">
          {/* Header section */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                <Sparkles size={20} className="text-indigo-400" />
              </div>
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">AI Interviewer v2.0</span>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter leading-none">
              AI Adaptive Interview Dashboard
            </h1>
            <p className="text-slate-400 text-lg font-medium">
              Simulate realistic engineering interviews that adapt difficulty dynamically based on your performance.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Setup Form */}
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-slate-900/50 border border-white/5 backdrop-blur-xl p-8 rounded-[2rem] space-y-8">
                <div>
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">
                    1. Select Role Target
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {ROLES.map((role) => {
                      const isSelected = selectedRole === role;
                      return (
                        <button
                          key={role}
                          onClick={() => setSelectedRole(role)}
                          className={`w-full p-4 rounded-xl border text-left text-sm font-semibold transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15'
                              : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                          }`}
                        >
                          <span>{role}</span>
                          {isSelected && <Check size={16} className="stroke-[3]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                <div>
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">
                    2. Choose Initial Difficulty
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTY_LEVELS.map((diff) => {
                      const isSelected = selectedDifficulty === diff;
                      return (
                        <button
                          key={diff}
                          onClick={() => setSelectedDifficulty(diff)}
                          className={`py-3.5 rounded-xl text-center text-xs font-black uppercase tracking-wider transition-all ${
                            isSelected
                              ? 'bg-white text-slate-950 shadow-lg'
                              : 'bg-white/5 text-slate-500 hover:text-white'
                          }`}
                        >
                          {diff}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleStartInterview}
                    disabled={isStarting}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/20 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isStarting ? 'Initializing Room...' : 'Start AI Interview'}
                    <ArrowRight size={16} className="stroke-[3]" />
                  </button>
                </div>
              </div>
            </div>

            {/* History Table */}
            <div className="lg:col-span-2">
              <div className="bg-slate-900/50 border border-white/5 backdrop-blur-xl p-8 rounded-[2rem] min-h-[480px] flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-2">
                      Recent Simulations
                    </h3>
                    <p className="text-xl font-black text-white tracking-tight">Your Adaptive Performance History</p>
                  </div>
                </div>

                {loadingHistory ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                    <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                    <p className="text-xs text-slate-500 uppercase font-black tracking-widest">Loading History</p>
                  </div>
                ) : filteredHistory.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 text-slate-500">
                      <Terminal size={32} />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-white tracking-tight">No Interviews Completed Yet</h4>
                      <p className="text-slate-500 text-xs font-semibold mt-2">
                        Start your first session to unlock AI evaluations and scoring matrices.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 pb-4">
                          <th className="py-4">Role Target</th>
                          <th className="py-4">Difficulty</th>
                          <th className="py-4">Started At</th>
                          <th className="py-4">Score</th>
                          <th className="py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredHistory.map((item) => (
                          <tr key={item.id} className="hover:bg-white/[0.01] transition-colors group">
                            <td className="py-4 pr-4">
                              <span className="text-sm font-bold text-white">{item.role}</span>
                            </td>
                            <td className="py-4">
                              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                                {item.difficulty}
                              </span>
                            </td>
                            <td className="py-4">
                              <span className="text-xs font-semibold text-slate-400">
                                {new Date(item.startedAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </td>
                            <td className="py-4">
                              {item.status === 'COMPLETED' ? (
                                <span className={`text-sm font-black ${
                                  (item.score || 0) >= 80 ? 'text-emerald-400' : (item.score || 0) >= 60 ? 'text-amber-400' : 'text-rose-400'
                                }`}>
                                  {item.score}%
                                </span>
                              ) : (
                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-indigo-500/10 text-indigo-300 rounded border border-indigo-500/20">
                                  In Progress
                                </span>
                              )}
                            </td>
                            <td className="py-4 text-right">
                              {item.status === 'COMPLETED' ? (
                                <button
                                  onClick={() => navigate(`/interview/ai/report/${item.id}`)}
                                  className="text-[10px] font-black uppercase tracking-wider text-white bg-white/5 border border-white/10 px-4 py-2 rounded-lg hover:bg-white hover:text-slate-950 transition-all"
                                >
                                  View Report
                                </button>
                              ) : (
                                <button
                                  onClick={() => navigate(`/interview/ai/live/${item.id}`)}
                                  className="text-[10px] font-black uppercase tracking-wider text-slate-950 bg-indigo-400 px-4 py-2 rounded-lg hover:bg-indigo-300 transition-all"
                                >
                                  Resume
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
      `}</style>
    </div>
  );
};

export default AiInterviewDashboard;
