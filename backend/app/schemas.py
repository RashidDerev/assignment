from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime
from .enums import Status

class TaskCreate(BaseModel):
    title: str = Field(..., max_length=200)
    description: Optional[str] = None
    status: Status = Status.pending

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    status: Optional[Status] = None

class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: Status
    created_at: datetime

    class Config:
        from_attributes = True
