from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.problem import Topic, Problem
from ..schemas.problem import TopicResponse

router = APIRouter(prefix="/api/topics", tags=["Topics"])

@router.get("/", response_model=List[TopicResponse])
def list_topics(db: Session = Depends(get_db)):
    topics = db.query(Topic).order_by(Topic.display_order).all()
    result = []
    for t in topics:
        count = db.query(Problem).filter(Problem.topic_id == t.id).count()
        t_dict = TopicResponse.model_validate(t).model_dump()
        t_dict['problem_count'] = count
        result.append(t_dict)
    return result

@router.get("/{slug}")
def get_topic(slug: str, db: Session = Depends(get_db)):
    topic = db.query(Topic).filter(Topic.slug == slug).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    problems = db.query(Problem).filter(Problem.topic_id == topic.id).all()
    return {
        "topic": TopicResponse.model_validate(topic),
        "problems": [{"id": p.id, "title": p.title, "slug": p.slug, "difficulty": p.difficulty} for p in problems]
    }
