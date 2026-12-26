import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDailyProblem } from '../api/daily';
import { getErrorMessage } from '../api/client';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Calendar, Flame, ArrowUpRight, CheckCircle2, AlertCircle } from 'lucide-react';

export const DailyChallenge: React.FC = () => {
  const [daily, setDaily] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDailyProblem();
      setDaily(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load daily challenge.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner fullPage message="Loading today's challenge..." />;
  if (error || !daily?.slug) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="No Daily Challenge Available"
          description={error || 'Check back soon!'}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={load}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-3xl p-8 md:p-10 text-white shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5" /> Problem of the Day • {daily.date}
          </div>
          {daily.solved ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" /> Completed Today
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold">
              <Flame className="w-4 h-4 fill-rose-400" /> +1 Day Streak
            </span>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-extrabold">{daily.title}</h1>
            <DifficultyBadge difficulty={daily.difficulty} />
          </div>
          <p className="text-sm text-slate-300">
            Topic: <strong className="text-white">{daily.topic_name || 'General'}</strong> • Reward:{' '}
            <strong className="text-indigo-300">{daily.score || 10} pts</strong>
          </p>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{daily.description}</p>
        </div>

        <Link
          to={`/problems/${daily.slug}`}
          className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30"
        >
          <span>{daily.solved ? 'Review Solution & Explanation' : 'Start Daily Challenge'}</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
