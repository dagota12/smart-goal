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


def save_subtasks_recursive(db: Session, goal_id: int, subtasks_data: list, parent_id: int = None):
    """Recursively save subtasks and their children"""
    for task in subtasks_data:
        db_subtask = models.SubTask(
            goal_id=goal_id,
            parent_id=parent_id,
            description=task["description"],
            complexity_score=task["complexity_score"]
        )
        db.add(db_subtask)
        db.flush()  # Get the ID for potential children
        
        # Recursively save children if they exist
        if "children" in task and task["children"]:
            save_subtasks_recursive(db, goal_id, task["children"], db_subtask.id)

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

    # 3. Save Subtasks recursively
    save_subtasks_recursive(db, db_goal.id, subtasks_data)
    
    db.commit()
    db.refresh(db_goal)
    return db_goal


@app.get("/goals/{goal_id}", response_model=schemas.Goal)
def read_goal(goal_id: int, db: Session = Depends(database.get_db)):
    db_goal = db.query(models.Goal).filter(models.Goal.id == goal_id).first()
    if db_goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return db_goal

@app.get("/goals", response_model=List[schemas.Goal])
def list_goals(db: Session = Depends(database.get_db)):
    goals = db.query(models.Goal).order_by(models.Goal.created_at.desc()).all()
    return goals

@app.patch("/subtasks/{subtask_id}/complete")
def toggle_subtask_completion(subtask_id: int, db: Session = Depends(database.get_db)):
    db_subtask = db.query(models.SubTask).filter(models.SubTask.id == subtask_id).first()
    if db_subtask is None:
        raise HTTPException(status_code=404, detail="Subtask not found")
    
    # Toggle completion status
    db_subtask.completed = 1 if db_subtask.completed == 0 else 0
    db.commit()
    db.refresh(db_subtask)
    
    return {"id": db_subtask.id, "completed": bool(db_subtask.completed)}
