import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, CheckCircle2, ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { DEPARTMENTS } from '../data/seedData';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { registerUser } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    employeeId: '',
    department: DEPARTMENTS[0],
    designation: '',
    role: 'trainee',
  });
  const [error, setError] = useState('');
  const [submittedUser, setSubmittedUser] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.employeeId.trim() ||
      !form.designation.trim()
    ) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const res = registerUser(form);
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }

    setSubmittedUser(res.user);
    toast.success('Registration submitted! Pending Admin approval.');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-burnt transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10">
          {submittedUser ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-golden/25 text-navy flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-burnt" />
              </div>
              <h2 className="text-2xl font-extrabold text-navy">
                Registration Submitted
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Thank you, <span className="font-semibold text-navy">{submittedUser.name}</span>. Your{' '}
                <span className="capitalize font-semibold">{submittedUser.role}</span> account (
                <span className="font-mono text-navy">{submittedUser.employeeId}</span>) has been created with status{' '}
                <span className="px-2 py-0.5 rounded-full bg-golden/25 text-navy font-semibold text-xs">
                  {submittedUser.status}
                </span>
                .
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {submittedUser.status === 'Pending'
                  ? 'An Admin must approve your registration in User Management before you can sign in.'
                  : 'Your account is active and ready to use.'}
              </p>
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => navigate('/login')}
                  className="px-5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold transition-colors"
                >
                  Go to Login
                </button>
                <button
                  onClick={() => {
                    setSubmittedUser(null);
                    setForm({
                      name: '',
                      email: '',
                      password: '',
                      confirmPassword: '',
                      employeeId: '',
                      department: DEPARTMENTS[0],
                      designation: '',
                      role: 'trainee',
                    });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
                >
                  Register Another Account
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-4">
                <h1 className="text-2xl font-extrabold text-navy">
                  Employee Registration
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Create your Capacity Connect account. New registrations require Administrator verification.
                </p>
              </div>

              {error && (
                <div className="mt-4 p-3 rounded-xl bg-crimson/10 border border-crimson/20 text-crimson text-xs font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g., Dr. Kavita Rao"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Official Email *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@capacityconnect.gov.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Employee ID *
                    </label>
                    <input
                      type="text"
                      value={form.employeeId}
                      onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                      placeholder="e.g., IMD-EMP-305"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Department *
                    </label>
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Designation *
                    </label>
                    <input
                      type="text"
                      value={form.designation}
                      onChange={(e) => setForm({ ...form, designation: e.target.value })}
                      placeholder="e.g., Meteorological Officer"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Role *
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    >
                      <option value="trainee">Trainee</option>
                      <option value="trainer">Trainer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Password *
                    </label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Submit Registration
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
