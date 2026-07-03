import React from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { Users, FileText, TrendingUp, Activity, Settings, LogOut, Brain, Layers } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { motion } from 'framer-motion';
import SISLogo from './SISLogo';

const AdminSidebar: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();
    
    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { id: 'dashboard', label: 'Admin Terminal', path: '/admin/dashboard', icon: Activity },
        { id: 'questions', label: 'Knowledge Vault', path: '/admin/questions', icon: FileText },
        { id: 'students', label: 'Entity Registry', path: '/admin/students', icon: Users },
        { id: 'sessions', label: 'Session Trace', path: '/admin/history', icon: TrendingUp },
        { id: 'insights', label: 'AI Intelligence', path: '/admin/feedback', icon: Brain },
        { id: 'analytics', label: 'Meta Analytics', path: '/admin/analytics', icon: Layers },
    ];

    return (
        <aside className="w-72 bg-slate-950 h-screen fixed left-0 top-0 flex flex-col border-r border-white/5 z-50">
            {/* Brand Header */}
            <div className="p-8">
                <div className="flex items-center gap-1 group">
                    <SISLogo size={48} className="text-indigo-500 group-hover:scale-110 transition-transform" />
                    <div>
                        <h1 className="text-xl font-black text-white tracking-tighter">SIS</h1>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Admin Control</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
                <div className="px-4 mb-4 mt-2">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Master Menu</p>
                </div>
                {navItems.map((item) => (
                    <AdminNavItem key={item.id} icon={<item.icon size={18} />} label={item.label} path={item.path} />
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="p-6 mt-auto border-t border-white/5 space-y-4">
                <button 
                  onClick={() => navigate('/admin/profile')}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${location.pathname === '/admin/profile' ? 'bg-white/5 text-white' : 'text-slate-500 hover:text-slate-100 hover:bg-white/5'}`}
                >
                    <Settings size={18} />
                    <span className="text-sm font-semibold">System Settings</span>
                </button>
                <button 
                  onClick={handleLogout} 
                  className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 transition-all group"
                >
                    <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
                    <span className="text-sm font-semibold">Terminate Session</span>
                </button>
            </div>
        </aside>
    );
};

const AdminNavItem = ({ icon, label, path }: { icon: React.ReactNode, label: string, path: string }) => {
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
                            layoutId="activeAdminNav"
                            className="absolute inset-0 bg-indigo-600/10 border border-indigo-600/20 rounded-xl"
                        />
                    )}
                    <span className={`relative z-10 ${isActive ? 'text-indigo-400' : 'group-hover:text-indigo-400'} transition-colors`}>
                        {icon}
                    </span>
                    <span className="relative z-10 text-sm font-semibold">{label}</span>
                    {isActive && (
                        <motion.div 
                            layoutId="activeAdminIndicator"
                            className="absolute right-3 w-1.5 h-1.5 bg-indigo-500 rounded-full"
                        />
                    )}
                </>
            )}
        </NavLink>
    );
};

export default AdminSidebar;

