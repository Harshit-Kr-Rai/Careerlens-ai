import React, { useState } from 'react';
import { UploadCloud, FileText, Sparkles, AlertCircle } from 'lucide-react';

const PRESETS = [
  {
    field: 'Tech / AI',
    role: 'AI / ML Engineer Intern',
    jd: 'Seeking a Computer Science student skilled in Python, TensorFlow, Keras, NLP, Deep Learning, SQL, REST APIs, FastAPI, Docker, and Git. Experience building end-to-end machine learning models and React dashboards is a strong plus.'
  },
  {
    field: 'Marketing',
    role: 'Digital Marketing Specialist',
    jd: 'Looking for a Digital Marketing Specialist experienced in SEO, Google Analytics, social media campaigns, content strategy, copywriting, email automation, A/B testing, and ROI reporting.'
  },
  {
    field: 'Finance',
    role: 'Financial Analyst',
    jd: 'Hiring a Financial Analyst skilled in financial modeling, Excel, forecasting, budgeting, variance analysis, SQL, Power BI, GAAP compliance, and executive reporting.'
  },
  {
    field: 'Healthcare',
    role: 'Clinical Research Coordinator',
    jd: 'Seeking a coordinator experienced in patient scheduling, HIPAA compliance, electronic health records (EHR), clinical trials, data entry accuracy, protocol adherence, and stakeholder communication.'
  },
  {
    field: 'Software',
    role: 'Java Full-Stack SDE',
    jd: 'Looking for a Software Engineer with strong Java, OOP, Data Structures, SQL, PostgreSQL, Spring Boot, REST APIs, JavaScript, React, Git, and CI/CD experience.'
  }
];

export default function NewAnalysis({ onAnalyze, error }) {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState(PRESETS[0].role);
  const [jd, setJd] = useState(PRESETS[0].jd);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.name.toLowerCase().endsWith('.pdf')) setFile(dropped);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;
    onAnalyze(file, jd, targetRole);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white tracking-wider uppercase">New Resume Scan</h2>
        <p className="text-zinc-400 mt-1">
          Works for <span className="text-rose-400 font-bold">any field</span> — drop a PDF resume and paste your target Job Description.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-rose-950/60 border border-rose-500/40 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="noir-card rounded-2xl p-6 space-y-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            dragActive
              ? 'border-rose-500 bg-rose-950/30'
              : 'border-zinc-700 hover:border-rose-500/70 bg-black/50'
          }`}
        >
          <input
            id="resume-upload"
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
            {file ? (
              <>
                <FileText className="w-10 h-10 text-rose-500 mb-2" />
                <span className="font-bold text-white">{file.name}</span>
                <span className="text-xs text-zinc-400 mt-1">Click to replace PDF</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-10 h-10 text-rose-500 mb-2" />
                <span className="font-bold text-white">Drop any PDF resume here</span>
                <span className="text-xs text-zinc-500 mt-1">or click to browse files</span>
              </>
            )}
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">
            Quick Field Presets
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {PRESETS.map((p) => (
              <button
                key={p.role}
                type="button"
                onClick={() => { setTargetRole(p.role); setJd(p.jd); }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  targetRole === p.role
                    ? 'bg-rose-600 text-white border-rose-500 glow-red'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-rose-500/60'
                }`}
              >
                {p.field}: {p.role}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target Role Title"
            className="w-full rounded-xl border border-zinc-700 bg-black/70 text-white px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">
            Job Description
          </label>
          <textarea
            rows={5}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            required
            className="w-full rounded-xl border border-zinc-700 bg-black/70 text-white px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
            placeholder="Paste any job description here..."
          />
        </div>

        <button
          type="submit"
          disabled={!file}
          className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold uppercase tracking-wider py-3 rounded-xl transition glow-red"
        >
          <Sparkles className="w-4 h-4" />
          Execute AI Scan
        </button>
      </form>
    </div>
  );
}
