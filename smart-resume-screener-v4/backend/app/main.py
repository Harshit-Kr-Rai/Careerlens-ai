import json
from typing import List
from fastapi import FastAPI, File, Form, UploadFile, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import ScanRecord
from .nlp_engine import extract_text_from_pdf, analyze_resume, generate_cover_letter

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CareerLens AI v4 API (Black & Red Noir)",
    version="4.0.0",
    description="Domain-agnostic FastAPI + NLP/GenAI + SQL backend with Cover Letter generation.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CoverLetterRequest(BaseModel):
    target_role: str
    company_name: str = ""
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    summary: str = ""


def serialize_scan(record: ScanRecord) -> dict:
    return {
        "id": record.id,
        "filename": record.filename,
        "target_role": record.target_role,
        "match_score": record.match_score,
        "matched_skills": json.loads(record.matched_skills),
        "missing_skills": json.loads(record.missing_skills),
        "bullet_rewrites": json.loads(record.bullet_rewrites),
        "interview_questions": json.loads(record.interview_questions),
        "summary": record.summary,
        "created_at": record.created_at.isoformat() if record.created_at else None,
    }


@app.get("/")
def health_check():
    return {"status": "ok", "service": "CareerLens AI v4 API"}


@app.post("/analyze")
async def analyze_endpoint(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    target_role: str = Form("Professional Role"),
    db: Session = Depends(get_db),
):
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a valid PDF resume.")

    file_bytes = await resume.read()
    resume_text = extract_text_from_pdf(file_bytes)

    if len(resume_text.strip()) < 20:
        raise HTTPException(status_code=400, detail="Could not extract readable text from the PDF.")

    result = await analyze_resume(resume_text, job_description, target_role)

    record = ScanRecord(
        filename=resume.filename,
        target_role=target_role,
        match_score=result["match_score"],
        matched_skills=json.dumps(result["matched_skills"]),
        missing_skills=json.dumps(result["missing_skills"]),
        bullet_rewrites=json.dumps(result["bullet_rewrites"]),
        interview_questions=json.dumps(result["interview_questions"]),
        summary=result["summary"],
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return serialize_scan(record)


@app.post("/cover-letter")
async def cover_letter_endpoint(payload: CoverLetterRequest):
    letter = await generate_cover_letter(
        target_role=payload.target_role,
        company_name=payload.company_name,
        matched_skills=payload.matched_skills,
        missing_skills=payload.missing_skills,
        summary=payload.summary,
    )
    return {"cover_letter": letter}


@app.get("/history")
def get_history(db: Session = Depends(get_db)) -> List[dict]:
    records = db.query(ScanRecord).order_by(ScanRecord.created_at.desc()).all()
    return [serialize_scan(r) for r in records]


@app.delete("/history/{scan_id}")
def delete_scan(scan_id: int, db: Session = Depends(get_db)):
    record = db.query(ScanRecord).filter(ScanRecord.id == scan_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Scan record not found.")
    db.delete(record)
    db.commit()
    return {"deleted": True, "id": scan_id}
