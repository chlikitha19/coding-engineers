from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from ..database import get_db
from ..models.user import User
from ..models.problem import Problem, Topic, TestCase, ScoringConfig, DailyProblem
from ..models.submission import Submission
from ..schemas.problem import ProblemCreate, ProblemUpdate, TestCaseCreate
from ..services.auth_service import get_admin_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/stats")
def stats(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return {
        "users": db.query(User).count(),
        "problems": db.query(Problem).count(),
        "submissions": db.query(Submission).count(),
        "topics": db.query(Topic).count()
    }

@router.get("/users")
def get_users(page: int = 1, limit: int = 20, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    users = db.query(User).offset((page - 1) * limit).limit(limit).all()
    return [{"id": u.id, "username": u.username, "email": u.email, "role": u.role} for u in users]

@router.put("/users/{id}/role")
def update_role(id: int, data: dict, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    u = db.query(User).filter(User.id == id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    role = data.get("role")
    if role not in ("user", "admin"):
        raise HTTPException(status_code=400, detail="Role must be 'user' or 'admin'")
    u.role = role
    db.commit()
    return {"message": "Role updated", "role": u.role}

@router.get("/problems")
def list_admin_problems(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    probs = db.query(Problem).order_by(Problem.id.desc()).all()
    out = []
    for p in probs:
        tc_count = db.query(TestCase).filter(TestCase.problem_id == p.id).count()
        out.append({
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "description": p.description,
            "difficulty": p.difficulty,
            "score": p.score,
            "topic_id": p.topic_id,
            "topic_name": p.topic.name if p.topic else None,
            "constraints": p.constraints,
            "input_format": p.input_format,
            "output_format": p.output_format,
            "examples": p.examples,
            "hints": p.hints,
            "editorial": p.editorial,
            "supported_languages": p.supported_languages,
            "is_active": bool(p.is_active),
            "test_case_count": tc_count,
            "solve_count": p.solve_count or 0,
            "attempt_count": p.attempt_count or 0,
        })
    return out


@router.post("/problems")
def create_problem(data: ProblemCreate, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    if not data.title.strip() or not data.slug.strip():
        raise HTTPException(status_code=400, detail="Title and slug are required.")
    if data.difficulty not in ("Easy", "Medium", "Hard"):
        raise HTTPException(status_code=400, detail="Difficulty must be Easy, Medium, or Hard.")
    if data.score <= 0:
        raise HTTPException(status_code=400, detail="Score must be a positive integer.")
    if db.query(Problem).filter(Problem.slug == data.slug.strip()).first():
        raise HTTPException(status_code=400, detail="A problem with this slug already exists.")
    if not db.query(Topic).filter(Topic.id == data.topic_id).first():
        raise HTTPException(status_code=400, detail="Selected topic does not exist.")
    payload = data.model_dump(exclude={'tags'})
    payload['title'] = payload['title'].strip()
    payload['slug'] = payload['slug'].strip()
    p = Problem(**payload)
    db.add(p)
    db.commit()
    db.refresh(p)
    return p


@router.put("/problems/{id}")
def update_problem(id: int, data: ProblemUpdate, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    p = db.query(Problem).filter(Problem.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")
    updates = data.model_dump(exclude_unset=True)
    if 'difficulty' in updates and updates['difficulty'] not in ("Easy", "Medium", "Hard"):
        raise HTTPException(status_code=400, detail="Difficulty must be Easy, Medium, or Hard.")
    if 'score' in updates and updates['score'] is not None and updates['score'] <= 0:
        raise HTTPException(status_code=400, detail="Score must be positive.")
    for k, v in updates.items():
        setattr(p, k, v)
    db.commit()
    db.refresh(p)
    return p


@router.delete("/problems/{id}")
def delete_problem(id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    p = db.query(Problem).filter(Problem.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")
    p.is_active = False
    db.commit()
    return {"message": "Problem unpublished"}


@router.get("/problems/{id}/test-cases")
def list_test_cases(id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return (
        db.query(TestCase)
        .filter(TestCase.problem_id == id)
        .order_by(TestCase.display_order, TestCase.id)
        .all()
    )

@router.post("/problems/{id}/test-cases")
def add_test_case(id: int, data: TestCaseCreate, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    tc = TestCase(problem_id=id, **data.model_dump())
    db.add(tc)
    db.commit()
    return tc

@router.put("/test-cases/{id}")
def update_tc(id: int, data: TestCaseCreate, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    tc = db.query(TestCase).filter(TestCase.id == id).first()
    if not tc:
        raise HTTPException(status_code=404)
    for k, v in data.model_dump().items():
        setattr(tc, k, v)
    db.commit()
    return tc

@router.delete("/test-cases/{id}")
def delete_tc(id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    tc = db.query(TestCase).filter(TestCase.id == id).first()
    if tc:
        db.delete(tc)
        db.commit()
    return {"message": "Deleted"}

@router.post("/daily-problem")
def set_daily(data: dict, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    dp = DailyProblem(problem_id=data['problem_id'], date=date.fromisoformat(data['date']))
    db.add(dp)
    db.commit()
    return dp

@router.get("/submissions")
def admin_subs(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return [{"id": s.id, "status": s.status} for s in db.query(Submission).limit(50).all()]

@router.post("/topics")
def create_topic(data: dict, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    t = Topic(**data)
    db.add(t)
    db.commit()
    return t

@router.put("/topics/{id}")
def update_topic(id: int, data: dict, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    t = db.query(Topic).filter(Topic.id == id).first()
    for k, v in data.items():
        setattr(t, k, v)
    db.commit()
    return t

@router.delete("/topics/{id}")
def delete_topic(id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    t = db.query(Topic).filter(Topic.id == id).first()
    if t:
        db.delete(t)
        db.commit()
    return {"message": "Deleted"}

@router.get("/scoring")
def get_scoring(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return db.query(ScoringConfig).all()

@router.put("/scoring")
def update_scoring(data: dict, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    for diff, pts in data.items():
        sc = db.query(ScoringConfig).filter(ScoringConfig.difficulty == diff).first()
        if sc:
            sc.points = pts
        else:
            db.add(ScoringConfig(difficulty=diff, points=pts))
    db.commit()
    return {"message": "Updated"}
