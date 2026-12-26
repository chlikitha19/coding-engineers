from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class BadgeResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    criteria_type: str
    criteria_value: int
    earned: bool = False
    earned_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)
