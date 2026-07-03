import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Upload, CheckCircle, Sparkles, Brain, Code, Layers,
    MessageSquare, ArrowRight, X, ChevronRight, Zap, RefreshCw, User
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import client from '../api/client';

interface ParsedResume {
    skills: string[];
    experience: { company: string; role: string; duration: string; description: string }[];
    projects: { name: string; description: string; technologies: string[] }[];
    education: { institution: string; degree: string; year: string }[];
}

const INTERVIEW_MODES = [
    {
        id: 'RESUME_BASED',
        label: 'Resume-Based',
        description: 'AI generates personalized questions from your resume skills and projects',
        icon: <User size={22} />,
        color: 'indigo',
        gradient: 'from-indigo-500 to-purple-600',
        badge: 'AI Personalized',
        requiresResume: true,
    },
    {
        id: 'DSA',
        label: 'DSA Deep Dive',
        description: 'Data structures, algorithms, and problem-solving challenges',
        icon: <Code size={22} />,
        color: 'emerald',
        gradient: 'from-emerald-500 to-teal-600',
        badge: 'Technical',
        requiresResume: false,
    },
    {
        id: 'SYSTEM_DESIGN',
        label: 'System Design',
        description: 'Architect scalable systems under senior-level constraints',
        icon: <Layers size={22} />,
        color: 'amber',
        gradient: 'from-amber-500 to-orange-600',
        badge: 'Advanced',
        requiresResume: false,
    },
    {
        id: 'BEHAVIORAL',
        label: 'Behavioral',
        description: 'STAR-format competency and situational questions',
        icon: <MessageSquare size={22} />,
        color: 'rose',
        gradient: 'from-rose-500 to-pink-600',
        badge: 'Soft Skills',
        requiresResume: false,
    },
    {
        id: 'HR',
        label: 'HR Round',
        description: 'Cultural fit, motivation, and career goal assessment',
        icon: <Brain size={22} />,
        color: 'purple',
        gradient: 'from-purple-500 to-indigo-600',
        badge: 'HR',
        requiresResume: false,
    },
];

