"""
Execution Pydantic schemas for code execution requests/responses.
"""
from pydantic import BaseModel
from typing import List, Dict, Any, Optional


class ExecutionRequest(BaseModel):
    """Schema for code execution request."""
    code: str
    language: str = "python"


class ExecutionFrame(BaseModel):
    """Schema for a single execution frame."""
    line_number: int
    event: str
    code_line: str = ""  # NEW: The actual code line being executed
    local_vars: Dict[str, Any]
    variable_types: Dict[str, str] = {}  # NEW: Type of each variable (array, pointer, value, etc.)
    call_stack: List[str]
    loop_iterations: Dict[str, int]
    actions: List[Dict[str, Any]] = []  # NEW: Actions detected (swap, compare, move, etc.)
    exception: Optional[Dict[str, str]] = None


class ExecutionResponse(BaseModel):
    """Schema for execution response."""
    frames: List[ExecutionFrame]
    success: bool
    error: Optional[str] = None
