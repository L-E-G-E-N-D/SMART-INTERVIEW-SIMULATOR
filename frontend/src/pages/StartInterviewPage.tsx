import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { ArrowRight, Check, AlertCircle, Sparkles, Zap, Layers, MessageSquare, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Tech {
    id: string;
    name: string;
}

interface Role {
    id: string;
    name: string;
    category: string;
    techStack?: Tech[];
    isMern?: boolean;
}

interface RoleSection {
    title: string;
    roles: Role[];
    icon: React.ReactNode;
}

const SECTIONS: RoleSection[] = [
    {
        title: 'Frontend Development',
        icon: <Terminal size={18} className="text-indigo-400" />,
        roles: [
            {
                id: 'fe-dev',
                name: 'Frontend Developer',
                category: 'FRONTEND',
                techStack: [
                    { id: 'react', name: 'React' },
                    { id: 'nextjs', name: 'Next.js' },
                    { id: 'vue', name: 'Vue.js' },
                    { id: 'angular', name: 'Angular' },
                    { id: 'html', name: 'HTML5' },
                    { id: 'css', name: 'CSS3' },
                    { id: 'tailwind', name: 'Tailwind CSS' },
                    { id: 'sass', name: 'SASS/SCSS' },
                    { id: 'typescript', name: 'TypeScript' },
                    { id: 'javascript', name: 'JavaScript' },
                    { id: 'redux', name: 'Redux/Toolkit' },
                    { id: 'testing-library', name: 'Testing Library' },
                    { id: 'jest', name: 'Jest' },
                    { id: 'vite', name: 'Vite' },
                    { id: 'webpack', name: 'Webpack' }
                ]
            },
        ]
    },
    {
        title: 'Backend Development',
        icon: <Layers size={18} className="text-purple-400" />,
        roles: [
            {
                id: 'be-dev',
                name: 'Backend Developer',
                category: 'BACKEND',
                techStack: [
                    { id: 'nodejs', name: 'Node.js' },
                    { id: 'express', name: 'Express' },
                    { id: 'python', name: 'Python' },
                    { id: 'django', name: 'Django' },
                    { id: 'flask', name: 'Flask' },
                    { id: 'fastapi', name: 'FastAPI' },
                    { id: 'java', name: 'Java' },
                    { id: 'spring-boot', name: 'Spring Boot' },
                    { id: 'go', name: 'Golang' },
                    { id: 'postgresql', name: 'PostgreSQL' },
                    { id: 'mongodb', name: 'MongoDB' },
                    { id: 'redis', name: 'Redis' },
                    { id: 'docker', name: 'Docker' },
                    { id: 'aws', name: 'AWS' },
                    { id: 'graphql', name: 'GraphQL' }
                ]
            },
        ]
    },
    {
        title: 'Full Stack Development',
        icon: <Zap size={18} className="text-amber-400" />,
        roles: [
            {
                id: 'fs-dev',
                name: 'Full Stack Developer',
                category: 'FULLSTACK',
                techStack: [
                    { id: 'mern', name: 'MERN Stack' },
                    { id: 'mean', name: 'MEAN Stack' },
                    { id: 't3-stack', name: 'T3 Stack' },
                    { id: 'next-auth', name: 'NextAuth' },
                    { id: 'firebase', name: 'Firebase' },
                    { id: 'prisma', name: 'Prisma ORM' },
                    { id: 'trpc', name: 'tRPC' }
                ]
            },
            {
                id: 'mern-dev',
                name: 'MERN Stack Developer',
                category: 'FULLSTACK',
                isMern: true
            },
        ]
    },
    {
        title: 'Mobile & Specialized',
        icon: <MessageSquare size={18} className="text-rose-400" />,
        roles: [
            {
                id: 'android-dev',
                name: 'Android App Developer',
                category: 'MOBILE',
                techStack: [
                    { id: 'kotlin', name: 'Kotlin' },
                    { id: 'java-mobile', name: 'Java' },
                    { id: 'jetpack', name: 'Jetpack Compose' },
                    { id: 'android-sdk', name: 'Android SDK' },
                    { id: 'retrofit', name: 'Retrofit' }
                ]
            },
            {
                id: 'ios-dev',
                name: 'iOS App Developer',
                category: 'MOBILE',
                techStack: [
                    { id: 'swift', name: 'Swift' },
                    { id: 'swiftui', name: 'SwiftUI' },
                    { id: 'objective-c', name: 'Objective-C' },
                    { id: 'cocoapods', name: 'CocoaPods' }
                ]
            }
        ]
    }
];

const StartInterviewPage: React.FC = () => {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [selectedIntent, setSelectedIntent] = useState<'JOB' | 'INTERNSHIP' | null>(null);
    const [selectedTech, setSelectedTech] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [techSearch, setTechSearch] = useState('');
    const [type, setType] = useState<'TECHNICAL' | 'HR'>('TECHNICAL');
    const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
    const [isCreating, setIsCreating] = useState(false);
    const [showIntentModal, setShowIntentModal] = useState(false);
    const [viewMode, setViewMode] = useState<'SELECTION' | 'CONFIG'>('SELECTION');
    const [alert, setAlert] = useState<{ show: boolean, message: string }>({ show: false, message: '' });

    useEffect(() => {
        if (alert.show) {
            const timer = setTimeout(() => setAlert({ show: false, message: '' }), 3000);
            return () => clearTimeout(timer);
        }
    }, [alert.show]);

    const filteredSections = useMemo(() => {
        if (!searchTerm.trim()) return SECTIONS;
        const term = searchTerm.toLowerCase();
        return SECTIONS.map(section => ({
            ...section,
            roles: section.roles.filter(role =>
                role.name.toLowerCase().includes(term) ||
                role.category.toLowerCase().includes(term)
            )
        })).filter(section => section.roles.length > 0);
    }, [searchTerm]);

    const toggleTech = (techId: string) => {
        setSelectedTech(prev =>
            prev.includes(techId)
                ? prev.filter(id => id !== techId)
                : [...prev, techId]
        );
    };

    const handleRoleSelect = (role: Role) => {
        setSelectedRole(role);
        setShowIntentModal(true);
    };

    const handleIntentSelect = (intent: 'JOB' | 'INTERNSHIP') => {
        setSelectedIntent(intent);
        setShowIntentModal(false);
        setViewMode('CONFIG');
    };

    const handleStart = async () => {
        if (!selectedRole || !selectedIntent || isCreating) return;
        if (!selectedRole.isMern && selectedTech.length === 0) {
            setAlert({ show: true, message: 'Please select at least one technology you use.' });
            return;
        }

        setIsCreating(true);
        try {
            const res = await client.post('/sessions', {
                type,
                difficulty,
                topics: selectedRole.isMern ? ['MERN_STACK'] : selectedTech,
                domain: selectedRole.category,
                metadata: {
                    role: selectedRole.name,
                    intent: selectedIntent,
                    tech: selectedTech
                }
            });
            navigate(`/interview/${res.data.id}`);
        } catch (error) {
            console.error('Failed to create session', error);
            setAlert({ show: true, message: 'Failed to initialize simulation. Please check connection.' });
        } finally {
            setIsCreating(false);
        }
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
        <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30 overflow-hidden">
            <Sidebar />
            
            <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
                <DashboardHeader searchValue={searchTerm} onSearchChange={setSearchTerm} />

                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="max-w-7xl mx-auto space-y-12 pb-40"
                >
                    {/* View 1: Role Selection List */}
                    {viewMode === 'SELECTION' && (
                        <>
                            <motion.div variants={itemVariants} className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                        <Sparkles size={20} className="text-indigo-400" />
                                    </div>
                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Phase 01</span>
                                </div>
                                <h1 className="text-4xl font-black text-white tracking-tighter leading-none">
                                    Select Your Career Path
                                </h1>
                                <p className="text-slate-400 text-lg font-medium">Choose a role to configure your personalized simulation.</p>
                            </motion.div>

                            <motion.div 
                                variants={itemVariants}
                                onClick={() => navigate('/interview/ai/dashboard')}
                                className="p-8 rounded-[2.5rem] bg-gradient-to-r from-indigo-500/25 via-purple-500/15 to-transparent border border-indigo-500/25 hover:border-indigo-400 hover:bg-white/[0.02] cursor-pointer flex items-center justify-between group transition-all relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/15 transition-all"></div>
                                <div className="flex items-center gap-6 relative z-10">
                                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:scale-110 transition-transform">
                                        <Sparkles size={28} className="text-white" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-[9px] font-black uppercase tracking-wider">
                                                AI Personalized
                                            </span>
                                        </div>
                                        <h3 className="text-2xl font-black text-white mt-1 tracking-tight">Resume-Based AI Interview</h3>
                                        <p className="text-slate-400 text-sm font-medium mt-1">Upload your resume to generate a simulation tailored to your specific projects and skills.</p>
                                    </div>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                {filteredSections.map((section) => (
                                    <div key={section.title} className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 text-slate-500">
                                                {section.icon}
                                            </div>
                                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">
                                                {section.title}
                                            </h3>
                                        </div>
                                        <div className="space-y-2">
                                            {section.roles.map((role) => (
                                                <button
                                                    key={role.id}
                                                    onClick={() => handleRoleSelect(role)}
                                                    className="w-full group p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all flex items-center justify-between text-left"
                                                >
                                                    <div className="flex flex-col">
                                                        <span className="text-lg font-black text-slate-300 group-hover:text-white transition-colors">{role.name}</span>
                                                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-1 group-hover:text-indigo-400 transition-colors">Start Configuration</span>
                                                    </div>
                                                    <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        </>
                    )}

                    {/* View 2: Configuration Dashboard */}
                    {viewMode === 'CONFIG' && selectedRole && (
                        <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-12"
                        >
                            <div className="flex items-center justify-between">
                                <div className="space-y-4">
                                    <button 
                                        onClick={() => setViewMode('SELECTION')}
                                        className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2"
                                    >
                                        <ArrowRight size={14} className="rotate-180" />
                                        Back to Roles
                                    </button>
                                    <h1 className="text-4xl font-black text-white tracking-tighter leading-none">
                                        Configuration Dashboard
                                    </h1>
                                    <p className="text-slate-400 text-lg font-medium">Fine-tune your {selectedRole.name.toLowerCase()} simulation.</p>
                                </div>
                                <div className="bg-indigo-600/10 border-2 border-indigo-500/50 px-8 py-6 rounded-[2.5rem] flex items-center gap-6">
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-500 flex items-center justify-center text-white">
                                        <Check size={24} className="stroke-[3]" />
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black text-white tracking-tighter">{selectedRole.name}</h4>
                                        <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest">Preparing for {selectedIntent?.toLowerCase()}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                {/* Parameters */}
                                <div className="lg:col-span-1 space-y-8">
                                    <div className="glass-card p-8 space-y-8">
                                        <div>
                                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6">Threshold & Context</h3>
                                            <div className="space-y-4">
                                                {['TECHNICAL', 'HR'].map(t => (
                                                    <button
                                                        key={t}
                                                        onClick={() => setType(t as any)}
                                                        className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                                                            type === t ? 'bg-white text-slate-950' : 'bg-white/5 text-slate-500 hover:text-white'
                                                        }`}
                                                    >
                                                        {t}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="h-px bg-white/5" />
                                        <div className="space-y-4">
                                            {['EASY', 'MEDIUM', 'HARD'].map(d => (
                                                <button
                                                    key={d}
                                                    onClick={() => setDifficulty(d as any)}
                                                    className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                                                        difficulty === d ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-500 hover:text-white'
                                                    }`}
                                                >
                                                    {d}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Stack Selection */}
                                <div className="lg:col-span-2">
                                    <div className="glass-card p-10 min-h-[400px] flex flex-col">
                                        <div className="flex items-center justify-between mb-10">
                                            <div>
                                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-2">Technology Stack</h3>
                                                <p className="text-xl font-black text-white tracking-tight">Select your technical focus</p>
                                            </div>
                                            <div className="relative w-64">
                                                <Terminal size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                                <input 
                                                    type="text"
                                                    value={techSearch}
                                                    onChange={(e) => setTechSearch(e.target.value)}
                                                    placeholder="Search stack..."
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-[10px] font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50"
                                                />
                                            </div>
                                        </div>

                                        {!selectedRole.isMern ? (
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                {selectedRole.techStack?.filter(t => t.name.toLowerCase().includes(techSearch.toLowerCase())).map((tech) => {
                                                    const isSelected = selectedTech.includes(tech.id);
                                                    return (
                                                        <button
                                                            key={tech.id}
                                                            onClick={() => toggleTech(tech.id)}
                                                            className={`p-5 rounded-[1.5rem] border transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-between ${
                                                                isSelected 
                                                                    ? 'bg-indigo-600 text-white border-indigo-500' 
                                                                    : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/[0.08] hover:text-slate-300'
                                                            }`}
                                                        >
                                                            {tech.name}
                                                            {isSelected && <Check size={14} className="stroke-[4]" />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                                                <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                                    <Sparkles size={40} />
                                                </div>
                                                <div>
                                                    <h4 className="text-2xl font-black text-white tracking-tighter">MERN Stack Pre-configured</h4>
                                                    <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mt-2">MongoDB • Express • React • Node.js</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </motion.div>

                {/* Floating Action Bar */}
                {viewMode === 'CONFIG' && (
                    <div className="fixed bottom-10 right-10 left-[calc(18rem+2.5rem)] z-50">
                        <motion.div 
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="glass-panel p-6 rounded-[2.5rem] border border-white/10 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                        >
                            <div className="flex items-center gap-8 pl-6">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Simulation Readiness</span>
                                    <span className="text-xl font-black text-white tracking-tighter">
                                        {(selectedRole?.isMern || selectedTech.length > 0) ? "Optimal Probing Parameters Locked" : "Select Technologies to Proceed"}
                                    </span>
                                </div>
                            </div>

                            <button 
                                onClick={handleStart}
                                disabled={(!selectedRole?.isMern && selectedTech.length === 0) || isCreating}
                                className={`px-12 py-5 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] flex items-center gap-4 transition-all ${
                                    (selectedRole?.isMern || selectedTech.length > 0) && !isCreating
                                        ? 'bg-white text-slate-950 hover:scale-105 active:scale-95 shadow-2xl shadow-white/10'
                                        : 'bg-white/5 text-slate-600 cursor-not-allowed'
                                }`}
                            >
                                {isCreating ? 'Synchronizing...' : 'Initialize Simulation'}
                                <ArrowRight size={18} className="stroke-[3]" />
                            </button>
                        </motion.div>
                    </div>
                )}
            </main>

            {/* Intent Selection Modal */}
            <AnimatePresence>
                {showIntentModal && selectedRole && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="glass-panel p-12 rounded-[4rem] border border-white/10 max-w-2xl w-full space-y-10"
                        >
                            <div className="text-center space-y-4">
                                <div className="w-20 h-20 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center border border-indigo-500/20 mx-auto">
                                    <Terminal className="text-indigo-400" size={40} />
                                </div>
                                <h2 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">Select Your Objective</h2>
                                <p className="text-slate-400 font-medium">You are configuring a simulation for <span className="text-white font-bold">{selectedRole.name}</span>.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {['JOB', 'INTERNSHIP'].map((intent) => (
                                    <button
                                        key={intent}
                                        onClick={() => handleIntentSelect(intent as any)}
                                        className="group p-8 rounded-[2.5rem] bg-white/[0.03] border-2 border-transparent hover:border-white hover:bg-white transition-all text-left flex flex-col gap-4"
                                    >
                                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
                                            {intent === 'JOB' ? <Zap size={24} /> : <Sparkles size={24} />}
                                        </div>
                                        <div>
                                            <p className="text-2xl font-black text-white group-hover:text-slate-950 transition-colors leading-none tracking-tighter">Preparing for {intent.toLowerCase()}</p>
                                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2 group-hover:text-slate-600">Start {intent === 'JOB' ? 'Professional' : 'Early Career'} track</p>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <button 
                                onClick={() => setShowIntentModal(false)}
                                className="w-full py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
                            >
                                Cancel Selection
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Custom Alert Overlay */}
            <AnimatePresence>
                {alert.show && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="glass-panel p-10 rounded-[3rem] border border-white/10 max-w-md w-full text-center space-y-6"
                        >
                            <div className="w-20 h-20 bg-rose-500/10 rounded-[2rem] flex items-center justify-center border border-rose-500/20 mx-auto shadow-inner">
                                <AlertCircle className="text-rose-400" size={40} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-white tracking-tighter uppercase">Validation Error</h3>
                                <p className="text-slate-400 font-medium leading-relaxed">{alert.message}</p>
                            </div>
                            <button 
                                onClick={() => setAlert({ show: false, message: '' })}
                                className="w-full py-4 bg-white text-slate-950 rounded-2xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5"
                            >
                                Re-configure
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StartInterviewPage;
