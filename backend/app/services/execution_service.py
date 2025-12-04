"""
Enhanced code execution service with smart tracing and action detection.
"""
import sys
import json
import re
from io import StringIO
from typing import List, Dict, Any, Optional


# Variables to ignore in tracing
IGNORE_KEYS = {
    "__builtins__", "__doc__", "__loader__", "__package__", "__spec__",
    "__name__", "__cached__", "__file__", "__annotations__"
}

# Variable name patterns for detection
ARRAY_PATTERNS = ['arr', 'array', 'nums', 'list', 'data', 'elements']
POINTER_PATTERNS = ['left', 'right', 'i', 'j', 'k', 'start', 'end', 'mid', 'ptr', 'index']
TREE_PATTERNS = ['root', 'node', 'tree', 'head']
GRAPH_PATTERNS = ['graph', 'adj', 'edges', 'vertices']


def clean_locals(locals_dict: dict) -> dict:
    """
    Filter out Python internals and builtins from local variables.
    Only keep user-defined algorithm variables.
    """
    cleaned = {}
    for k, v in locals_dict.items():
        # Skip private/internal names
        if k.startswith('_'):
            continue
        # Skip ignored keys
        if k in IGNORE_KEYS:
            continue
        # Skip functions and modules
        if callable(v) and not isinstance(v, type):
            continue
        
        cleaned[k] = v
    return cleaned


def detect_variable_type(name: str, value: Any) -> str:
    """
    Detect what type of variable this is for visualization.
    Returns: 'array', 'pointer', 'tree', 'graph', 'value', 'object'
    """
    name_lower = name.lower()
    
    # Check by name patterns first
    if any(pattern in name_lower for pattern in ARRAY_PATTERNS):
        if isinstance(value, (list, tuple)):
            return 'array'
    
    if any(pattern in name_lower for pattern in POINTER_PATTERNS):
        if isinstance(value, int):
            return 'pointer'
    
    if any(pattern in name_lower for pattern in TREE_PATTERNS):
        return 'tree'
    
    if any(pattern in name_lower for pattern in GRAPH_PATTERNS):
        return 'graph'
    
    # Check by type
    if isinstance(value, (list, tuple)):
        return 'array'
    elif isinstance(value, str) and len(value) > 1:  # Treat strings > 1 char as visualizable
        return 'string'
    elif isinstance(value, int):
        return 'value'
    elif isinstance(value, (str, float, bool)):
        return 'value'
    elif isinstance(value, dict):
        return 'object'
    else:
        return 'object'


def serialize_value(value: Any) -> Any:
    """
    Serialize Python values to JSON-compatible format.
    """
    if isinstance(value, (list, tuple)):
        return [serialize_value(v) for v in value]
    elif isinstance(value, dict):
        return {k: serialize_value(v) for k, v in value.items()}
    elif isinstance(value, (int, float, str, bool, type(None))):
        return value
    else:
        # For objects, try to get useful representation
        if hasattr(value, '__dict__'):
            return {k: serialize_value(v) for k, v in value.__dict__.items() if not k.startswith('_')}
        return str(value)


def detect_operation(prev_frame: Optional[Dict], curr_frame: Dict, code_line: str) -> List[Dict[str, Any]]:
    """
    Detect what operation happened between frames by comparing variables.
    Returns list of action objects.
    """
    actions = []
    
    if not prev_frame:
        return actions
    
    prev_vars = prev_frame.get('local_vars', {})
    curr_vars = curr_frame.get('local_vars', {})
    
    # Detect array swaps
    swap_pattern = r'(\w+)\[(\w+)\]\s*,\s*\1\[(\w+)\]\s*=\s*\1\[(\w+)\]\s*,\s*\1\[(\w+)\]'
    if re.search(swap_pattern, code_line):
        match = re.search(swap_pattern, code_line)
        if match:
            arr_name = match.group(1)
            actions.append({
                'type': 'swap',
                'variable': arr_name,
                'details': 'Array element swap detected'
            })
    
    # Detect variable changes
    for var_name in curr_vars:
        if var_name in prev_vars:
            prev_val = prev_vars[var_name]
            curr_val = curr_vars[var_name]
            
            if prev_val != curr_val:
                var_type = curr_frame['variable_types'].get(var_name, 'value')
                
                if var_type == 'pointer':
                    # Pointer movement
                    try:
                        prev_int = int(prev_val) if isinstance(prev_val, (int, str)) else 0
                        curr_int = int(curr_val) if isinstance(curr_val, (int, str)) else 0
                        actions.append({
                            'type': 'pointer_move',
                            'variable': var_name,
                            'from': prev_int,
                            'to': curr_int,
                            'direction': 'right' if curr_int > prev_int else 'left'
                        })
                    except:
                        pass
                
                elif var_type == 'array':
                    # Array modification
                    actions.append({
                        'type': 'array_change',
                        'variable': var_name,
                        'from': prev_val,
                        'to': curr_val
                    })
                
                else:
                    # General value change
                    actions.append({
                        'type': 'value_change',
                        'variable': var_name,
                        'from': prev_val,
                        'to': curr_val
                    })
    
    # Detect comparisons in code
    if 'if' in code_line and any(op in code_line for op in ['>', '<', '==', '!=', '>=', '<=']):
        # Extract variables being compared
        comp_pattern = r'(\w+)\[(\w+)\]\s*([><=!]+)\s*(\w+)\[(\w+)\]'
        match = re.search(comp_pattern, code_line)
        if match:
            actions.append({
                'type': 'comparison',
                'details': f'Comparing elements',
                'code': code_line.strip()
            })
    
    return actions


