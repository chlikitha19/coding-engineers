import React, { useEffect, useState } from 'react';
import { getLeaderboard } from '../api/leaderboard';
import { getErrorMessage } from '../api/client';
import { LeaderboardEntry } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Trophy, Flame, Award, Medal, Crown, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const [period, setPeriod] = useState<'all' | 'weekly' | 'monthly'>('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getLeaderboard(period);
      setEntries(res.data?.entries || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load leaderboard rankings.'));
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [period]);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-400/20 text-amber-500 font-bold border border-amber-400/40 mx-auto">
          <Crown className="w-5 h-5 fill-amber-400" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-300/20 text-slate-400 font-bold border border-slate-300/40 mx-auto">
          <Medal className="w-5 h-5" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-700/20 text-amber-700 font-bold border border-amber-700/40 mx-auto">
          <Award className="w-5 h-5" />
        </div>
      );
    }
    return <span className="text-sm font-semibold text-slate-500">#{rank}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold border border-amber-500/20">
          <Trophy className="w-3.5 h-3.5" />
          <span>Student Leaderboard</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Top Coding Engineers
        </h1>
        <p className="text-slate-500 text-sm">
          Live rankings calculated directly from solved problems, points, and daily streaks.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl flex space-x-2 border border-slate-200 dark:border-slate-700">
          {(['all', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-5 py-2 text-xs font-bold rounded-lg capitalize transition-colors ${
                period === p
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {p === 'all' ? 'All Time' : p}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Fetching live rankings..." />
        ) : error ? (
          <EmptyState
            title="Could Not Load Leaderboard"
            description={error}
            icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
            actionLabel="Retry"
            onAction={fetchLeaderboard}
          />
        ) : entries.length === 0 ? (
          <EmptyState
            title="No Rankings Yet"
            description="Be the first to solve a problem and claim the #1 spot!"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-6 w-20 text-center">Rank</th>
                  <th className="py-4 px-6">Student</th>
                  <th className="py-4 px-6 text-center">Total Score</th>
                  <th className="py-4 px-6 text-center">Solved</th>
                  <th className="py-4 px-6 text-center">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {entries.map((entry) => {
                  const isCurrentUser = entry.user_id === user?.id;
                  return (
                    <tr
                      key={entry.user_id}
                      className={`transition-colors ${
                        isCurrentUser
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-4 px-6 text-center">{getRankBadge(entry.rank)}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-sky-400 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                            {entry.username.slice(0, 2)}
                          </div>
                          <span className="text-slate-900 dark:text-white font-bold">
                            {entry.username} {isCurrentUser && '(You)'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center font-extrabold text-indigo-600 dark:text-indigo-400">
                        {entry.total_score} pts
                      </td>
                      <td className="py-4 px-6 text-center text-slate-700 dark:text-slate-300">
                        {entry.problems_solved}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold">
                          <Flame className="w-3.5 h-3.5 fill-rose-500" />
                          <span>{entry.current_streak} d</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
