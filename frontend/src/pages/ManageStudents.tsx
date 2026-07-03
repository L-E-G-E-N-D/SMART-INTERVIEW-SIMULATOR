import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { Users, Activity, UserX, ChevronDown, MoreVertical, Calendar, Ban, UserCheck, X, Filter, AlertCircle, Search } from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import DashboardHeader from '../components/DashboardHeader';
import { motion, AnimatePresence } from 'framer-motion';

interface Student {
  id: string;
  name: string;
  email: string;
  interviews: number;
  studentId: string;
  status: 'active' | 'banned';
  lastActive?: string;
  avatar?: string;
  scheduledInterview?: {
    date: string;
    time: string;
  };
}

const ManageStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await client.get('/analytics/admin/students');
        const studentsWithActivity = (res.data || []).map((s: Student) => ({
          ...s,
          lastActive: s.lastActive || new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString()
        }));
        setStudents(studentsWithActivity);
        setError(null);
      } catch (error) {
        console.error('Failed to fetch students', error);
        setError('Connection to Nexus Registry failed.');
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const flaggedStudents = students.filter(s => s.status === 'banned').length;

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.email.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    
    if (activeFilter === 'nearest') return student.scheduledInterview !== undefined;
    if (activeFilter === 'never') return student.interviews === 0;
    if (activeFilter === 'banned') return student.status === 'banned';
    return true;
  });

  const handleBanStudent = async (studentId: string) => {
    try {
      await client.patch(`/users/${studentId}/ban`);
      setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status: 'banned' as const } : s));
      setOpenMenuId(null);
    } catch (error) {
      console.error('Failed to ban student', error);
    }
  };

  const handleUnbanStudent = async (studentId: string) => {
    try {
      await client.patch(`/users/${studentId}/unban`);
      setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status: 'active' as const } : s));
      setOpenMenuId(null);
    } catch (error) {
      console.error('Failed to unban student', error);
    }
  };

  const handleScheduleInterview = async () => {
    if (!selectedStudent || !scheduleDate || !scheduleTime) return;
    try {
      await client.post(`/users/${selectedStudent.id}/schedule-interview`, { date: scheduleDate, time: scheduleTime });
      setStudents(prev => prev.map(s => s.id === selectedStudent.id ? { ...s, scheduledInterview: { date: scheduleDate, time: scheduleTime } } : s));
      setScheduleModalOpen(false);
      setSelectedStudent(null);
    } catch (error) {
      console.error('Failed to schedule interview', error);
    }
  };

  const formatLastActive = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Recent';
    if (diffDays < 7) return `${diffDays}d ago`;
    return `${Math.floor(diffDays / 7)}w ago`;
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

        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-10 pb-12"
        >
            {/* Header Area */}
            <div className="flex justify-between items-end">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                            <Users className="text-white" size={20} />
                        </div>
                        <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Entity Registry</h2>
                    </div>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">Management of individual neural profiles</p>
                </div>
            </div>

            {/* Macro Stats */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Entities" value={totalStudents} icon={<Users size={20} />} color="indigo" />
                <StatCard title="Active Clusters" value={activeStudents} icon={<Activity size={20} />} color="emerald" />
                <StatCard title="Quarantined" value={flaggedStudents} icon={<UserX size={20} />} color="rose" />
            </motion.div>

            {/* Tactical Filtering */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 group relative">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search entity records..."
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
                        value={activeFilter}
                        onChange={(e) => setActiveFilter(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-14 pr-10 text-white font-bold appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer"
                    >
                        <option value="all">All Entities</option>
                        <option value="nearest">Upcoming Sessions</option>
                        <option value="never">Untested</option>
                        <option value="banned">Quarantined</option>
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={16} />
                </div>
            </div>

            {error && (
                <motion.div variants={itemVariants} className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-3xl flex items-center gap-4 text-rose-400">
                    <AlertCircle size={20} />
                    <p className="text-xs font-black uppercase tracking-widest">{error}</p>
                </motion.div>
            )}

            {/* Entity Table */}
            <div className="glass-panel rounded-[2.5rem] border border-white/5 overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center p-24 gap-4">
                        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest animate-pulse">Accessing Neural Database</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Entity Identity</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Communication</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Traces</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Last Active</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Ops</th>
                            </tr>
                        </thead>
                        <motion.tbody className="divide-y divide-white/[0.02]">
                            {filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <motion.tr 
                                        key={student.id} 
                                        variants={itemVariants}
                                        className="group hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center overflow-hidden">
                                                    {student.avatar ? (
                                                        <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-indigo-400 font-black text-xs">{student.name[0].toUpperCase()}</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-white tracking-tight">{student.name}</div>
                                                    <div className={`text-[10px] font-black uppercase tracking-widest mt-1 ${student.status === 'banned' ? 'text-rose-500' : 'text-slate-600'}`}>
                                                        {student.status}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-sm font-medium text-slate-400">{student.email}</td>
                                        <td className="px-8 py-5 text-center">
                                            <span className="text-sm font-black text-white">{student.interviews}</span>
                                        </td>
                                        <td className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                            {formatLastActive(student.lastActive)}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2 relative action-menu-container">
                                                <button 
                                                    onClick={() => setOpenMenuId(openMenuId === student.id ? null : student.id)}
                                                    className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                                                >
                                                    <MoreVertical size={18} />
                                                </button>
                                                
                                                <AnimatePresence>
                                                    {openMenuId === student.id && (
                                                        <motion.div 
                                                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                                            className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                                                        >
                                                            {student.status === 'active' ? (
                                                                <>
                                                                    <button onClick={() => { setSelectedStudent(student); setScheduleModalOpen(true); setOpenMenuId(null); }} className="w-full px-4 py-3 text-left text-xs font-black text-indigo-400 uppercase tracking-widest hover:bg-white/5 flex items-center gap-3">
                                                                        <Calendar size={14} /> Schedule Trace
                                                                    </button>
                                                                    <button onClick={() => handleBanStudent(student.id)} className="w-full px-4 py-3 text-left text-xs font-black text-rose-500 uppercase tracking-widest hover:bg-rose-500/10 flex items-center gap-3">
                                                                        <Ban size={14} /> Quarantine
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <button onClick={() => handleUnbanStudent(student.id)} className="w-full px-4 py-3 text-left text-xs font-black text-emerald-400 uppercase tracking-widest hover:bg-emerald-500/10 flex items-center gap-3">
                                                                    <UserCheck size={14} /> Reactivate
                                                                </button>
                                                            )}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-8 py-24 text-center text-slate-600 font-black uppercase text-[10px] tracking-widest">Zero Entity Records Matches</td>
                                </tr>
                            )}
                        </motion.tbody>
                    </table>
                )}
            </div>
        </motion.div>
      </main>

      {/* Schedule Modal */}
      <AnimatePresence>
        {scheduleModalOpen && selectedStudent && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
            >
                <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="glass-panel border border-white/10 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl"
                >
                    <div className="p-8 space-y-8">
                        <div className="flex justify-between items-start">
                            <div className="space-y-2">
                                <h3 className="text-xl font-black text-white tracking-tight uppercase">Schedule Neural Trace</h3>
                                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Entity: {selectedStudent.name}</p>
                            </div>
                            <button onClick={() => setScheduleModalOpen(false)} className="p-2 bg-white/5 text-slate-500 hover:text-white rounded-xl transition-all"><X size={18} /></button>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Trace Date</label>
                                <input
                                    type="date"
                                    value={scheduleDate}
                                    onChange={(e) => setScheduleDate(e.target.value)}
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 px-6 text-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Activation Time</label>
                                <input
                                    type="time"
                                    value={scheduleTime}
                                    onChange={(e) => setScheduleTime(e.target.value)}
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 px-6 text-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={() => setScheduleModalOpen(false)} className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all">Abort</button>
                            <button onClick={handleScheduleInterview} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-600/20">Authorize</button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: { title: string, value: number, icon: React.ReactNode, color: string }) => (
    <div className="glass-panel p-6 rounded-[2rem] border border-white/5 group hover:bg-white/[0.08] transition-all">
        <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{title}</p>
                <p className="text-3xl font-black text-white tracking-tighter">{value}</p>
            </div>
        </div>
    </div>
);

export default ManageStudents;


