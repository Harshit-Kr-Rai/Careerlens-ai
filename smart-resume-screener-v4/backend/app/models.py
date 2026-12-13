from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from .database import Base


class ScanRecord(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    target_role = Column(String(255), nullable=False, default="Professional Role")
    match_score = Column(Float, nullable=False)
    matched_skills = Column(Text, nullable=False)
    missing_skills = Column(Text, nullable=False)
    bullet_rewrites = Column(Text, nullable=False)
    interview_questions = Column(Text, nullable=False)
    summary = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
