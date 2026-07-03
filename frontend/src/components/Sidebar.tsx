
import React from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { 
  Home, 
  Layers, 
  PlayCircle, 
  BookOpen, 
  Calendar, 
  Settings, 
  LogOut,
  Sparkles,
  Trophy
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { motion } from 'framer-motion';
import SISLogo from './SISLogo';

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="w-72 bg-slate-950 h-screen fixed left-0 top-0 flex flex-col border-r border-white/5 z-50">
      {/* Brand Header */}
      <div className="p-8">
        <div className="flex items-center gap-1 group">
          <SISLogo size={48} className="text-indigo-500 group-hover:scale-110 transition-transform" />
          <div>
            <h1 className="text-xl font-black text-white tracking-tighter">SIS</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">AI Simulator</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
        <div className="px-4 mb-4 mt-2">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Menu</p>
        </div>
        <NavItem icon={<Home size={18} />} label="Overview" path="/dashboard" />
        <NavItem icon={<PlayCircle size={18} />} label="Live Simulation" path="/interview/new" />
        {/* AI Interview – highlighted entry */}
        <div className="relative">
          <NavItem icon={<Sparkles size={18} />} label="AI Interview" path="/interview/ai/dashboard" />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 bg-indigo-600/30 text-indigo-300 rounded-full border border-indigo-500/30 pointer-events-none">
            AI
          </span>
        </div>
        <NavItem icon={<BookOpen size={18} />} label="Session History" path="/history" />
        <NavItem icon={<Trophy size={18} />} label="Leaderboard" path="/leaderboard" />
        <NavItem icon={<Calendar size={18} />} label="Evaluation Hub" path="/feedback-reports" />
        <NavItem icon={<Layers size={18} />} label="Analytics" path="/analytics" />
      </nav>

      {/* Bottom Section */}
      <div className="p-6 mt-auto border-t border-white/5">
        <div className="flex flex-col gap-1">
          <button 
            onClick={() => navigate('/settings')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname === '/settings' ? 'bg-white/5 text-white' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}
          >
            <Settings size={18} />
            <span className="text-sm font-semibold">Settings</span>
          </button>
          
          <button 
            onClick={logout} 
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-all group"
          >
            <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
            <span className="text-sm font-semibold">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

const NavItem = ({ icon, label, path }: { icon: React.ReactNode, label: string, path: string }) => {
  return (
    <NavLink 
        to={path} 
        className={({ isActive }) => `
            w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 relative group
            ${isActive ? 'text-white' : 'text-slate-500 hover:text-slate-200'}
        `}
    >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.div 
                layoutId="activeNav"
                className="absolute inset-0 bg-indigo-600/10 border border-indigo-600/20 rounded-xl"
              />
            )}
            <span className={`relative z-10 ${isActive ? 'text-indigo-400' : 'group-hover:text-indigo-400'} transition-colors`}>
              {icon}
            </span>
            <span className="relative z-10 text-sm font-semibold">{label}</span>
            {isActive && (
              <motion.div 
                layoutId="activeIndicator"
                className="absolute right-3 w-1.5 h-1.5 bg-indigo-500 rounded-full"
              />
            )}
          </>
        )}
    </NavLink>
  );
};

export default Sidebar;

