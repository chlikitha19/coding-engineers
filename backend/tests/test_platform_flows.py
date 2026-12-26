from app.models.problem import Topic, Problem, TestCase
from app.models.badge import Badge


def _ensure_problem(test_db):
    topic = test_db.query(Topic).filter(Topic.slug == "arrays").first()
    if not topic:
        topic = Topic(name="Arrays", slug="arrays", description="Arrays topic", display_order=1)
        test_db.add(topic)
        test_db.commit()
        test_db.refresh(topic)

    prob = test_db.query(Problem).filter(Problem.slug == "sum-two-numbers").first()
    if not prob:
        prob = Problem(
            title="Sum Two Numbers",
            slug="sum-two-numbers",
            difficulty="Easy",
            score=10,
            topic_id=topic.id,
            description="Read two integers and print their sum.",
            hints='["Split the input and add the two ints."]',
            editorial="Use map(int, input().split()) and print the sum.",
        )
        test_db.add(prob)
        test_db.commit()
        test_db.refresh(prob)
        test_db.add_all([
            TestCase(problem_id=prob.id, input="2 3", expected_output="5", is_sample=True, display_order=0),
            TestCase(problem_id=prob.id, input="10 20", expected_output="30", is_sample=False, display_order=1),
        ])
        test_db.commit()

    if test_db.query(Badge).count() == 0:
        test_db.add(Badge(name="First Blood", description="First solve", criteria_type="first_problem", criteria_value=1, icon="first"))
        test_db.commit()

    return prob


def test_languages_endpoint(client):
    res = client.get("/api/submissions/languages")
    assert res.status_code == 200
    langs = {l["id"]: l["available"] for l in res.json()["languages"]}
    assert langs.get("python") is True


