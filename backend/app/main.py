from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import init_db, get_db, SessionLocal
from .config import get_settings
from .routers import auth, problems, topics, submissions, users, bookmarks, daily, study_plans, leaderboard, badges, admin, ai

settings = get_settings()

app = FastAPI(title="Coding Engineers API")

origins = settings.CORS_ORIGINS.split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(problems.router)
app.include_router(topics.router)
app.include_router(submissions.router)
app.include_router(users.router)
app.include_router(bookmarks.router)
app.include_router(daily.router)
app.include_router(study_plans.router)
app.include_router(leaderboard.router)
app.include_router(badges.router)
app.include_router(admin.router)
app.include_router(ai.router)

@app.on_event("startup")
def on_startup():
    init_db()
    try:
        import sys, os
        sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        from seed_data import seed_database
        db = SessionLocal()
        seed_database(db)
        db.close()
    except Exception as e:
        print(f"Error seeding database: {e}")

@app.get("/")
def health_check():
    return {"status": "ok", "name": "Coding Engineers API"}
