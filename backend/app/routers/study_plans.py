from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
from ..database import get_db
from ..models.user import User
from ..models.problem import Problem
from ..models.study_plan import StudyPlan, StudyPlanTask
from ..schemas.study_plan import StudyPlanCreate, StudyPlanUpdate, StudyPlanResponse
from ..services.auth_service import get_current_user
from ..services.study_plan_generator import generate_study_plan

router = APIRouter(prefix="/api/study-plans", tags=["Study Plans"])


def _serialize_plan(db: Session, plan: StudyPlan) -> dict:
    tasks_out = []
    sorted_tasks = sorted(plan.tasks, key=lambda t: (t.week, t.day, t.id))
    for t in sorted_tasks:
        prob = db.query(Problem).filter(Problem.id == t.problem_id).first() if t.problem_id else None
        tasks_out.append({
            "id": t.id,
            "title": t.title,
            "description": t.description,
            "week": t.week,
            "day": t.day,
            "problem_id": t.problem_id,
            "problem_title": prob.title if prob else None,
            "problem_slug": prob.slug if prob else None,
            "problem_difficulty": prob.difficulty if prob else None,
            "is_completed": bool(t.is_completed),
            "completed_at": t.completed_at,
        })
    return {
        "id": plan.id,
        "user_id": plan.user_id,
        "title": plan.title,
        "description": plan.description,
        "start_date": plan.start_date,
        "end_date": plan.end_date,
        "status": plan.status,
        "tasks": tasks_out,
        "created_at": plan.created_at,
    }


@router.get("/", response_model=List[StudyPlanResponse])
def list_plans(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plans = (
        db.query(StudyPlan)
        .filter(StudyPlan.user_id == current_user.id)
        .order_by(StudyPlan.created_at.desc())
        .all()
    )
    return [_serialize_plan(db, p) for p in plans]


@router.post("/generate", response_model=StudyPlanResponse)
def create_plan(
    data: StudyPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    weeks = max(1, min(12, data.weeks or 4))
    daily_minutes = max(15, min(360, data.daily_minutes or 60))
    plan = generate_study_plan(
        db,
        current_user,
        target_topics=data.target_topics,
        difficulty_pref=data.difficulty_preference,
        weeks=weeks,
        goal=data.goal,
        daily_minutes=daily_minutes,
        title=data.title,
    )
    return _serialize_plan(db, plan)


@router.get("/{id}", response_model=StudyPlanResponse)
def get_plan(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plan = db.query(StudyPlan).filter(StudyPlan.id == id, StudyPlan.user_id == current_user.id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return _serialize_plan(db, plan)


@router.put("/{id}", response_model=StudyPlanResponse)
def update_plan(
    id: int,
    data: StudyPlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = db.query(StudyPlan).filter(StudyPlan.id == id, StudyPlan.user_id == current_user.id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    if data.title is not None and data.title.strip():
        plan.title = data.title.strip()
    if data.description is not None:
        plan.description = data.description.strip()
    if data.status in ("active", "paused", "completed"):
        plan.status = data.status
    db.commit()
    db.refresh(plan)
    return _serialize_plan(db, plan)


@router.delete("/{id}")
def delete_plan(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plan = db.query(StudyPlan).filter(StudyPlan.id == id, StudyPlan.user_id == current_user.id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    db.query(StudyPlanTask).filter(StudyPlanTask.plan_id == plan.id).delete()
    db.delete(plan)
    db.commit()
    return {"message": "Study plan deleted"}


@router.put("/{plan_id}/tasks/{task_id}/complete")
def complete_task(
    plan_id: int,
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = (
        db.query(StudyPlanTask)
        .join(StudyPlan)
        .filter(
            StudyPlanTask.id == task_id,
            StudyPlan.id == plan_id,
            StudyPlan.user_id == current_user.id,
        )
        .first()
    )
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task.is_completed = not bool(task.is_completed)
    task.completed_at = datetime.now(timezone.utc).replace(tzinfo=None) if task.is_completed else None
    db.commit()
    return {"message": "Task updated", "is_completed": task.is_completed}
