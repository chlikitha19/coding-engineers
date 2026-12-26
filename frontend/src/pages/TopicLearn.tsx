import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { LEARNING_GUIDES } from '../data/learningContent';
import { getTopic } from '../api/problems';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { ArrowLeft, BookOpen, AlertTriangle, Code, ArrowRight, Layers } from 'lucide-react';

interface TopicProblemItem {
  id: number;
  title: string;
  slug: string;
  difficulty: string;
}

export const TopicLearn: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = slug ? LEARNING_GUIDES[slug] : undefined;
  const [practiceProblems, setPracticeProblems] = useState<TopicProblemItem[]>([]);

  useEffect(() => {
    if (!slug) return;
    getTopic(slug)
      .then((res) => {
        setPracticeProblems(res.data?.problems || []);
      })
      .catch(() => setPracticeProblems([]));
  }, [slug]);

  if (!guide) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Topic Guide Not Found</h1>
        <p className="text-sm text-slate-500">Select a topic from the Topics directory to study concepts and examples.</p>
        <Link to="/topics" className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Topics
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link to="/topics" className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          <ArrowLeft className="w-4 h-4" /> All Topics
        </Link>
        <Link
          to={`/problems?topic=${guide.slug}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg"
        >
          <span>Practice {guide.name}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-8 text-white space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" /> A. What is {guide.name}?
        </div>
        <h1 className="text-3xl font-extrabold">{guide.name}</h1>
        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">{guide.intro}</p>
      </div>

      {/* Key Concepts */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">B. Fundamentals & Key Terminology</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.keyConcepts.map((c, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{c.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{c.definition}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How to Think */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">C. How to Think & Recognize {guide.name} Problems</h2>
        <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <li><strong>Check the constraints first:</strong> Small n (≤ 20) hints at recursion/backtracking; n ≤ 10⁵ calls for O(n) or O(n log n).</li>
          <li><strong>Ask what operation repeats most:</strong> Use {guide.name} when its core strengths ({guide.keyConcepts.map((k) => k.title).join(', ')}) eliminate repeated work.</li>
          <li><strong>Trace a tiny example by hand:</strong> Write down 2–3 input/output pairs before writing code to reveal edge cases.</li>
          <li><strong>Code simple first, then optimize:</strong> Get a working solution, then check the complexity table below for improvements.</li>
        </ol>
      </section>

      {/* Complexity Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Time & Space Complexity</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Operation / Pattern</th>
                <th className="py-2 pr-4">Time</th>
                <th className="py-2">Space</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {guide.complexity.map((row, i) => (
                <tr key={i}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-800 dark:text-slate-200">{row.operation}</td>
                  <td className="py-2.5 pr-4 font-mono text-emerald-600 dark:text-emerald-400">{row.time}</td>
                  <td className="py-2.5 font-mono text-indigo-600 dark:text-indigo-400">{row.space}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Code Example */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Code className="w-5 h-5 text-indigo-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{guide.codeExample.title}</h2>
        </div>
        <pre className="bg-slate-950 text-slate-100 border border-slate-800 rounded-xl p-4 overflow-x-auto text-xs font-mono leading-relaxed">
          {guide.codeExample.code}
        </pre>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>Step-by-step explanation:</strong> {guide.codeExample.explanation}
        </p>
      </section>

      {/* Common Mistakes */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Common Mistakes to Avoid</h2>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
          {guide.commonMistakes.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>

      {/* Practice Problems */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Practice Problems</h2>
        {practiceProblems.length === 0 ? (
          <p className="text-xs text-slate-500">No problems linked yet for this topic.</p>
        ) : (
          <div className="space-y-2">
            {practiceProblems.map((p) => (
              <Link
                key={p.id}
                to={`/problems/${p.slug}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors"
              >
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</span>
                <div className="flex items-center gap-3">
                  <DifficultyBadge difficulty={p.difficulty} />
                  <ArrowRight className="w-4 h-4 text-indigo-500" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Related Topics */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-4 h-4" /> Related Topics
        </h3>
        <div className="flex flex-wrap gap-2">
          {guide.relatedTopics.map((rt) => (
            <Link
              key={rt.slug}
              to={`/learn/${rt.slug}`}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              {rt.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
