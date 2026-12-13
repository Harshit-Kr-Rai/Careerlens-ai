import io
import json
import os
import re
from typing import Dict, List, Any, Tuple
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import httpx

DOMAIN_FILLER_WORDS = {
    "experience", "experienced", "seeking", "looking", "strong", "skills", "skill",
    "ability", "abilities", "work", "working", "team", "teams", "role", "position",
    "candidate", "candidates", "ideal", "required", "requirements", "preferred",
    "plus", "good", "great", "excellent", "knowledge", "understanding",
    "years", "year", "degree", "bachelor", "master", "responsibilities", "including",
    "across", "within", "using", "build", "building", "help", "support", "ensure",
    "manage", "managing", "develop", "developing", "high", "well", "new", "day",
    "based", "related", "field", "equivalent", "company", "organization", "join",
    "must", "will", "able", "environment", "fast", "paced", "detail", "oriented",
    "communication", "written", "verbal", "interpersonal", "self", "motivated",
    "proven", "track", "record", "demonstrated", "proficiency", "proficient",
    "familiar", "familiarity", "hands", "bonus", "asset", "nice", "have", "make"
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages).strip()


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def extract_dynamic_keywords(jd_text: str, resume_text: str, max_keywords: int = 16) -> Tuple[List[str], List[str]]:
    if not jd_text.strip():
        return [], []

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9+#./-]{1,}\b",
        max_features=80
    )
    try:
        tfidf_matrix = vectorizer.fit_transform([jd_text])
    except ValueError:
        return [], []

    feature_names = vectorizer.get_feature_names_out()
    scores = tfidf_matrix.toarray()[0]
    ranked = sorted(zip(feature_names, scores), key=lambda x: x[1], reverse=True)

    candidates = []
    seen_roots = set()
    for term, _ in ranked:
        tokens = term.lower().split()
        if any(tok in DOMAIN_FILLER_WORDS for tok in tokens) or len(term) < 2:
            continue
        root = term.lower()
        if root in seen_roots:
            continue
        seen_roots.add(root)
        display = term.upper() if len(term) <= 4 and term.isalpha() else term.title()
        candidates.append((root, display))
        if len(candidates) >= max_keywords:
            break

    resume_lower = clean_text(resume_text)
    matched, missing = [], []
    for raw, display in candidates:
        pattern = r"(?<![a-z0-9])" + re.escape(raw) + r"(?![a-z0-9])"
        if re.search(pattern, resume_lower):
            matched.append(display)
        else:
            missing.append(display)

    return matched, missing


def compute_similarity_score(resume_text: str, jd_text: str, matched: List[str], missing: List[str]) -> float:
    if not resume_text or not jd_text:
        return 0.0
    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform([resume_text, jd_text])
    cosine = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
    total_keywords = len(matched) + len(missing)
    keyword_ratio = (len(matched) / total_keywords) if total_keywords else cosine
    blended = (0.45 * cosine + 0.55 * keyword_ratio) * 100
    return round(min(98.0, max(18.0, blended)), 1)


def generate_local_feedback(
    resume_text: str,
    target_role: str,
    matched_skills: List[str],
    missing_skills: List[str],
) -> Dict[str, Any]:
    lines = [ln.strip(" •-*\t") for ln in resume_text.splitlines() if len(ln.strip()) > 35]
    sample_bullets = lines[:3] if lines else [
        f"Supported core responsibilities and projects aligned with {target_role}.",
        "Collaborated with cross-functional stakeholders to deliver key milestones on schedule.",
        "Maintained documentation, reporting, and quality checks across daily workflows."
    ]

    top_missing = missing_skills[:3] if missing_skills else ["domain-specific metrics", "process optimization", "stakeholder reporting"]
    top_matched = matched_skills[:3] if matched_skills else ["core domain fundamentals", "problem solving", "project delivery"]

    rewrites = [
        {
            "original": sample_bullets[0],
            "improved": (
                f"Spearheaded key {target_role} initiatives leveraging {top_matched[0]} and {top_missing[0]}, "
                f"improving operational efficiency and delivering measurable outcomes across team goals."
            ),
            "reason": "Starts with a strong action verb, aligns to the target role, and highlights measurable impact."
        },
        {
            "original": sample_bullets[1] if len(sample_bullets) > 1 else sample_bullets[0],
            "improved": (
                f"Partnered with stakeholders to execute end-to-end deliverables using "
                f"{top_matched[min(1, len(top_matched)-1)]}, maintaining high quality standards and timely execution."
            ),
            "reason": "Demonstrates ownership, collaboration, and execution reliability."
        },
        {
            "original": sample_bullets[2] if len(sample_bullets) > 2 else sample_bullets[0],
            "improved": (
                f"Streamlined recurring workflows and structured reporting practices, strengthening readiness "
                f"for {top_missing[-1]} responsibilities in a fast-moving environment."
            ),
            "reason": "Connects existing experience directly to gaps identified in the job description."
        }
    ]

    questions = [
        {
            "question": f"Which achievement from your background best prepares you to succeed as a {target_role}?",
            "difficulty": "Easy",
            "hint": "Use the STAR method (Situation, Task, Action, Result) and end with a concrete metric or outcome."
        },
        {
            "question": f"How have you applied {top_matched[0]} to solve a real-world problem or improve a process?",
            "difficulty": "Medium",
            "hint": "Describe the baseline challenge, the exact steps you took, and how you measured success."
        },
        {
            "question": f"The job description emphasizes {top_missing[0]}. How would you ramp up quickly or demonstrate transferable experience?",
            "difficulty": "Medium",
            "hint": "Bridge from a similar responsibility you've already handled and share your concrete first-30-days learning plan."
        },
        {
            "question": "Tell me about a time you faced a tight deadline, conflicting priorities, or an unexpected setback.",
            "difficulty": "Medium",
            "hint": "Highlight prioritization, clear communication with stakeholders, and what you learned afterward."
        },
        {
            "question": f"What standards or metrics would you use to evaluate success during your first 90 days as a {target_role}?",
            "difficulty": "Hard",
            "hint": "Tie your answer directly to outcomes the hiring team cares about—quality, efficiency, growth, or reliability."
        }
    ]

    summary = (
        f"Your resume shows solid alignment in {', '.join(matched_skills[:4]) or 'transferable core strengths'}. "
        f"Incorporating {', '.join(missing_skills[:3]) or 'role-specific keywords'} and quantifying results "
        f"in your bullet points will strengthen your match for {target_role}."
    )

    return {
        "bullet_rewrites": rewrites,
        "interview_questions": questions,
        "summary": summary
    }


