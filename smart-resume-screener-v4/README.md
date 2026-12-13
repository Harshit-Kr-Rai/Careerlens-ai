<div align="center">

# ◈ CareerLens AI v4

### **Smart Resume Screener & Career Coach**
*Obsidian Black × Glowing Crimson UI · Powered by `Play` Font · Built for Any Career Field*

![React](https://img.shields.io/badge/React_18-050505?style=for-the-badge&logo=react&logoColor=e11d48)
![Vite](https://img.shields.io/badge/Vite-050505?style=for-the-badge&logo=vite&logoColor=e11d48)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-050505?style=for-the-badge&logo=tailwindcss&logoColor=e11d48)
![FastAPI](https://img.shields.io/badge/FastAPI-050505?style=for-the-badge&logo=fastapi&logoColor=e11d48)
![Python](https://img.shields.io/badge/Python_3.10+-050505?style=for-the-badge&logo=python&logoColor=e11d48)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-050505?style=for-the-badge&logo=sqlite&logoColor=e11d48)

</div>

---

## ⚡ Why I Built This

Most resume screeners look like clunky 2015 spreadsheets and only work for software engineers. **CareerLens AI v4** bridges **modern frontend craftsmanship** with a **full-stack NLP + GenAI pipeline**:

> Upload any PDF resume, paste any Job Description (Tech, Marketing, Finance, Healthcare, Engineering), and get an instant **match score, skill gap breakdown, side-by-side bullet diff rewrites, tailored cover letter, and interview prep**—all wrapped in a sleek **Black & Red Noir** SaaS interface.

---

## 🎨 UI & Craftsmanship

Designed to feel like a flagship developer tool—not a template:

| Visual Feature | Details |
| :--- | :--- |
| **Noir Aesthetic (`Play` Font)** | Obsidian `#050505` canvas, matte charcoal cards, glowing crimson hairline borders, ambient cyber-grid background, and custom crimson scrollbars. |
| **Radar Scanning Overlay** | Full-screen modal with a glowing laser scan line, dual pulsing radar rings, and live progress steps while your PDF is parsed. |
| **Animated SVG Match Gauge** | Smoothly eases and counts up to your match percentage with dynamic crimson drop-shadow glow. |
| **Side-by-Side Bullet Diff Viewer** | Compares *Before* vs. *After* resume bullets with newly strengthened keywords highlighted and one-click clipboard copy. |
| **Interactive Telemetry Charts** | Recharts **Area Chart** (Match Score Progression) + **Grouped Bar Chart** (Matched vs. Missing Skills) synced to your SQL scan history. |
| **Print-to-PDF Ready** | Clean `@media print` rules automatically strip the sidebar and action buttons so your diagnostic report exports like a crisp PDF. |

---

## 🏗️ Architecture

```text
┌─────────────────────────────┐        REST / Multipart PDF        ┌──────────────────────────────┐
│     React 18 + Vite UI      │ ─────────────────────────────────► │      FastAPI Backend         │
│  Tailwind CSS · Play Font   │                                    │  Pydantic · CORS · Uvicorn   │
│  Recharts · Lucide Icons    │ ◄───────────────────────────────── │                              │
└─────────────────────────────┘         JSON Diagnostics           └──────────────┬───────────────┘
                                                                                  │
                                                       ┌──────────────────────────┴──────────────────────────┐
                                                       ▼                                                     ▼
                                        ┌──────────────────────────────┐                      ┌──────────────────────────────┐
                                        │       AI / NLP Engine        │                      │        SQL Database          │
                                        │  • PyPDF text extraction     │                      │  SQLAlchemy ORM              │
                                        │  • TF-IDF + Cosine Sim       │                      │  • SQLite (local dev)        │
                                        │  • Gemini 2.0 Flash (opt.)   │                      │  • PostgreSQL (production)   │
                                        └──────────────────────────────┘                      └──────────────────────────────┘
```

---

## 📁 Project Structure

```text
smart-resume-screener-v4/
├── backend/
│   ├── app/
│   │   ├── database.py         # SQLAlchemy engine & session lifecycle
│   │   ├── models.py           # ScanRecord relational model
│   │   ├── nlp_engine.py       # PDF parser, TF-IDF scorer, Gemini & cover letter engine
│   │   └── main.py             # FastAPI endpoints & CORS middleware
│   ├── .env.example            # Environment variable template
│   └── requirements.txt        # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BulletDiffCard.jsx
│   │   │   ├── CoverLetterView.jsx
│   │   │   ├── HistoryView.jsx
│   │   │   ├── MatchGauge.jsx
│   │   │   ├── NewAnalysis.jsx
│   │   │   ├── ScanningOverlay.jsx
│   │   │   └── Toast.jsx
│   │   ├── api.js              # Fetch wrapper for backend REST API
│   │   ├── App.jsx             # Main Noir shell, sidebar & mobile drawer
│   │   ├── index.css           # Keyframe animations, grid bg & print styles
│   │   └── main.jsx
│   ├── index.html              # Loads Google Font: Play
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone the Repo

```bash
git clone https://github.com/Harshit-Kr-Rai/smart-resume-screener-v4.git
cd smart-resume-screener-v4
```

### 2. Spin Up the Backend *(Terminal 1)*

```bash
cd backend
python -m venv venv

# Windows PowerShell
.\venv\Scripts\activate
# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- **API Base:** `http://localhost:8000`
- **Swagger UI:** `http://localhost:8000/docs`

> **Optional — Live Gemini AI Mode:**
> Copy `backend/.env.example` → `backend/.env` and add `GEMINI_API_KEY=your_key_here`.
> Without a key, the built-in **TF-IDF + NLP engine** automatically runs offline.

### 3. Spin Up the Frontend *(Terminal 2)*

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 🔌 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check |
| `POST` | `/analyze` | Upload PDF resume + JD + target role → returns match score, skills, bullet diffs, and interview Qs (persisted to SQL) |
| `POST` | `/cover-letter` | Generates an editable, role-specific cover letter from scan data and target company |
| `GET` | `/history` | Lists all saved scan records (newest first) |
| `DELETE` | `/history/{scan_id}` | Removes a scan record from the SQL database |

---

## 🗺️ Roadmap

- [ ] **Auth & Personal Dashboards** — JWT authentication (or Java Spring Boot API Gateway)
- [ ] **Semantic Embeddings** — Upgrade offline scoring from TF-IDF to `sentence-transformers`
- [ ] **Recruiter Batch Mode** — Upload multiple PDFs against one JD with a ranked leaderboard
- [ ] **Dockerized Deployment** — One-command `docker-compose.yml` + Vercel / Render live demo

---
## Live Deployment

* **Live App (Vercel):** [https://careerlens-ai-xi.vercel.app](https://careerlens-ai-xi.vercel.app)
* **Backend API:** Deployed on Render (FastAPI + Python 3.11)
* **Database:** Neon PostgreSQL

---

## 👤 Author

**Harshit Kumar Rai**

Web Developer | Aspiring Software Engineer

---

## 🚀 Connect With Me

- 📧 Email [akumar57226@gmail.com](mailto:akumar57226@gmail.com)
- 🔗 LinkedIn https://www.linkedin.com/in/harshit-kumar-rai-7b292b321
- 🐙 GitHub https://github.com/Harshit-Kr-Rai

---

<div align="center">

⭐ If you like this project, feel free to star the repository.

### 🚀 Try the Project

</div>