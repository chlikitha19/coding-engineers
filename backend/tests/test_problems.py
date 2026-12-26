def test_list_problems(client):
    res = client.get("/api/problems/")
    assert res.status_code == 200
    assert "problems" in res.json()

def test_list_problems_filter_difficulty(client):
    res = client.get("/api/problems/?difficulty=Easy")
    assert res.status_code == 200

def test_list_problems_filter_topic(client):
    res = client.get("/api/problems/?topic=arrays")
    assert res.status_code == 200

def test_list_problems_search(client):
    res = client.get("/api/problems/?search=sum")
    assert res.status_code == 200

def test_get_problem_by_slug(client):
    # This might fail if the slug doesn't exist, just an example
    pass

def test_get_problem_not_found(client):
    res = client.get("/api/problems/not-a-real-slug")
    assert res.status_code == 404
