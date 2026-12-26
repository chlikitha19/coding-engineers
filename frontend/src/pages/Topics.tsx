import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTopics } from '../api/problems';
import { getErrorMessage } from '../api/client';
import { Topic } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Layers, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';

export const Topics: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTopics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getTopics();
      setTopics(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load topics from the backend.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold border border-indigo-500/20">
          <Layers className="w-3.5 h-3.5" />
          <span>DSA Curriculum & Learning Guides</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Learn & Practice by Topic
        </h1>
        <p className="text-slate-500 text-sm">
          Read concept guides with code examples, time complexities, and common mistakes — then jump straight into practice problems.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading topics directory..." />
      ) : error ? (
        <EmptyState
          title="Could Not Load Topics"
          description={error}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={fetchTopics}
        />
      ) : topics.length === 0 ? (
        <EmptyState
          title="No Topics Available"
          description="Topics have not been seeded yet."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topics.map((topic) => (
            <div
              key={topic.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-500/50 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {topic.problem_count} {topic.problem_count === 1 ? 'Problem' : 'Problems'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {topic.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {topic.description || 'Core data structures and algorithms topic.'}
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <Link
                  to={`/learn/${topic.slug}`}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-500 flex items-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Learn</span>
                </Link>
                <Link
                  to={`/problems?topic=${topic.slug}`}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>Practice</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
