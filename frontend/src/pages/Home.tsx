import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Code,
  Terminal,
  Trophy,
  Flame,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  Shield,
  Award,
} from 'lucide-react';

export const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Terminal,
      title: 'Sandboxed Code Runner',
      desc: 'Execute Python, JavaScript, Java, and C++ code securely with instant verdict & runtime performance stats.',
    },
    {
      icon: BookOpen,
      title: 'Curated Study Plans',
      desc: 'Follow week-by-week DSA learning paths tailored to your current performance and weak topics.',
    },
    {
      icon: Trophy,
      title: 'Global & Monthly Leaderboards',
      desc: 'Compete against other students, accumulate points, build daily streaks, and showcase earned badges.',
    },
    {
      icon: Sparkles,
      title: 'AI Learning Guidance',
      desc: 'Get smart hints, editorial breakdowns, and automated code review without spoiling the complete solution.',
    },
  ];

  const popularTopics = [
    { name: 'Arrays', count: 'Learn & Practice', slug: 'arrays' },
    { name: 'Strings', count: 'Learn & Practice', slug: 'strings' },
    { name: 'Trees', count: 'Learn & Practice', slug: 'trees' },
    { name: 'Dynamic Programming', count: 'Learn & Practice', slug: 'dp' },
    { name: 'Graphs', count: 'Learn & Practice', slug: 'graphs' },
    { name: 'Two Pointers', count: 'Learn & Practice', slug: 'two-pointers' },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white py-20 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>The Modern Coding Education Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Master Programming & Algorithms with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-indigo-200">CODING ENGINEERS</span>
          </h1>

          <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Solve algorithmic problems, track your topic progress, execute code safely, build your daily streak, and prepare for top software engineering roles.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all"
              >
                <span>Go to Student Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all"
                >
                  <span>Start Learning Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/problems"
                  className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all"
                >
                  <Code className="w-4 h-4" />
                  <span>Browse Problems</span>
                </Link>
              </>
            )}
          </div>

          {/* Quick Metrics Banner */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 backdrop-blur">
              <p className="text-2xl font-bold text-indigo-400">28+</p>
              <p className="text-xs text-slate-400">Verified Problems</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 backdrop-blur">
              <p className="text-2xl font-bold text-indigo-400">22 Topics</p>
              <p className="text-xs text-slate-400">With Learning Guides</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 backdrop-blur">
              <p className="text-2xl font-bold text-indigo-400">3+ Langs</p>
              <p className="text-xs text-slate-400">Python, JS, Java (+C++)</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 backdrop-blur">
              <p className="text-2xl font-bold text-indigo-400">100% Free</p>
              <p className="text-xs text-slate-400">Open Access</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Built for Real Engineering Practice
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Everything you need to master problem-solving skills and land your dream dev job.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow space-y-3"
              >
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 w-fit rounded-xl">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Topics Quick Select */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Explore Top Topics</h2>
            <p className="text-xs text-slate-500">Practice core concepts by topic category</p>
          </div>
          <Link to="/topics" className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">
            View All 22 Topics →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {popularTopics.map((topic, i) => (
            <Link
              key={i}
              to={`/problems?topic=${topic.slug}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl hover:border-indigo-500 transition-colors group text-center space-y-2"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                {topic.name}
              </h3>
              <p className="text-[11px] text-slate-500">{topic.count}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
