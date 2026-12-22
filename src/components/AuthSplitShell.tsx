import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, X } from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { CivicLogo } from './CivicLogo';

interface AuthSplitShellProps {
  activeTab: 'login' | 'register';
  children: React.ReactNode;
}

export const AuthSplitShell: React.FC<AuthSplitShellProps> = ({ activeTab, children }) => {
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#eff5fc] via-[#e7f0fb] to-[#f4f8fd] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Subtle drifting ambient light-blue glow shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#c9e0fa]/55 blur-3xl animate-ambient-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 w-[440px] h-[440px] rounded-full bg-[#d3e8fc]/60 blur-3xl animate-ambient-drift-reverse"
      />

      {/* Top-right Contact Support link matching Images 2 & 3 */}
      <div className="w-full max-w-[1040px] flex justify-end mb-3 relative z-10">
        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="text-xs sm:text-sm text-[#4f647f] hover:text-[#0b2244] transition-colors cursor-pointer"
        >
          Need help?{' '}
          <span className="font-semibold text-[#1663e6] hover:underline">Contact Support</span>
        </button>
      </div>

      {/* Main Split Card */}
      <div className="relative z-10 w-full max-w-[1040px] bg-white rounded-[24px] border border-[#dce7f5] shadow-[0_24px_60px_-20px_rgba(11,34,68,0.16)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Panel — Vizag themed */}
        <div className="lg:col-span-6 relative flex flex-col justify-between bg-gradient-to-b from-[#f7fbff] via-[#eef6fe] to-[#d9ecf8] overflow-hidden min-h-[300px] lg:min-h-[600px]">
          <div className="relative z-10 p-7 sm:p-10">
            <Link to="/login" className="inline-block focus:outline-none">
              <CivicLogo />
            </Link>

            <h1 className="font-script text-[44px] sm:text-[54px] font-bold text-[#1e5cb3] leading-[0.95] mt-8 sm:mt-10 max-w-xs">
              Together for
              <br />
              <span className="relative inline-block">
                a Better Vizag
                <span
                  aria-hidden="true"
                  className="block h-[5px] w-36 bg-[#5ba4e5]/65 rounded-full mt-1 -rotate-2"
                />
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#283f5b] leading-relaxed mt-5 max-w-[330px]">
              Detect civic problems, track progress in real time, and help build a cleaner,
              smarter city.
            </p>
          </div>

          {/* Vizag RK Beach Illustration anchored cleanly at bottom */}
          <div className="relative mt-auto w-full aspect-[4/3] lg:h-[310px] lg:aspect-auto">
            <img
              src={MEDIA_ASSETS.vizagBeachIllustration}
              alt="Visakhapatnam RK Beach shoreline with happy citizens"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-bottom"
            />
            {/* Soft top fade into pale sky canvas */}
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#eef6fe] to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:px-12 lg:py-10 flex flex-col justify-center bg-white">
          {/* Login / Register Segmented Toggle */}
          <div className="bg-[#e8eff7] p-1 rounded-full grid grid-cols-2 mb-8">
            <Link
              to="/login"
              className={`h-10 rounded-full text-sm font-semibold flex items-center justify-center transition-all whitespace-nowrap ${
                activeTab === 'login'
                  ? 'bg-[#0b2244] text-white shadow-sm'
                  : 'text-[#445973] hover:text-[#0b2244]'
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`h-10 rounded-full text-sm font-semibold flex items-center justify-center transition-all whitespace-nowrap ${
                activeTab === 'register'
                  ? 'bg-[#0b2244] text-white shadow-sm'
                  : 'text-[#445973] hover:text-[#0b2244]'
              }`}
            >
              Register
            </Link>
          </div>

          {children}
        </div>
      </div>

      {/* Contact Support Modal */}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b2244]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              aria-label="Close support dialog"
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-bold text-[#0b2244]">Citizen Support Desk</h2>
            <p className="text-sm text-[#5b6e87] mt-1">
              Need help signing in or reporting a civic issue in Visakhapatnam?
            </p>
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f4f8fd] border border-[#e2ebf6]">
                <Phone className="w-4 h-4 text-[#1663e6] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#5b6e87]">Toll-Free Civic Helpline</p>
                  <p className="text-sm font-bold text-[#0b2244] tabular-nums">1800-425-00009 (Demo)</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f4f8fd] border border-[#e2ebf6]">
                <Mail className="w-4 h-4 text-[#1663e6] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#5b6e87]">Support Email</p>
                  <p className="text-sm font-bold text-[#0b2244]">helpdesk@civiceye-vizag.demo</p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="mt-6 w-full h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
