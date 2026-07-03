import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  isPassword?: boolean;
}

const AuthInput: React.FC<InputProps> = ({ label, icon, error, isPassword, type, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-2 group relative">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1 flex justify-between items-center">
        {label}
        {error && <span className="text-rose-500 lowercase tracking-normal font-bold">! {error}</span>}
      </label>
      
      <div className="relative">
        {icon && (
          <div className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors duration-300 ${
            isFocused ? 'text-indigo-400' : 'text-slate-500'
          }`}>
            {icon}
          </div>
        )}
        
        <input
          {...props}
          type={inputType}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          className={`w-full bg-white/[0.03] border rounded-2xl py-4 pr-6 text-white font-bold placeholder:text-slate-700 focus:outline-none transition-all duration-300 ${
            icon ? 'pl-14' : 'pl-6'
          } ${
            error 
              ? 'border-rose-500/50 bg-rose-500/5' 
              : isFocused 
                ? 'border-indigo-500 ring-4 ring-indigo-500/10 bg-white/[0.05]' 
                : 'border-white/5 hover:border-white/10'
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}

        {/* Focus Border Glow Animation */}
        <AnimatePresence>
          {isFocused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute -inset-[1px] rounded-2xl border border-indigo-500/50 pointer-events-none"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AuthInput;
