from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models.user import User
from ..models.submission import Submission, UserProblem
from ..models.problem import Problem, Topic
from ..models.progress import UserStreak, UserProgress, Bookmark
from ..models.badge import UserBadge, Badge
from ..schemas.user import DashboardStats, ProfileUpdate, UserProfile
from ..services.auth_service import get_current_user

router = APIRouter(prefix="/api/users", tags=["Users"])


def _compute_topic_progress(db: Session, user_id: int):
    topics = db.query(Topic).order_by(Topic.display_order, Topic.id).all()
    solved_ids = {
        row[0]
        for row in db.query(UserProblem.problem_id)
        .filter(UserProblem.user_id == user_id, UserProblem.status == 'solved')
        .all()
    }
    topic_prog = []
    for topic in topics:
        probs = db.query(Problem.id).filter(Problem.topic_id == topic.id, Problem.is_active == True).all()
        total = len(probs)
        if total == 0:
            continue
        solved = sum(1 for (pid,) in probs if pid in solved_ids)
        percentage = round((solved / total) * 100, 1) if total > 0 else 0.0
        topic_prog.append({
            "topic": topic.name,
            "slug": topic.slug,
            "solved": solved,
            "total": total,
            "percentage": percentage,
        })
    return topic_prog


def _recent_submissions_data(db: Session, user_id: int, limit: int = 8):
    subs = (
        db.query(Submission)
        .filter(Submission.user_id == user_id)
        .order_by(Submission.created_at.desc())
        .limit(limit)
        .all()
    )
    res = []
    for s in subs:
        prob = db.query(Problem).filter(Problem.id == s.problem_id).first()
        res.append({
            "id": s.id,
            "problem_id": s.problem_id,
            "problem_title": prob.title if prob else f"Problem #{s.problem_id}",
            "problem_slug": prob.slug if prob else None,
            "language": s.language,
            "status": s.status,
            "runtime_ms": s.runtime_ms or 0,
            "score": s.score or 0,
            "created_at": s.created_at.isoformat() if s.created_at else None,
        })
    return res


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    solved_problems = (
        db.query(Problem)
        .join(UserProblem)
        .filter(UserProblem.user_id == current_user.id, UserProblem.status == 'solved')
        .all()
    )
    solved_ids = {p.id for p in solved_problems}
    total_solved = len(solved_problems)
    total_problems = db.query(Problem).filter(Problem.is_active == True).count()
    easy_solved = sum(1 for p in solved_problems if p.difficulty == 'Easy')
    medium_solved = sum(1 for p in solved_problems if p.difficulty == 'Medium')
    hard_solved = sum(1 for p in solved_problems if p.difficulty == 'Hard')

    total_score = (
        db.query(func.sum(UserProblem.best_score))
        .filter(UserProblem.user_id == current_user.id)
        .scalar()
        or 0
    )
    total_subs = db.query(Submission).filter(Submission.user_id == current_user.id).count()
    accepted_subs = (
        db.query(Submission)
        .filter(Submission.user_id == current_user.id, Submission.status == 'Accepted')
        .count()
    )
    acceptance_rate = round((accepted_subs / total_subs) * 100, 1) if total_subs > 0 else 0.0

    streak = db.query(UserStreak).filter(UserStreak.user_id == current_user.id).first()
    badges_earned = db.query(UserBadge).filter(UserBadge.user_id == current_user.id).count()
    bookmarks_count = db.query(Bookmark).filter(Bookmark.user_id == current_user.id).count()

    topic_prog = _compute_topic_progress(db, current_user.id)
    recent_subs = _recent_submissions_data(db, current_user.id, limit=6)

    # Recommend unsolved problems starting with Easy/Medium in weaker topics
    unsolved_query = db.query(Problem).filter(Problem.is_active == True)
    if solved_ids:
        unsolved_query = unsolved_query.filter(Problem.id.not_in(solved_ids))
    unsolved = unsolved_query.order_by(Problem.score.asc(), Problem.id.asc()).limit(4).all()
    recommended = [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "difficulty": p.difficulty,
            "score": p.score,
            "topic_name": p.topic.name if p.topic else "General",
        }
        for p in unsolved
    ]

    return {
        "total_solved": total_solved,
        "total_problems": total_problems,
        "total_score": total_score,
        "easy_solved": easy_solved,
        "medium_solved": medium_solved,
        "hard_solved": hard_solved,
        "current_streak": streak.current_streak if streak else 0,
        "longest_streak": streak.longest_streak if streak else 0,
        "total_submissions": total_subs,
        "acceptance_rate": acceptance_rate,
        "badges_earned": badges_earned,
        "bookmarks_count": bookmarks_count,
        "topic_progress": topic_prog,
        "recent_submissions": recent_subs,
        "recommended_problems": recommended,
    }


@router.get("/profile/{username}", response_model=UserProfile)
def get_profile(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    total_score = (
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
    streak = db.query(UserStreak).filter(UserStreak.user_id == user.id).first()
    ubs = db.query(UserBadge).filter(UserBadge.user_id == user.id).all()
    badges_data = []
    for ub in ubs:
        b = db.query(Badge).filter(Badge.id == ub.badge_id).first()
        if b:
            badges_data.append({
                "id": b.id,
                "name": b.name,
                "description": b.description,
                "icon": b.icon,
                "earned": True,
                "earned_at": ub.earned_at.isoformat() if ub.earned_at else None,
            })

    topic_prog = _compute_topic_progress(db, user.id)
    recent_subs = _recent_submissions_data(db, user.id, limit=10)

    user_dict = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "avatar_url": user.avatar_url,
        "bio": user.bio,
        "created_at": user.created_at,
        "problems_solved": solved,
        "total_score": total_score,
        "current_streak": streak.current_streak if streak else 0,
        "longest_streak": streak.longest_streak if streak else 0,
        "badges": badges_data,
        "topic_progress": topic_prog,
        "recent_submissions": recent_subs,
    }
    return user_dict


@router.put("/profile")
def update_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.username is not None:
        cleaned = data.username.strip()
        if len(cleaned) < 3:
            raise HTTPException(status_code=400, detail="Username must be at least 3 characters.")
        existing = db.query(User).filter(User.username == cleaned, User.id != current_user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username already taken")
        current_user.username = cleaned
    if data.bio is not None:
        current_user.bio = data.bio
    if data.avatar_url is not None:
        current_user.avatar_url = data.avatar_url

    db.commit()
    db.refresh(current_user)
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role,
            "bio": current_user.bio,
            "avatar_url": current_user.avatar_url,
            "created_at": current_user.created_at,
        },
    }
