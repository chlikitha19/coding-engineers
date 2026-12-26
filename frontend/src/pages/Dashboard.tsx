import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getDashboard } from '../api/users';
import { getDailyProblem } from '../api/daily';
import { getLeaderboard } from '../api/leaderboard';
import { getUserBadges } from '../api/badges';
import { getErrorMessage } from '../api/client';
import { DashboardStats, LeaderboardEntry, Badge } from '../types';
import { StatCard } from '../components/StatCard';
import { ProgressBar } from '../components/ProgressBar';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import {
  CheckCircle2,
  Flame,
  Trophy,
  Target,
  ArrowUpRight,
  Clock,
  Sparkles,
  BookOpen,
  Calendar,
  Code,
  Zap,
  Award,
  AlertCircle,
} from 'lucide-react';

interface DailyProblemInfo {
  id: number;
  title: string;
  slug: string;
  difficulty: string;
  score?: number;
  topic_name?: string;
  solved?: boolean;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [dailyProblem, setDailyProblem] = useState<DailyProblemInfo | null>(null);
  const [topLeaders, setTopLeaders] = useState<LeaderboardEntry[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, dailyRes, leaderRes] = await Promise.all([
        getDashboard(),
        getDailyProblem(),
        getLeaderboard('all'),
      ]);
      setStats(dashRes.data);
      if (dailyRes.data && dailyRes.data.slug) {
        setDailyProblem(dailyRes.data);
      } else {
        setDailyProblem(null);
      }
      setTopLeaders((leaderRes.data?.entries || []).slice(0, 5));

      if (user?.id) {
        try {
          const badgeRes = await getUserBadges(user.id);
          setBadges(badgeRes.data || []);
        } catch {
          setBadges([]);
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data from the server.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  if (loading) {
    return <LoadingSpinner fullPage message="Loading your dashboard..." />;
  }

  if (error || !stats) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Unable to Load Dashboard"
          description={error || 'Something went wrong while fetching your progress.'}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={loadData}
        />
      </div>
    );
  }

