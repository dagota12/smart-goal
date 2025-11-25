from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class SubTaskBase(BaseModel):
    description: str
    complexity_score: int

class SubTaskCreate(SubTaskBase):
    pass

class SubTask(SubTaskBase):
    id: int
    goal_id: int
    parent_id: Optional[int] = None
    completed: bool = False
    children: List['SubTask'] = []

    model_config = ConfigDict(from_attributes=True)

class GoalBase(BaseModel):
    title: str

class GoalCreate(GoalBase):
    pass

class Goal(GoalBase):
    id: int
    created_at: datetime
    subtasks: List[SubTask] = []

    model_config = ConfigDict(from_attributes=True)
