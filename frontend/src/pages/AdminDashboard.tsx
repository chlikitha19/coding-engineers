import React, { useEffect, useState } from 'react';
import {
  getAdminStats,
  getAdminUsers,
  updateUserRole,
  getAdminProblems,
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemTestCases,
  addTestCase,
  deleteTestCase,
  getScoringConfig,
  updateScoringConfig,
} from '../api/admin';
import { getTopics } from '../api/problems';
import { getErrorMessage } from '../api/client';
import { Topic } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatCard } from '../components/StatCard';
import { DifficultyBadge } from '../components/DifficultyBadge';
import {
  Shield,
  Users,
  Code,
  Layers,
  Activity,
  Save,
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  FlaskConical,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  title: '',
  slug: '',
  topic_id: 1,
  difficulty: 'Easy',
  score: 10,
  description: '',
  input_format: '',
  output_format: '',
  constraints: '',
  editorial: '',
  hints: '[]',
  examples: '[]',
  supported_languages: 'python,javascript,java,cpp',
};

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState<'problems' | 'users' | 'scoring'>('problems');
  const [stats, setStats] = useState({ users: 0, problems: 0, submissions: 0, topics: 0 });
  const [users, setUsers] = useState<{ id: number; username: string; email: string; role: string }[]>([]);
  const [problems, setProblems] = useState<any[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [scoring, setScoring] = useState<Record<string, number>>({ Easy: 10, Medium: 20, Hard: 40 });
  const [loading, setLoading] = useState(true);

  // Problem editor state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [savingProblem, setSavingProblem] = useState(false);

  // Preview state
  const [previewProb, setPreviewProb] = useState<any | null>(null);

  // Test cases drawer state
  const [tcProblem, setTcProblem] = useState<any | null>(null);
  const [testCases, setTestCases] = useState<any[]>([]);
  const [newTc, setNewTc] = useState({ input: '', expected_output: '', is_sample: true });

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [sRes, uRes, pRes, tRes, scRes] = await Promise.all([
        getAdminStats(),
        getAdminUsers(1),
        getAdminProblems(),
        getTopics(),
        getScoringConfig(),
      ]);
      setStats(sRes.data || { users: 0, problems: 0, submissions: 0, topics: 0 });
      setUsers(uRes.data || []);
      setProblems(pRes.data || []);
      setTopics(tRes.data || []);
      const scMap: Record<string, number> = { Easy: 10, Medium: 20, Hard: 40 };
      if (Array.isArray(scRes.data)) {
        scRes.data.forEach((item: any) => {
          scMap[item.difficulty] = item.points;
        });
      }
      setScoring(scMap);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load admin dashboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toSlug = (title: string) =>
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, topic_id: topics[0]?.id || 1, score: scoring.Easy || 10 });
    setShowForm(true);
  };

  const openEditForm = (p: any) => {
    setEditingId(p.id);
    setForm({
      title: p.title || '',
      slug: p.slug || '',
      topic_id: p.topic_id || topics[0]?.id || 1,
      difficulty: p.difficulty || 'Easy',
      score: p.score || 10,
      description: p.description || '',
      input_format: p.input_format || '',
      output_format: p.output_format || '',
      constraints: p.constraints || '',
      editorial: p.editorial || '',
      hints: p.hints || '[]',
      examples: p.examples || '[]',
      supported_languages: p.supported_languages || 'python,javascript,java,cpp',
    });
    setShowForm(true);
  };

  const handleSaveProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProblem(true);
    try {
      const payload = { ...form, topic_id: Number(form.topic_id), score: Number(form.score) };
      if (editingId) {
        await updateProblem(editingId, payload);
        toast.success('Problem updated!');
      } else {
        await createProblem(payload);
        toast.success('Problem created!');
      }
      setShowForm(false);
      await loadAdminData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save problem'));
    } finally {
      setSavingProblem(false);
    }
  };

  const handleTogglePublish = async (p: any) => {
    try {
      await updateProblem(p.id, { is_active: !p.is_active });
      setProblems((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: !p.is_active } : x)));
      toast.success(p.is_active ? 'Problem unpublished' : 'Problem published');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update publish status'));
    }
  };

  const handleArchiveProblem = async (id: number) => {
    if (!window.confirm('Unpublish this problem from the student library?')) return;
    try {
      await deleteProblem(id);
      setProblems((prev) => prev.map((x) => (x.id === id ? { ...x, is_active: false } : x)));
      toast.success('Problem unpublished');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not unpublish problem'));
    }
  };

  const openTestCases = async (p: any) => {
    setTcProblem(p);
    try {
      const res = await getProblemTestCases(p.id);
      setTestCases(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load test cases'));
    }
  };

  const handleAddTc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tcProblem) return;
    try {
      const res = await addTestCase(tcProblem.id, {
        input: newTc.input,
        expected_output: newTc.expected_output,
        is_sample: newTc.is_sample,
        display_order: testCases.length,
      });
      setTestCases((prev) => [...prev, res.data]);
      setProblems((prev) =>
        prev.map((x) =>
          x.id === tcProblem.id ? { ...x, test_case_count: (x.test_case_count || 0) + 1 } : x
        )
      );
      setNewTc({ input: '', expected_output: '', is_sample: true });
      toast.success('Test case added');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add test case'));
    }
  };

  const handleDeleteTc = async (tcId: number) => {
    if (!tcProblem) return;
    try {
      await deleteTestCase(tcId);
      setTestCases((prev) => prev.filter((t) => t.id !== tcId));
      setProblems((prev) =>
        prev.map((x) =>
          x.id === tcProblem.id ? { ...x, test_case_count: Math.max(0, (x.test_case_count || 1) - 1) } : x
        )
      );
      toast.success('Test case deleted');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete test case'));
    }
  };

  const handleRoleToggle = async (u: { id: number; role: string }) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await updateUserRole(u.id, nextRole);
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x)));
      toast.success(`Role updated to ${nextRole}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update role'));
    }
  };

  const handleSaveScoring = async () => {
    try {
      await updateScoringConfig(scoring);
      toast.success('Scoring configuration updated!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update scoring'));
    }
  };

  if (loading) return <LoadingSpinner fullPage message="Loading admin panel..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Admin Console</h1>
            <p className="text-xs text-slate-500">Full problem management, test cases, publishing, users, and scoring.</p>
          </div>
        </div>
        {tab === 'problems' && (
          <button
            onClick={openCreateForm}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 w-fit"
          >
            <Plus className="w-4 h-4" /> Add New Problem
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Users" value={stats.users} icon={<Users className="w-5 h-5" />} />
        <StatCard title="Problems" value={stats.problems} icon={<Code className="w-5 h-5" />} />
        <StatCard title="Topics" value={stats.topics} icon={<Layers className="w-5 h-5" />} />
        <StatCard title="Submissions" value={stats.submissions} icon={<Activity className="w-5 h-5" />} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(['problems', 'users', 'scoring'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
              tab === t
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Problem Form */}
      {tab === 'problems' && showForm && (
        <form
          onSubmit={handleSaveProblem}
          className="bg-white dark:bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingId ? `Edit Problem #${editingId}` : 'Create New Problem'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Title *</label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm({ ...form, title, slug: editingId ? form.slug : toSlug(title) });
                }}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Slug *</label>
              <input
                required
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Topic *</label>
              <select
                value={form.topic_id}
                onChange={(e) => setForm({ ...form, topic_id: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Difficulty</label>
                <select
                  value={form.difficulty}
                  onChange={(e) => {
                    const diff = e.target.value;
                    setForm({ ...form, difficulty: diff, score: scoring[diff] || form.score });
                  }}
                  className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Score</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.score}
                  onChange={(e) => setForm({ ...form, score: Number(e.target.value) })}
                  className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Description *</label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Editorial / Solution Explanation</label>
              <textarea
                rows={4}
                value={form.editorial}
                onChange={(e) => setForm({ ...form, editorial: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Input Format</label>
              <textarea rows={2} value={form.input_format} onChange={(e) => setForm({ ...form, input_format: e.target.value })} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Output Format</label>
              <textarea rows={2} value={form.output_format} onChange={(e) => setForm({ ...form, output_format: e.target.value })} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Constraints</label>
              <textarea rows={2} value={form.constraints} onChange={(e) => setForm({ ...form, constraints: e.target.value })} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Supported Languages</label>
              <input type="text" value={form.supported_languages} onChange={(e) => setForm({ ...form, supported_languages: e.target.value })} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Hints (JSON array)</label>
              <input type="text" value={form.hints} onChange={(e) => setForm({ ...form, hints: e.target.value })} className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Examples (JSON array)</label>
              <input type="text" value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPreviewProb(form)} className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> Preview
            </button>
            <button type="submit" disabled={savingProblem} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl disabled:opacity-50">
              {savingProblem ? 'Saving...' : editingId ? 'Update Problem' : 'Create Problem'}
            </button>
          </div>
        </form>
      )}

      {/* Problems Table */}
      {tab === 'problems' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
                <th className="py-3 pr-3">ID</th>
                <th className="py-3 pr-3">Title</th>
                <th className="py-3 pr-3">Topic</th>
                <th className="py-3 pr-3">Difficulty</th>
                <th className="py-3 pr-3">Tests</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {problems.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-3 text-slate-400">#{p.id}</td>
                  <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-white">{p.title}</td>
                  <td className="py-3 pr-3 text-slate-500">{p.topic_name || '—'}</td>
                  <td className="py-3 pr-3"><DifficultyBadge difficulty={p.difficulty} /></td>
                  <td className="py-3 pr-3 text-slate-500">{p.test_case_count}</td>
                  <td className="py-3 pr-3">
                    <button
                      onClick={() => handleTogglePublish(p)}
                      className={`px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1 ${
                        p.is_active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      }`}
                    >
                      {p.is_active ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {p.is_active ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => setPreviewProb(p)} className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded hover:text-indigo-500" title="Preview">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => openTestCases(p)} className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded hover:text-emerald-500" title="Manage Test Cases">
                      <FlaskConical className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => openEditForm(p)} className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded hover:text-amber-500" title="Edit">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleArchiveProblem(p.id)} className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded hover:text-rose-500" title="Unpublish">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 uppercase text-slate-500">
                <th className="py-3 pr-4">ID</th>
                <th className="py-3 pr-4">Username</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4 text-slate-400">#{u.id}</td>
                  <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">{u.username}</td>
                  <td className="py-3 pr-4 text-slate-500">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-0.5 rounded font-semibold ${u.role === 'admin' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleRoleToggle(u)} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-lg font-semibold">
                      Make {u.role === 'admin' ? 'User' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Scoring Tab */}
      {tab === 'scoring' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Difficulty Scoring Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(['Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <div key={diff}>
                <label className="block text-xs font-semibold text-slate-500 mb-1">{diff} Points</label>
                <input
                  type="number"
                  min={1}
                  value={scoring[diff] ?? 0}
                  onChange={(e) => setScoring({ ...scoring, [diff]: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            ))}
          </div>
          <button onClick={handleSaveScoring} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Scoring
          </button>
        </div>
      )}

      {/* Test Cases Modal */}
      {tcProblem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Test Cases — {tcProblem.title}</h3>
              <button onClick={() => setTcProblem(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-2">
              {testCases.map((tc) => (
                <div key={tc.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex justify-between gap-3">
                  <div className="space-y-1 font-mono min-w-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${tc.is_sample ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {tc.is_sample ? 'SAMPLE' : 'HIDDEN'}
                    </span>
                    <div><strong>Input:</strong> {tc.input}</div>
                    <div><strong>Expected:</strong> {tc.expected_output}</div>
                  </div>
                  <button onClick={() => handleDeleteTc(tc.id)} className="text-rose-500 hover:text-rose-400 self-start">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddTc} className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase text-slate-500">Add Test Case</h4>
              <textarea required rows={2} placeholder="STDIN input..." value={newTc.input} onChange={(e) => setNewTc({ ...newTc, input: e.target.value })} className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
              <textarea required rows={2} placeholder="Expected STDOUT output..." value={newTc.expected_output} onChange={(e) => setNewTc({ ...newTc, expected_output: e.target.value })} className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white" />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input type="checkbox" checked={newTc.is_sample} onChange={(e) => setNewTc({ ...newTc, is_sample: e.target.checked })} />
                  Show as sample test case (unchecked = hidden)
                </label>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg">Add Test Case</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewProb && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{previewProb.title || 'Untitled'}</h3>
                <DifficultyBadge difficulty={previewProb.difficulty} />
              </div>
              <button onClick={() => setPreviewProb(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{previewProb.description}</p>
            {previewProb.constraints && (
              <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-mono whitespace-pre-wrap">{previewProb.constraints}</pre>
            )}
            {previewProb.editorial && (
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs">
                <strong className="text-indigo-500 block mb-1">Editorial:</strong>
                {previewProb.editorial}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
