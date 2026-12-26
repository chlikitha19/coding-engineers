from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import date, datetime


class StudyPlanCreate(BaseModel):
    title: Optional[str] = None
    goal: Optional[str] = None
    target_topics: Optional[List[int]] = None
    difficulty_preference: Optional[str] = None
    weeks: int = 4
    daily_minutes: int = 60


class StudyPlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


class StudyPlanTaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    week: int
    day: int
    problem_id: Optional[int] = None
    problem_title: Optional[str] = None
    problem_slug: Optional[str] = None
    problem_difficulty: Optional[str] = None
    is_completed: bool
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class StudyPlanResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str] = None
    start_date: date
    end_date: date
    status: str
    tasks: List[StudyPlanTaskResponse]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
