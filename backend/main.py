from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import models, schemas, database, ai_service

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Allow frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/goals", response_model=schemas.Goal)
def create_goal(goal: schemas.GoalCreate, db: Session = Depends(database.get_db)):
    # 1. Create Goal
    db_goal = models.Goal(title=goal.title)
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)

    # 2. Call AI
    try:
        subtasks_data = ai_service.break_down_goal(goal.title)
    except Exception as e:
        # If AI fails, we might want to delete the goal or return an error.
        # For now, let's log it and return the goal without subtasks (or handle as needed)
        print(f"AI Service failed: {e}")
        subtasks_data = []

    # 3. Save Subtasks
    for task in subtasks_data:
        db_subtask = models.SubTask(
            goal_id=db_goal.id,
            description=task["description"],
            complexity_score=task["complexity_score"]
        )
        db.add(db_subtask)
    
    db.commit()
    db.refresh(db_goal)
    return db_goal

@app.get("/goals/{goal_id}", response_model=schemas.Goal)
def read_goal(goal_id: int, db: Session = Depends(database.get_db)):
    db_goal = db.query(models.Goal).filter(models.Goal.id == goal_id).first()
    if db_goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return db_goal
