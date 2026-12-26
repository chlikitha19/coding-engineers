from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class RunCode(BaseModel):
    problem_id: int
    language: str
    code: str
    test_input: Optional[str] = None

class SubmitCode(BaseModel):
    problem_id: int
    language: str
    code: str

class RunResult(BaseModel):
    output: str
    error: Optional[str] = None
    runtime_ms: int

class TestCaseResult(BaseModel):
    input: str
    expected_output: str
    actual_output: str
    passed: bool
    is_sample: bool = True

class SubmissionResult(BaseModel):
    id: int
    status: str
    runtime_ms: Optional[int] = None
    memory_kb: Optional[int] = None
    score: int
    test_cases_passed: int
    total_test_cases: int
    test_results: Optional[List[TestCaseResult]] = None
    error_message: Optional[str] = None

class SubmissionResponse(BaseModel):
    id: int
    user_id: int
    problem_id: int
    language: str
    code: str
    status: str
    runtime_ms: Optional[int] = None
    memory_kb: Optional[int] = None
    score: int
    test_cases_passed: int
    total_test_cases: int
    error_message: Optional[str] = None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class SubmissionListResponse(BaseModel):
    submissions: List[SubmissionResponse]
    total: int
