from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, datetime, timezone
from ..database import get_db
from ..models.user import User
from ..models.problem import Problem, TestCase
from ..models.submission import Submission, UserProblem
from ..models.progress import UserProgress, UserStreak
from ..schemas.submission import (
    RunCode, SubmitCode, RunResult, SubmissionResult,
    TestCaseResult, SubmissionListResponse, SubmissionResponse,
)
from ..services.auth_service import get_current_user
from ..services.code_runner import CodeRunner, get_available_languages
from ..services.scoring import calculate_submission_score
from ..services.badge_service import check_and_award_badges

router = APIRouter(prefix="/api/submissions", tags=["Submissions"])
runner = CodeRunner()


def _classify_error_status(error_text: str) -> str:
    lower = (error_text or "").lower()
    if "time limit exceeded" in lower:
        return "Time Limit Exceeded"
    if "memory limit exceeded" in lower:
        return "Memory Limit Exceeded"
    if "compilation error" in lower:
        return "Compilation Error"
    return "Runtime Error"


@router.get("/languages")
def list_languages():
    return {
        "languages": get_available_languages(),
        "isolation_mode": "subprocess",
    }


@router.post("/run", response_model=RunResult)
def run_code(data: RunCode, current_user: User = Depends(get_current_user)):
    if not data.code or not data.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty.")
    return runner.run(data.language, data.code, data.test_input or "")


@router.post("/submit", response_model=SubmissionResult)
def submit_code(
    data: SubmitCode,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not data.code or not data.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty.")

    problem = db.query(Problem).filter(Problem.id == data.problem_id, Problem.is_active == True).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    test_cases = (
        db.query(TestCase)
        .filter(TestCase.problem_id == problem.id)
        .order_by(TestCase.display_order, TestCase.id)
        .all()
    )
    if not test_cases:
        raise HTTPException(status_code=400, detail="No test cases for this problem")

    passed_count = 0
    total_time = 0
    test_results = []
    status = "Accepted"
    error_msg = None

    for tc in test_cases:
        res = runner.run(data.language, data.code, tc.input)
        total_time += res['runtime_ms']

        passed = False
        actual = (res['output'] or '').replace('\r\n', '\n').strip()
        expected = (tc.expected_output or '').replace('\r\n', '\n').strip()

        if res['error']:
            status = _classify_error_status(res['error'])
            error_msg = res['error']
            actual = res['error']
        elif actual == expected:
            passed = True
            passed_count += 1
        else:
            status = "Wrong Answer"

        test_results.append(
            TestCaseResult(
                input=tc.input if tc.is_sample else "[Hidden Test Case]",
                expected_output=expected if tc.is_sample else "[Hidden]",
                actual_output=actual if (tc.is_sample or res['error']) else ("[Hidden]" if passed else "Output mismatch"),
                passed=passed,
                is_sample=bool(tc.is_sample),
            )
        )

        if not passed:
            break

    avg_time = total_time // max(1, passed_count if passed_count > 0 else 1)

    sub = Submission(
        user_id=current_user.id,
        problem_id=problem.id,
        language=data.language.lower(),
        code=data.code,
        status=status,
        runtime_ms=avg_time,
        memory_kb=0,
        test_cases_passed=passed_count,
        total_test_cases=len(test_cases),
        error_message=error_msg,
    )

    score = calculate_submission_score(db, sub)
    sub.score = score
    db.add(sub)

    problem.attempt_count = (problem.attempt_count or 0) + 1

    up = (
        db.query(UserProblem)
        .filter(UserProblem.user_id == current_user.id, UserProblem.problem_id == problem.id)
        .first()
    )
    is_new_attempt = up is None
    if not up:
        up = UserProblem(
            user_id=current_user.id,
            problem_id=problem.id,
            status='attempted',
            attempts=0,
            best_score=0,
        )
        db.add(up)

    up.attempts = (up.attempts or 0) + 1
    up.last_attempt_at = datetime.now(timezone.utc).replace(tzinfo=None)

    prog = None
    if problem.topic_id:
        prog = (
            db.query(UserProgress)
            .filter(UserProgress.user_id == current_user.id, UserProgress.topic_id == problem.topic_id)
            .first()
        )
        if not prog:
            prog = UserProgress(
                user_id=current_user.id,
                topic_id=problem.topic_id,
                problems_solved=0,
                problems_attempted=0,
            )
            db.add(prog)

    if status == "Accepted":
        if up.status != 'solved':
            up.status = 'solved'
            up.first_solved_at = datetime.now(timezone.utc).replace(tzinfo=None)
            problem.solve_count = (problem.solve_count or 0) + 1
            if prog is not None:
                prog.problems_solved = (prog.problems_solved or 0) + 1

    if prog is not None and is_new_attempt:
        prog.problems_attempted = (prog.problems_attempted or 0) + 1

    up.best_score = max(up.best_score or 0, score)

    streak = db.query(UserStreak).filter(UserStreak.user_id == current_user.id).first()
    today = date.today()
    if not streak:
        streak = UserStreak(
            user_id=current_user.id,
            current_streak=1,
            longest_streak=1,
            last_activity_date=today,
        )
        db.add(streak)
    else:
        if streak.last_activity_date != today:
            if streak.last_activity_date and (today - streak.last_activity_date).days == 1:
                streak.current_streak = (streak.current_streak or 0) + 1
                streak.longest_streak = max(streak.longest_streak or 0, streak.current_streak)
            else:
                streak.current_streak = 1
            streak.last_activity_date = today

    db.commit()
    db.refresh(sub)

    check_and_award_badges(db, current_user.id)

    return SubmissionResult(
        id=sub.id,
        status=sub.status,
        runtime_ms=sub.runtime_ms,
        memory_kb=sub.memory_kb,
        score=sub.score,
        test_cases_passed=sub.test_cases_passed,
        total_test_cases=sub.total_test_cases,
        test_results=test_results,
        error_message=sub.error_message,
    )


@router.get("/", response_model=SubmissionListResponse)
def list_submissions(
    problem_id: int = None,
    page: int = 1,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Submission).filter(Submission.user_id == current_user.id)
    if problem_id:
        query = query.filter(Submission.problem_id == problem_id)
    total = query.count()
    subs = query.order_by(Submission.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return {"submissions": [SubmissionResponse.model_validate(s) for s in subs], "total": total}


@router.get("/{id}", response_model=SubmissionResponse)
def get_submission(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sub = db.query(Submission).filter(Submission.id == id, Submission.user_id == current_user.id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
    return sub
