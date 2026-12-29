import os
from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker, relationship

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://postgres:postgres@localhost:5432/aidetector_db"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="publik")
    created_at = Column(DateTime, default=datetime.utcnow)

    histories = relationship("DetectionHistory", back_populates="user")


class DetectionHistory(Base):
    __tablename__ = "detection_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    file_name = Column(String(255), nullable=True)
    pdf_path = Column(String(500), nullable=True)
    batch_id = Column(String(64), nullable=True)
    text_preview = Column(Text, nullable=False)
    label = Column(String(50), nullable=False)
    confidence = Column(Float, nullable=False)
    prob_human = Column(Float, nullable=False)
    prob_ai = Column(Float, nullable=False)
    fitur_json = Column(Text, nullable=True)
    model_version = Column(String(20), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="histories")


class ModelVersionSetting(Base):
    __tablename__ = "model_version_settings"

    id = Column(Integer, primary_key=True, index=True)
    model_group = Column(String(50), nullable=False, default="stilometri")
    version = Column(String(20), unique=True, index=True, nullable=False)
    status = Column(String(20), nullable=False, default="nonaktif")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
