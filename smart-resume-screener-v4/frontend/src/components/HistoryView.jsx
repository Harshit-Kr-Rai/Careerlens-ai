import React from 'react';
import { Trash2, Eye, TrendingUp, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

export default function HistoryView({ history, onSelect, onDelete }) {
  const chartData = [...history].reverse().map((scan, idx) => ({
    name: scan.target_role.length > 14 ? scan.target_role.slice(0, 14) + '…' : scan.target_role,
    score: Math.round(scan.match_score),
    matched: scan.matched_skills.length,
    missing: scan.missing_skills.length,
    idx: idx + 1
  }));

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Analytics & Scan History</h2>
        <p className="text-zinc-400 mt-1">
          Interactive Recharts analytics persisted in your SQL database.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="noir-card rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-4">
            <TrendingUp className="w-4 h-4" />
            Match Score Progression
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="crimsonGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e11d48" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#e11d48" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#e11d48',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#fff'
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="#e11d48" strokeWidth={2.5} fill="url(#crimsonGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="noir-card rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-4">
            <BarChart3 className="w-4 h-4" />
            Matched vs. Missing Skills
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#e11d48',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="matched" name="Matched" fill="#e11d48" radius={[6, 6, 0, 0]} />
                <Bar dataKey="missing" name="Missing" fill="#52525b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="noir-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/70 border-b border-zinc-800 text-zinc-400 uppercase text-xs tracking-wider">
              <tr>
                <th className="py-3.5 px-5 font-bold">Resume File</th>
                <th className="py-3.5 px-5 font-bold">Target Role</th>
                <th className="py-3.5 px-5 font-bold">Score</th>
                <th className="py-3.5 px-5 font-bold">Skills</th>
                <th className="py-3.5 px-5 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {history.map((scan) => (
                <tr key={scan.id} className="hover:bg-rose-950/20 transition">
                  <td className="py-3.5 px-5 font-bold text-white">{scan.filename}</td>
                  <td className="py-3.5 px-5 text-zinc-300">{scan.target_role}</td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/35">
                      {Math.round(scan.match_score)}%
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-xs text-zinc-400">
                    {scan.matched_skills.length} matched · {scan.missing_skills.length} missing
                  </td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelect(scan)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/15 transition"
                        title="View Report"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(scan.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/15 transition"
                        title="Delete Scan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
