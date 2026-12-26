from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session
import json
import re
import httpx
from ..database import get_db
from ..config import get_settings
from ..models.user import User
from ..models.problem import Problem
from ..services.auth_service import get_current_user

router = APIRouter(prefix="/api/ai", tags=["AI Features"])


class HintRequest(BaseModel):
    problem_id: int
    hint_level: int = 1


class ExplainRequest(BaseModel):
    problem_id: int


class ReviewRequest(BaseModel):
    code: str
    language: str
    problem_id: Optional[int] = None


class ChatRequest(BaseModel):
    message: str
    problem_id: Optional[int] = None
    code: Optional[str] = None
    language: Optional[str] = None


def _call_external_llm(system_prompt: str, user_prompt: str) -> Optional[str]:
    """Optional external LLM call using server-side environment variables only."""
    settings = get_settings()
    if not settings.AI_API_KEY or not settings.AI_PROVIDER:
        return None
    provider = settings.AI_PROVIDER.strip().lower()
    try:
        if provider == "gemini":
            model = settings.AI_MODEL or "gemini-2.0-flash"
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={settings.AI_API_KEY}"
            payload = {
                "contents": [
                    {
                        "parts": [
                            {"text": f"{system_prompt}\n\n{user_prompt}"}
                        ]
                    }
                ]
            }
            resp = httpx.post(url, json=payload, timeout=15.0)
            if resp.status_code == 200:
                data = resp.json()
                candidates = data.get("candidates") or []
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts:
                        return parts[0].get("text")
        elif provider == "openai":
            model = settings.AI_MODEL or "gpt-4o-mini"
            url = "https://api.openai.com/v1/chat/completions"
            headers = {"Authorization": f"Bearer {settings.AI_API_KEY}"}
            payload = {
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.4,
            }
            resp = httpx.post(url, headers=headers, json=payload, timeout=15.0)
            if resp.status_code == 200:
                data = resp.json()
                choices = data.get("choices") or []
                if choices:
                    return choices[0].get("message", {}).get("content")
    except Exception:
        return None
    return None


@router.get("/status")
def ai_status():
    settings = get_settings()
    configured = bool(settings.AI_API_KEY and settings.AI_PROVIDER)
    return {
        "external_ai_configured": configured,
        "provider": settings.AI_PROVIDER if configured else "built-in-assistant",
        "note": (
            f"Connected to {settings.AI_PROVIDER}."
            if configured
            else "Running with built-in static analysis & editorial assistant. Set AI_PROVIDER and AI_API_KEY in backend/.env to enable live LLM responses."
        ),
    }


