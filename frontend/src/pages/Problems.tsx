import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProblems, getTopics } from '../api/problems';
import { addBookmark, removeBookmark } from '../api/bookmarks';
import { getErrorMessage } from '../api/client';
import { Problem, Topic, ProblemFilters } from '../types';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import {
  Search,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Code,
  Bookmark,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Problems: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [problems, setProblems] = useState<Problem[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedTopic, setSelectedTopic] = useState(searchParams.get('topic') || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState(searchParams.get('difficulty') || '');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');
  const [selectedSort, setSelectedSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    const fetchTopicsData = async () => {
      try {
        const res = await getTopics();
        setTopics(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Error fetching topics:', err);
      }
    };
    fetchTopicsData();
  }, []);

  const fetchProblemsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: ProblemFilters = {
        page,
        limit: 15,
        search: search.trim() || undefined,
        topic: selectedTopic || undefined,
        difficulty: selectedDifficulty || undefined,
        status: selectedStatus || undefined,
        sort: selectedSort || undefined,
      };

      const res = await getProblems(filters);
      setProblems(
  Array.isArray(res.data?.problems) ? res.data.problems : []
);
      setTotalCount(res.data?.total || 0);
      setTotalPages(Math.max(1, res.data?.pages || 1));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load problems from the backend.'));
      setProblems([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblemsData();
  }, [search, selectedTopic, selectedDifficulty, selectedStatus, selectedSort, page]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    setPage(1);
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    setSearch('');
    setSelectedTopic('');
    setSelectedDifficulty('');
    setSelectedStatus('');
    setSelectedSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const toggleBookmark = async (prob: Problem) => {
    if (!isAuthenticated) {
      toast.error('Please login to bookmark problems.');
      return;
    }
    const next = !prob.is_bookmarked;
    setProblems((prev) => prev.map((p) => (p.id === prob.id ? { ...p, is_bookmarked: next } : p)));
    try {
      if (next) {
        await addBookmark(prob.id);
        toast.success('Added to bookmarks');
      } else {
        await removeBookmark(prob.id);
        toast.success('Removed from bookmarks');
      }
    } catch (err) {
      setProblems((prev) => prev.map((p) => (p.id === prob.id ? { ...p, is_bookmarked: !next } : p)));
      toast.error(getErrorMessage(err, 'Could not update bookmark'));
    }
  };

  const statusOptions = isAuthenticated
    ? ['', 'solved', 'attempted', 'unsolved', 'bookmarked']
    : [''];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Problem Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse, filter, bookmark, and solve curated coding challenges across all topics.
          </p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 w-fit">
          Total Problems: {totalCount}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search problem title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                updateFilter('search', e.target.value);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by topic"
            value={selectedTopic}
            onChange={(e) => {
              setSelectedTopic(e.target.value);
              updateFilter('topic', e.target.value);
            }}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
          >
            <option value="">All Topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name} ({t.problem_count})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value);
              updateFilter('difficulty', e.target.value);
            }}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy (10 pts)</option>
            <option value="Medium">Medium (20 pts)</option>
            <option value="Hard">Hard (40 pts)</option>
          </select>

          <select
            aria-label="Sort problems"
            value={selectedSort}
            onChange={(e) => {
              setSelectedSort(e.target.value);
              updateFilter('sort', e.target.value);
            }}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
          >
            <option value="newest">Sort: Newest</option>
            <option value="difficulty">Sort: Difficulty</option>
            <option value="score">Sort: Score</option>
            <option value="popularity">Sort: Popularity</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-500">Status:</span>
            {statusOptions.map((st) => (
              <button
                key={st || 'all'}
                onClick={() => {
                  setSelectedStatus(st);
                  updateFilter('status', st);
                }}
                className={`px-3 py-1 rounded-full font-medium transition-colors capitalize ${
                  selectedStatus === st
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {st === '' ? 'All' : st}
              </button>
            ))}
            {!isAuthenticated && (
              <span className="text-slate-400">
                (<Link to="/login" className="text-indigo-500 hover:underline">Login</Link> to filter by Solved / Bookmarked)
              </span>
            )}
          </div>

          {(search || selectedTopic || selectedDifficulty || selectedStatus) && (
            <button
              onClick={clearAllFilters}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
            >
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Fetching problems..." />
        ) : error ? (
          <EmptyState
            title="Failed to Load Problems"
            description={error}
            icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
            actionLabel="Retry"
            onAction={fetchProblemsData}
          />
        ) : problems.length === 0 ? (
          <EmptyState
            title="No Problems Found"
            description="No problems matched your filter criteria. Try adjusting search keyword or resetting filters."
            actionLabel="Reset Filters"
            onAction={clearAllFilters}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-12 text-center">Status</th>
                  <th className="py-3.5 px-4">Title</th>
                  <th className="py-3.5 px-4">Topic</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                  <th className="py-3.5 px-4 text-center">Score</th>
                  <th className="py-3.5 px-4 text-center">Solves</th>
                  <th className="py-3.5 px-4 text-center">Save</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {problems.map((prob) => (
                  <tr
                    key={prob.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-4 px-4 text-center">
                      {prob.user_status === 'solved' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" aria-label="Solved" />
                      ) : prob.user_status === 'attempted' ? (
                        <Clock className="w-5 h-5 text-amber-500 mx-auto" aria-label="Attempted" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 inline-block" />
                      )}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-900 dark:text-white">
                      <Link
                        to={`/problems/${prob.slug}`}
                        className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        {prob.title}
                      </Link>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        {prob.topic_name || 'General'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <DifficultyBadge difficulty={prob.difficulty} />
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-indigo-600 dark:text-indigo-400">
                      {prob.score} pts
                    </td>
                    <td className="py-4 px-4 text-center text-xs text-slate-500">
                      {prob.solve_count}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => toggleBookmark(prob)}
                        aria-label={prob.is_bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${
                            prob.is_bookmarked
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Link
                        to={`/problems/${prob.slug}`}
                        className="inline-flex items-center px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                      >
                        Solve <Code className="w-3 h-3 ml-1" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <span className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
