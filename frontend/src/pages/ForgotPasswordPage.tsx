import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../store/ToastContext';
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      showToast('OTP sent to your email address.', 'success');
      navigate(`/otp-verification?email=${encodeURIComponent(email)}`);
    } catch (err) {
      showToast('Failed to send recovery code. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Recover Access" 
      subtitle="Lost your protocol key? We can help you re-establish access."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput 
          label="Registered Email" 
          icon={<Mail size={18} />} 
          placeholder="name@nexus.com"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-white text-slate-950 font-black py-5 px-6 rounded-[1.5rem] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] disabled:opacity-50 mt-4"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
          ) : (
            <>Send Recovery Code <ArrowRight size={18} className="stroke-[3]" /></>
          )}
        </button>
      </form>

      <div className="mt-10 flex justify-center">
        <Link to="/login" className="text-xs font-black text-slate-500 hover:text-white transition-colors uppercase tracking-[0.2em] flex items-center gap-2">
          <ArrowLeft size={14} /> Back to Entry
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