def test_full_submission_progress_and_hidden_case_masking(client, auth_headers, test_db):
    prob = _ensure_problem(test_db)

    # Valid Python solution
    res = client.post("/api/submissions/submit", headers=auth_headers, json={
        "problem_id": prob.id,
        "language": "python",
        "code": "a, b = map(int, input().split())\nprint(a + b)",
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "Accepted"
    assert data["score"] == 10
    assert data["test_cases_passed"] == 2
    assert data["total_test_cases"] == 2
    # Hidden test case must NOT leak raw input/expected output
    hidden = [tc for tc in data["test_results"] if not tc["is_sample"]]
    assert len(hidden) == 1
    assert hidden[0]["input"] == "[Hidden Test Case]"
    assert hidden[0]["expected_output"] == "[Hidden]"

    # Wrong answer
    res_bad = client.post("/api/submissions/submit", headers=auth_headers, json={
        "problem_id": prob.id,
        "language": "python",
        "code": "print(999)",
    })
    assert res_bad.status_code == 200
    assert res_bad.json()["status"] == "Wrong Answer"

    # Runtime error
    res_err = client.post("/api/submissions/submit", headers=auth_headers, json={
        "problem_id": prob.id,
        "language": "python",
        "code": "raise ValueError('boom')",
    })
    assert res_err.status_code == 200
    assert res_err.json()["status"] == "Runtime Error"

    # Empty code rejected
    res_empty = client.post("/api/submissions/submit", headers=auth_headers, json={
        "problem_id": prob.id,
        "language": "python",
        "code": "   ",
    })
    assert res_empty.status_code == 400

    # Dashboard reflects real data
    dash = client.get("/api/users/dashboard", headers=auth_headers)
    assert dash.status_code == 200
    d = dash.json()
    assert d["total_solved"] >= 1
    assert d["total_score"] >= 10
    assert d["total_submissions"] >= 3
    assert 0 <= d["acceptance_rate"] <= 100
    assert len(d["recent_submissions"]) >= 1
    assert len(d["topic_progress"]) >= 1


def test_bookmarks_and_filtering(client, auth_headers, test_db):
    prob = _ensure_problem(test_db)

    # Non-existent problem returns 404
    assert client.post("/api/bookmarks/999999", headers=auth_headers).status_code == 404

    add = client.post(f"/api/bookmarks/{prob.id}", headers=auth_headers)
    assert add.status_code == 200

    bm_list = client.get("/api/bookmarks/", headers=auth_headers)
    assert bm_list.status_code == 200
    assert any(item["id"] == prob.id for item in bm_list.json())

    # Filter problems by bookmarked
    filtered = client.get("/api/problems/?status=bookmarked", headers=auth_headers)
    assert filtered.status_code == 200
    assert any(p["id"] == prob.id for p in filtered.json()["problems"])

    rem = client.delete(f"/api/bookmarks/{prob.id}", headers=auth_headers)
    assert rem.status_code == 200


def test_daily_leaderboard_study_plans_and_ai(client, auth_headers, test_db):
    prob = _ensure_problem(test_db)

    daily = client.get("/api/daily/", headers=auth_headers)
    assert daily.status_code == 200
    assert "score" in daily.json()
    assert "topic_name" in daily.json()

    for period in ("all", "weekly", "monthly"):
        lb = client.get(f"/api/leaderboard/?period={period}")
        assert lb.status_code == 200
        assert lb.json()["period"] == period

    # Study plan generate & toggle
    plan_res = client.post("/api/study-plans/generate", headers=auth_headers, json={"weeks": 2})
    assert plan_res.status_code == 200
    plan = plan_res.json()
    assert len(plan["tasks"]) == 14
    task_id = plan["tasks"][0]["id"]

    t1 = client.put(f"/api/study-plans/{plan['id']}/tasks/{task_id}/complete", headers=auth_headers)
    assert t1.status_code == 200
    assert t1.json()["is_completed"] is True

    t2 = client.put(f"/api/study-plans/{plan['id']}/tasks/{task_id}/complete", headers=auth_headers)
    assert t2.status_code == 200
    assert t2.json()["is_completed"] is False

    # AI endpoints
    assert client.get("/api/ai/status").status_code == 200
    assert client.post("/api/ai/hint", headers=auth_headers, json={"problem_id": prob.id, "hint_level": 1}).status_code == 200
    assert client.post("/api/ai/explain", headers=auth_headers, json={"problem_id": prob.id}).status_code == 200
    assert client.post("/api/ai/review", headers=auth_headers, json={"code": "print(1)", "language": "python", "problem_id": prob.id}).status_code == 200
    assert client.post("/api/ai/chat", headers=auth_headers, json={"message": "Explain time complexity", "problem_id": prob.id}).status_code == 200


def test_study_plan_crud_and_persistence(client, auth_headers):
    create = client.post("/api/study-plans/generate", headers=auth_headers, json={
        "title": "My Placement Plan",
        "goal": "Placement & Campus Prep",
        "difficulty_preference": "Beginner",
        "weeks": 2,
        "daily_minutes": 45,
    })
    assert create.status_code == 200
    plan = create.json()
    assert plan["title"] == "My Placement Plan"
    assert len(plan["tasks"]) == 14

    # Edit title
    upd = client.put(f"/api/study-plans/{plan['id']}", headers=auth_headers, json={"title": "Updated Plan Title"})
    assert upd.status_code == 200
    assert upd.json()["title"] == "Updated Plan Title"

    # List confirms persistence
    listed = client.get("/api/study-plans/", headers=auth_headers)
    assert listed.status_code == 200
    assert any(p["id"] == plan["id"] and p["title"] == "Updated Plan Title" for p in listed.json())

    # Delete
    deleted = client.delete(f"/api/study-plans/{plan['id']}", headers=auth_headers)
    assert deleted.status_code == 200
    assert client.get(f"/api/study-plans/{plan['id']}", headers=auth_headers).status_code == 404


def test_admin_problem_lifecycle_and_leaderboard_dedup(client, auth_headers, admin_headers, test_db):
    topic = _ensure_problem(test_db)  # ensures Arrays topic exists

    # Ordinary user must be blocked from admin APIs
    assert client.get("/api/admin/problems", headers=auth_headers).status_code == 403
    assert client.post("/api/admin/problems", headers=auth_headers, json={}).status_code == 403

    # Admin creates a new problem
    create = client.post("/api/admin/problems", headers=admin_headers, json={
        "title": "Double Number",
        "slug": "double-number",
        "topic_id": topic.topic_id,
        "difficulty": "Easy",
        "score": 10,
        "description": "Read integer n and print 2*n.",
        "editorial": "Multiply by 2.",
    })
    assert create.status_code == 200
    pid = create.json()["id"]

    # Admin adds sample and hidden test cases
    assert client.post(f"/api/admin/problems/{pid}/test-cases", headers=admin_headers, json={
        "input": "5", "expected_output": "10", "is_sample": True, "display_order": 0
    }).status_code == 200
    assert client.post(f"/api/admin/problems/{pid}/test-cases", headers=admin_headers, json={
        "input": "12", "expected_output": "24", "is_sample": False, "display_order": 1
    }).status_code == 200

    # Admin updates problem
    assert client.put(f"/api/admin/problems/{pid}", headers=admin_headers, json={"score": 15}).status_code == 200

    # Confirm it appears in public list
    pub = client.get("/api/problems/?search=Double%20Number")
    assert pub.status_code == 200
    assert any(p["slug"] == "double-number" for p in pub.json()["problems"])

    # User solves it twice — leaderboard score must NOT double-count
    code = "print(int(input().strip()) * 2)"
    s1 = client.post("/api/submissions/submit", headers=auth_headers, json={"problem_id": pid, "language": "python", "code": code})
    assert s1.status_code == 200 and s1.json()["status"] == "Accepted"
    lb1 = client.get("/api/leaderboard/?period=all").json()["entries"]
    score_after_1 = next(e["total_score"] for e in lb1 if e["username"] == "testuser")

    s2 = client.post("/api/submissions/submit", headers=auth_headers, json={"problem_id": pid, "language": "python", "code": code})
    assert s2.status_code == 200 and s2.json()["status"] == "Accepted"
    lb2 = client.get("/api/leaderboard/?period=all").json()["entries"]
    score_after_2 = next(e["total_score"] for e in lb2 if e["username"] == "testuser")
    assert score_after_2 == score_after_1

    # Admin unpublishes problem
    assert client.delete(f"/api/admin/problems/{pid}", headers=admin_headers).status_code == 200
    assert client.get("/api/problems/double-number").status_code == 404
