import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { Mail, Lock, User as UserIcon, ChevronRight, Chrome, Github } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';

const SignupPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT' as 'STUDENT' | 'ADMIN'
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSocialLogin = (provider: string) => {
    showToast(`Redirecting to ${provider} authentication...`, 'info');
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/${provider.toLowerCase()}`;
  };




  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      // API expects Omit<User, 'id'> & { password: string }
      const userData = await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      showToast('Account initialized successfully!', 'success');
      
      if (userData.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Initialization failed';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout 
      title="Create Identity" 
      subtitle="Establish your unique protocol and join the SIS network."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput 
          label="Full Name" 
          icon={<UserIcon size={18} />} 
          placeholder="Enter your name"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />

        <AuthInput 
          label="Email Address" 
          icon={<Mail size={18} />} 
          placeholder="name@nexus.com"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-4">
          <AuthInput 
            label="Access Key" 
            icon={<Lock size={18} />} 
            placeholder="••••••••"
            isPassword
            required
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <AuthInput 
            label="Confirm Key" 
            icon={<Lock size={18} />} 
            placeholder="••••••••"
            isPassword
            required
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-white text-slate-950 font-black py-5 px-6 rounded-[1.5rem] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] disabled:opacity-50 mt-10"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
          ) : (
            <>Initialize Account <ChevronRight size={18} className="stroke-[3]" /></>
          )}
        </button>
      </form>

      <div className="my-10 relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/5"></div>
        </div>
        <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em]">
          <span className="bg-slate-950 px-4 text-slate-600">Secure Gateway</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => handleSocialLogin('Google')}
          className="bg-white/5 border border-white/5 rounded-2xl py-4 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 hover:text-white transition-all group"
        >
          <Chrome size={18} className="group-hover:text-indigo-400 transition-colors" />
          Google
        </button>
        <button 
          onClick={() => handleSocialLogin('Github')}
          className="bg-white/5 border border-white/5 rounded-2xl py-4 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 hover:text-white transition-all group"
        >
          <Github size={18} className="group-hover:text-indigo-400 transition-colors" />
          GitHub
        </button>
      </div>

      <p className="mt-10 text-center text-slate-500 font-medium">
        Already have an identity?{' '}
        <Link to="/login" village-name="login" className="text-indigo-400 font-black hover:text-indigo-300 transition-colors uppercase text-xs tracking-widest ml-1">Establish Connection</Link>
      </p>

    </AuthLayout>
  );
};

export default SignupPage;
