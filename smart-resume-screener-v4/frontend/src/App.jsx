import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Upload,
  History,
  FileSignature,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  Printer
} from 'lucide-react';
import MatchGauge from './components/MatchGauge';
import ScanningOverlay from './components/ScanningOverlay';
import NewAnalysis from './components/NewAnalysis';
import HistoryView from './components/HistoryView';
import CoverLetterView from './components/CoverLetterView';
import BulletDiffCard from './components/BulletDiffCard';
import Toast from './components/Toast';
import { analyzeResumeAPI, fetchHistoryAPI, deleteHistoryAPI } from './api';

const INITIAL_DEMO_SCANS = [
  {
    id: 0,
    filename: 'HARSHITpro.CV.pdf',
    target_role: 'AI / ML Engineer Intern',
    match_score: 78,
    matched_skills: ['Python', 'TensorFlow', 'Keras', 'NLP', 'SQL', 'React', 'Java', 'Git'],
    missing_skills: ['FastAPI', 'Docker', 'CI/CD'],
    summary:
      'Strong foundation across Python, TensorFlow/Keras, NLP, React, and Java OOP. Adding FastAPI deployment and Docker containerization will make your profile stand out for full-stack AI roles.',
    bullet_rewrites: [
      {
        original: 'Built an RNN-based multilingual text classifier using Python, TensorFlow and Keras.',
        improved:
          'Engineered an end-to-end RNN multilingual classifier using Python, TensorFlow, and Keras achieving 98% accuracy across test splits, and deployed real-time predictions via an interactive web UI.',
        reason: 'Highlights end-to-end delivery and preserves your verified 98% accuracy metric.'
      },
      {
        original: 'Developed a responsive web application using HTML, CSS and JavaScript.',
        improved:
          'Architected a responsive currency conversion web app integrating live exchange-rate REST APIs with resilient error handling and automated DOM state updates.',
        reason: 'Uses stronger engineering terminology (REST APIs, resilient error handling).'
      }
    ],
    interview_questions: [
      {
        question: 'Why did you choose an RNN architecture for your Language Detection System instead of TF-IDF + Naive Bayes?',
        difficulty: 'Medium',
        hint: 'Compare sequential context handling, tokenization/padding tradeoffs, inference latency, and dataset size.'
      },
      {
        question: 'How would you expose your TensorFlow/Keras model as a low-latency REST API consumed by a React frontend?',
        difficulty: 'Hard',
        hint: 'Mention FastAPI, model warm-loading at startup, input validation with Pydantic, and CORS.'
      },
      {
        question: 'In your University Management System, how did you design Java Collections to keep GPA computation fast and maintainable?',
        difficulty: 'Easy',
        hint: 'Explain HashMap/ArrayList choices, encapsulation, and dependency-free self-tests.'
      }
    ]
  },
  {
    id: -1,
    filename: 'HARSHITpro.CV.pdf',
    target_role: 'Java Backend SDE',
    match_score: 64,
    matched_skills: ['Java', 'OOP', 'Data Structures', 'SQL', 'Git'],
    missing_skills: ['Spring Boot', 'PostgreSQL', 'Docker', 'CI/CD'],
    summary: 'Solid Core Java 11+ and OOP foundation. Adding Spring Boot REST APIs and Docker deployment will significantly boost backend readiness.',
    bullet_rewrites: [],
    interview_questions: []
  }
];

