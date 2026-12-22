import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, X } from 'lucide-react';
import { AuthSplitShell } from '../components/AuthSplitShell';
import { useCivic } from '../context/CivicContext';
import { INITIAL_USER } from '../data/mockData';
import { validateEmailOrPhone } from '../utils/formatters';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, showToast } = useCivic();

  const [identifier, setIdentifier] = useState(INITIAL_USER.email);
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError('Please enter your email address or 10-digit mobile number.');
      return;
    }
    if (!validateEmailOrPhone(identifier)) {
      setError('Enter a valid email address or 10-digit mobile number.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Please enter your password (minimum 4 characters for demo).');
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      login(identifier.trim(), rememberMe);
      setSubmitting(false);
      navigate('/dashboard');
    }, 350);
  };

  const handleGoogleSignIn = () => {
    setSubmitting(true);
    window.setTimeout(() => {
      loginWithGoogle();
      setSubmitting(false);
      navigate('/dashboard');
    }, 300);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
    showToast('Reset link simulated', `Demo recovery sent to ${resetEmail.trim()}`, 'info');
  };

  return (
    <AuthSplitShell activeTab="login">
      <div>
        <h2 className="text-[26px] font-extrabold text-[#0b2244] tracking-tight leading-tight">
          Welcome Back
        </h2>
        <p className="text-sm text-[#5b6e87] mt-1">Sign in to access your civic dashboard</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-xs font-medium text-[#b91c1c]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-identifier" className="block text-sm font-semibold text-[#0b2244] mb-1.5">
              Email or Mobile Number
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your email or 10-digit mobile number"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#cbd9ea] text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#0b2244] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 pl-10 pr-11 rounded-xl bg-white border border-[#cbd9ea] text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="w-9 h-9 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#7b90aa] hover:text-[#0b2244] rounded-lg transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <label className="inline-flex items-center gap-2 text-sm text-[#3d526c] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#b8cae0] text-[#1663e6] focus:ring-[#1663e6]/30 accent-[#0b2244]"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setResetEmail(identifier.includes('@') ? identifier : '');
                setResetSent(false);
                setForgotOpen(true);
              }}
              className="text-sm font-semibold text-[#1663e6] hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.14 }}
            className="w-full h-12 rounded-xl bg-[#0b2244] hover:bg-[#133361] disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer mt-2"
          >
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3 text-xs text-[#7b90aa]">
          <div className="h-px bg-[#e2ebf6] flex-1" />
          <span>or continue with</span>
          <div className="h-px bg-[#e2ebf6] flex-1" />
        </div>

        {/* Google Sign-In Demo Button */}
        <motion.button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.14 }}
          className="w-full h-11 rounded-xl bg-white border border-[#cbd9ea] hover:bg-[#f6f9fe] hover:border-[#b0c5de] text-sm font-semibold text-[#0b2244] inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          <span>Continue with Google</span>
        </motion.button>

        <p className="text-center text-sm text-[#4f647f] mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#1663e6] hover:underline">
            Register now
          </Link>
        </p>

        <p className="text-center text-[11.5px] text-[#7b90aa] mt-4">
          Frontend demonstration — simulated local session (Firebase ready)
        </p>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b2244]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              aria-label="Close forgot password dialog"
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-[#0b2244]">Reset Password</h3>
            {resetSent ? (
              <div className="mt-3">
                <p className="text-sm text-[#3d526c] leading-relaxed">
                  In the connected backend, a password reset link would be sent to{' '}
                  <span className="font-semibold text-[#0b2244]">{resetEmail}</span>. For this
                  frontend demo, you can sign in directly with any valid email or phone.
                </p>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="mt-5 w-full h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-sm font-semibold text-white cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="mt-3 space-y-4">
                <p className="text-sm text-[#5b6e87]">
                  Enter your registered email address to receive password recovery instructions.
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-4 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 h-10 rounded-xl bg-[#edf3fa] text-sm font-semibold text-[#0b2244] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-sm font-semibold text-white cursor-pointer"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthSplitShell>
  );
};