const ResumeUploadPage: React.FC = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'parsed' | 'error'>('idle');
    const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [selectedMode, setSelectedMode] = useState<string>('');
    const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
    const [isLaunching, setIsLaunching] = useState(false);

    const handleFileDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const dropped = e.dataTransfer.files[0];
        if (dropped?.type === 'application/pdf') {
            setFile(dropped);
            handleUpload(dropped);
        } else {
            setErrorMsg('Only PDF files are supported.');
        }
    }, []);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
            handleUpload(selected);
        }
    };

    const handleUpload = async (f: File) => {
        setUploadState('uploading');
        setErrorMsg('');
        const formData = new FormData();
        formData.append('resume', f);

        try {
            const res = await client.post('/resume/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setParsedResume(res.data);
            setUploadState('parsed');
        } catch {
            setUploadState('error');
            setErrorMsg('Failed to parse resume. Please ensure it is a readable PDF.');
        }
    };

    const handleLaunch = async () => {
        if (!selectedMode || isLaunching) return;
        setIsLaunching(true);

        try {
            const payload: {
                type: string;
                domain: string;
                difficulty: string;
                topics: string[];
                mode: string;
                resumeData?: ParsedResume;
            } = {
                type: selectedMode === 'HR' ? 'HR' : selectedMode === 'RESUME_BASED' ? 'RESUME_BASED' : 'TECHNICAL',
                domain: selectedMode === 'RESUME_BASED' ? 'RESUME' :
                        selectedMode === 'DSA' ? 'DSA' :
                        selectedMode === 'SYSTEM_DESIGN' ? 'SYSTEM_DESIGN' :
                        selectedMode === 'BEHAVIORAL' ? 'BEHAVIORAL' : 'DSA',
                difficulty,
                topics: parsedResume?.skills?.slice(0, 5) || ['General'],
                mode: selectedMode,
            };

            if (selectedMode === 'RESUME_BASED' && parsedResume) {
                payload.resumeData = parsedResume;
            }

            const res = await client.post('/sessions', payload);
            navigate(`/interview/${res.data.id}`);
        } catch {
            setErrorMsg('Failed to initialize interview session.');
        } finally {
            setIsLaunching(false);
        }
    };

    const selectedModeData = INTERVIEW_MODES.find(m => m.id === selectedMode);

    return (
        <div className="flex bg-[#0B0E14] min-h-screen font-sans selection:bg-indigo-500/30">
            <Sidebar />

            <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
                <DashboardHeader />

                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-5xl mx-auto space-y-14 pb-32"
                >
                    {/* Page Header */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                                <Sparkles size={20} className="text-white" />
                            </div>
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">AI-Powered Intelligence</span>
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter">
                            Configure Your Interview
                        </h1>
                        <p className="text-slate-400 font-medium max-w-2xl leading-relaxed">
                            Upload your resume for a fully personalized AI simulation, or choose a specialized mode for targeted practice.
                        </p>
                    </div>

                    {/* ─── Step 1: Resume Upload ─── */}
                    <div className="space-y-6">
                        <SectionLabel step="01" title="Upload Resume" subtitle="Optional — required for Resume-Based mode" />

                        <AnimatePresence mode="wait">
                            {uploadState === 'idle' && (
                                <motion.div
                                    key="idle"
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleFileDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`relative border-2 border-dashed rounded-[2.5rem] p-16 flex flex-col items-center justify-center gap-6 cursor-pointer transition-all group ${
                                        isDragging
                                            ? 'border-indigo-500 bg-indigo-500/10'
                                            : 'border-white/10 hover:border-indigo-500/50 hover:bg-white/[0.02]'
                                    }`}
                                >
                                    <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                                        <Upload size={36} className="text-indigo-400" />
                                    </div>
                                    <div className="text-center space-y-2">
                                        <p className="text-white font-black text-xl tracking-tight">Drop your resume here</p>
                                        <p className="text-slate-500 font-medium text-sm">PDF only, max 5MB</p>
                                    </div>
                                    <div className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest group-hover:scale-105 transition-transform shadow-lg shadow-indigo-600/30">
                                        Browse File
                                    </div>
                                    <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleFileSelect} />
                                </motion.div>
                            )}

                            {uploadState === 'uploading' && (
                                <motion.div
                                    key="uploading"
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="border border-white/10 rounded-[2.5rem] p-16 flex flex-col items-center gap-6 bg-white/[0.02]"
                                >
                                    <div className="relative w-16 h-16">
                                        <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
                                        <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-white font-black text-lg">Analyzing Resume</p>
                                        <p className="text-slate-500 text-sm font-medium">AI is extracting your skills and experience...</p>
                                    </div>
                                </motion.div>
                            )}

                            {uploadState === 'parsed' && parsedResume && (
                                <motion.div
                                    key="parsed"
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                    className="border border-emerald-500/30 bg-emerald-500/5 rounded-[2.5rem] p-8 space-y-8"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                                                <CheckCircle size={24} className="text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="text-white font-black text-lg tracking-tight">Resume Parsed Successfully</p>
                                                <p className="text-slate-500 text-xs font-black uppercase tracking-widest">{file?.name}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => { setUploadState('idle'); setFile(null); setParsedResume(null); }}
                                            className="p-2 bg-white/5 text-slate-500 hover:text-white rounded-xl transition-all"
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {/* Skills */}
                                        <div className="bg-white/5 rounded-2xl p-5 space-y-3 border border-white/5">
                                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Skills Detected</p>
                                            <div className="flex flex-wrap gap-2">
                                                {(parsedResume.skills || []).slice(0, 12).map((s) => (
                                                    <span key={s} className="px-3 py-1 bg-indigo-500/10 text-indigo-300 text-[10px] font-black uppercase tracking-wider rounded-lg border border-indigo-500/20">
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Projects */}
                                        <div className="bg-white/5 rounded-2xl p-5 space-y-3 border border-white/5">
                                            <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Projects Found</p>
                                            <div className="space-y-2">
                                                {(parsedResume.projects || []).slice(0, 3).map((p) => (
                                                    <div key={p.name} className="flex items-center gap-2">
                                                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full flex-shrink-0" />
                                                        <span className="text-sm text-slate-300 font-medium truncate">{p.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Experience */}
                                        <div className="bg-white/5 rounded-2xl p-5 space-y-3 border border-white/5">
                                            <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Experience</p>
                                            <div className="space-y-2">
                                                {(parsedResume.experience || []).slice(0, 3).map((e) => (
                                                    <div key={e.company} className="flex items-start gap-2">
                                                        <div className="w-1.5 h-1.5 bg-amber-400 rounded-full flex-shrink-0 mt-1.5" />
                                                        <div>
                                                            <p className="text-sm text-slate-300 font-bold">{e.role}</p>
                                                            <p className="text-[10px] text-slate-600 uppercase tracking-widest">{e.company}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {uploadState === 'error' && (
                                <motion.div
                                    key="error"
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="border border-rose-500/30 bg-rose-500/5 rounded-[2.5rem] p-10 flex items-center gap-6"
                                >
                                    <div className="w-14 h-14 bg-rose-500/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                                        <X size={28} className="text-rose-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-white font-black text-lg">Parse Failed</p>
                                        <p className="text-slate-400 text-sm">{errorMsg}</p>
                                    </div>
                                    <button
                                        onClick={() => { setUploadState('idle'); setFile(null); }}
                                        className="px-6 py-3 bg-white/10 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-all"
                                    >
                                        Retry
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* ─── Step 2: Interview Mode ─── */}
                    <div className="space-y-6">
                        <SectionLabel step="02" title="Select Interview Mode" subtitle="Choose the type of simulation to run" />

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {INTERVIEW_MODES.map((mode) => {
                                const isSelected = selectedMode === mode.id;
                                const isDisabled = mode.requiresResume && uploadState !== 'parsed';
                                return (
                                    <motion.button
                                        key={mode.id}
                                        whileHover={!isDisabled ? { y: -4 } : {}}
                                        whileTap={!isDisabled ? { scale: 0.97 } : {}}
                                        onClick={() => !isDisabled && setSelectedMode(mode.id)}
                                        disabled={isDisabled}
                                        className={`relative p-6 rounded-[2rem] border-2 text-left transition-all ${
                                            isDisabled
                                                ? 'border-white/5 bg-white/[0.01] opacity-40 cursor-not-allowed'
                                                : isSelected
                                                    ? 'border-indigo-500 bg-indigo-500/10 shadow-2xl shadow-indigo-500/20'
                                                    : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                                        }`}
                                    >
                                        {mode.requiresResume && (
                                            <div className="absolute top-4 right-4 flex items-center gap-1 bg-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-lg border border-indigo-500/30">
                                                <Zap size={10} />
                                                AI
                                            </div>
                                        )}

                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${mode.gradient} text-white shadow-lg`}>
                                            {mode.icon}
                                        </div>

                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-black text-white text-base">{mode.label}</h3>
                                                {isSelected && <CheckCircle size={16} className="text-indigo-400 flex-shrink-0" />}
                                            </div>
                                            <p className="text-slate-500 text-sm font-medium leading-relaxed">{mode.description}</p>
                                        </div>

                                        <span className="mt-4 inline-block text-[9px] font-black uppercase tracking-widest text-slate-600">
                                            {mode.badge}
                                        </span>

                                        {isSelected && (
                                            <motion.div
                                                layoutId="mode-glow"
                                                className="absolute inset-0 rounded-[2rem] border border-indigo-500/50 pointer-events-none"
                                            />
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ─── Step 3: Difficulty ─── */}
                    <div className="space-y-6">
                        <SectionLabel step="03" title="Set Difficulty" subtitle="Controls question complexity and depth" />

                        <div className="flex gap-4">
                            {(['EASY', 'MEDIUM', 'HARD'] as const).map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setDifficulty(d)}
                                    className={`flex-1 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] transition-all border-2 ${
                                        difficulty === d
                                            ? d === 'EASY'
                                                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                                                : d === 'MEDIUM'
                                                    ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                                                    : 'border-rose-500 bg-rose-500/10 text-rose-400'
                                            : 'border-white/10 bg-white/[0.02] text-slate-600 hover:border-white/20'
                                    }`}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* ─── Floating Launch Bar ─── */}
                <div className="fixed bottom-10 right-10 left-[calc(18rem+2.5rem)] z-50">
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-[#0D1017]/90 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-5 flex items-center justify-between shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
                    >
                        <div className="flex items-center gap-8 pl-4">
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Selected Mode</p>
                                <p className="text-white font-black tracking-tight">
                                    {selectedModeData?.label || 'No Mode Selected'}
                                </p>
                            </div>
                            <div className="h-8 w-px bg-white/5" />
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Difficulty</p>
                                <p className="text-white font-black tracking-tight">{difficulty}</p>
                            </div>
                            {uploadState === 'parsed' && (
                                <>
                                    <div className="h-8 w-px bg-white/5" />
                                    <div className="flex items-center gap-2 text-emerald-400">
                                        <CheckCircle size={16} />
                                        <span className="text-xs font-black uppercase tracking-widest">Resume Ready</span>
                                    </div>
                                </>
                            )}
                        </div>

                        <button
                            onClick={handleLaunch}
                            disabled={!selectedMode || isLaunching}
                            className={`px-10 py-4 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] flex items-center gap-3 transition-all ${
                                selectedMode && !isLaunching
                                    ? 'bg-white text-slate-950 hover:scale-105 active:scale-95 shadow-2xl shadow-white/10'
                                    : 'bg-white/5 text-slate-600 cursor-not-allowed'
                            }`}
                        >
                            {isLaunching ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-slate-600 border-t-slate-950 rounded-full animate-spin" />
                                    Launching...
                                </>
                            ) : (
                                <>
                                    Launch Interview
                                    <ArrowRight size={18} className="stroke-[3]" />
                                </>
                            )}
                        </button>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

// ─── Helper ───────────────────────────────────────────────
const SectionLabel = ({ step, title, subtitle }: { step: string; title: string; subtitle: string }) => (
    <div className="flex items-center gap-5">
        <div className="w-10 h-10 bg-indigo-600/20 border border-indigo-500/30 rounded-xl flex items-center justify-center">
            <span className="text-indigo-400 font-black text-xs">{step}</span>
        </div>
        <div>
            <h2 className="text-lg font-black text-white tracking-tight">{title}</h2>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{subtitle}</p>
        </div>
        <div className="h-px flex-1 bg-white/5" />
        <ChevronRight size={16} className="text-slate-700" />
    </div>
);

export default ResumeUploadPage;
