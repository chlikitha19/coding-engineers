import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBookmarks, removeBookmark } from '../api/bookmarks';
import { getErrorMessage } from '../api/client';
import { BookmarkItem } from '../types';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Bookmark, Trash2, ArrowUpRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export const Bookmarks: React.FC = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getBookmarks();
      setBookmarks(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load bookmarks.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemove = async (id: number) => {
    try {
      await removeBookmark(id);
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      toast.success('Bookmark removed');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove bookmark'));
    }
  };

  if (loading) return <LoadingSpinner fullPage message="Loading bookmarks..." />;
  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Could Not Load Bookmarks"
          description={error}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={load}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-7 h-7 text-amber-500" /> Bookmarked Problems
          </h1>
          <p className="text-sm text-slate-500 mt-1">Problems you saved for revision and later practice.</p>
        </div>
        <Link to="/problems" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">
          Browse Problems
        </Link>
      </div>

      {bookmarks.length === 0 ? (
        <EmptyState
          title="No Bookmarks Yet"
          description="Click the bookmark icon on any problem to save it here."
          icon={<Bookmark className="w-10 h-10 text-slate-400" />}
        />
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bm) => (
            <div
              key={bm.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <Link to={`/problems/${bm.slug}`} className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-500">
                  {bm.title}
                </Link>
                <p className="text-xs text-slate-500">
                  {bm.topic_name || 'General'} • {bm.score || 0} pts • {bm.user_status === 'solved' ? 'Solved' : 'Pending'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <DifficultyBadge difficulty={bm.difficulty} />
                <Link
                  to={`/problems/${bm.slug}`}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                >
                  Solve <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => handleRemove(bm.id)}
                  className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
