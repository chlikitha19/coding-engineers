import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getStudyPlans,
  generateStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
  completeTask,
} from '../api/studyPlans';
import { getTopics } from '../api/problems';
import { getErrorMessage } from '../api/client';
import { StudyPlan as StudyPlanType, Topic } from '../types';
import { ProgressBar } from '../components/ProgressBar';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import {
  CheckSquare,
  Square,
  Calendar,
  Sparkles,
  Plus,
  BookOpen,
  AlertCircle,
  Trash2,
  Edit2,
  Check,
  X,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const StudyPlan: React.FC = () => {
  const [plans, setPlans] = useState<StudyPlanType[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activePlan, setActivePlan] = useState<StudyPlanType | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create form modal/panel state
  const [showBuilder, setShowBuilder] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [planTitle, setPlanTitle] = useState('');
  const [goal, setGoal] = useState('Coding Interview Preparation');
  const [difficultyPref, setDifficultyPref] = useState('Balanced');
  const [weeksToGenerate, setWeeksToGenerate] = useState<number>(4);
  const [dailyMinutes, setDailyMinutes] = useState<number>(60);
  const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>([]);

  // Edit state
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [plansRes, topicsRes] = await Promise.all([getStudyPlans(), getTopics()]);
      const list: StudyPlanType[] = plansRes.data || [];
      setPlans(list);
      setTopics(topicsRes.data || []);
      if (list.length > 0) {
        setActivePlan(list[0]);
        setSelectedWeek(1);
      } else {
        setActivePlan(null);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your study plans.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const toggleTopicSelection = (id: number) => {
    setSelectedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGeneratePlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setGenerating(true);
    try {
      const res = await generateStudyPlan({
        title: planTitle.trim() || undefined,
        goal: goal.trim() || undefined,
        difficulty_preference: difficultyPref,
        weeks: weeksToGenerate,
        daily_minutes: dailyMinutes,
        target_topics: selectedTopicIds.length > 0 ? selectedTopicIds : undefined,
      });
      toast.success('Study plan created and saved!');
      if (res.data) {
        setPlans((prev) => [res.data, ...prev]);
        setActivePlan(res.data);
        setSelectedWeek(1);
        setShowBuilder(false);
        setPlanTitle('');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create study plan'));
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveTitle = async (planId: number) => {
    if (!editTitle.trim()) return;
    try {
      const res = await updateStudyPlan(planId, { title: editTitle.trim() });
      const updated: StudyPlanType = res.data;
      setPlans((prev) => prev.map((p) => (p.id === planId ? updated : p)));
      if (activePlan?.id === planId) setActivePlan(updated);
      setEditingPlanId(null);
      toast.success('Study plan updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update study plan'));
    }
  };

  const handleDeletePlan = async (planId: number) => {
    if (!window.confirm('Delete this study plan permanently?')) return;
    try {
      await deleteStudyPlan(planId);
      const remaining = plans.filter((p) => p.id !== planId);
      setPlans(remaining);
      setActivePlan(remaining[0] || null);
      setSelectedWeek(1);
      toast.success('Study plan deleted');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete study plan'));
    }
  };

  const handleToggleTask = async (taskId: number) => {
    if (!activePlan) return;
    const prevTasks = activePlan.tasks;
    const updatedTasks = prevTasks.map((t) =>
      t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
    );
    setActivePlan({ ...activePlan, tasks: updatedTasks });

    try {
      const res = await completeTask(activePlan.id, taskId);
      const serverState = res.data?.is_completed;
      if (typeof serverState === 'boolean') {
        const syncedTasks = activePlan.tasks.map((t) =>
          t.id === taskId ? { ...t, is_completed: serverState } : t
        );
        setActivePlan({ ...activePlan, tasks: syncedTasks });
        setPlans((prev) =>
          prev.map((p) => (p.id === activePlan.id ? { ...p, tasks: syncedTasks } : p))
        );
      }
      toast.success(serverState ? 'Task completed!' : 'Task marked pending');
    } catch (err) {
      setActivePlan({ ...activePlan, tasks: prevTasks });
      toast.error(getErrorMessage(err, 'Could not update task status'));
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading your study plans..." />;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Could Not Load Study Plans"
          description={error}
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          actionLabel="Retry"
          onAction={fetchAll}
        />
      </div>
    );
  }

  const weeksList = activePlan
    ? Array.from(new Set(activePlan.tasks.map((t) => t.week))).sort((a, b) => a - b)
    : [];
  const tasksForSelectedWeek = activePlan?.tasks.filter((t) => t.week === selectedWeek) || [];
  const totalTasks = activePlan?.tasks.length || 0;
  const completedTasksCount = activePlan?.tasks.filter((t) => t.is_completed).length || 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Personalized Learning Roadmap</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Study Plans</h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Build a custom roadmap tailored to your goals, topics, and daily study time. All plans persist in your account.
          </p>
        </div>

        <button
          onClick={() => setShowBuilder((v) => !v)}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/30 flex items-center space-x-2 shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{showBuilder ? 'Close Builder' : 'Create Study Plan'}</span>
        </button>
      </div>

      {/* Custom Plan Builder */}
      {(showBuilder || !activePlan) && (
        <form
          onSubmit={handleGeneratePlan}
          className="bg-white dark:bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-sm space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" /> Create a Personalized Study Plan
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Plan Name (optional)
              </label>
              <input
                type="text"
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
                placeholder="e.g. Placement Prep 2026"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Learning Goal
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              >
                <option value="Coding Interview Preparation">Coding Interview Preparation</option>
                <option value="DSA Fundamentals from Zero">DSA Fundamentals from Zero</option>
                <option value="Placement & Campus Prep">Placement & Campus Prep</option>
                <option value="Competitive Programming Warmup">Competitive Programming Warmup</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Difficulty Level
              </label>
              <select
                value={difficultyPref}
                onChange={(e) => setDifficultyPref(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              >
                <option value="Beginner">Beginner (More Easy Problems)</option>
                <option value="Balanced">Balanced (Easy → Hard)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Duration
                </label>
                <select
                  value={weeksToGenerate}
                  onChange={(e) => setWeeksToGenerate(Number(e.target.value))}
                  className="w-full px-2 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value={1}>1 Wk</option>
                  <option value={2}>2 Wks</option>
                  <option value={4}>4 Wks</option>
                  <option value={6}>6 Wks</option>
                  <option value={8}>8 Wks</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Daily Time
                </label>
                <select
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="w-full px-2 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value={30}>30m</option>
                  <option value={60}>60m</option>
                  <option value={90}>90m</option>
                  <option value={120}>2h</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Select Topics ({selectedTopicIds.length > 0 ? `${selectedTopicIds.length} selected` : 'Auto-pick your weakest topics'})
            </label>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => {
                const selected = selectedTopicIds.includes(t.id);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => toggleTopicSelection(t.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            {activePlan && (
              <button
                type="button"
                onClick={() => setShowBuilder(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={generating}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl disabled:opacity-50"
            >
              {generating ? 'Generating Plan...' : 'Generate & Save Plan'}
            </button>
          </div>
        </form>
      )}

      {/* Active Plan */}
      {activePlan ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          {/* Plan Switcher */}
          {plans.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500">Your Plans:</span>
              {plans.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setActivePlan(p);
                    setSelectedWeek(1);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    activePlan.id === p.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}

          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1 flex-1">
              {editingPlanId === activePlan.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white w-full max-w-sm"
                  />
                  <button
                    onClick={() => handleSaveTitle(activePlan.id)}
                    className="p-2 bg-indigo-600 text-white rounded-lg"
                    title="Save title"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingPlanId(null)}
                    className="p-2 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg"
                    title="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{activePlan.title}</h3>
                  <button
                    onClick={() => {
                      setEditingPlanId(activePlan.id);
                      setEditTitle(activePlan.title);
                    }}
                    className="p-1.5 text-slate-400 hover:text-indigo-500 rounded"
                    title="Rename plan"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeletePlan(activePlan.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded"
                    title="Delete plan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                <span>{activePlan.description}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {activePlan.start_date} → {activePlan.end_date}
                </span>
              </p>
            </div>

            <div className="w-full md:w-64 shrink-0 space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Progress</span>
                <span>{completedTasksCount} / {totalTasks} tasks ({progressPercent}%)</span>
              </div>
              <ProgressBar value={progressPercent} colorClass="bg-indigo-600" heightClass="h-2.5" showPercentage={false} />
            </div>
          </div>

          {/* Week Tabs */}
          <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
            {weeksList.map((w) => {
              const wkTasks = activePlan.tasks.filter((t) => t.week === w);
              const wkDone = wkTasks.filter((t) => t.is_completed).length;
              return (
                <button
                  key={w}
                  onClick={() => setSelectedWeek(w)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center space-x-2 whitespace-nowrap ${
                    selectedWeek === w
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Week {w}</span>
                  <span className={`text-[11px] px-1.5 py-0.5 rounded ${selectedWeek === w ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'}`}>
                    {wkDone}/{wkTasks.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tasks */}
          <div className="space-y-3">
            {tasksForSelectedWeek
              .slice()
              .sort((a, b) => a.day - b.day)
              .map((task: any) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                    task.is_completed
                      ? 'bg-emerald-500/5 border-emerald-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
                  }`}
                >
                  <div
                    onClick={() => handleToggleTask(task.id)}
                    className="flex items-start space-x-4 cursor-pointer flex-1"
                  >
                    <button type="button" className="mt-0.5 shrink-0" aria-label="Toggle task">
                      {task.is_completed ? (
                        <CheckSquare className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                    <div className="space-y-1">
                      <h5
                        className={`text-sm font-bold ${
                          task.is_completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        Day {task.day}: {task.title}
                      </h5>
                      {task.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{task.description}</p>
                      )}
                    </div>
                  </div>

                  {task.problem_slug && (
                    <Link
                      to={`/problems/${task.problem_slug}`}
                      className="shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                    >
                      <span>{task.problem_title || 'Open Problem'}</span>
                      {task.problem_difficulty && <DifficultyBadge difficulty={task.problem_difficulty} />}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <BookOpen className="w-4 h-4" /> Fill in the builder above to create your first saved study plan.
        </div>
      )}
    </div>
  );
};
