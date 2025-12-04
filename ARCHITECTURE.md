# 🏗️ System Architecture & Codebase Walkthrough

This document explains how the Algorithm Visualizer works under the hood, covering the full stack from the React frontend to the Python backend.

## 🔄 High-Level Data Flow

1.  **User Input**: User writes Python code in the Monaco Editor (Frontend).
2.  **Request**: Frontend sends code to `POST /api/execute` (Backend).
3.  **Execution**: Backend runs code in a sandboxed environment using `sys.settrace`.
4.  **Tracing**: The **Tracer** captures every line execution, variable state, and detects data structures.
5.  **Response**: Backend returns a list of **Execution Frames** (snapshots of state).
6.  **Visualization**: Frontend plays back these frames, updating the UI and animations.

```mermaid
sequenceDiagram
    participant User
    participant Frontend (React)
    participant Backend (FastAPI)
    participant Tracer (Python)

    User->>Frontend: Writes Code & Clicks Run
    Frontend->>Backend: POST /api/execute { code }
    Backend->>Tracer: run_and_trace(code)
    loop Every Line of Code
        Tracer->>Tracer: Capture Frame (Vars, Line #)
        Tracer->>Tracer: Detect Types (Array, Tree, Graph)
        Tracer->>Tracer: Detect Actions (Swap, Compare)
    end
    Tracer->>Backend: Return List[Frames]
    Backend->>Frontend: JSON Response
    Frontend->>User: Plays Animation
```

---

## 🐍 Backend Deep Dive (`/backend`)

The backend is built with **FastAPI**. Its main job is to execute user code safely and return structured trace data.

### Key Files

*   **`app/main.py`**: The entry point. Sets up CORS and includes routers.
*   **`app/api/execute.py`**: The endpoint that receives code. It calls the `execution_service`.
*   **`app/services/execution_service.py`** (👑 **The Core**):
    *   Contains the `ExecutionTracer` class.
    *   Uses `sys.settrace` to hook into Python's execution.
    *   **`trace_line`**: Called before every line. Captures local variables.
    *   **`capture_frame`**: Cleans variables (removes builtins), detects types (is this an array? a tree?), and detects actions (did a swap happen?).
    *   **`detect_variable_type`**: Heuristics to decide if a variable is an Array, Tree, Graph, or String.
    *   **`detect_operation`**: Compares previous and current frame to find changes (swaps, pointer moves).

### Data Models (`app/schemas/execution.py`)

*   **`ExecutionFrame`**: The schema for a single step.
    *   `line_number`: Current line.
    *   `code_line`: The actual text of the line.
    *   `local_vars`: Dictionary of variable values.
    *   `variable_types`: Metadata (e.g., `{'arr': 'array', 'root': 'tree'}`).
    *   `actions`: List of events (e.g., `[{'type': 'swap', 'indices': [0, 1]}]`).

---

## ⚛️ Frontend Deep Dive (`/frontend`)

The frontend is a **React** application using **Vite**. It manages the state of the visualization and renders the appropriate components.

### Key Components

*   **`src/App.jsx`**: The main layout.
    *   Holds the `MonacoEditor` (left pane) and `Visualizer` (right pane).
    *   Orchestrates the playback loop (current frame index).
*   **`src/store/visualizerStore.js`**:
    *   **Zustand** store that holds the `frames` array and `currentFrame` index.
    *   Actions: `setFrames`, `nextFrame`, `prevFrame`, `play`, `pause`.
*   **`src/components/visualizations/`**:
    *   **`ArrayVisualizer.jsx`**: Renders arrays as bars/boxes. Handles sorting animations.
    *   **`TreeVisualizer.jsx`**: Uses **D3.js** to calculate a hierarchical tree layout, then renders with **Framer Motion** for pop-in animations.
    *   **`GraphVisualizer.jsx`**: Uses **D3 Force Simulation** to layout nodes and edges physically.
    *   **`CodeHighlighter.jsx`**: Shows the code and highlights the current line.

### The "Magic" of Auto-Detection

In `App.jsx`, we decide what to render based on the `variable_types` in the current frame:

```jsx
// Simplified logic
{frame.variable_types['arr'] === 'array' && <ArrayVisualizer ... />}
{frame.variable_types['root'] === 'tree' && <TreeVisualizer ... />}
{frame.variable_types['graph'] === 'graph' && <GraphVisualizer ... />}
```

This means you don't need to tell the app "I'm drawing a tree". It just knows.

---

## 📂 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/            # API Routes (execute, auth)
│   │   ├── services/       # Business Logic (Tracer is here!)
│   │   ├── schemas/        # Pydantic Models (Data shapes)
│   │   └── main.py         # App Entry
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios clients
│   │   ├── components/     # UI Components
│   │   │   └── visualizations/ # The cool visualizers
│   │   ├── hooks/          # Custom hooks (useAnimation, useKeyboard)
│   │   ├── store/          # State management (Zustand)
│   │   └── App.jsx         # Main View
│   └── package.json
└── docker-compose.yml      # Deployment config
```
