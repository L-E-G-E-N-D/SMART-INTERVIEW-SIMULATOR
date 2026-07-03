import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../store/ToastContext';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';

const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      showToast('Access key updated successfully.', 'success');
      navigate('/login');
    } catch (err) {
      showToast('Failed to update access key.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Reset Protocol" 
      subtitle="Establish a new secure access key for your identity."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput 
          label="New Access Key" 
          icon={<Lock size={18} />} 
          placeholder="••••••••"
          isPassword
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <AuthInput 
          label="Confirm New Key" 
          icon={<ShieldCheck size={18} />} 
          placeholder="••••••••"
          isPassword
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol Requirements</p>
           <ul className="space-y-2">
              <li className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                 <div className="w-1 h-1 rounded-full bg-indigo-500" /> Minimum 8 characters
              </li>
              <li className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                 <div className="w-1 h-1 rounded-full bg-indigo-500" /> Include numeric values
              </li>
           </ul>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-white text-slate-950 font-black py-5 px-6 rounded-[1.5rem] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] disabled:opacity-50 mt-4"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
          ) : (
            <>Update Protocol Key <ArrowRight size={18} className="stroke-[3]" /></>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