class ExecutionTracer:
    """Enhanced execution tracer with smart action detection."""
    
    def __init__(self, code: str):
        self.frames = []
        self.call_stack = []
        self.loop_iterations = {}
        self.code_lines = code.splitlines()
        self.prev_frame = None

    def trace_dispatcher(self, frame, event, arg):
        """Main trace dispatcher."""
        if event == 'line':
            self.trace_line(frame)
        elif event == 'call':
            self.trace_call(frame)
        elif event == 'return':
            self.trace_return(frame)
        elif event == 'exception':
            self.trace_exception(frame, arg)
        return self.trace_dispatcher

    def trace_line(self, frame):
        """Trace line execution with action detection."""
        line_no = frame.f_lineno
        code_line = ""
        
        if line_no <= len(self.code_lines):
            code_line = self.code_lines[line_no - 1]
            
            # Track loop iterations
            if code_line.strip().startswith('for ') or code_line.strip().startswith('while '):
                if line_no not in self.loop_iterations:
                    self.loop_iterations[line_no] = 0
                self.loop_iterations[line_no] += 1
        
        frame_data = self.capture_frame(frame, 'line', code_line)
        self.frames.append(frame_data)
        self.prev_frame = frame_data

    def trace_call(self, frame):
        """Trace function call."""
        func_name = frame.f_code.co_name
        self.call_stack.append(func_name)
        frame_data = self.capture_frame(frame, 'call', '')
        self.frames.append(frame_data)

    def trace_return(self, frame):
        """Trace function return."""
        if self.call_stack:
            self.call_stack.pop()
        frame_data = self.capture_frame(frame, 'return', '')
        self.frames.append(frame_data)

    def trace_exception(self, frame, arg):
        """Trace exception."""
        exc_type, exc_value, exc_traceback = arg
        exc_info = {
            'type': exc_type.__name__,
            'message': str(exc_value)
        }
        frame_data = self.capture_frame(frame, 'exception', '', exception_info=exc_info)
        self.frames.append(frame_data)

    def capture_frame(self, frame, event, code_line, exception_info=None):
        """Capture execution frame with smart variable detection."""
        # Clean local variables (remove builtins)
        raw_locals = frame.f_locals
        cleaned_locals = clean_locals(raw_locals)
        
        # Detect variable types
        variable_types = {}
        serialized_vars = {}
        
        for var_name, var_value in cleaned_locals.items():
            var_type = detect_variable_type(var_name, var_value)
            variable_types[var_name] = var_type
            serialized_vars[var_name] = serialize_value(var_value)
        
        # Detect operations/actions
        actions = detect_operation(self.prev_frame, {
            'local_vars': serialized_vars,
            'variable_types': variable_types
        }, code_line)
        
        frame_data = {
            'line_number': frame.f_lineno,
            'event': event,
            'code_line': code_line.strip(),
            'local_vars': serialized_vars,
            'variable_types': variable_types,
            'call_stack': list(self.call_stack),
            'loop_iterations': {str(k): v for k, v in self.loop_iterations.items()},  # Convert keys to strings
            'actions': actions  # NEW: Action metadata for animations
        }
        
        if exception_info:
            frame_data['exception'] = exception_info
        
        return frame_data


def run_and_trace(code: str) -> Dict[str, Any]:
    """
    Run Python code and trace its execution with smart action detection.
    
    Args:
        code: Python code to execute
        
    Returns:
        Dictionary with frames and execution status
    """
    tracer = ExecutionTracer(code)
    
    # Capture stdout
    old_stdout = sys.stdout
    sys.stdout = StringIO()
    
    # Start tracing
    sys.settrace(tracer.trace_dispatcher)
    
    success = True
    error = None
    
    try:
        # Execute the code
        exec(code, {})
    except Exception as e:
        success = False
        error = f"{type(e).__name__}: {str(e)}"
    finally:
        # Stop tracing
        sys.settrace(None)
        
        # Restore stdout
        output = sys.stdout.getvalue()
        sys.stdout = old_stdout
    
    return {
        "frames": tracer.frames,
        "success": success,
        "error": error,
        "output": output
    }
