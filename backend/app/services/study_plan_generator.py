from sqlalchemy.orm import Session
from datetime import date, timedelta
from ..models.user import User
from ..models.study_plan import StudyPlan, StudyPlanTask
from ..models.problem import Topic, Problem
from ..models.progress import UserProgress
import random


def generate_study_plan(
    db: Session,
    user: User,
    target_topics: list[int] = None,
    difficulty_pref: str = None,
    weeks: int = 4,
    goal: str = None,
    daily_minutes: int = 60,
    title: str = None,
) -> StudyPlan:
    if not target_topics:
        progress = db.query(UserProgress).filter(UserProgress.user_id == user.id).all()
        topic_scores = []
        for p in progress:
            rate = p.problems_solved / p.problems_attempted if p.problems_attempted > 0 else 0
            topic_scores.append((p.topic_id, rate))
        topic_scores.sort(key=lambda x: x[1])
        target_topics = [t[0] for t in topic_scores[:min(4, len(topic_scores))]]

        if not target_topics:
            all_topics = db.query(Topic).order_by(Topic.display_order).limit(4).all()
            target_topics = [t.id for t in all_topics]

    if not target_topics:
        all_topics = db.query(Topic).order_by(Topic.display_order).all()
        target_topics = [t.id for t in all_topics[:4]]

    start_date = date.today()
    end_date = start_date + timedelta(days=weeks * 7)

    goal_text = goal.strip() if goal else "Interview & DSA Mastery"
    diff_text = difficulty_pref.strip() if difficulty_pref else "Balanced (Easy -> Hard)"
    plan_title = title.strip() if title else f"{goal_text} ({weeks} Weeks)"
    plan_desc = f"Goal: {goal_text} | Level: {diff_text} | Daily Study: {daily_minutes} min/day."

    plan = StudyPlan(
        user_id=user.id,
        title=plan_title,
        description=plan_desc,
        start_date=start_date,
        end_date=end_date,
        status='active',
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)

    all_active_probs = db.query(Problem).filter(Problem.is_active == True).all()

    for week in range(1, weeks + 1):
        topic_id = target_topics[(week - 1) % len(target_topics)]
        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        topic_name = topic.name if topic else "Core DSA"

        topic_problems = db.query(Problem).filter(Problem.topic_id == topic_id, Problem.is_active == True).all()
        pool = topic_problems if topic_problems else all_active_probs
        easy_probs = [p for p in pool if p.difficulty == 'Easy'] or pool
        med_probs = [p for p in pool if p.difficulty == 'Medium'] or pool
        hard_probs = [p for p in pool if p.difficulty == 'Hard'] or pool

        if difficulty_pref == 'Beginner':
            day_map = [
                (1, f"Learn {topic_name} Fundamentals", f"Read the {topic_name} guide ({daily_minutes} min). Understand key definitions and syntax.", None),
                (2, f"{topic_name} — Easy Practice", "Solve a beginner-level problem and read its full explanation.", random.choice(easy_probs) if easy_probs else None),
                (3, f"{topic_name} — Dry Run & Patterns", "Trace examples by hand and list common edge cases.", random.choice(easy_probs) if easy_probs else None),
                (4, f"{topic_name} — Guided Problem", "Attempt another problem using hints before viewing the editorial.", random.choice(med_probs) if med_probs else None),
                (5, f"{topic_name} — Mixed Practice", "Re-solve your hardest problem from this week without looking.", random.choice(pool) if pool else None),
                (6, f"{topic_name} — Revision Notes", "Summarize complexity rules and mistakes to avoid.", None),
                (7, "Weekly Checkpoint", "Review completed tasks and prepare for next week's topic.", None),
            ]
        else:
            day_map = [
                (1, f"Learn {topic_name} Concepts", f"Study the {topic_name} learning guide ({daily_minutes} min) and complexity table.", None),
                (2, f"{topic_name} — Basics Practice", "Solve a foundational problem to warm up.", random.choice(easy_probs) if easy_probs else None),
                (3, f"{topic_name} — Pattern Building", "Focus on identifying the right pattern and writing clean code.", random.choice(med_probs) if med_probs else None),
                (4, f"{topic_name} — Intermediate Challenge", "Solve a medium problem and compare brute-force vs optimized approaches.", random.choice(med_probs) if med_probs else None),
                (5, f"{topic_name} — Stretch Problem", "Push yourself with a harder challenge and study the editorial.", random.choice(hard_probs) if hard_probs else None),
                (6, f"{topic_name} — Mixed Practice", "Practice under timed conditions to simulate interviews.", random.choice(pool) if pool else None),
                (7, "Revision & Reflection", "Revisit missed problems and review time/space complexities.", None),
            ]

        for day, t_title, t_desc, prob in day_map:
            db.add(StudyPlanTask(
                plan_id=plan.id,
                title=t_title,
                description=t_desc,
                week=week,
                day=day,
                problem_id=prob.id if prob else None,
            ))

    db.commit()
    db.refresh(plan)
    return plan