async def call_gemini_if_configured(resume_text: str, jd_text: str, target_role: str) -> Dict[str, Any] | None:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    prompt = f"""You are an expert recruiter and career coach across ALL industries.
Analyze this resume against the target job description for the role: {target_role}.
Return STRICT valid JSON only with this exact schema:
{{
  "summary": "2-sentence concise assessment tailored to this exact field",
  "matched_skills": ["Skill 1", "Skill 2"],
  "missing_skills": ["Skill 3", "Skill 4"],
  "bullet_rewrites": [
    {{"original": "...", "improved": "...", "reason": "..."}}
  ],
  "interview_questions": [
    {{"question": "...", "difficulty": "Easy|Medium|Hard", "hint": "..."}}
  ]
}}
Extract up to 10 matched_skills and up to 8 missing_skills directly relevant to the job description's field.
Generate exactly 3 bullet_rewrites and 5 interview_questions.

Resume text:
{resume_text[:4500]}

Job description:
{jd_text[:3000]}
"""

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.0-flash:generateContent?key={api_key}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.4},
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            if "bullet_rewrites" in parsed and "interview_questions" in parsed:
                return parsed
    except Exception:
        return None
    return None


async def generate_cover_letter(
    target_role: str,
    company_name: str,
    matched_skills: List[str],
    missing_skills: List[str],
    summary: str,
) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    company = company_name.strip() or "Hiring Team"

    if api_key:
        prompt = f"""Write a crisp, persuasive 3-paragraph cover letter (under 240 words) for the role "{target_role}" at "{company}".
Highlight these matched strengths: {", ".join(matched_skills[:6])}.
Briefly show enthusiasm for growing in: {", ".join(missing_skills[:3])}.
Context summary: {summary}
Return plain text only (no markdown headings)."""
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.0-flash:generateContent?key={api_key}"
        )
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(url, json={"contents": [{"parts": [{"text": prompt}]}]})
                resp.raise_for_status()
                return resp.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
        except Exception:
            pass

    top_matched = ", ".join(matched_skills[:4]) or "core problem-solving and execution"
    top_growth = ", ".join(missing_skills[:2]) or "new tools and domain best practices"
    return (
        f"Dear {company},\n\n"
        f"I am excited to apply for the {target_role} position. With hands-on strengths in {top_matched}, "
        f"I bring a practical, results-focused mindset aligned with the priorities outlined in your job description. "
        f"{summary}\n\n"
        f"Throughout my recent projects, I have focused on delivering reliable, maintainable work while collaborating "
        f"effectively to meet real goals. I am also eager to deepen my experience in {top_growth} and contribute "
        f"meaningfully from day one.\n\n"
        f"Thank you for considering my application. I would welcome the opportunity to discuss how my background "
        f"can support your team as a {target_role}.\n\n"
        f"Best regards,\n"
        f"Applicant"
    )


async def analyze_resume(resume_text: str, jd_text: str, target_role: str = "Professional Role") -> Dict[str, Any]:
    ai_feedback = await call_gemini_if_configured(resume_text, jd_text, target_role)

    if ai_feedback and ai_feedback.get("matched_skills") is not None and ai_feedback.get("missing_skills") is not None:
        matched_skills = ai_feedback["matched_skills"]
        missing_skills = ai_feedback["missing_skills"]
    else:
        matched_skills, missing_skills = extract_dynamic_keywords(jd_text, resume_text)

    score = compute_similarity_score(resume_text, jd_text, matched_skills, missing_skills)

    if not ai_feedback:
        ai_feedback = generate_local_feedback(
            resume_text, target_role, matched_skills, missing_skills
        )

    return {
        "match_score": score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "bullet_rewrites": ai_feedback["bullet_rewrites"],
        "interview_questions": ai_feedback["interview_questions"],
        "summary": ai_feedback["summary"],
    }
