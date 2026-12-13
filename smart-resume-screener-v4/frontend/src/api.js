const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function analyzeResumeAPI(file, jobDescription, targetRole) {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('job_description', jobDescription);
  formData.append('target_role', targetRole);

  const response = await fetch(`${API_BASE}/analyze`, { method: 'POST', body: formData });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Analysis failed' }));
    throw new Error(err.detail || 'Analysis failed');
  }
  return response.json();
}

export async function generateCoverLetterAPI(scan, companyName) {
  const response = await fetch(`${API_BASE}/cover-letter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      target_role: scan.target_role,
      company_name: companyName,
      matched_skills: scan.matched_skills,
      missing_skills: scan.missing_skills,
      summary: scan.summary
    })
  });
  if (!response.ok) throw new Error('Could not generate cover letter');
  return response.json();
}

export async function fetchHistoryAPI() {
  const response = await fetch(`${API_BASE}/history`);
  if (!response.ok) throw new Error('Failed to load history');
  return response.json();
}

export async function deleteHistoryAPI(id) {
  const response = await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete scan');
  return response.json();
}
