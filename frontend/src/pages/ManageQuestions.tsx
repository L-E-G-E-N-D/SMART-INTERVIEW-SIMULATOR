import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit2, Trash2, ChevronDown, AlertCircle,
  Database, Code, Layout, Users, Globe, Shield, Download, Filter, CheckCircle
} from 'lucide-react';
import QuestionModal from '../components/QuestionModal';
import ImportQuestionsModal from '../components/ImportQuestionsModal';
import AdminSidebar from '../components/AdminSidebar';
import DashboardHeader from '../components/DashboardHeader';
import client from '../api/client';
import { motion } from 'framer-motion';

interface Question {
  id: string;
  title: string;
  type: string;
  domain: string;
  difficulty: string;
  status: string;
  source: string;
  category?: string;
  topic?: string;
  problemStatement?: string;
  externalSource?: string;
  createdAt: string;
}

const ManageQuestions: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await client.get('/questions', {
        params: {
          category: filterCategory !== 'ALL' ? filterCategory : undefined,
          status: filterStatus !== 'ALL' ? filterStatus : undefined,
          search: searchQuery || undefined
        }
      });
        
      if (Array.isArray(response.data)) {
         setQuestions(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch questions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [filterCategory, filterStatus, searchQuery]);

  const handleCreateQuestion = async (data: Partial<Question>) => {
    try {
      await client.post('/questions', data);
      fetchQuestions();
    } catch (error) {
      console.error('Failed to create question:', error);
    }
  };

  const handleUpdateQuestion = async (data: Partial<Question>) => {
    if (!selectedQuestion) return;
    try {
      await client.put(`/questions/${selectedQuestion.id}`, data);
      fetchQuestions();
    } catch (error) {
      console.error('Failed to update question:', error);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm('Terminate this question node?')) return;
    try {
      await client.delete(`/questions/${id}`);
      fetchQuestions();
    } catch (error) {
      console.error('Failed to delete question:', error);
    }
  };

  const openEditModal = (question: Question) => {
    setSelectedQuestion(question);
    setIsQuestionModalOpen(true);
  };

  const openCreateModal = () => {
    setSelectedQuestion(null);
    setIsQuestionModalOpen(true);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30">
      <AdminSidebar />

      <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
        <DashboardHeader />

        <div className="space-y-10 pb-12">
            {/* Header Area */}
            <div className="flex justify-between items-end">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                            <Database className="text-white" size={20} />
                        </div>
                        <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Knowledge Vault</h2>
                    </div>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">Neural nodes and simulation patterns</p>
                </div>
                
                <div className="flex gap-4">
                    <button 
                        onClick={() => setIsImportModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-4 bg-white/5 text-slate-300 rounded-2xl border border-white/5 font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
                    >
                        <Download size={16} />
                        Mass Ingestion
                    </button>
                    <button 
                        onClick={openCreateModal}
                        className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-indigo-600/20"
                    >
                        <Plus size={18} className="stroke-[3]" />
                        Sync New Node
                    </button>
                </div>
            </div>

            {/* Tactical Filtering */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 group relative">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search neural paths..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white font-bold placeholder:text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white/[0.05] transition-all"
                    />
                </div>
                
                <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400">
                        <Filter size={18} />
                    </div>
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-14 pr-10 text-white font-bold appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer"
                    >
                        <option value="ALL">All Sectors</option>
                        <option value="DSA">DSA</option>
                        <option value="SYSTEM_DESIGN">System Design</option>
                        <option value="BEHAVIORAL">Behavioral</option>
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={16} />
                </div>

                <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400">
                        <CheckCircle size={18} />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-14 pr-10 text-white font-bold appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer"
                    >
                        <option value="ALL">All Vectors</option>
                        <option value="ACTIVE">Active</option>
                        <option value="DRAFT">Offline</option>
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={16} />
                </div>
            </div>

            {/* Neural Registry Table */}
            <div className="glass-panel rounded-[2.5rem] border border-white/5 overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center p-24 gap-4">
                        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest animate-pulse">Syncing Knowledge Bank</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Node Identity</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Sector</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Intensity</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Origin</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Status</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Ops</th>
                            </tr>
                        </thead>
                        <motion.tbody 
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="divide-y divide-white/[0.02]"
                        >
                            {questions.length > 0 ? (
                                questions.map((q) => (
                                    <motion.tr 
                                        key={q.id} 
                                        variants={itemVariants}
                                        className="group hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="font-bold text-white tracking-tight">{q.title || 'Unknown Cluster'}</div>
                                            <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1">{q.topic || 'General Intelligence'}</div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-indigo-400 font-black text-[10px] uppercase tracking-widest">
                                                {q.category === 'DSA' && <Code size={14} />}
                                                {q.category === 'SYSTEM_DESIGN' && <Layout size={14} />}
                                                {q.category === 'BEHAVIORAL' && <Users size={14} />}
                                                {q.category}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                                                q.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-400/5 border-emerald-400/10' :
                                                q.difficulty === 'MEDIUM' ? 'text-amber-400 bg-amber-400/5 border-amber-400/10' :
                                                'text-rose-400 bg-rose-400/5 border-rose-400/10'
                                            }`}>
                                                {q.difficulty}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center">
                                                    {q.source === 'IMPORTED' ? <Globe size={12} className="text-blue-400" /> : <Shield size={12} className="text-purple-400" />}
                                                </div>
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{q.source === 'IMPORTED' ? q.externalSource : 'Nexus Core'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${q.status === 'ACTIVE' ? 'text-emerald-400' : 'text-slate-600'}`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${q.status === 'ACTIVE' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'}`}></div>
                                                {q.status}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openEditModal(q)} className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl transition-all">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDeleteQuestion(q.id)} className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-8 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center">
                                                <AlertCircle size={32} className="text-slate-700" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-white font-bold uppercase text-sm tracking-tight">Zero Nodes Detected</p>
                                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Adjust your search parameters or ingest new data</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </motion.tbody>
                    </table>
                )}
            </div>
        </div>
      </main>

      <QuestionModal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        onSubmit={selectedQuestion ? handleUpdateQuestion : handleCreateQuestion}
        initialData={(selectedQuestion as any) || undefined}
      />
      
      <ImportQuestionsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={fetchQuestions}
      />
    </div>
  );
};

export default ManageQuestions;

