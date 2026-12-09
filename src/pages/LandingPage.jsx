import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  TrendingUp,
  Award,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Clock,
  Users,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import CourseThumbnail from '../components/CourseThumbnail';
import { useData } from '../context/DataContext';

const FEATURES = [
  {
    title: 'Course Management',
    desc: 'Structured modules, curated syllabi, and role-governed publishing workflows for institutional training.',
    icon: BookOpen,
  },
  {
    title: 'Online Assessments',
    desc: 'Timed MCQ evaluations with automated grading, passing thresholds, and instant answer review.',
    icon: ClipboardCheck,
  },
  {
    title: 'Learning Resources',
    desc: 'Centralized PDFs, technical presentations, video briefings, and SOP manuals organized by module.',
    icon: FileText,
  },
  {
    title: 'Progress Tracking',
    desc: 'Real-time lesson completion tracking and automatic course progress percentages for every trainee.',
    icon: TrendingUp,
  },
  {
    title: 'Digital Certificates',
    desc: 'Verifiable, print-ready completion certificates issued automatically upon meeting criteria.',
    icon: Award,
  },
  {
    title: 'Performance Analytics',
    desc: 'Department-level participation metrics, assessment pass rates, and downloadable CSV reports.',
    icon: BarChart3,
  },
];

const STEPS = [
  { num: '01', title: 'Register', desc: 'Sign up with your Employee ID and department for Admin verification.' },
  { num: '02', title: 'Enroll', desc: 'Browse published courses across Meteorology, Climate, and Hydrology.' },
  { num: '03', title: 'Learn', desc: 'Study structured video sessions, manuals, and presentations module by module.' },
  { num: '04', title: 'Assess', desc: 'Attempt scheduled online MCQ assessments with automated scoring.' },
  { num: '05', title: 'Get Certified', desc: 'Download your official Capacity Connect digital certificate.' },
];

