import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { getProblem } from '../api/problems';
import { runCode, submitCode, getSubmissions, getAvailableLanguages } from '../api/submissions';
import { addBookmark, removeBookmark } from '../api/bookmarks';
import { getHint, getExplanation, getCodeReview, chatWithAI } from '../api/ai';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { buildExplanationForProblem } from '../data/problemExplanations';
import { Problem, RunResult, SubmissionResult, Submission, LanguageInfo } from '../types';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  Play,
  Send,
  ArrowLeft,
  Terminal,
  Bookmark,
  Sparkles,
  Lightbulb,
  History,
  BookOpen,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';

const STARTER_TEMPLATES: Record<string, string> = {
  python: `# Python 3 — read input from STDIN and print output to STDOUT
import sys

def solve():
    data = sys.stdin.read().strip()
    if not data:
        return
    # Write your solution here
    print(data)

if __name__ == "__main__":
    solve()
`,
  javascript: `// JavaScript (Node.js) — read input from STDIN and print output to STDOUT
const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    if (!input) return;
    // Write your solution here
    console.log(input);
}

solve();
`,
  java: `import java.util.*;

// Keep the public class named Main for execution
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextLine()) return;
        String input = sc.nextLine();
        // Write your solution here
        System.out.println(input);
    }
}
`,
  cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    // Write your solution here (requires g++ installed on the server)
    string line;
    if (getline(cin, line)) {
        cout << line << endl;
    }
    return 0;
}
`,
};

function safeParseArray(raw?: string): any[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const ProblemWorkspace: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [languages, setLanguages] = useState<LanguageInfo[]>([
    { id: 'python', name: 'Python 3', available: true },
    { id: 'javascript', name: 'JavaScript (Node.js)', available: true },
    { id: 'java', name: 'Java', available: true },
    { id: 'cpp', name: 'C++', available: false },
  ]);

  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(STARTER_TEMPLATES.python);
  const [testInput, setTestInput] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [history, setHistory] = useState<Submission[]>([]);
  const [activeTab, setActiveTab] = useState<'statement' | 'hints' | 'explanation' | 'ai' | 'history'>('statement');
  const [solutionLang, setSolutionLang] = useState<'python' | 'java' | 'cpp'>('python');

  // AI state
  const [revealedHints, setRevealedHints] = useState<string[]>([]);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);

  useEffect(() => {
    getAvailableLanguages()
      .then((res) => {
        if (Array.isArray(res.data?.languages)) {
          setLanguages(res.data.languages);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    const fetchProblemDetail = async () => {
      setLoading(true);
      setLoadError(null);
      setRevealedHints([]);
      setAiResponse('');
      setRunResult(null);
      setSubmissionResult(null);
      try {
        const res = await getProblem(slug);
        setProblem(res.data);
        if (res.data?.test_cases?.length > 0) {
          setTestInput(res.data.test_cases[0].input || '');
        }
      } catch (err) {
        setLoadError(getErrorMessage(err, 'Problem not found.'));
        setProblem(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProblemDetail();
  }, [slug]);

  const fetchHistory = async () => {
    if (!problem || !isAuthenticated) return;
    try {
      const res = await getSubmissions(problem.id, 1);
      setHistory(res.data?.submissions || []);
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, problem?.id, isAuthenticated]);

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    setCode(STARTER_TEMPLATES[lang] || STARTER_TEMPLATES.python);
  };

  const getLanguageExtension = () => {
    switch (language) {
      case 'javascript':
        return [javascript()];
      case 'java':
        return [java()];
      case 'cpp':
        return [cpp()];
      default:
        return [python()];
    }
  };

  const ensureAuth = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in first to run, submit, or use the AI mentor.');
      navigate('/login', { state: { from: `/problems/${slug}` } });
      return false;
    }
    return true;
  };

  const handleRunCode = async () => {
    if (!problem || !ensureAuth()) return;
    setRunning(true);
    setRunResult(null);
    try {
      const res = await runCode(problem.id, language, code, testInput);
      setRunResult(res.data);
      if (res.data.error) {
        toast.error('Execution completed with errors');
      } else {
        toast.success('Code executed!');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Execution failed'));
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!problem || !ensureAuth()) return;
    setSubmitting(true);
    setSubmissionResult(null);
    try {
      const res = await submitCode(problem.id, language, code);
      setSubmissionResult(res.data);
      if (res.data.status === 'Accepted') {
        toast.success(`Accepted! +${res.data.score} pts`);
        setProblem((prev) => (prev ? { ...prev, user_status: 'solved' } : prev));
      } else {
        toast.error(`Verdict: ${res.data.status}`);
      }
      fetchHistory();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Submission failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!problem || !ensureAuth()) return;
    const next = !problem.is_bookmarked;
    setProblem({ ...problem, is_bookmarked: next });
    try {
      if (next) {
        await addBookmark(problem.id);
        toast.success('Problem bookmarked');
      } else {
        await removeBookmark(problem.id);
        toast.success('Bookmark removed');
      }
    } catch (err) {
      setProblem({ ...problem, is_bookmarked: !next });
      toast.error(getErrorMessage(err, 'Could not update bookmark'));
    }
  };

  const handleRevealHint = async () => {
    if (!problem || !ensureAuth()) return;
    setAiLoading(true);
    try {
      const nextLevel = revealedHints.length + 1;
      const res = await getHint(problem.id, nextLevel);
      if (res.data?.hint && !revealedHints.includes(res.data.hint)) {
        setRevealedHints((prev) => [...prev, res.data.hint]);
      } else {
        toast('No more hints available.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load hint'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleExplain = async () => {
    if (!problem || !ensureAuth()) return;
    setAiLoading(true);
    try {
      const res = await getExplanation(problem.id);
      setAiResponse(res.data?.explanation || 'No explanation available.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load explanation'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleReviewCode = async () => {
    if (!problem || !ensureAuth()) return;
    setAiLoading(true);
    try {
      const res = await getCodeReview(code, language, problem.id);
      setAiResponse(res.data?.review || 'No review feedback generated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not review code'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problem || !chatInput.trim() || !ensureAuth()) return;
    const msg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setChatInput('');
    setAiLoading(true);
    try {
      const res = await chatWithAI(msg, { problem_id: problem.id, code, language });
      setChatMessages((prev) => [...prev, { role: 'ai', text: res.data?.reply || 'No response.' }]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { role: 'ai', text: getErrorMessage(err, 'Assistant error.') },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Setting up coding workspace..." />;
  }

  if (loadError || !problem) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-lg font-bold text-rose-400">{loadError || 'Problem not found.'}</p>
        <Link to="/problems" className="px-4 py-2 bg-indigo-600 rounded-lg text-sm font-semibold">
          Back to Problems
        </Link>
      </div>
    );
  }

  const parsedExamples = safeParseArray(problem.examples);
  const currentLangInfo = languages.find((l) => l.id === language);

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white overflow-hidden">
      {/* Top Action Bar */}
      <div className="h-14 border-b border-slate-800 px-4 flex items-center justify-between bg-slate-900 shrink-0 gap-2">
        <div className="flex items-center space-x-3 min-w-0">
          <Link to="/problems" className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0" title="Back to Problems">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2 truncate">
            <span className="truncate">{problem.title}</span>
            <DifficultyBadge difficulty={problem.difficulty} />
            <span className="hidden sm:inline text-xs font-semibold text-indigo-400">{problem.score} pts</span>
          </h2>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleToggleBookmark}
            title={problem.is_bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700"
          >
            <Bookmark className={`w-4 h-4 ${problem.is_bookmarked ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
          </button>

          <select
            aria-label="Programming language"
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-semibold bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none"
          >
            {languages.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name}{!lang.available ? ' (unavailable)' : ''}
              </option>
            ))}
          </select>

          <button
            onClick={handleRunCode}
            disabled={running || submitting}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 text-emerald-400" />
            <span>{running ? 'Running...' : 'Run'}</span>
          </button>

          <button
            onClick={handleSubmitCode}
            disabled={running || submitting}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Judging...' : 'Submit'}</span>
          </button>
        </div>
      </div>

      {currentLangInfo && !currentLangInfo.available && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-1.5 text-xs text-amber-300">
          Note: {currentLangInfo.name} compiler is not installed on this server. Use Python 3, JavaScript, or Java for execution.
        </div>
      )}

      {/* Main Split */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        {/* Left Panel */}
        <div className="flex flex-col h-full bg-slate-900 overflow-y-auto p-5 space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            {[
              { id: 'statement', label: 'Problem', icon: BookOpen },
              { id: 'hints', label: 'Hints', icon: Lightbulb },
              { id: 'explanation', label: 'Explanation', icon: Sparkles },
              { id: 'ai', label: 'AI Mentor', icon: MessageSquare },
              { id: 'history', label: 'Submissions', icon: History },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                    activeTab === t.id
                      ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'statement' && (
            <div className="space-y-5 text-sm text-slate-300">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">{problem.topic_name || 'General'}</span>
                {problem.user_status === 'solved' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">Solved</span>
                )}
              </div>

              <p className="whitespace-pre-line leading-relaxed">{problem.description}</p>

              {problem.input_format && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Input Format</h4>
                  <p className="text-xs whitespace-pre-line text-slate-300">{problem.input_format}</p>
                </div>
              )}

              {problem.output_format && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Output Format</h4>
                  <p className="text-xs whitespace-pre-line text-slate-300">{problem.output_format}</p>
                </div>
              )}

              {parsedExamples.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Examples</h4>
                  {parsedExamples.map((ex: any, i: number) => (
                    <div key={i} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2 font-mono text-xs">
                      <div>
                        <strong className="text-slate-400">Input:</strong>
                        <pre className="mt-0.5 text-slate-200 whitespace-pre-wrap">{ex.input}</pre>
                      </div>
                      <div>
                        <strong className="text-indigo-400">Output:</strong>
                        <pre className="mt-0.5 text-emerald-300 whitespace-pre-wrap">{ex.output}</pre>
                      </div>
                      {ex.explanation && <div className="text-slate-400 font-sans">Explanation: {ex.explanation}</div>}
                    </div>
                  ))}
                </div>
              )}

              {problem.constraints && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Constraints</h4>
                  <pre className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs font-mono text-slate-300 whitespace-pre-wrap">
                    {problem.constraints}
                  </pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'hints' && (
            <div className="space-y-4 text-sm text-slate-300">
              <p className="text-xs text-slate-400">
                Reveal hints step by step without spoiling the full solution.
              </p>
              <button
                onClick={handleRevealHint}
                disabled={aiLoading}
                className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 rounded-lg text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{aiLoading ? 'Loading...' : `Reveal Hint ${revealedHints.length + 1}`}</span>
              </button>

              {revealedHints.map((h, i) => (
                <div key={i} className="bg-slate-950 border border-amber-500/20 p-4 rounded-xl text-xs text-slate-200">
                  <strong className="text-amber-400 block mb-1">Hint {i + 1}:</strong>
                  {h}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'explanation' && (() => {
            const exp = buildExplanationForProblem(problem);
            return (
              <div className="space-y-5 text-xs text-slate-300">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                  <h4 className="text-sm font-bold text-indigo-400">1. What exactly is the problem?</h4>
                  <p className="leading-relaxed">{exp.whatIsIt}</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <h4 className="text-sm font-bold text-indigo-400">2. How should I think about it?</h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {exp.howToThink.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-indigo-400">3. Step-by-step solution & Dry Run</h4>
                  <ol className="list-decimal pl-5 space-y-1">
                    {exp.algorithmSteps.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                  <div>
                    <p className="font-bold text-slate-400 uppercase text-[10px] mb-1">Pseudocode</p>
                    <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] whitespace-pre-wrap text-slate-200">{exp.pseudocode}</pre>
                  </div>
                  <div>
                    <p className="font-bold text-slate-400 uppercase text-[10px] mb-1">Dry Run</p>
                    <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] whitespace-pre-wrap text-emerald-300">{exp.dryRun}</pre>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="text-sm font-bold text-indigo-400">4. Complete Solving Code</h4>
                    <div className="flex gap-1.5">
                      {(['python', 'java', 'cpp'] as const).map((lng) => (
                        <button
                          key={lng}
                          onClick={() => setSolutionLang(lng)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase ${
                            solutionLang === lng
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {lng === 'cpp' ? 'C++' : lng}
                        </button>
                      ))}
                    </div>
                  </div>
                  <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] overflow-x-auto text-slate-100 leading-relaxed">
                    {exp.solutions[solutionLang]}
                  </pre>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <h4 className="text-sm font-bold text-indigo-400">5. Edge Cases & Test Cases</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    {exp.edgeCases.map((ec, i) => <li key={i}>{ec}</li>)}
                  </ul>
                  <p className="text-[11px] text-slate-500 pt-1">Note: Private/hidden evaluation test cases are kept confidential.</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <h4 className="text-sm font-bold text-indigo-400">6. Complexity Analysis</h4>
                  <p><strong className="text-emerald-400">Time: {exp.complexity.time}</strong> — {exp.complexity.timeReason}</p>
                  <p><strong className="text-sky-400">Space: {exp.complexity.space}</strong> — {exp.complexity.spaceReason}</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <h4 className="text-sm font-bold text-indigo-400">7. Alternative Approaches</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-1.5 pr-2">Approach</th>
                          <th className="py-1.5 pr-2">Idea</th>
                          <th className="py-1.5 pr-2">Time</th>
                          <th className="py-1.5">Space</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {exp.alternatives.map((alt, i) => (
                          <tr key={i}>
                            <td className="py-1.5 pr-2 font-bold text-slate-200">{alt.name}</td>
                            <td className="py-1.5 pr-2 text-slate-400">{alt.idea}</td>
                            <td className="py-1.5 pr-2 font-mono text-emerald-400">{alt.time}</td>
                            <td className="py-1.5 font-mono text-sky-400">{alt.space}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'ai' && (
            <div className="space-y-4 text-xs text-slate-300 flex flex-col">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleReviewCode}
                  disabled={aiLoading}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold disabled:opacity-50"
                >
                  Review My Code
                </button>
                <button
                  onClick={handleExplain}
                  disabled={aiLoading}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg font-semibold disabled:opacity-50"
                >
                  Explain Approach
                </button>
              </div>

              {aiResponse && (
                <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-4 whitespace-pre-wrap text-slate-200 leading-relaxed">
                  {aiResponse}
                </div>
              )}

              <div className="border-t border-slate-800 pt-4 space-y-3">
                <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400" /> Ask Coding Mentor
                </h4>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-100 ml-6'
                          : 'bg-slate-950 border border-slate-800 text-slate-200 mr-6'
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask for a hint, debugging tip, or complexity..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-semibold disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3 text-xs">
              {!isAuthenticated ? (
                <p className="text-slate-400">Sign in to view your submission history.</p>
              ) : history.length === 0 ? (
                <p className="text-slate-400">No submissions for this problem yet.</p>
              ) : (
                history.map((s) => (
                  <div key={s.id} className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-2">
                    <div>
                      <span className={`font-bold ${s.status === 'Accepted' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {s.status}
                      </span>
                      <p className="text-slate-400 mt-0.5 capitalize">
                        {s.language} • {s.test_cases_passed}/{s.total_test_cases} passed • {s.runtime_ms || 0} ms
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setLanguage(s.language);
                        setCode(s.code);
                        toast.success('Loaded submission into editor');
                      }}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 font-semibold"
                    >
                      Load
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Editor + Console */}
        <div className="flex flex-col h-full bg-slate-950 overflow-hidden">
          <div className="flex-1 overflow-auto border-b border-slate-800 min-h-[240px]">
            <CodeMirror
              value={code}
              height="100%"
              theme={oneDark}
              extensions={getLanguageExtension()}
              onChange={(val) => setCode(val)}
              className="h-full text-sm font-mono"
            />
          </div>

          <div className="h-72 bg-slate-900 border-t border-slate-800 p-4 flex flex-col space-y-3 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Console Output
              </span>
              {submissionResult && (
                <span
                  className={`text-xs font-extrabold px-2.5 py-0.5 rounded ${
                    submissionResult.status === 'Accepted'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  Verdict: {submissionResult.status}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">Custom Run Test Input (STDIN):</label>
              <textarea
                rows={2}
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                className="w-full p-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
              />
            </div>

            {runResult && (
              <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono">
                <p className="text-slate-400">
                  Run Time: <strong className="text-emerald-400">{runResult.runtime_ms} ms</strong>
                </p>
                {runResult.error ? (
                  <pre className="text-rose-400 whitespace-pre-wrap">{runResult.error}</pre>
                ) : (
                  <pre className="text-slate-200 whitespace-pre-wrap">{runResult.output || '(empty output)'}</pre>
                )}
              </div>
            )}

            {submissionResult && (
              <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-200">Submission Result</span>
                  <span className="text-indigo-400 font-bold">+{submissionResult.score} pts</span>
                </div>
                {submissionResult.status === 'Accepted' && (
                  <button
                    onClick={() => setActiveTab('explanation')}
                    className="w-full py-2 px-3 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-sans font-bold text-xs rounded-lg transition-colors"
                  >
                    Problem Solved! View Full Step-by-Step Explanation →
                  </button>
                )}
                <div className="flex items-center justify-between text-slate-400">
                  <span>
                    Test Cases: <strong className="text-white">{submissionResult.test_cases_passed} / {submissionResult.total_test_cases}</strong>
                  </span>
                  <span>
                    Runtime: <strong className="text-emerald-400">{submissionResult.runtime_ms || 0} ms</strong>
                  </span>
                </div>

                {submissionResult.error_message && (
                  <pre className="text-rose-400 whitespace-pre-wrap">{submissionResult.error_message}</pre>
                )}

                {submissionResult.test_results && submissionResult.test_results.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {submissionResult.test_results.map((tr, idx) => (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-lg border text-[11px] space-y-1 ${
                          tr.passed
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/5 border-rose-500/20 text-rose-300'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>Test Case #{idx + 1} {tr.is_sample === false ? '(Hidden)' : '(Sample)'}</span>
                          <span>{tr.passed ? '✓ PASSED' : '✗ FAILED'}</span>
                        </div>
                        {tr.is_sample !== false && (
                          <>
                            <div>Input: {tr.input}</div>
                            <div>Expected: {tr.expected_output}</div>
                            <div>Actual: {tr.actual_output}</div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
