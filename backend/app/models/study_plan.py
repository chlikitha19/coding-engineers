from sqlalchemy import Column, Integer, String, Text, Date, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class StudyPlan(Base):
    __tablename__ = 'study_plans'
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    status = Column(String(20), default='active')
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="study_plans")
    tasks = relationship("StudyPlanTask", back_populates="plan")

class StudyPlanTask(Base):
    __tablename__ = 'study_plan_tasks'
    id = Column(Integer, primary_key=True, autoincrement=True)
    plan_id = Column(Integer, ForeignKey('study_plans.id'), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    week = Column(Integer, nullable=False)
    day = Column(Integer, nullable=False)
    problem_id = Column(Integer, ForeignKey('problems.id'), nullable=True)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)

    plan = relationship("StudyPlan", back_populates="tasks")
