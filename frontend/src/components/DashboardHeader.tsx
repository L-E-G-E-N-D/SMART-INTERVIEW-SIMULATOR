
import React from 'react';
import { Search, Bell, MessageSquare, ChevronDown, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardHeaderProps {
    searchValue?: string;
    onSearchChange?: (value: string) => void;
}

const DashboardHeader = ({ searchValue, onSearchChange }: DashboardHeaderProps) => {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
    
    return (
        <header className="flex justify-between items-center mb-10 relative z-40">
            <div className="relative">
                <button 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-4 group p-2 rounded-2xl transition-all"
                >
                   <div className="relative">
                       {user?.avatar ? (
                           <img src={user.avatar} alt="Profile" className="w-12 h-12 rounded-2xl border border-white/10 shadow-xl object-cover group-hover:border-indigo-500/50 transition-colors" />
                       ) : (
                           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-black text-xl border border-white/10 shadow-xl">
                               {user?.name?.[0] || 'U'}
                           </div>
                       )}
                       <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-950 rounded-full"></div>
                   </div>
                    <div className="text-left hidden sm:block">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-0.5">Welcome back</p>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-white tracking-tight">{user?.name?.split(' ')[0]}</h2>
                            <ChevronDown size={14} className={`text-slate-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </div>
                    </div>
                </button>

                <AnimatePresence>
                    {isDropdownOpen && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full left-0 mt-3 w-72 glass-panel rounded-2xl p-2 shadow-2xl origin-top-left"
                        >
                            <div className="px-4 py-4 border-b border-white/5 mb-2 bg-white/5 rounded-t-xl">
                                <p className="text-sm font-bold text-white">{user?.name}</p>
                                <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                                <div className="flex items-center gap-2 mt-3">
                                    <span className="text-[10px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-md font-black uppercase tracking-tighter border border-indigo-500/30">{user?.role}</span>
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-md font-black uppercase tracking-tighter border border-emerald-500/30">Verified</span>
                                </div>
                            </div>
                            
                            <div className="space-y-1">
                                <DropdownItem 
                                    icon={<User size={16} />} 
                                    label="Account Settings" 
                                    onClick={() => window.location.href = '/settings'}
                                />
                                <DropdownItem 
                                    icon={<Settings size={16} />} 
                                    label="Preferences" 
                                    onClick={() => window.location.href = '/settings'}
                                />
                                <div className="h-px bg-white/5 my-1 mx-2"></div>
                                <DropdownItem 
                                    icon={<LogOut size={16} />} 
                                    label="Logout" 
                                    onClick={logout}
                                    variant="danger"
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex items-center gap-4 lg:gap-8">
                <div className="relative hidden md:block group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-indigo-400 transition-colors" />
                    <input 
                        type="text" 
                        value={searchValue}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                        placeholder="Search simulations, concepts..." 
                        className="premium-input pl-11 pr-4 py-2.5 min-w-[320px] text-sm"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                        <kbd className="px-1.5 py-0.5 bg-slate-800 border border-white/10 rounded text-[10px] font-bold text-slate-500">⌘</kbd>
                        <kbd className="px-1.5 py-0.5 bg-slate-800 border border-white/10 rounded text-[10px] font-bold text-slate-500">K</kbd>
                    </div>
                </div>

                <div className="flex gap-2">
                    <IconButton icon={<MessageSquare size={18} />} />
                    <IconButton icon={<Bell size={18} />} hasNotification />
                </div>
            </div>
        </header>
    );
};

const DropdownItem = ({ icon, label, onClick, variant = 'default' }: { icon: React.ReactNode, label: string, onClick: () => void, variant?: 'default' | 'danger' }) => (
    <button 
        onClick={onClick}
        className={`w-full text-left px-4 py-2.5 text-sm font-bold flex items-center gap-3 rounded-xl transition-all ${
            variant === 'danger' 
                ? 'text-red-400 hover:bg-red-500/10' 
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
        }`}
    >
        {icon}
        {label}
    </button>
);

const IconButton = ({ icon, hasNotification }: { icon: React.ReactNode, hasNotification?: boolean }) => (
    <button className="w-11 h-11 glass-card flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 transition-all relative group active:scale-90">
        <div className="relative z-10 group-hover:scale-110 transition-transform">{icon}</div>
        {hasNotification && (
            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-indigo-500 rounded-full border-2 border-slate-950 z-20"></span>
        )}
        <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/5 transition-colors rounded-2xl"></div>
    </button>
)

export default DashboardHeader;

