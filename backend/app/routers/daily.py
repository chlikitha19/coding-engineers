from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date
from ..database import get_db
from ..models.problem import DailyProblem, Problem
from ..models.user import User
from ..models.submission import UserProblem
from ..services.auth_service import get_current_user_optional
import random

router = APIRouter(prefix="/api/daily", tags=["Daily Problem"])


@router.get("/")
def get_daily_problem(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional),
):
    today = date.today()
    dp = db.query(DailyProblem).filter(DailyProblem.date == today).first()

    if not dp:
        probs = db.query(Problem).filter(Problem.is_active == True).all()
        if not probs:
            return {"message": "No problems available"}
        selected = random.choice(probs)
        dp = DailyProblem(problem_id=selected.id, date=today)
        db.add(dp)
        db.commit()
        db.refresh(dp)

    problem = db.query(Problem).filter(Problem.id == dp.problem_id).first()
    if not problem:
        return {"message": "No problems available"}

    res = {
        "id": problem.id,
        "title": problem.title,
        "slug": problem.slug,
        "difficulty": problem.difficulty,
        "score": problem.score,
        "topic_id": problem.topic_id,
        "topic_name": problem.topic.name if problem.topic else "General",
        "description": problem.description,
        "date": str(today),
        "solved": False,
    }

    if current_user:
        up = (
            db.query(UserProblem)
            .filter(UserProblem.user_id == current_user.id, UserProblem.problem_id == problem.id)
            .first()
        )
        res["solved"] = up.status == "solved" if up else False

    return res
