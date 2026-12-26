from sqlalchemy.orm import Session
from ..models.badge import Badge, UserBadge
from ..models.problem import Problem
from ..models.submission import UserProblem
from ..models.progress import UserStreak


def check_and_award_badges(db: Session, user_id: int) -> list:
    awarded_badges = []
    existing_ids = {
        ub.badge_id
        for ub in db.query(UserBadge).filter(UserBadge.user_id == user_id).all()
    }
    all_badges = db.query(Badge).all()

    solved_problems = (
        db.query(Problem)
        .join(UserProblem)
        .filter(UserProblem.user_id == user_id, UserProblem.status == 'solved')
        .all()
    )
    problems_solved = len(solved_problems)
    hard_solved = sum(1 for p in solved_problems if p.difficulty == 'Hard')

    streak = db.query(UserStreak).filter(UserStreak.user_id == user_id).first()
    curr_streak = max(streak.current_streak if streak else 0, streak.longest_streak if streak else 0)

    for badge in all_badges:
        if badge.id in existing_ids:
            continue

        earned = False
        ct = badge.criteria_type
        cv = badge.criteria_value or 1
        if ct == 'first_problem' and problems_solved >= cv:
            earned = True
        elif ct in ('streak_7', 'streak_30', 'streak') and curr_streak >= cv:
            earned = True
        elif ct in ('problems_30', 'problems_100', 'problems_solved') and problems_solved >= cv:
            earned = True
        elif ct == 'hard_solver' and hard_solved >= cv:
            earned = True

        if earned:
            new_ub = UserBadge(user_id=user_id, badge_id=badge.id)
            db.add(new_ub)
            awarded_badges.append(badge)

    if awarded_badges:
        db.commit()
    return awarded_badges