export default function App() {
  const [view, setView] = useState('dashboard');
  const [history, setHistory] = useState(INITIAL_DEMO_SCANS);
  const [activeScan, setActiveScan] = useState(INITIAL_DEMO_SCANS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [openHint, setOpenHint] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchHistoryAPI()
      .then((rows) => {
        if (rows && rows.length > 0) {
          setHistory(rows);
          setActiveScan(rows[0]);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  };

  const handleAnalyze = async (file, jd, targetRole) => {
    setError('');
    setIsScanning(true);
    const minAnim = new Promise((res) => setTimeout(res, 2600));
    try {
      const [result] = await Promise.all([analyzeResumeAPI(file, jd, targetRole), minAnim]);
      setHistory((prev) => [result, ...prev.filter((item) => item.id > 0)]);
      setActiveScan(result);
      setView('dashboard');
      showToast('Scan complete & saved to SQL!');
    } catch (err) {
      setError(err.message || 'Could not reach backend API on http://localhost:8000.');
      showToast('Analysis failed — check backend server.', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDelete = async (id) => {
    if (id <= 0) {
      const next = history.filter((s) => s.id !== id);
      setHistory(next);
      if (activeScan?.id === id && next[0]) setActiveScan(next[0]);
      showToast('Demo scan removed.');
      return;
    }
    try {
      await deleteHistoryAPI(id);
      const next = history.filter((s) => s.id !== id);
      setHistory(next);
      if (activeScan?.id === id) setActiveScan(next[0] || INITIAL_DEMO_SCANS[0]);
      showToast('Scan deleted from SQL.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const copyText = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    showToast('Improved bullet copied!');
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const navItems = [
    { id: 'dashboard', label: 'Results Dashboard', icon: LayoutDashboard },
    { id: 'new', label: 'New Analysis', icon: Upload },
    { id: 'cover', label: 'Cover Letter', icon: FileSignature },
    { id: 'history', label: 'Analytics & History', icon: History }
  ];

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2.5 text-white font-bold text-lg tracking-wider uppercase">
          <div className="p-2 rounded-xl bg-rose-600 glow-red">
            <Sparkles className="w-5 h-5" />
          </div>
          CareerLens AI
        </div>
        <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-zinc-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="space-y-2 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setView(item.id); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold tracking-wide transition ${
                active
                  ? 'bg-rose-600 text-white glow-red'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-rose-500/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="rounded-xl bg-black/70 border border-rose-500/30 p-3.5 text-xs text-zinc-400">
        <p className="font-bold text-rose-400 uppercase tracking-widest mb-1">Noir Edition v4</p>
        Black & Red · Play Font · FastAPI + SQL
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex">
      <ScanningOverlay isOpen={isScanning} />
      <Toast toast={toast} onClose={() => setToast(null)} />

      <aside className="w-64 bg-zinc-950/95 border-r border-zinc-800/80 text-zinc-200 hidden md:flex flex-col p-5 shrink-0">
        <SidebarContent />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="fixed inset-0 bg-black/80" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 bg-zinc-950 border-r border-zinc-800 text-zinc-200 flex flex-col p-5 z-50">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden no-print flex items-center justify-between px-4 py-3 bg-zinc-950 border-b border-zinc-800 text-white">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-rose-500" />
            CareerLens AI
          </div>
          <button onClick={() => setMobileMenuOpen(true)} className="p-1.5 rounded-lg hover:bg-zinc-900">
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 p-5 md:p-8 overflow-y-auto">
          {view === 'new' && <NewAnalysis onAnalyze={handleAnalyze} error={error} />}
          {view === 'cover' && activeScan && <CoverLetterView activeScan={activeScan} showToast={showToast} />}
          {view === 'history' && (
            <HistoryView
              history={history}
              onSelect={(scan) => { setActiveScan(scan); setView('dashboard'); }}
              onDelete={handleDelete}
            />
          )}

          {view === 'dashboard' && activeScan && (
            <div className="max-w-5xl mx-auto space-y-6 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white uppercase tracking-wider">{activeScan.target_role}</h1>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Analyzing <span className="font-bold text-rose-400">{activeScan.filename}</span>
                  </p>
                </div>
                <div className="no-print flex flex-wrap gap-2">
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 hover:border-rose-500 text-zinc-200 text-sm font-bold px-3.5 py-2.5 rounded-xl transition"
                  >
                    <Printer className="w-4 h-4" /> Export PDF
                  </button>
                  <button
                    onClick={() => setView('new')}
                    className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl transition glow-red"
                  >
                    <Upload className="w-4 h-4" /> New Scan
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="noir-card rounded-2xl p-6 flex flex-col items-center justify-center">
                  <MatchGauge score={activeScan.match_score} />
                  <p className="text-xs text-center text-zinc-400 mt-4 leading-relaxed">
                    {activeScan.summary}
                  </p>
                </div>

                <div className="lg:col-span-2 noir-card rounded-2xl p-6 space-y-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-3">
                      <CheckCircle2 className="w-4 h-4" />
                      Matched Skills ({activeScan.matched_skills.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeScan.matched_skills.map((s) => (
                        <span
                          key={s}
                          className="px-3 py-1 rounded-full text-xs font-bold bg-rose-600/20 text-rose-200 border border-rose-500/40"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 mb-3">
                      <AlertTriangle className="w-4 h-4 text-rose-500" />
                      Missing / Recommended ({activeScan.missing_skills.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeScan.missing_skills.length === 0 ? (
                        <span className="text-xs text-zinc-500">No major gaps detected!</span>
                      ) : (
                        activeScan.missing_skills.map((s) => (
                          <span
                            key={s}
                            className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-900 text-zinc-300 border border-zinc-700"
                          >
                            + {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {activeScan.bullet_rewrites.length > 0 && (
                <div className="noir-card rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-rose-500" />
                    Side-by-Side Bullet Diff Viewer
                  </h3>
                  <div className="space-y-4">
                    {activeScan.bullet_rewrites.map((b, idx) => (
                      <BulletDiffCard
                        key={idx}
                        bullet={b}
                        isCopied={copiedIdx === idx}
                        onCopy={() => copyText(b.improved, idx)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {activeScan.interview_questions.length > 0 && (
                <div className="noir-card rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-4">
                    Tailored Interview Questions
                  </h3>
                  <div className="space-y-3">
                    {activeScan.interview_questions.map((q, idx) => (
                      <div key={idx} className="rounded-xl border border-zinc-800 overflow-hidden bg-black/50">
                        <button
                          onClick={() => setOpenHint(openHint === idx ? -1 : idx)}
                          className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-rose-950/20 transition"
                        >
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-rose-600/20 text-rose-400 border border-rose-500/30 shrink-0">
                              {q.difficulty}
                            </span>
                            <span className="text-sm font-bold text-zinc-100">{q.question}</span>
                          </div>
                          {openHint === idx ? (
                            <ChevronUp className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
                          )}
                        </button>
                        {openHint === idx && (
                          <div className="px-4 pb-4 pt-1 text-xs text-zinc-300 bg-zinc-950/90 border-t border-zinc-800">
                            <span className="font-bold text-rose-400 uppercase tracking-wider">Hint: </span>
                            {q.hint}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
