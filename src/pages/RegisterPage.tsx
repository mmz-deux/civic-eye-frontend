import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthSplitShell } from '../components/AuthSplitShell';
import { useCivic } from '../context/CivicContext';
import { validateEmail } from '../utils/formatters';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useCivic();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!email.trim() || !validateEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      register(name, email);
      setSubmitting(false);
      navigate('/dashboard');
    }, 350);
  };

  return (
    <AuthSplitShell activeTab="register">
      <div>
        <h2 className="text-[26px] font-extrabold text-[#0b2244] tracking-tight leading-tight">
          Create an Account
        </h2>
        <p className="text-sm text-[#5b6e87] mt-1">Register to help build a better Vizag</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-sm font-semibold text-[#0b2244] mb-1.5">
              Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className={`w-full h-11 pl-10 pr-4 rounded-xl bg-white border text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:ring-2 transition-all ${
                  errors.name
                    ? 'border-[#e11d2e] focus:ring-[#e11d2e]/15'
                    : 'border-[#cbd9ea] focus:border-[#1663e6] focus:ring-[#1663e6]/15'
                }`}
              />
            </div>
            {errors.name && <p className="text-xs text-[#dc2626] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-semibold text-[#0b2244] mb-1.5">
              Mail ID
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={`w-full h-11 pl-10 pr-4 rounded-xl bg-white border text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:ring-2 transition-all ${
                  errors.email
                    ? 'border-[#e11d2e] focus:ring-[#e11d2e]/15'
                    : 'border-[#cbd9ea] focus:border-[#1663e6] focus:ring-[#1663e6]/15'
                }`}
              />
            </div>
            {errors.email && <p className="text-xs text-[#dc2626] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-semibold text-[#0b2244] mb-1.5">
              Enter Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className={`w-full h-11 pl-10 pr-11 rounded-xl bg-white border text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:ring-2 transition-all ${
                  errors.password
                    ? 'border-[#e11d2e] focus:ring-[#e11d2e]/15'
                    : 'border-[#cbd9ea] focus:border-[#1663e6] focus:ring-[#1663e6]/15'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="w-9 h-9 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#7b90aa] hover:text-[#0b2244] rounded-lg cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-[#dc2626] mt-1">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-semibold text-[#0b2244] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className={`w-full h-11 pl-10 pr-11 rounded-xl bg-white border text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:ring-2 transition-all ${
                  errors.confirmPassword
                    ? 'border-[#e11d2e] focus:ring-[#e11d2e]/15'
                    : 'border-[#cbd9ea] focus:border-[#1663e6] focus:ring-[#1663e6]/15'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="w-9 h-9 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#7b90aa] hover:text-[#0b2244] rounded-lg cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-[#dc2626] mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.14 }}
            className="w-full h-12 rounded-xl bg-[#0b2244] hover:bg-[#133361] disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer mt-2"
          >
            <span>{submitting ? 'Creating Account...' : 'Register'}</span>
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </motion.button>
        </form>

        <p className="text-center text-sm text-[#4f647f] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#1663e6] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
};
