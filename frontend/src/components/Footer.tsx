import React from 'react';
import { Terminal, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-indigo-600 rounded text-white">
                <Terminal className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">CODING ENGINEERS</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              The modern coding practice and learning platform built for ambitious software engineers.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/problems" className="hover:text-indigo-400 transition-colors">Problems</Link></li>
              <li><Link to="/topics" className="hover:text-indigo-400 transition-colors">Topics</Link></li>
              <li><Link to="/study-plan" className="hover:text-indigo-400 transition-colors">Study Plans</Link></li>
              <li><Link to="/leaderboard" className="hover:text-indigo-400 transition-colors">Leaderboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#editorial" className="hover:text-indigo-400 transition-colors">Editorials</a></li>
              <li><a href="#cheatsheet" className="hover:text-indigo-400 transition-colors">DSA Cheatsheets</a></li>
              <li><a href="#community" className="hover:text-indigo-400 transition-colors">Community</a></li>
              <li><a href="#faq" className="hover:text-indigo-400 transition-colors">System Architecture</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Connect</h4>
            <div className="flex space-x-4 mb-4">
              <a href="#" className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} Coding Engineers. All rights reserved.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for developers.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400">Terms of Service</a>
            <a href="#" className="hover:text-slate-400">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
