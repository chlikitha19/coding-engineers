import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubmissions } from '../api/submissions';
import { getErrorMessage } from '../api/client';
import { Submission } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { History, AlertCircle, Code } from 'lucide-react';

export const Submissions: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getSubmissions(undefined, 1);
      setSubmissions(res.data?.submissions || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load submission history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner fullPage message="Loading submissions..." />;
  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Could Not Load Submissions"
          description={error}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={load}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-7 h-7 text-indigo-500" /> Submission History
          </h1>
          <p className="text-sm text-slate-500 mt-1">Total submissions recorded: {total}</p>
        </div>
        <Link to="/problems" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">
          Solve Problems
        </Link>
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          title="No Submissions Yet"
          description="Submit your first solution to see your history, runtimes, and verdicts here."
          icon={<Code className="w-10 h-10 text-slate-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Problem</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Language</th>
                    <th className="py-3 px-4">Tests</th>
                    <th className="py-3 px-4 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {submissions.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelected(s)}
                      className={`cursor-pointer transition-colors ${
                        selected?.id === s.id
                          ? 'bg-indigo-50 dark:bg-indigo-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-400">#{s.id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">Problem #{s.problem_id}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            s.status === 'Accepted'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-rose-500/10 text-rose-500'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 capitalize text-slate-500">{s.language}</td>
                      <td className="py-3 px-4 text-slate-500">{s.test_cases_passed}/{s.total_test_cases}</td>
                      <td className="py-3 px-4 text-right font-bold text-indigo-500">{s.score} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Submitted Code</h3>
            {selected ? (
              <>
                <p className="text-xs text-slate-500">
                  #{selected.id} • {selected.language} • {selected.runtime_ms || 0}ms
                </p>
                <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 text-[11px] font-mono overflow-x-auto max-h-96 whitespace-pre-wrap">
                  {selected.code}
                </pre>
                {selected.error_message && (
                  <pre className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px] font-mono whitespace-pre-wrap">
                    {selected.error_message}
                  </pre>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-400">Click any submission row to inspect the submitted code.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
