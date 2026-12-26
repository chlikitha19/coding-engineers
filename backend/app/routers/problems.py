from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models.problem import Problem, Topic, TestCase
from ..models.submission import UserProblem
from ..models.progress import Bookmark
from ..models.user import User
from ..schemas.problem import ProblemListResponse, ProblemResponse, TestCaseResponse
from ..services.auth_service import get_current_user_optional

router = APIRouter(prefix="/api/problems", tags=["Problems"])

@router.get("/", response_model=ProblemListResponse)
def list_problems(
    topic: Optional[str] = None,
    difficulty: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    sort: Optional[str] = None,
    page: int = 1,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    query = db.query(Problem).filter(Problem.is_active == True)
    
    if topic:
        query = query.join(Topic).filter(Topic.slug == topic)
    if difficulty:
        query = query.filter(Problem.difficulty == difficulty)
    if search:
        query = query.filter(Problem.title.ilike(f"%{search}%"))
        
    if current_user and status:
        if status == 'solved':
            query = query.join(UserProblem).filter(UserProblem.user_id == current_user.id, UserProblem.status == 'solved')
        elif status == 'attempted':
            query = query.join(UserProblem).filter(UserProblem.user_id == current_user.id, UserProblem.status == 'attempted')
        elif status == 'unsolved':
            solved_subq = db.query(UserProblem.problem_id).filter(UserProblem.user_id == current_user.id, UserProblem.status == 'solved')
            query = query.filter(Problem.id.not_in(solved_subq))
        elif status == 'bookmarked':
            bm_subq = db.query(Bookmark.problem_id).filter(Bookmark.user_id == current_user.id)
            query = query.filter(Problem.id.in_(bm_subq))
            
    if sort == 'difficulty':
        query = query.order_by(Problem.difficulty)
    elif sort == 'score':
        query = query.order_by(Problem.score.desc())
    elif sort == 'popularity':
        query = query.order_by(Problem.solve_count.desc())
    else:
        query = query.order_by(Problem.created_at.desc())
        
    total = query.count()
    problems = query.offset((page - 1) * limit).limit(limit).all()
    
    result_problems = []
    for p in problems:
        p_dict = ProblemResponse.model_validate(p).model_dump()
        if p.topic:
            p_dict['topic_name'] = p.topic.name
            
        if current_user:
            up = db.query(UserProblem).filter(UserProblem.user_id == current_user.id, UserProblem.problem_id == p.id).first()
            p_dict['user_status'] = up.status if up else None
            is_bookmarked = db.query(Bookmark).filter(Bookmark.user_id == current_user.id, Bookmark.problem_id == p.id).first() is not None
            p_dict['is_bookmarked'] = is_bookmarked
            
        result_problems.append(p_dict)
        
    return {
        "problems": result_problems,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

@router.get("/{slug}", response_model=dict)
def get_problem(slug: str, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_current_user_optional)):
    problem = db.query(Problem).filter(Problem.slug == slug, Problem.is_active == True).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
        
    problem_dict = ProblemResponse.model_validate(problem).model_dump()
    if problem.topic:
        problem_dict['topic_name'] = problem.topic.name
        
    if current_user:
        up = db.query(UserProblem).filter(UserProblem.user_id == current_user.id, UserProblem.problem_id == problem.id).first()
        problem_dict['user_status'] = up.status if up else None
        is_bookmarked = db.query(Bookmark).filter(Bookmark.user_id == current_user.id, Bookmark.problem_id == problem.id).first() is not None
        problem_dict['is_bookmarked'] = is_bookmarked
        
    sample_cases = db.query(TestCase).filter(TestCase.problem_id == problem.id, TestCase.is_sample == True).all()
    problem_dict['test_cases'] = [TestCaseResponse.model_validate(tc).model_dump() for tc in sample_cases]
    
    return problem_dict
