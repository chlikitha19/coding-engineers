from sqlalchemy.orm import Session
from ..models.problem import ScoringConfig, Problem

def get_score_for_difficulty(db: Session, difficulty: str) -> int:
    config = db.query(ScoringConfig).filter(ScoringConfig.difficulty == difficulty).first()
    if config:
        return config.points
    
    defaults = {'Easy': 10, 'Medium': 20, 'Hard': 40}
    return defaults.get(difficulty, 10)

def calculate_submission_score(db: Session, submission) -> int:
    if submission.status == 'Accepted':
        problem = db.query(Problem).filter(Problem.id == submission.problem_id).first()
        return problem.score if problem else 0
    return 0
