import sys
import json
from tracer import ExecutionTracer

def run_and_trace(code):
    """
    Runs and traces a Python code string, capturing its execution frames.

    Args:
        code (str): The Python code to run.

    Returns:
        str: A JSON string representing the list of execution frames.
    """
    tracer = ExecutionTracer(code)

    # Start tracing
    sys.settrace(tracer.trace_dispatcher)

    try:
        # Execute the user's code
        exec(code, {})
    except Exception as e:
        # The tracer's exception handler will capture the details.
        # This is a fallback.
        print(f"Error during module execution: {e}")
    finally:
        # Stop tracing
        sys.settrace(None)

    return json.dumps(tracer.frames)
