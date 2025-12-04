"""
Code execution API routes.
"""
from fastapi import APIRouter, HTTPException, status
from app.schemas.execution import ExecutionRequest, ExecutionResponse
from app.services.execution_service import run_and_trace

router = APIRouter()


@router.post("/", response_model=ExecutionResponse)
async def execute_code(request: ExecutionRequest):
    """
    Execute Python code and return execution trace.
    
    This endpoint runs the provided code and returns a detailed trace
    of the execution including variable states, call stack, and loop iterations.
    """
    try:
        result = run_and_trace(request.code)
        
        return ExecutionResponse(
            frames=result["frames"],
            success=result["success"],
            error=result.get("error")
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Execution error: {str(e)}"
        )
