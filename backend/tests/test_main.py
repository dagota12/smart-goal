from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from ..database import Base, get_db
from ..main import app
import pytest
from unittest.mock import patch

# Use file-based SQLite for testing to debug
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture
def mock_ai_service():
    with patch("backend.ai_service.break_down_goal") as mock:
        yield mock

def test_create_goal(mock_ai_service):
    mock_ai_service.return_value = [
        {"description": "Step 1", "complexity_score": 5},
        {"description": "Step 2", "complexity_score": 3}
    ]
    
    response = client.post(
        "/goals",
        json={"title": "Test Goal"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Test Goal"
    assert len(data["subtasks"]) == 2
    assert data["subtasks"][0]["description"] == "Step 1"

def test_read_goal(mock_ai_service):
    # Create a goal first
    mock_ai_service.return_value = []
    create_response = client.post("/goals", json={"title": "Read Me"})
    goal_id = create_response.json()["id"]

    response = client.get(f"/goals/{goal_id}")
    assert response.status_code == 200
    assert response.json()["title"] == "Read Me"