@router.post("/hint")
def get_hint(
    data: HintRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    p = db.query(Problem).filter(Problem.id == data.problem_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")

    if p.hints:
        try:
            hints = json.loads(p.hints)
            if isinstance(hints, list) and len(hints) > 0:
                idx = max(0, min(data.hint_level - 1, len(hints) - 1))
                return {
                    "hint": hints[idx],
                    "hint_level": idx + 1,
                    "total_hints": len(hints),
                    "source": "editorial",
                }
        except Exception:
            return {"hint": p.hints, "hint_level": 1, "total_hints": 1, "source": "editorial"}

    ai_reply = _call_external_llm(
        "You are a coding tutor. Give ONE concise hint for the problem without revealing the complete solution or full code.",
        f"Problem: {p.title}\nDifficulty: {p.difficulty}\nDescription: {p.description}\nHint level: {data.hint_level}",
    )
    if ai_reply:
        return {"hint": ai_reply, "hint_level": data.hint_level, "total_hints": 3, "source": "ai"}

    return {
        "hint": f"Break '{p.title}' into input parsing, core algorithm, and output formatting. Check edge cases like empty input, single element, or duplicate values.",
        "hint_level": 1,
        "total_hints": 1,
        "source": "built-in",
    }


@router.post("/explain")
def get_explanation(
    data: ExplainRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    p = db.query(Problem).filter(Problem.id == data.problem_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")

    if p.editorial:
        return {"explanation": p.editorial, "source": "editorial"}

    ai_reply = _call_external_llm(
        "You are a coding tutor. Explain the approach, intuition, and time/space complexity clearly without dumping a full solution unless needed.",
        f"Problem: {p.title}\nDescription: {p.description}\nConstraints: {p.constraints}",
    )
    if ai_reply:
        return {"explanation": ai_reply, "source": "ai"}

    return {
        "explanation": f"Read the problem statement for '{p.title}' carefully, trace the sample examples by hand, and verify your time and space complexity against the constraints.",
        "source": "built-in",
    }


@router.post("/review")
def code_review(data: ReviewRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    code = data.code or ""
    if len(code.strip()) < 5:
        return {"review": "Code seems too short to analyze. Write a solution attempt first.", "source": "built-in"}

    problem_context = ""
    if data.problem_id:
        p = db.query(Problem).filter(Problem.id == data.problem_id).first()
        if p:
            problem_context = f"\nProblem: {p.title} ({p.difficulty})\nDescription: {p.description}"

    ai_reply = _call_external_llm(
        "You are a senior software engineer reviewing student code. Identify bugs, edge cases, readability issues, and time/space complexity. Do not give the full rewritten solution immediately unless asked.",
        f"Language: {data.language}{problem_context}\n\nCode:\n{code}",
    )
    if ai_reply:
        return {"review": ai_reply, "source": "ai"}

    feedback = []
    lines = [ln for ln in code.splitlines() if ln.strip()]
    loop_count = len(re.findall(r"\b(for|while)\b", code))
    nested_loop = bool(re.search(r"(for|while)[^\n]*:\s*\n[ \t]+(?:.*\n[ \t]+)*(for|while)\b", code))

    if data.language == "python" and "sys.stdin" not in code and "input(" not in code:
        feedback.append("- Input Handling: Make sure you read input from STDIN using `input()` or `sys.stdin.read()`.")
    if data.language == "javascript" and "readFileSync" not in code and "readline" not in code:
        feedback.append("- Input Handling: Make sure you read input from STDIN (e.g. `fs.readFileSync(0, 'utf-8')`).")
    if data.language == "java" and "class Main" not in code:
        feedback.append("- Java Class Name: Define `public class Main` so the runner compiles and executes your entry point.")
    if nested_loop:
        feedback.append("- Complexity Warning: Detected nested loops. Verify whether time complexity is O(n^2) and if a hash map, sorting, or two pointers can reduce it to O(n) or O(n log n).")
    elif loop_count >= 1:
        feedback.append("- Complexity Note: Code contains loop(s). Double-check loop termination conditions and off-by-one indices.")
    if "TODO" in code or "pass" in code:
        feedback.append("- Incomplete Logic: Found placeholder `pass` or `TODO` statements.")
    if "except:" in code or "catch (" in code:
        feedback.append("- Error Handling: Avoid swallowing exceptions silently while debugging.")

    summary = f"Analyzed {len(lines)} non-empty line(s) of {data.language}.\n"
    if feedback:
        summary += "\n".join(feedback)
    else:
        summary += "Structure looks clean! Test against edge cases (empty input, minimum/maximum values, duplicates, negative numbers)."

    return {"review": summary, "source": "built-in"}


@router.post("/chat")
def ai_chat(data: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    msg = (data.message or "").strip()
    if not msg:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    prob = None
    if data.problem_id:
        prob = db.query(Problem).filter(Problem.id == data.problem_id).first()

    context = ""
    if prob:
        context += f"\nCurrent Problem: {prob.title} ({prob.difficulty})\nDescription: {prob.description}\nConstraints: {prob.constraints or 'N/A'}"
    if data.code:
        context += f"\nStudent Code ({data.language or 'unknown'}):\n{data.code[:2000]}"

    ai_reply = _call_external_llm(
        "You are the Coding Engineers AI Mentor. Help students understand algorithms, debug errors, explain code line by line, and analyze time/space complexity. Give hints rather than immediately revealing full solutions unless the user explicitly asks.",
        f"{context}\n\nStudent Question: {msg}",
    )
    if ai_reply:
        return {"reply": ai_reply, "source": "ai"}

    lower = msg.lower()
    if "complexity" in lower or "big o" in lower:
        reply = (
            "To analyze Time & Space Complexity:\n"
            "1. Count nested loops over input size n: single loop is O(n), nested loops are O(n^2), halving search space is O(log n).\n"
            "2. Check sorting: typically O(n log n).\n"
            "3. Count extra data structures: hash maps/sets/DP arrays usually add O(n) space.\n"
            "Tip: For n <= 10^5, aim for O(n) or O(n log n)."
        )
    elif "hint" in lower and prob and prob.hints:
        try:
            hints = json.loads(prob.hints)
            reply = f"Hint for {prob.title}: {hints[0]}"
        except Exception:
            reply = f"Hint for {prob.title}: {prob.hints}"
    elif ("explain" in lower or "approach" in lower) and prob and prob.editorial:
        reply = f"Approach for {prob.title}:\n{prob.editorial}"
    elif "error" in lower or "debug" in lower or "wrong answer" in lower:
        reply = (
            "Debugging checklist:\n"
            "1. Verify your output format exactly matches the expected output (spaces, newlines, case).\n"
            "2. Check off-by-one errors in loops and array indices.\n"
            "3. Test edge cases: empty input, single element, negative numbers, duplicates, zero.\n"
            "4. Remove any extra debug print statements."
        )
    else:
        reply = (
            "I'm running in built-in mentor mode (set AI_PROVIDER & AI_API_KEY in backend/.env for live LLM replies).\n\n"
            "You can ask me for:\n"
            "• A **hint** for the current problem\n"
            "• To **explain** the problem approach\n"
            "• How to calculate **time/space complexity**\n"
            "• A **debugging** checklist for Wrong Answer / Runtime Error\n"
            "• Or use the **Review Code** button for automated static analysis."
        )

    return {"reply": reply, "source": "built-in"}
