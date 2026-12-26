from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class ProblemBase(BaseModel):
    title: str
    slug: str
    description: str
    difficulty: str
    score: int
    constraints: Optional[str] = None
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    examples: Optional[str] = None
    hints: Optional[str] = None
    editorial: Optional[str] = None
    supported_languages: str = 'python,javascript,java,cpp'

class ProblemCreate(ProblemBase):
    topic_id: int
    tags: Optional[List[str]] = None

class ProblemUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    difficulty: Optional[str] = None
    score: Optional[int] = None
    constraints: Optional[str] = None
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    examples: Optional[str] = None
    hints: Optional[str] = None
    editorial: Optional[str] = None
    supported_languages: Optional[str] = None
    topic_id: Optional[int] = None
    is_active: Optional[bool] = None

class ProblemResponse(ProblemBase):
    id: int
    topic_id: Optional[int] = None
    topic_name: Optional[str] = None
    solve_count: int
    attempt_count: int
    is_active: bool
    created_at: datetime
    user_status: Optional[str] = None
    is_bookmarked: Optional[bool] = None
    
    model_config = ConfigDict(from_attributes=True)

class ProblemListResponse(BaseModel):
    problems: List[ProblemResponse]
    total: int
    page: int
    pages: int

class TestCaseCreate(BaseModel):
    input: str
    expected_output: str
    is_sample: bool = False
    display_order: int = 0

class TestCaseResponse(BaseModel):
    id: int
    problem_id: int
    input: str
    expected_output: str
    is_sample: bool
    display_order: int
    
    model_config = ConfigDict(from_attributes=True)

class TopicResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    problem_count: int = 0
    display_order: int
    
    model_config = ConfigDict(from_attributes=True)
