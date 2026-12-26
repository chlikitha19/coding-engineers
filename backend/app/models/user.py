from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default='user')
    avatar_url = Column(String(500), nullable=True)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    submissions = relationship("Submission", back_populates="user")
    bookmarks = relationship("Bookmark", back_populates="user")
    user_badges = relationship("UserBadge", back_populates="user")
    study_plans = relationship("StudyPlan", back_populates="user")
    streak = relationship("UserStreak", back_populates="user", uselist=False)
    user_problems = relationship("UserProblem", back_populates="user")
    progress = relationship("UserProgress", back_populates="user")
