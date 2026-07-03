import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { Lock, ChevronRight, ShieldCheck } from 'lucide-react';
// import { motion } from 'framer-motion';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';
import client from '../api/client';

const SetupAccessKeyPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');
    if (urlToken) {
      localStorage.setItem('sis_token', urlToken);
      // Small delay to ensure localStorage is set before navigation or context update
      const timer = setTimeout(() => {
          // If we have a user and they already have a password, redirect away
          // This is handled by AuthContext fetching user
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      showToast('Keys do not match', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Access key must be at least 6 characters', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await client.post('/auth/set-key', { password });
      showToast('Access key established! Identity secured.', 'success');
      
      if (user?.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to set key';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout 
      title="Secure Identity" 
      subtitle={`Welcome, ${user?.name || 'Google User'}. Please establish your unique access key to complete registration.`}
    >
      <div className="mb-10 p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white shrink-0">
          <ShieldCheck size={24} />
        </div>
        <div>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Gmail Authenticated</p>
            <p className="text-xs font-bold text-slate-300">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput 
          label="Create Access Key" 
          icon={<Lock size={18} />} 
          placeholder="••••••••"
          isPassword
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <AuthInput 
          label="Confirm Access Key" 
          icon={<Lock size={18} />} 
          placeholder="••••••••"
          isPassword
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-white text-slate-950 font-black py-5 px-6 rounded-[1.5rem] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] disabled:opacity-50 mt-10"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
          ) : (
            <>Finalize Identity <ChevronRight size={18} className="stroke-[3]" /></>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default SetupAccessKeyPage;
