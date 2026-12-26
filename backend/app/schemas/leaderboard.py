from pydantic import BaseModel
from typing import Optional, List

class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    username: str
    avatar_url: Optional[str] = None
    total_score: int
    problems_solved: int
    current_streak: int

class LeaderboardResponse(BaseModel):
    entries: List[LeaderboardEntry]
    period: str
