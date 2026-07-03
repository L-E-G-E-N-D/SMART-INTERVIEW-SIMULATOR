import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  ArrowRight, 
  Cpu, 
  BarChart3, 
  MessageSquare, 
  Mic, 
  CheckCircle2, 
  Users, 
  Globe, 
  Zap, 
  Code, 
  BrainCircuit,
  Menu,
  X,
  Plus,
  Minus,
  Sparkles,
  LayoutDashboard,
  Github
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import SISLogo from '../components/SISLogo';

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How it Works', href: '#how-it-works' },
    { name: 'Interviews', href: '#roles' },
    { name: 'Pricing', href: '#pricing' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
      isScrolled ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-1 group">
          <SISLogo size={48} className="text-indigo-500 group-hover:scale-110 transition-transform" />
          <span className="text-2xl font-black text-white tracking-tighter">SIS</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
              {link.name}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link to="/login" className="text-sm font-semibold text-white px-6 py-2 hover:text-indigo-400 transition-colors">
            Login
          </Link>
          <Link to="/signup" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
            Sign Up Free
          </Link>
        </div>

        <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-slate-900 border-b border-white/5 overflow-hidden"
          >
            <div className="px-6 py-8 flex flex-col gap-6">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="text-lg font-bold text-slate-300"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <hr className="border-white/5" />
              <Link to="/login" className="text-lg font-bold text-white">Login</Link>
              <Link to="/signup" className="bg-indigo-600 text-center py-4 rounded-2xl font-black text-white">Sign Up Free</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-8 rounded-[2rem] bg-white/[0.03] border border-white/5 hover:border-indigo-500/30 transition-all group relative overflow-hidden"
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl group-hover:bg-indigo-500/10 transition-colors" />
    <div className="w-14 h-14 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

const RoleCard = ({ title, tech, duration }: { title: string, tech: string[], duration: string }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className="p-6 rounded-3xl bg-slate-900/50 border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer group"
  >
    <div className="flex justify-between items-start mb-4">
      <div className="flex flex-col">
        <h4 className="text-lg font-black text-white group-hover:text-indigo-400 transition-colors">{title}</h4>
        <div className="flex gap-2 mt-2">
          {tech.map(t => (
            <span key={t} className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-white/5 px-2 py-1 rounded-md">{t}</span>
          ))}
        </div>
      </div>
    </div>
    <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
      <Zap size={12} className="text-indigo-400" />
      {duration} Simulation
    </div>
  </motion.div>
);

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-white/5">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-6 flex items-center justify-between text-left hover:text-indigo-400 transition-colors"
      >
        <span className="text-lg font-bold text-white">{question}</span>
        {isOpen ? <Minus size={20} className="text-indigo-500" /> : <Plus size={20} className="text-slate-500" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-6 text-slate-400 leading-relaxed">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main Page ---

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const radarData = [
    { subject: 'Coding', A: 85, fullMark: 100 },
    { subject: 'System Design', A: 70, fullMark: 100 },
    { subject: 'Behavioral', A: 95, fullMark: 100 },
    { subject: 'Problem Solving', A: 80, fullMark: 100 },
    { subject: 'Communication', A: 90, fullMark: 100 },
  ];

  const lineData = [
    { name: 'W1', score: 65 },
    { name: 'W2', score: 72 },
    { name: 'W3', score: 68 },
    { name: 'W4', score: 85 },
    { name: 'W5', score: 82 },
    { name: 'W6', score: 91 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      <Navbar />

      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-40 px-6 overflow-hidden">
        {/* Animated Background Blobs */}
        <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] bg-purple-600/10 rounded-full blur-[120px] animate-pulse pointer-events-none" />
        
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-8"
            >
              <Sparkles size={14} className="text-indigo-400" />
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Next-Gen AI Intelligence</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-[0.9] mb-8"
            >
              Practice Real <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">Technical Interviews</span> <br />
              with AI.
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-12"
            >
              Get interview ready with personalized AI evaluation, real-time feedback, and role-specific simulations designed by top engineering leaders.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-16"
            >
              <button 
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto bg-white text-slate-950 px-10 py-5 rounded-[1.25rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-xl shadow-white/5 active:scale-95"
              >
                Start Free Interview <ArrowRight size={18} />
              </button>
              <button className="w-full sm:w-auto bg-white/5 border border-white/10 text-white px-10 py-5 rounded-[1.25rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-white/10 transition-all active:scale-95">
                Watch Demo
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-10 opacity-40 grayscale"
            >
              <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" className="h-6" alt="Amazon" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" className="h-6" alt="Google" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b9/Slack_Technologies_Logo.svg" className="h-6" alt="Slack" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/0/01/LinkedIn_Logo.svg" className="h-6" alt="LinkedIn" />
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotateY: -10 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="flex-1 relative perspective-1000 hidden lg:block"
          >
            <div className="relative z-10 glass-panel rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl shadow-indigo-600/20">
              <div className="h-10 bg-white/5 border-b border-white/5 flex items-center px-6 gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-500/50" />
                <div className="w-2 h-2 rounded-full bg-amber-500/50" />
                <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
              </div>
              <div className="aspect-[4/3] bg-slate-900/80 p-8 flex flex-col gap-6">
                {/* Mockup UI */}
                <div className="flex gap-6 h-full">
                  <div className="flex-1 bg-black/40 rounded-3xl border border-white/5 p-6 flex flex-col gap-4">
                     <div className="h-4 w-1/2 bg-white/10 rounded-full" />
                     <div className="h-4 w-3/4 bg-white/10 rounded-full" />
                     <div className="flex-1 bg-white/5 rounded-2xl flex items-center justify-center">
                        <Code className="text-slate-700" size={48} />
                     </div>
                  </div>
                  <div className="w-48 bg-white/5 rounded-3xl border border-white/5 p-4 flex flex-col gap-3">
                     <div className="w-8 h-8 rounded-full bg-indigo-500/20" />
                     <div className="h-3 w-full bg-white/10 rounded-full" />
                     <div className="h-3 w-2/3 bg-white/10 rounded-full" />
                     <div className="mt-auto h-20 w-full bg-indigo-500/10 rounded-xl" />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Cards */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-10 -right-10 z-20 bg-slate-900 border border-white/10 p-5 rounded-2xl shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Evaluation Score</p>
                  <p className="text-lg font-black text-white">94/100</p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-6 -left-10 z-20 bg-slate-900 border border-white/10 p-5 rounded-2xl shadow-2xl"
            >
               <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
                  <BrainCircuit size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Confidence</p>
                  <p className="text-lg font-black text-white">Elite</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">Engineered for Success</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
              Our platform combines state-of-the-art LLMs with proprietary interview data to create the most realistic simulation environment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<Cpu />}
              title="AI Interviewer"
              description="Context-aware AI that follows up on your answers and digs deeper into your logic."
            />
            <FeatureCard 
              icon={<Users />}
              title="Role-Based"
              description="Tailored scenarios for Frontend, Backend, DevOps, Data Science, and more."
            />
            <FeatureCard 
              icon={<BarChart3 />}
              title="Real-Time Analytics"
              description="Get instant scoring on communication, technical accuracy, and logic."
            />
            <FeatureCard 
              icon={<MessageSquare />}
              title="Smart Feedback"
              description="Actionable pointers on how to improve your specific weak areas after every session."
            />
             <FeatureCard 
              icon={<LayoutDashboard />}
              title="Analytics Dashboard"
              description="Track your growth across different domains and difficulties over time."
            />
            <FeatureCard 
              icon={<Zap />}
              title="Difficulty Levels"
              description="Scale from Easy to Hard to match your current preparation level."
            />
            <FeatureCard 
              icon={<Mic />}
              title="Voice Interviews"
              description="Practice verbal communication with our voice-to-text interview engine."
            />
            <FeatureCard 
              icon={<ShieldCheck />}
              title="Follow-Up Engine"
              description="Our AI doesn't just ask questions; it probes your understanding like a real interviewer."
            />
          </div>
        </div>
      </section>

      {/* --- HOW IT WORKS SECTION --- */}
      <section id="how-it-works" className="py-32 px-6 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
           <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">How SIS Works</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
              Start your journey to becoming interview-ready in three simple steps.
            </p>
          </div>

          <div className="relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-y-1/2 pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 relative z-10">
              {[
                { step: '01', title: 'Choose Your Role', desc: 'Select your target engineering domain from Frontend to Mobile Development.', icon: <Users className="text-indigo-400" /> },
                { step: '02', title: 'Job or Internship?', desc: 'Tailor the simulation for professional career shifts or early-career internships.', icon: <Zap className="text-indigo-400" /> },
                { step: '03', title: 'Select Your Stack', desc: 'Lock in the specific technologies you use to receive specialized technical probing.', icon: <CheckCircle2 className="text-indigo-400" /> }
              ].map((s, idx) => (
                <div key={idx} className="flex flex-col items-center text-center group">
                  <div className="w-20 h-20 bg-slate-900 border border-white/10 rounded-[2.5rem] flex items-center justify-center text-2xl font-black mb-8 group-hover:bg-indigo-600 transition-all group-hover:scale-110">
                    <span className="group-hover:hidden">{s.step}</span>
                    <div className="hidden group-hover:block text-white">{s.icon}</div>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">{s.title}</h3>
                  <p className="text-slate-400 leading-relaxed max-w-[250px]">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- ROLE-BASED INTERVIEWS SECTION --- */}
      <section id="roles" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-20">
            <div className="text-left">
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">Choose Your Path</h2>
              <p className="text-slate-400 max-w-xl text-lg leading-relaxed">
                Specialized interview loops designed for every engineering domain.
              </p>
            </div>
            <button className="text-indigo-400 font-bold hover:text-white transition-colors flex items-center gap-2 text-sm uppercase tracking-[0.2em]">
              View All 20+ Roles <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <RoleCard title="Frontend Developer Intern" tech={['HTML/CSS', 'JS', 'React']} duration="30m" />
            <RoleCard title="Frontend Developer" tech={['Next.js', 'Tailwind', 'TS']} duration="45m" />
            <RoleCard title="Backend Developer Intern" tech={['Node.js', 'SQL', 'APIs']} duration="45m" />
            <RoleCard title="Full Stack Developer" tech={['MERN', 'PostgreSQL', 'Docker']} duration="60m" />
            <RoleCard title="Full Stack Developer Intern" tech={['React', 'Express', 'Auth']} duration="45m" />
            <RoleCard title="Android App Developer" tech={['Kotlin', 'Jetpack', 'MVVM']} duration="45m" />
          </div>
        </div>
      </section>

      {/* --- ANALYTICS PREVIEW SECTION --- */}
      <section className="py-32 px-6 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <div className="glass-panel rounded-[3rem] border border-white/5 p-10 bg-slate-900/40 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] pointer-events-none" />
                
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-8">Performance Analytics</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="h-[250px] min-w-0">
                    <p className="text-xs font-bold text-slate-400 mb-4 text-center">Skill Radar</p>
                    {isMounted && (
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="#ffffff10" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                          <Radar name="Student" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                        </RadarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                  <div className="h-[250px] min-w-0">
                    <p className="text-xs font-bold text-slate-400 mb-4 text-center">Score Trend</p>
                    {isMounted && (
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <LineChart data={lineData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                          <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ background: '#020617', border: '1px solid #ffffff10', borderRadius: '12px' }} />
                          <Line type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={3} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-10">
                   {[
                    { label: 'Avg Score', val: '82%', color: 'text-indigo-400' },
                    { label: 'Weakness', val: 'System Design', color: 'text-rose-400' },
                    { label: 'Confidence', val: 'Strong', color: 'text-emerald-400' }
                   ].map((item, i) => (
                    <div key={i} className="bg-white/5 p-4 rounded-2xl border border-white/5">
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-1">{item.label}</p>
                      <p className={`text-sm font-black ${item.color}`}>{item.val}</p>
                    </div>
                   ))}
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full mb-8">
                <BarChart3 size={14} className="text-purple-400" />
                <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Actionable Insights</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-8 leading-tight">
                Don't Just Practice. <br />
                <span className="text-indigo-400">Improve.</span>
              </h2>
              <p className="text-lg text-slate-400 leading-relaxed mb-10">
                Traditional mocks tell you "Good job". SIS tells you exactly why you missed that System Design question and gives you a roadmap to master it.
              </p>
              
              <ul className="space-y-6">
                {[
                  'Concept coverage tracking',
                  'Weak area identification',
                  'Communication clarity metrics',
                  'Industry benchmark comparison'
                ].map(item => (
                  <li key={item} className="flex items-center gap-4 text-white font-bold">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      <CheckCircle2 size={16} />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* --- TESTIMONIALS SECTION --- */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">Success Stories</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
              From college students to senior engineers, SIS has helped thousands land their dream roles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Alex Rivera', role: 'SDE @ Google', text: 'The follow-up questions from the AI were incredibly realistic. It forced me to think beyond the surface level, just like in the real thing.' },
              { name: 'Sarah Chen', role: 'Fullstack Dev @ Stripe', text: 'I used SIS for a month before my interview season. The analytics dashboard pointed out that my System Design was weak. Fixed it, and landed Stripe!' },
              { name: 'Marcus Miller', role: 'New Grad @ Amazon', text: 'Confidence was my biggest hurdle. Practicing with SIS made the actual interview feel like just another practice session. Absolute life saver.' }
            ].map((t, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 relative"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-indigo-600/20 rounded-full flex items-center justify-center text-indigo-400 font-black">
                    {t.name[0]}
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{t.name}</h4>
                    <p className="text-indigo-400 text-xs font-black uppercase tracking-widest">{t.role}</p>
                  </div>
                </div>
                <p className="text-slate-400 leading-relaxed text-sm italic">"{t.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PRICING SECTION --- */}
      <section id="pricing" className="py-32 px-6 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">Simple, Transparent Pricing</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
              Invest in your career. Select the plan that fits your preparation stage.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/5 flex flex-col">
              <h3 className="text-xl font-bold text-white mb-2">Starter</h3>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-black text-white">$0</span>
                <span className="text-slate-500 text-sm">/month</span>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {['1 Interview session / mo', 'Easy difficulty only', 'Basic score report', 'Standard support'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-slate-400 text-sm">
                    <CheckCircle2 size={16} className="text-indigo-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-2xl bg-white/5 text-white font-black text-sm uppercase tracking-widest hover:bg-white/10 transition-all">Get Started</button>
            </div>

            {/* Pro Plan */}
            <div className="p-10 rounded-[3rem] bg-indigo-600 border border-indigo-400/30 flex flex-col relative overflow-hidden shadow-2xl shadow-indigo-600/20 lg:scale-110">
              <div className="absolute top-0 right-0 bg-white text-indigo-600 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl">Most Popular</div>
              <h3 className="text-xl font-bold text-white mb-2">Professional</h3>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-black text-white">$29</span>
                <span className="text-indigo-200 text-sm">/month</span>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {['Unlimited interviews', 'Medium & Hard loops', 'Detailed AI reports', 'Weak area analytics', 'Voice interviews'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-indigo-100 text-sm">
                    <CheckCircle2 size={16} className="text-white" />
                    {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-2xl bg-white text-indigo-600 font-black text-sm uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-white/10">Start Pro Trial</button>
            </div>

            {/* Premium Plan */}
            <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/5 flex flex-col">
              <h3 className="text-xl font-bold text-white mb-2">Lifetime</h3>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-black text-white">$199</span>
                <span className="text-slate-500 text-sm">one-time</span>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {['Everything in Pro', 'Lifetime access', 'Private discord access', '1-on-1 resume review', 'Interview coaching'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-slate-400 text-sm">
                    <CheckCircle2 size={16} className="text-indigo-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-2xl bg-white/5 text-white font-black text-sm uppercase tracking-widest hover:bg-white/10 transition-all">Buy Forever</button>
            </div>
          </div>
        </div>
      </section>

      {/* --- FAQ SECTION --- */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">Frequently Asked</h2>
          </div>
          <div className="space-y-2">
            <FAQItem question="How realistic is the AI interviewer?" answer="SIS uses state-of-the-art LLMs fine-tuned on thousands of technical interview transcripts. It doesn't just read from a list; it listens to your answers and probes deeper into your logic and edge-case handling, exactly like a real senior engineer would." />
            <FAQItem question="Can I practice for specific companies?" answer="Yes! While our base simulations are role-based, our AI engine adapts the difficulty and question style based on common patterns found at top tier companies like Google, Meta, and Amazon." />
            <FAQItem question="Does SIS support live coding?" answer="Absolutely. Our interview environment includes a fully functional, high-performance code editor (powered by Monaco) where you can write and execute code in multiple languages during your interview." />
            <FAQItem question="Is there a limit on how many interviews I can take?" answer="Starter plans have a monthly limit, while Professional and Lifetime plans offer unlimited practice sessions across all domains and difficulty levels." />
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="py-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
             <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-xl">S</span>
              </div>
              <span className="text-2xl font-black text-white tracking-tighter">SIS.</span>
            </div>
            <p className="text-slate-500 max-w-sm mb-8 leading-relaxed">
              Empowering the next generation of engineers to master the art of technical interviews through advanced AI simulation.
            </p>
            <div className="flex gap-6">
              <Globe size={20} className="text-slate-500 hover:text-white cursor-pointer transition-colors" />
              <Github size={20} className="text-slate-500 hover:text-white cursor-pointer transition-colors" />
              <Zap size={20} className="text-slate-500 hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Product</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><a href="#" className="hover:text-indigo-400">Features</a></li>
              <li><a href="#" className="hover:text-indigo-400">Interviews</a></li>
              <li><a href="#" className="hover:text-indigo-400">Pricing</a></li>
              <li><a href="#" className="hover:text-indigo-400">Demo</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Legal</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><a href="#" className="hover:text-indigo-400">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-400">Terms of Service</a></li>
              <li><a href="#" className="hover:text-indigo-400">Cookie Policy</a></li>
              <li><a href="#" className="hover:text-indigo-400">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-slate-600 font-bold uppercase tracking-widest">© 2026 Smart Interview Simulator. All rights reserved.</p>
          <p className="text-xs text-slate-600 font-bold uppercase tracking-widest flex items-center gap-2">Built with <Zap size={12} className="text-indigo-500" /> by Manik Tyagi</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
