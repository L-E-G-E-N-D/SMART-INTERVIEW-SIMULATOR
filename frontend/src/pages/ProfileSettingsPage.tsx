import React, { useState, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import AdminSidebar from '../components/AdminSidebar';
import { Settings, Check, User, Mail, Phone, Camera, Shield, Bell, Lock, Sparkles, ChevronRight } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardHeader from '../components/DashboardHeader';

const ProfileSettingsPage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const SidebarComponent = user?.role === 'ADMIN' ? AdminSidebar : Sidebar;
    const [activeTab, setActiveTab] = useState('Profile');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: '+1 123 456 7890'
    });

    const [imagePreview, setImagePreview] = useState<string | null>(user?.avatar || null);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const tabs = [
        { id: 'Profile', icon: <User size={16} /> },
        { id: 'Security', icon: <Shield size={16} /> },
        { id: 'Notifications', icon: <Bell size={16} /> }
    ];

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            await updateUser({ 
                name: formData.name, 
                email: formData.email,
                avatar: imagePreview || undefined
            });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex bg-slate-950 min-h-screen font-sans selection:bg-indigo-500/30">
            <SidebarComponent />
            
            <main className="flex-1 ml-72 p-8 lg:p-12 overflow-y-auto">
                <DashboardHeader />

                <div className="max-w-5xl space-y-10 py-6">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                            <Settings className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Nexus Configuration</h1>
                            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">Manage your identity and security protocols</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5 w-fit">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-3 transition-all relative ${
                                    activeTab === tab.id ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                                }`}
                            >
                                {tab.icon}
                                {tab.id}
                                {activeTab === tab.id && (
                                    <motion.div layoutId="tab-bg" className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl -z-10" />
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Profile Details */}
                        <div className="lg:col-span-8 space-y-8">
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-panel p-8 rounded-[2.5rem] border border-white/5 space-y-8"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormInput 
                                        label="System Identity" 
                                        value={formData.name} 
                                        onChange={(v) => setFormData({...formData, name: v})}
                                        placeholder="Full Name"
                                        icon={<User size={18} />}
                                    />
                                    <FormInput 
                                        label="Neural Link" 
                                        value={formData.email} 
                                        onChange={(v) => setFormData({...formData, email: v})}
                                        placeholder="Email Address"
                                        icon={<Mail size={18} />}
                                    />
                                    <div className="md:col-span-2">
                                        <FormInput 
                                            label="Communication Frequency" 
                                            value={formData.phone} 
                                            onChange={(v) => setFormData({...formData, phone: v})}
                                            placeholder="Phone Number"
                                            icon={<Phone size={18} />}
                                        />
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-white/5 flex justify-end items-center gap-6">
                                    <AnimatePresence>
                                        {showSuccess && (
                                            <motion.div 
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 20 }}
                                                className="text-emerald-400 font-black text-[10px] uppercase tracking-widest flex items-center gap-2"
                                            >
                                                <Check size={14} /> Synced Successfully
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                    <button 
                                        onClick={handleSaveChanges}
                                        disabled={isSaving}
                                        className="px-10 py-4 bg-white text-slate-950 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/5 disabled:opacity-50"
                                    >
                                        {isSaving ? 'Processing...' : 'Sync Configuration'}
                                    </button>
                                </div>
                            </motion.div>

                            {/* Security Section (Brief) */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="glass-panel p-8 rounded-[2.5rem] border border-white/5 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5">
                                        <Lock className="text-indigo-400" size={20} />
                                    </div>
                                    <div>
                                        <h4 className="text-white font-black uppercase text-sm tracking-tight">Access Credentials</h4>
                                        <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">Rotate your neural access keys</p>
                                    </div>
                                </div>
                                <button className="p-3 bg-white/5 text-slate-400 hover:text-white rounded-xl border border-white/5 transition-all">
                                    <ChevronRight size={20} />
                                </button>
                            </motion.div>
                        </div>

                        {/* Right Column: Profile Image & Stats */}
                        <div className="lg:col-span-4 space-y-8">
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="glass-panel p-8 rounded-[2.5rem] border border-white/5 text-center space-y-6"
                            >
                                <div className="relative inline-block group">
                                    <div className="w-32 h-32 rounded-[2.5rem] border-4 border-slate-900 bg-slate-900 overflow-hidden shadow-2xl relative">
                                        {imagePreview ? (
                                            <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-indigo-600/10">
                                                <User size={48} className="text-indigo-500" />
                                            </div>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute -bottom-2 -right-2 w-10 h-10 bg-white text-slate-950 rounded-xl flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
                                    >
                                        <Camera size={18} />
                                    </button>
                                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                                </div>
                                
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black text-white tracking-tighter uppercase">{user?.name}</h3>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{user?.role}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-4">
                                    <StatBox label="Rank" value="#124" />
                                    <StatBox label="Level" value="Gold" />
                                </div>
                            </motion.div>

                            <motion.div 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-gradient-to-br from-indigo-600 to-purple-600 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-600/20 relative overflow-hidden group"
                            >
                                <Sparkles className="absolute -right-4 -top-4 text-white/20 w-32 h-32 rotate-12" />
                                <div className="relative z-10 space-y-4">
                                    <h4 className="text-white font-black uppercase text-xs tracking-widest">Upgrade to Nexus Pro</h4>
                                    <p className="text-indigo-100 text-sm font-medium leading-relaxed">Unlock advanced AI analysis and unlimited live simulations.</p>
                                    <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">
                                        Explore Nexus Pro
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const FormInput = ({ label, value, onChange, placeholder, icon }: { label: string, value: string, onChange: (v: string) => void, placeholder: string, icon: React.ReactNode }) => (
    <div className="space-y-3 group">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">{label}</label>
        <div className="relative">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                {icon}
            </div>
            <input 
                type="text" 
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white font-bold placeholder:text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white/[0.05] transition-all"
            />
        </div>
    </div>
);

const StatBox = ({ label, value }: { label: string, value: string }) => (
    <div className="bg-white/5 border border-white/5 p-4 rounded-2xl text-center">
        <p className="text-white font-black tracking-tighter text-lg">{value}</p>
        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-0.5">{label}</p>
    </div>
);

export default ProfileSettingsPage;

