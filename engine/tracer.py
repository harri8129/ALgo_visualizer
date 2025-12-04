import sys
import json
import inspect

class ExecutionTracer:
    def __init__(self, code):
        self.frames = []
        self.call_stack = []
        self.loop_iterations = {}
        self.code_lines = code.splitlines()

    def trace_dispatcher(self, frame, event, arg):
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
        line_no = frame.f_lineno
        line = self.code_lines[line_no - 1].strip()

        if line.startswith('for ') or line.startswith('while '):
            if line_no not in self.loop_iterations:
                self.loop_iterations[line_no] = 0
            self.loop_iterations[line_no] += 1

        frame_data = self.capture_frame(frame, 'line')
        self.frames.append(frame_data)

    def trace_call(self, frame):
        func_name = frame.f_code.co_name
        self.call_stack.append(func_name)
        frame_data = self.capture_frame(frame, 'call')
        self.frames.append(frame_data)

    def trace_return(self, frame):
        self.call_stack.pop()
        frame_data = self.capture_frame(frame, 'return')
        self.frames.append(frame_data)

    def trace_exception(self, frame, arg):
        exc_type, exc_value, exc_traceback = arg
        exc_info = {
            'type': exc_type.__name__,
            'message': str(exc_value)
        }
        frame_data = self.capture_frame(frame, 'exception', exception_info=exc_info)
        self.frames.append(frame_data)

    def capture_frame(self, frame, event, exception_info=None):
        local_vars = {k: repr(v) for k, v in frame.f_locals.items()}
        global_vars = {k: repr(v) for k, v in frame.f_globals.items() if not k.startswith('__')}

        frame_data = {
            'line_number': frame.f_lineno,
            'event': event,
            'local_vars': local_vars,
            'globals': global_vars,
            'call_stack': list(self.call_stack),
            'loop_iterations': dict(self.loop_iterations)
        }
        if exception_info:
            frame_data['exception'] = exception_info
        return frame_data
