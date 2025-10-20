from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_create_task():
    payload = {"title": "Test task", "description": "hello", "status": "pending"}
    resp = client.post("/tasks", json=payload)
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "Test task"
    assert data["status"] == "pending"
    assert "id" in data

def test_list_tasks_with_filter():
    client.post("/tasks", json={"title": "Done task", "status": "done"})
    resp = client.get("/tasks", params={"status": "done"})
    assert resp.status_code == 200
    items = resp.json()
    assert isinstance(items, list)
    assert all(item["status"] == "done" for item in items)
