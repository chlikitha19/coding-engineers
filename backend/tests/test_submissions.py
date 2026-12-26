def test_run_code(client, auth_headers):
    res = client.post("/api/submissions/run", headers=auth_headers, json={
        "problem_id": 1,
        "language": "python",
        "code": "print('hello')",
        "test_input": ""
    })
    assert res.status_code == 200
    assert "hello" in res.json()["output"]

def test_submit_code_accepted(client, auth_headers):
    pass

def test_submit_code_wrong_answer(client, auth_headers):
    pass

def test_list_submissions(client, auth_headers):
    res = client.get("/api/submissions/", headers=auth_headers)
    assert res.status_code == 200
    assert "submissions" in res.json()