  const totalProblems = stats.total_problems || 0;
  const overallPct = totalProblems > 0 ? Math.round((stats.total_solved / totalProblems) * 100) : 0;
  const earnedBadges = badges.filter((b) => b.earned);
  const recentSubmissions = stats.recent_submissions || [];
  const recommended = stats.recommended_problems || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Coding Engineers Student Space</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Welcome back, <span className="text-indigo-400">{user?.username || 'Engineer'}</span>!
            </h1>
            <p className="text-slate-300 text-sm max-w-xl">
              {user?.bio || `Overall progress: ${stats.total_solved} / ${totalProblems} problems solved (${overallPct}%).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/problems"
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Code className="w-4 h-4" />
              <span>Practice Problems</span>
            </Link>
            <Link
              to="/study-plan"
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Study Plan</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Problems Solved"
          value={`${stats.total_solved} / ${totalProblems}`}
          subtitle={`Easy: ${stats.easy_solved} | Med: ${stats.medium_solved} | Hard: ${stats.hard_solved}`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          colorBg="bg-emerald-500/10"
          colorText="text-emerald-500"
        />
        <StatCard
          title="Total Score"
          value={stats.total_score}
          subtitle={`${earnedBadges.length} badge(s) earned • ${stats.bookmarks_count || 0} bookmarked`}
          icon={<Trophy className="w-5 h-5" />}
          colorBg="bg-amber-500/10"
          colorText="text-amber-500"
        />
        <StatCard
          title="Current Streak"
          value={`${stats.current_streak} Days`}
          subtitle={`Longest: ${stats.longest_streak} days`}
          icon={<Flame className="w-5 h-5" />}
          colorBg="bg-rose-500/10"
          colorText="text-rose-500"
        />
        <StatCard
          title="Acceptance Rate"
          value={`${stats.acceptance_rate}%`}
          subtitle={`Total Submissions: ${stats.total_submissions}`}
          icon={<Target className="w-5 h-5" />}
          colorBg="bg-indigo-500/10"
          colorText="text-indigo-500"
        />
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Problem of the Day */}
          <div className="bg-gradient-to-br from-indigo-900/40 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Daily Challenge</h3>
                  <p className="text-xs text-slate-400">Solve today's challenge to keep your streak alive</p>
                </div>
              </div>
              {dailyProblem?.solved ? (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Completed
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-rose-500" /> +1 Day Streak
                </span>
              )}
            </div>

            {dailyProblem ? (
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xl font-bold text-white">{dailyProblem.title}</h4>
                    <DifficultyBadge difficulty={dailyProblem.difficulty} />
                  </div>
                  <div className="flex items-center space-x-4 text-xs text-slate-400">
                    <span>Topic: <strong className="text-slate-200">{dailyProblem.topic_name || 'General'}</strong></span>
                    <span>Score: <strong className="text-indigo-400">{dailyProblem.score || 0} pts</strong></span>
                  </div>
                </div>

                <Link
                  to={`/problems/${dailyProblem.slug}`}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg shadow-md flex items-center space-x-1.5 shrink-0 transition-colors"
                >
                  <span>{dailyProblem.solved ? 'Review Solution' : 'Solve Challenge'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No daily challenge available yet.</p>
            )}
          </div>

          {/* Recommended Problems */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recommended Next</h3>
              </div>
              <Link to="/problems" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                View All Problems →
              </Link>
            </div>

            {recommended.length === 0 ? (
              <p className="text-sm text-slate-500">You have solved every active problem! Incredible work.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommended.map((prob) => (
                  <Link
                    key={prob.id}
                    to={`/problems/${prob.slug}`}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                        {prob.topic_name}
                      </span>
                      <DifficultyBadge difficulty={prob.difficulty} />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{prob.title}</h4>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{prob.score} pts</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center">
                        Solve <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Topics Mastery Progress */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Topic Progress</h3>
              <Link to="/topics" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Learn Guides →
              </Link>
            </div>

            {stats.topic_progress.length === 0 ? (
              <p className="text-xs text-slate-400">No topic data available yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {stats.topic_progress.map((tp, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <Link
                        to={tp.slug ? `/learn/${tp.slug}` : '/topics'}
                        className="hover:text-indigo-500 transition-colors"
                      >
                        {tp.topic}
                      </Link>
                      <span>
                        {tp.solved} / {tp.total} ({Math.round(tp.percentage)}%)
                      </span>
                    </div>
                    <ProgressBar value={tp.percentage} showPercentage={false} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-8">
          {/* Difficulty Breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Difficulty Breakdown</h3>
            <ProgressBar
              label={`Overall (${stats.total_solved}/${totalProblems})`}
              value={overallPct}
              colorClass="bg-indigo-600"
            />
            <div className="space-y-3 pt-2">
              <div>
                <div className="flex justify-between text-xs font-semibold text-emerald-600 mb-1">
                  <span>Easy</span>
                  <span>{stats.easy_solved} Solved</span>
                </div>
                <ProgressBar
                  value={(stats.easy_solved / Math.max(1, stats.total_solved)) * 100}
                  colorClass="bg-emerald-500"
                  showPercentage={false}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-amber-600 mb-1">
                  <span>Medium</span>
                  <span>{stats.medium_solved} Solved</span>
                </div>
                <ProgressBar
                  value={(stats.medium_solved / Math.max(1, stats.total_solved)) * 100}
                  colorClass="bg-amber-500"
                  showPercentage={false}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-rose-600 mb-1">
                  <span>Hard</span>
                  <span>{stats.hard_solved} Solved</span>
                </div>
                <ProgressBar
                  value={(stats.hard_solved / Math.max(1, stats.total_solved)) * 100}
                  colorClass="bg-rose-500"
                  showPercentage={false}
                />
              </div>
            </div>
          </div>

          {/* Badges Snapshot */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Badges</h3>
              </div>
              <Link to="/profile" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                {earnedBadges.length}/{badges.length}
              </Link>
            </div>
            {earnedBadges.length === 0 ? (
              <p className="text-xs text-slate-500">Solve your first problem to unlock your first badge.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map((b) => (
                  <span
                    key={b.id}
                    title={b.description || b.name}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-semibold"
                  >
                    {b.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Recent Submissions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Submissions</h3>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>

            {recentSubmissions.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No submissions yet. Start solving!</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentSubmissions.map((sub) => (
                  <div key={sub.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={sub.problem_slug ? `/problems/${sub.problem_slug}` : '/problems'}
                        className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-indigo-500 truncate block"
                      >
                        {sub.problem_title}
                      </Link>
                      <p className="text-[11px] text-slate-400 capitalize">
                        {sub.language} • {sub.runtime_ms}ms
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold shrink-0 ${
                        sub.status === 'Accepted'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Leaderboard Preview */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Top Engineers</h3>
              <Link to="/leaderboard" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Full Board →
              </Link>
            </div>
            {topLeaders.length === 0 ? (
              <p className="text-xs text-slate-400">No leaderboard entries yet.</p>
            ) : (
              <div className="space-y-2.5">
                {topLeaders.map((entry) => (
                  <div key={entry.user_id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-400 w-5">#{entry.rank}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {entry.username}
                        {entry.user_id === user?.id ? ' (You)' : ''}
                      </span>
                    </div>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {entry.total_score} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
