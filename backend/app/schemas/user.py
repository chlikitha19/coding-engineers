from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserProfile(UserResponse):
    problems_solved: int
    total_score: int
    current_streak: int
    longest_streak: int
    badges: List[Dict[str, Any]]
    topic_progress: List[Dict[str, Any]]
    recent_submissions: List[Dict[str, Any]] = []


class DashboardStats(BaseModel):
    total_solved: int
    total_problems: int = 0
    total_score: int
    easy_solved: int
    medium_solved: int
    hard_solved: int
    current_streak: int
    longest_streak: int
    total_submissions: int
    acceptance_rate: float
    badges_earned: int = 0
    bookmarks_count: int = 0
    topic_progress: List[Dict[str, Any]]
    recent_submissions: List[Dict[str, Any]] = []
    recommended_problems: List[Dict[str, Any]] = []


class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
