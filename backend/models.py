from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    subtasks = relationship("SubTask", back_populates="goal")

class SubTask(Base):
    __tablename__ = "subtasks"

    id = Column(Integer, primary_key=True, index=True)
    goal_id = Column(Integer, ForeignKey("goals.id"))
    parent_id = Column(Integer, ForeignKey("subtasks.id"), nullable=True)
    description = Column(String)
    complexity_score = Column(Integer)
    completed = Column(Integer, default=0)  # 0 = not completed, 1 = completed

    goal = relationship("Goal", back_populates="subtasks")
    parent = relationship("SubTask", remote_side=[id], back_populates="children")
    children = relationship("SubTask", back_populates="parent", cascade="all, delete-orphan")
