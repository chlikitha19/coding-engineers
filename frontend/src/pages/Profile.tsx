import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getProfile, updateProfile } from '../api/users';
import { getUserBadges } from '../api/badges';
import { getBookmarks, removeBookmark } from '../api/bookmarks';
import { getErrorMessage } from '../api/client';
import { Badge, BookmarkItem, RecentSubmissionItem, TopicProgress } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { ProgressBar } from '../components/ProgressBar';
import { EmptyState } from '../components/EmptyState';
import {
  Trophy,
  Award,
  Shield,
  Edit2,
  Check,
  X,
  Bookmark,
  Clock,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Profile: React.FC = () => {
  const { user, refreshUser } = useAuth() as any;
  const [profileStats, setProfileStats] = useState<{
    problems_solved: number;
    total_score: number;
    current_streak: number;
    longest_streak: number;
  }>({ problems_solved: 0, total_score: 0, current_streak: 0, longest_streak: 0 });
  const [badges, setBadges] = useState<Badge[]>([]);
  const [topicProgress, setTopicProgress] = useState<TopicProgress[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<RecentSubmissionItem[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfileData = async () => {
    if (!user?.username) return;
    setLoading(true);
    setError(null);
    try {
      const [profRes, badgeRes, bmRes] = await Promise.all([
        getProfile(user.username),
        getUserBadges(user.id),
        getBookmarks(),
      ]);
      const p = profRes.data;
      setProfileStats({
        problems_solved: p.problems_solved || 0,
        total_score: p.total_score || 0,
        current_streak: p.current_streak || 0,
        longest_streak: p.longest_streak || 0,
      });
      setBio(p.bio || '');
      setUsernameInput(p.username || user.username);
      setTopicProgress(p.topic_progress || []);
      setRecentSubmissions(p.recent_submissions || []);
      setBadges(badgeRes.data || []);
      setBookmarks(bmRes.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load profile information.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [user?.id, user?.username]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ username: usernameInput.trim(), bio });
      toast.success('Profile updated!');
      setEditing(false);
      if (refreshUser) await refreshUser();
      await fetchProfileData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveBookmark = async (problemId: number) => {
    try {
      await removeBookmark(problemId);
      setBookmarks((prev) => prev.filter((b) => b.id !== problemId));
      toast.success('Bookmark removed');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not remove bookmark'));
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading engineer profile..." />;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Could Not Load Profile"
          description={error}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={fetchProfileData}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-start space-x-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-indigo-600/20 shrink-0">
            {(user?.username || 'CE').slice(0, 2).toUpperCase()}
          </div>

          <div className="space-y-1.5">
            {editing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Username"
                  className="text-sm px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white w-full sm:w-64"
                />
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Short bio..."
                  className="text-xs px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white w-full sm:w-80"
                />
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg flex items-center space-x-1 disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg flex items-center space-x-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center space-x-3">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user?.username}</h1>
                  {user?.role === 'admin' && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Admin
                    </span>
                  )}
                  <button
                    onClick={() => setEditing(true)}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
                <p className="text-xs text-slate-400">{user?.email}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md pt-0.5">
                  {bio || 'Add a short bio to tell others what you are learning.'}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-center px-3">
            <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">{profileStats.total_score}</p>
            <p className="text-[11px] text-slate-500 font-semibold">Total Score</p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="text-center px-3">
            <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">{profileStats.problems_solved}</p>
            <p className="text-[11px] text-slate-500 font-semibold">Solved</p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="text-center px-3">
            <p className="text-lg font-extrabold text-rose-500">{profileStats.current_streak} Days</p>
            <p className="text-[11px] text-slate-500 font-semibold">Streak (Best: {profileStats.longest_streak})</p>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Badges & Achievements</h3>
          </div>
          <span className="text-xs text-slate-500">
            {badges.filter((b) => b.earned).length} / {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-xl border transition-all flex items-start space-x-3 ${
                badge.earned
                  ? 'bg-amber-500/5 border-amber-500/25'
                  : 'bg-slate-50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className={`p-2.5 rounded-lg shrink-0 ${badge.earned ? 'bg-amber-500/15 text-amber-500' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{badge.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{badge.description || 'Complete milestone to unlock.'}</p>
                {badge.earned && badge.earned_at && (
                  <p className="text-[10px] text-emerald-500 mt-1 font-semibold">
                    Earned {new Date(badge.earned_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bookmarks + Recent Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bookmark className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Bookmarked Problems</h3>
            </div>
            <Link to="/problems?status=bookmarked" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Open in List →
            </Link>
          </div>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No bookmarked problems yet. Click the bookmark icon on any problem.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {bookmarks.map((bm) => (
                <div key={bm.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/problems/${bm.slug}`} className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-500 truncate block">
                      {bm.title}
                    </Link>
                    <p className="text-[11px] text-slate-400">{bm.topic_name || 'General'} • {bm.score || 0} pts</p>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <DifficultyBadge difficulty={bm.difficulty} />
                    <button
                      onClick={() => handleRemoveBookmark(bm.id)}
                      aria-label="Remove bookmark"
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Submissions</h3>
            </div>
          </div>
          {recentSubmissions.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No submissions yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentSubmissions.map((sub) => (
                <div key={sub.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={sub.problem_slug ? `/problems/${sub.problem_slug}` : '/problems'}
                      className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-500 truncate block"
                    >
                      {sub.problem_title}
                    </Link>
                    <p className="text-[11px] text-slate-400 capitalize">
                      {sub.language} • {sub.runtime_ms}ms • {sub.score} pts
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
      </div>

      {/* Topic Progress */}
      {topicProgress.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Topic Progress</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
            {topicProgress.map((tp, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>{tp.topic}</span>
                  <span>{tp.solved} / {tp.total}</span>
                </div>
                <ProgressBar value={tp.percentage} showPercentage={false} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
