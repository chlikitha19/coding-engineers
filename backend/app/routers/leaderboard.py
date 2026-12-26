from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, timezone
from ..database import get_db
from ..models.user import User
from ..models.submission import UserProblem, Submission
from ..models.progress import UserStreak
from ..schemas.leaderboard import LeaderboardResponse, LeaderboardEntry

router = APIRouter(prefix="/api/leaderboard", tags=["Leaderboard"])


@router.get("/", response_model=LeaderboardResponse)
def get_leaderboard(period: str = 'all', db: Session = Depends(get_db)):
    users = db.query(User).all()
    cutoff = None
    if period == 'weekly':
        cutoff = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=7)
    elif period == 'monthly':
        cutoff = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=30)

    entries = []
    for user in users:
        if cutoff is None:
            score = (
                db.query(func.sum(UserProblem.best_score))
                .filter(UserProblem.user_id == user.id)
                .scalar()
                or 0
            )
            solved = (
                db.query(UserProblem)
                .filter(UserProblem.user_id == user.id, UserProblem.status == 'solved')
                .count()
            )
        else:
            # Best score per unique problem solved inside the period window
            period_subs = (
                db.query(Submission.problem_id, func.max(Submission.score))
                .filter(
                    Submission.user_id == user.id,
                    Submission.status == 'Accepted',
                    Submission.created_at >= cutoff,
                )
                .group_by(Submission.problem_id)
                .all()
            )
            solved = len(period_subs)
            score = sum(s for _, s in period_subs if s)

        streak = db.query(UserStreak).filter(UserStreak.user_id == user.id).first()
        entries.append(
            LeaderboardEntry(
                rank=0,
                user_id=user.id,
                username=user.username,
                avatar_url=user.avatar_url,
                total_score=int(score),
                problems_solved=solved,
                current_streak=streak.current_streak if streak else 0,
            )
        )

    entries.sort(key=lambda x: (x.total_score, x.problems_solved, x.current_streak), reverse=True)
    for i, e in enumerate(entries):
        e.rank = i + 1

    return LeaderboardResponse(entries=entries[:100], period=period)