export default function LandingPage() {
  const { db, currentUser } = useData();
  const navigate = useNavigate();
  const [mobileMenu, setMobileMenu] = useState(false);

  const publishedCourses = db.courses.filter((c) => c.status === 'Published').slice(0, 6);

  const getTrainerName = (trainerId) =>
    db.users.find((u) => u.id === trainerId)?.name || 'Faculty Trainer';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-navy transition-colors">
              Home
            </a>
            <a href="#about" className="hover:text-navy transition-colors">
              About
            </a>
            <a href="#courses" className="hover:text-navy transition-colors">
              Courses
            </a>
            <a href="#how-it-works" className="hover:text-navy transition-colors">
              How It Works
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <button
                onClick={() => navigate(`/${currentUser.role}/dashboard`)}
                className="px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold transition-colors"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-slate-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenu((o) => !o)}
            className="md:hidden p-2 rounded-lg text-navy hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <a
              href="#home"
              onClick={() => setMobileMenu(false)}
              className="block text-sm font-medium text-slate-700"
            >
              Home
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenu(false)}
              className="block text-sm font-medium text-slate-700"
            >
              About
            </a>
            <a
              href="#courses"
              onClick={() => setMobileMenu(false)}
              className="block text-sm font-medium text-slate-700"
            >
              Courses
            </a>
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                className="flex-1 text-center py-2 rounded-xl border border-navy text-navy text-sm font-semibold"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="flex-1 text-center py-2 rounded-xl bg-burnt text-white text-sm font-semibold"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="bg-beige-light/55 border-b border-beige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-navy text-golden">
              SIH26075 • Digital Capacity Building Portal
            </span>
            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold text-navy leading-tight tracking-tight">
              Empowering People Through Continuous Learning
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Capacity Connect is an integrated Learning Management System built for public-sector scientific and technical teams to deliver structured training, monitor assessments, and issue verified digital certifications.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#courses"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Explore Courses
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to={currentUser ? `/${currentUser.role}/dashboard` : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy hover:bg-navy-light text-white text-sm font-semibold transition-colors"
              >
                {currentUser ? 'Open Dashboard' : 'Get Started'}
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg pt-6 border-t border-beige-dark/40">
              <div>
                <p className="text-2xl font-extrabold text-navy">{db.courses.length}+</p>
                <p className="text-xs text-slate-600 font-medium">Specialized Courses</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-navy">3</p>
                <p className="text-xs text-slate-600 font-medium">Dedicated Role Portals</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-navy">100%</p>
                <p className="text-xs text-slate-600 font-medium">Trackable Certification</p>
              </div>
            </div>
          </div>

          {/* Learning Illustration */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
              <svg
                viewBox="0 0 420 320"
                className="w-full h-auto"
                role="img"
                aria-label="Digital learning portal illustration"
              >
                <rect width="420" height="320" rx="16" fill="#f5f0d9" />
                <rect x="24" y="24" width="372" height="272" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
                {/* Sidebar strip */}
                <rect x="24" y="24" width="90" height="272" rx="14" fill="#003049" />
                <rect x="96" y="24" width="18" height="272" fill="#003049" />
                <circle cx="48" cy="52" r="10" fill="#f77f00" />
                <rect x="65" y="47" width="34" height="10" rx="4" fill="#eae2b7" opacity="0.8" />
                <rect x="38" y="84" width="62" height="10" rx="5" fill="#f77f00" />
                <rect x="38" y="106" width="54" height="8" rx="4" fill="#eae2b7" opacity="0.4" />
                <rect x="38" y="126" width="58" height="8" rx="4" fill="#eae2b7" opacity="0.4" />
                <rect x="38" y="146" width="48" height="8" rx="4" fill="#eae2b7" opacity="0.4" />

                {/* Top bar */}
                <rect x="130" y="42" width="140" height="12" rx="6" fill="#003049" />
                <rect x="130" y="60" width="95" height="8" rx="4" fill="#94a3b8" />
                <circle cx="364" cy="54" r="14" fill="#fcbf49" />

                {/* Metric Cards */}
                <rect x="130" y="86" width="76" height="52" rx="10" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="140" y="96" width="28" height="7" rx="3" fill="#94a3b8" />
                <rect x="140" y="112" width="42" height="14" rx="4" fill="#003049" />

                <rect x="216" y="86" width="76" height="52" rx="10" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="226" y="96" width="34" height="7" rx="3" fill="#94a3b8" />
                <rect x="226" y="112" width="38" height="14" rx="4" fill="#f77f00" />

                <rect x="302" y="86" width="76" height="52" rx="10" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="312" y="96" width="30" height="7" rx="3" fill="#94a3b8" />
                <rect x="312" y="112" width="44" height="14" rx="4" fill="#fcbf49" />

                {/* Progress & Chart Card */}
                <rect x="130" y="152" width="248" height="124" rx="10" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="144" y="166" width="110" height="9" rx="4" fill="#003049" />
                {/* Bars */}
                <rect x="150" y="218" width="22" height="42" rx="4" fill="#003049" />
                <rect x="184" y="200" width="22" height="60" rx="4" fill="#f77f00" />
                <rect x="218" y="210" width="22" height="50" rx="4" fill="#fcbf49" />
                <rect x="252" y="190" width="22" height="70" rx="4" fill="#003049" />
                <rect x="286" y="205" width="22" height="55" rx="4" fill="#f77f00" />
                <rect x="320" y="182" width="22" height="78" rx="4" fill="#fcbf49" />
              </svg>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-600 px-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-navy">
                  <CheckCircle2 className="w-4 h-4 text-burnt" />
                  Unified Admin, Trainer &amp; Trainee Flows
                </span>
                <Link to="/login" className="font-bold text-burnt hover:underline">
                  Try Demo →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About / Features Section */}
      <section id="about" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-burnt">
              Platform Capabilities
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              Built for Structured Institutional Training
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Everything required to coordinate employee capacity building across regional centers, trainers, and learners.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-11 h-11 rounded-xl bg-beige/70 text-navy flex items-center justify-center">
                    <Icon className="w-5 h-5 text-burnt" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy">{feat.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section id="courses" className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-burnt">
                Course Catalog
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                Specialized Training Programs
              </h2>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:text-burnt"
            >
              Sign in to enroll
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <CourseThumbnail thumbnail={course.thumbnail} category={course.category} />
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-navy">{course.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 flex-1">
                    {course.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-navy" />
                      {getTrainerName(course.trainerId)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-navy">
                      <Clock className="w-3.5 h-3.5 text-burnt" />
                      {course.duration}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-burnt">
              Simple 5-Step Journey
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              How Capacity Connect Works
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="bg-beige-light/50 rounded-2xl border border-beige p-5 flex flex-col"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-navy text-golden text-xs font-extrabold">
                  {s.num}
                </span>
                <h3 className="mt-4 text-base font-bold text-navy">{s.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy text-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <BrandLogo dark />
            <p className="mt-4 text-xs text-beige/80 leading-relaxed max-w-md">
              Capacity Connect (SIH26075) is a digital capacity-building and learning management portal designed for continuous professional development across Meteorology, Climate Research, Satellite Analysis, and Hydrology departments.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-golden mb-3">
              Useful Links
            </h4>
            <ul className="space-y-2 text-xs text-slate-200">
              <li>
                <a href="#home" className="hover:text-golden">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-golden">
                  Features &amp; About
                </a>
              </li>
              <li>
                <a href="#courses" className="hover:text-golden">
                  Course Catalog
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-golden">
                  Portal Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-golden">
                  New Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-golden mb-3">
              Contact Desk
            </h4>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-golden shrink-0" />
                support@capacityconnect.gov.in
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-golden shrink-0" />
                +91 11 2462 9000
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-golden shrink-0 mt-0.5" />
                Mausam Bhawan Training Division, New Delhi
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-beige/70">
          © {new Date().getFullYear()} Capacity Connect • SIH26075 Digital Capacity Building Portal. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
