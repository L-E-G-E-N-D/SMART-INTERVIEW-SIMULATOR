import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Zap, BrainCircuit, Code } from 'lucide-react';
import { Link } from 'react-router-dom';
import SISLogo from './SISLogo';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  imageAlt?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen flex bg-slate-950 font-sans selection:bg-indigo-500/30 overflow-hidden">
      {/* Left Column - Hero Visual / Branding */}
      <div className="hidden lg:flex lg:w-[45%] bg-slate-900 relative flex-col justify-between p-16 overflow-hidden border-r border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,_rgba(99,102,241,0.08),transparent_70%)]"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[120px]"></div>
        
        {/* Top Logo */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative z-10"
        >
          <Link to="/" className="flex items-center gap-1 group">
            <SISLogo size={56} className="text-indigo-500 group-hover:scale-110 transition-transform" />
            <h1 className="text-3xl font-black text-white tracking-tighter">SIS</h1>
          </Link>
        </motion.div>

        {/* Center Content */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 space-y-8"
        >
          <div className="space-y-6">
            <h2 className="text-6xl font-black text-white leading-[1.1] tracking-tighter">
                Ace Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 italic">Interviews</span> <br />
                With Us.
            </h2>
            <p className="text-xl text-slate-400 font-medium leading-relaxed max-w-lg">
                Join 50,000+ engineers using AI-powered simulations to land roles at top-tier tech companies.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/5">
            <div className="space-y-1">
              <p className="text-3xl font-black text-white tracking-tighter">94%</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Placement Rate</p>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-black text-white tracking-tighter">200k+</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mock Sessions</p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Feature Cards */}
        <div className="relative z-10 grid grid-cols-3 gap-4">
           {[
             { icon: <BrainCircuit size={16} />, label: 'AI Intel' },
             { icon: <Code size={16} />, label: 'Live Code' },
             { icon: <Zap size={16} />, label: 'Fast Pass' }
           ].map((feat, i) => (
             <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col gap-2 items-center text-center">
                <div className="text-indigo-400">{feat.icon}</div>
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{feat.label}</span>
             </div>
           ))}
        </div>
      </div>

      {/* Right Column - Form Area */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-20 relative bg-slate-950 overflow-y-auto auth-scrollbar">
        {/* Animated Background Gradients for Mobile */}
        <div className="lg:hidden absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px]"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px]"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="space-y-2 mb-12">
            <h3 className="text-4xl font-black text-white tracking-tighter">{title}</h3>
            <p className="text-slate-500 font-medium text-lg leading-tight">{subtitle}</p>
          </div>

          {children}

          <div className="mt-12 pt-8 border-t border-white/5 text-center">
             <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
               Protected by <ShieldCheck size={12} className="text-emerald-500" /> Neural Security Protocols
             </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
