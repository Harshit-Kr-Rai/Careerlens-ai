import React, { useState } from 'react';
import { FileSignature, Sparkles, Copy, Download, Loader2 } from 'lucide-react';
import { generateCoverLetterAPI } from '../api';

export default function CoverLetterView({ activeScan, showToast }) {
  const [companyName, setCompanyName] = useState('');
  const [letter, setLetter] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await generateCoverLetterAPI(activeScan, companyName);
      setLetter(data.cover_letter);
      showToast('Tailored cover letter generated!');
    } catch {
      const top = activeScan.matched_skills.slice(0, 4).join(', ') || 'core domain skills';
      setLetter(
        `Dear ${companyName || 'Hiring Team'},\n\n` +
          `I am excited to apply for the ${activeScan.target_role} position. With strengths in ${top}, ` +
          `I bring a practical, impact-focused approach aligned with your role requirements. ${activeScan.summary}\n\n` +
          `Thank you for considering my application. I look forward to the opportunity to contribute to your team.\n\n` +
          `Best regards,\nApplicant`
      );
      showToast('Generated cover letter locally (backend offline).');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    showToast('Cover letter copied!');
  };

  const handleDownload = () => {
    const blob = new Blob([letter], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cover-letter-${activeScan.target_role.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Cover letter downloaded!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h2 className="text-2xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <FileSignature className="w-6 h-6 text-rose-500" />
          Cover Letter Studio
        </h2>
        <p className="text-zinc-400 mt-1">
          Generate an editable draft for <span className="text-rose-400 font-bold">{activeScan.target_role}</span>.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="noir-card rounded-2xl p-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Target Company Name (e.g., Google, Infosys, Deloitte)"
          className="flex-1 rounded-xl border border-zinc-700 bg-black/70 text-white px-4 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition glow-red shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Generate
        </button>
      </form>

      {letter && (
        <div className="noir-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
              Live Editable Draft
            </span>
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-zinc-700 hover:border-rose-500 text-zinc-200 transition"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition"
              >
                <Download className="w-3.5 h-3.5" /> Download .txt
              </button>
            </div>
          </div>
          <textarea
            rows={12}
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-black/70 text-zinc-100 p-4 text-sm leading-relaxed focus:border-rose-500 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
