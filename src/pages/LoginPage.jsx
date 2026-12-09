import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Shield,
  Users,
  BookOpenCheck,
  ArrowRight,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Modal from '../components/Modal';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

const ROLES = [
  {
    id: 'trainee',
    label: 'Trainee',
    icon: BookOpenCheck,
    demoEmail: 'aarav.sharma@capacityconnect.gov.in',
  },
  {
    id: 'trainer',
    label: 'Trainer',
    icon: Users,
    demoEmail: 'vikram.nair@capacityconnect.gov.in',
  },
  {
    id: 'admin',
    label: 'Admin',
    icon: Shield,
    demoEmail: 'admin@capacityconnect.gov.in',
  },
];

export default function LoginPage() {
  const { login, demoLogin, currentUser, resetDemoData } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('trainee');
  const [email, setEmail] = useState(() => localStorage.getItem('cc_remember_email') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('cc_remember_email')));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  useEffect(() => {
    if (currentUser) {
      navigate(`/${currentUser.role}/dashboard`, { replace: true });
    }
  }, [currentUser, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const res = login(email, password, role);
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }
    if (rememberMe) {
      localStorage.setItem('cc_remember_email', email.trim());
    } else {
      localStorage.removeItem('cc_remember_email');
    }
    toast.success(`Welcome back, ${res.user.name}!`);
    navigate(`/${res.user.role}/dashboard`);
  };

  const handleQuickDemo = (demoRole) => {
    const res = demoLogin(demoRole);
    if (res.ok) {
      toast.success(`Signed in as Demo ${demoRole.toUpperCase()} (${res.user.name})`);
      navigate(`/${demoRole}/dashboard`);
    } else {
      toast.error(res.error);
    }
  };

  const handleFillDemo = (selectedRole) => {
    setRole(selectedRole);
    const meta = ROLES.find((r) => r.id === selectedRole);
    if (meta) {
      setEmail(meta.demoEmail);
      setPassword('password123');
      setError('');
    }
  };

  const handleResetDemoDb = () => {
    resetDemoData();
    toast.info('Demo portal data restored to factory defaults.');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Left Institutional Panel */}
      <div className="lg:w-5/12 bg-navy text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link to="/" className="inline-block">
            <BrandLogo dark />
          </Link>
          <div className="mt-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-golden/20 text-golden border border-golden/30">
              SIH26075 • Government Training Portal
            </span>
            <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold leading-tight">
              Digital Capacity Building &amp; Learning Portal
            </h1>
            <p className="mt-4 text-sm text-beige/85 leading-relaxed max-w-md">
              Unified learning workspace for meteorological personnel, scientific trainers, and institutional administrators to manage courses, assessments, and verified certifications.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-10 bg-navy-dark/70 border border-white/10 rounded-2xl p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-golden mb-3">
            Quick Demo Access (One-Click Login)
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {ROLES.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleQuickDemo(r.id)}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/10 hover:bg-burnt text-white transition-colors text-xs font-semibold"
                >
                  <Icon className="w-4 h-4 text-golden" />
                  <span>Demo {r.label}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-beige/70">
            Default demo password for manual sign-in: <code className="text-golden font-mono">password123</code>
          </p>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-7 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-navy">Sign In</h2>
              <p className="text-xs text-slate-500 mt-1">
                Select your portal role and enter your credentials
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetDemoDb}
              title="Reset localStorage demo data"
              className="p-2 rounded-lg text-slate-400 hover:text-navy hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Role Selector */}
          <div className="mt-6">
            <label className="block text-xs font-semibold text-navy mb-2">
              Select Role
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      active
                        ? 'bg-navy text-white border-navy shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-navy/40'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-golden' : 'text-slate-400'}`} />
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-crimson/10 border border-crimson/20 text-crimson text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-navy">
                  Official Email
                </label>
                <button
                  type="button"
                  onClick={() => handleFillDemo(role)}
                  className="text-[11px] font-semibold text-burnt hover:underline"
                >
                  Fill demo {role} credentials
                </button>
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@capacityconnect.gov.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-burnt focus:ring-burnt"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setForgotOpen(true);
                }}
                className="font-semibold text-burnt hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-burnt hover:bg-burnt-dark text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>Sign In to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
            New personnel?{' '}
            <Link to="/register" className="font-bold text-navy hover:text-burnt">
              Register for Capacity Connect
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Portal Password"
        subtitle="Password recovery instructions"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!resetEmail.trim()) {
              toast.error('Please enter your registered email.');
              return;
            }
            toast.success(
              `Password reset instructions dispatched to ${resetEmail}. (Demo password remains password123)`
            );
            setForgotOpen(false);
          }}
          className="space-y-4"
        >
          <p className="text-sm text-slate-600">
            Enter your registered government email address. In this demo environment, all pre-seeded accounts use <code className="bg-beige-light px-1.5 py-0.5 rounded font-mono text-navy">password123</code>.
          </p>
          <input
            type="email"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="name@capacityconnect.gov.in"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-burnt text-white hover:bg-burnt-dark"
            >
              Send Reset Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
