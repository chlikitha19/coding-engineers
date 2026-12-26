from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.badge import Badge, UserBadge
from ..models.user import User
from ..schemas.badge import BadgeResponse
from ..services.auth_service import get_current_user_optional

router = APIRouter(prefix="/api/badges", tags=["Badges"])


@router.get("/", response_model=List[BadgeResponse])
def list_badges(db: Session = Depends(get_db), current_user: User = Depends(get_current_user_optional)):
    badges = db.query(Badge).all()
    res = []
    for b in badges:
        b_dict = BadgeResponse.model_validate(b).model_dump()
        if current_user:
            ub = (
                db.query(UserBadge)
                .filter(UserBadge.badge_id == b.id, UserBadge.user_id == current_user.id)
                .first()
            )
            if ub:
                b_dict['earned'] = True
                b_dict['earned_at'] = ub.earned_at
        res.append(b_dict)
    return res


@router.get("/user/{user_id}", response_model=List[BadgeResponse])
def user_badges(user_id: int, db: Session = Depends(get_db)):
    """Return all badges annotated with earned status for the specified user."""
    earned_map = {
        ub.badge_id: ub.earned_at
        for ub in db.query(UserBadge).filter(UserBadge.user_id == user_id).all()
    }
    all_badges = db.query(Badge).all()
    res = []
    for b in all_badges:
        b_dict = BadgeResponse.model_validate(b).model_dump()
        if b.id in earned_map:
            b_dict['earned'] = True
            b_dict['earned_at'] = earned_map[b.id]
        else:
            b_dict['earned'] = False
            b_dict['earned_at'] = None
        res.append(b_dict)
    return res
