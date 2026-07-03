import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { Mail, Lock, ArrowRight, Github, Chrome } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const userData = await login(email, password);
      showToast('Authentication successful. Welcome back!', 'success');
      
      if (userData.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Invalid credentials or network error';
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
        localStorage.setItem('sis_token', token);
        window.location.href = '/dashboard';
    }
  }, [navigate]);


  const handleSocialLogin = (provider: string) => {
    showToast(`Redirecting to ${provider} authentication...`, 'info');
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/${provider.toLowerCase()}`;
  };

  return (
    <AuthLayout 
      title="Welcome Back" 
      subtitle="Enter your credentials to re-establish your session."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput 
          label="Email Address" 
          icon={<Mail size={18} />} 
          placeholder="name@example.com"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <AuthInput 
          label="Access Key" 
          icon={<Lock size={18} />} 
          placeholder="••••••••"
          isPassword
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-between px-1">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input 
                type="checkbox" 
                className="peer sr-only"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <div className="w-5 h-5 border-2 border-white/10 rounded-lg bg-white/[0.02] peer-checked:bg-indigo-600 peer-checked:border-indigo-500 transition-all" />
              <div className="absolute opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none">
                 <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
              </div>
            </div>
            <span className="text-xs font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-300 transition-colors">Remember Session</span>
          </label>
          <Link to="/forgot-password" village-name="forgot-password" className="text-xs font-black text-indigo-400 hover:text-white transition-colors uppercase tracking-widest">Recover Key</Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-white text-slate-950 font-black py-5 px-6 rounded-[1.5rem] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/10 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] disabled:opacity-50 mt-4"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
          ) : (
            <>Initialize Access <ArrowRight size={18} className="stroke-[3]" /></>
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
        Don't have an identity yet?{' '}
        <Link to="/signup" className="text-indigo-400 font-black hover:text-indigo-300 transition-colors uppercase text-xs tracking-widest ml-1">Create Identity</Link>
      </p>

      {/* Demo Credentials Section */}
      <div className="mt-8 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Demo Credentials</p>
        <div className="flex flex-col gap-1">
          <p className="text-xs text-slate-400"><span className="text-slate-600">Email:</span> student@test.com</p>
          <p className="text-xs text-slate-400"><span className="text-slate-600">Key:</span> password123</p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
