from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.problem import Problem
from ..models.submission import UserProblem
from ..models.progress import Bookmark
from ..services.auth_service import get_current_user

router = APIRouter(prefix="/api/bookmarks", tags=["Bookmarks"])


@router.get("/")
def list_bookmarks(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    bookmarks = db.query(Bookmark).filter(Bookmark.user_id == current_user.id).order_by(Bookmark.created_at.desc()).all()
    res = []
    for b in bookmarks:
        p = db.query(Problem).filter(Problem.id == b.problem_id, Problem.is_active == True).first()
        if p:
            up = db.query(UserProblem).filter(UserProblem.user_id == current_user.id, UserProblem.problem_id == p.id).first()
            res.append({
                "id": p.id,
                "title": p.title,
                "slug": p.slug,
                "difficulty": p.difficulty,
                "score": p.score,
                "topic_name": p.topic.name if p.topic else "General",
                "user_status": up.status if up else None,
            })
    return res


@router.post("/{problem_id}")
def add_bookmark(problem_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    problem = db.query(Problem).filter(Problem.id == problem_id, Problem.is_active == True).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    b = db.query(Bookmark).filter(Bookmark.user_id == current_user.id, Bookmark.problem_id == problem_id).first()
    if not b:
        b = Bookmark(user_id=current_user.id, problem_id=problem_id)
        db.add(b)
        db.commit()
    return {"message": "Bookmarked", "bookmarked": True}


@router.delete("/{problem_id}")
def remove_bookmark(problem_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    b = db.query(Bookmark).filter(Bookmark.user_id == current_user.id, Bookmark.problem_id == problem_id).first()
    if b:
        db.delete(b)
        db.commit()
    return {"message": "Bookmark removed", "bookmarked": False}
