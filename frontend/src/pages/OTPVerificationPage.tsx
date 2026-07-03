import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '../store/ToastContext';
import { ShieldCheck, RefreshCcw } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../store/AuthContext';

const OTPVerificationPage: React.FC = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const { showToast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const email = new URLSearchParams(location.search).get('email') || user?.email || 'your email';

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      showToast('Please enter the full 6-digit code', 'error');
      return;
    }

    setIsLoading(true);
    try {
      // Simulate verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      showToast('Identity verified successfully!', 'success');
      navigate('/reset-password');
    } catch (err) {
      showToast('Invalid verification code.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = () => {
    if (timer === 0) {
      setTimer(30);
      showToast('New verification code sent.', 'info');
    }
  };

  return (
    <AuthLayout 
      title="Verify Identity" 
      subtitle={`A 6-digit protocol key has been transmitted to ${email}.`}
    >
      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="flex justify-between gap-2">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => { if (el) inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              className="w-12 h-16 bg-white/[0.03] border border-white/10 rounded-xl text-center text-2xl font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white/[0.05] transition-all"
            />
          ))}
        </div>

        <div className="space-y-6">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-white text-slate-950 font-black py-5 px-6 rounded-[1.5rem] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
            ) : (
              <>Verify Protocol <ShieldCheck size={18} className="stroke-[3]" /></>
            )}
          </button>

          <div className="flex flex-col items-center gap-4">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
              Didn't receive the code?
            </p>
            <button
              type="button"
              onClick={handleResend}
              disabled={timer > 0}
              className={`flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-colors ${
                timer > 0 ? 'text-slate-700 cursor-not-allowed' : 'text-indigo-400 hover:text-white'
              }`}
            >
              <RefreshCcw size={14} className={timer > 0 ? '' : 'animate-spin-slow'} />
              {timer > 0 ? `Resend Available in ${timer}s` : 'Resend Verification Code'}
            </button>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
};

export default OTPVerificationPage;
