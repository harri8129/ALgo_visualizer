# Algorithm Visualizer

A modern, full-stack algorithm visualization platform that helps you understand complex algorithms through interactive animations and step-by-step execution tracing.

## 🚀 Features

- **Real-time Code Execution** - Execute Python code with detailed execution tracing
- **Visual Data Structures** - See arrays, trees, graphs, and more come to life
- **Step-by-Step Animation** - Control playback speed and step through code
- **Dark/Light Theme** - Beautiful UI with theme switching
- **Algorithm Library** - Pre-built examples of common algorithms
- **LeetCode Support** - Visualize complex LeetCode-style problems

## 📁 Project Structure

```
visualizer/
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── api/      # API routes
│   │   ├── models/   # Database models
│   │   ├── schemas/  # Pydantic schemas
│   │   └── services/ # Business logic
│   └── requirements.txt
├── frontend/         # React frontend
│   ├── src/
│   │   ├── api/      # API client
│   │   ├── components/
│   │   ├── hooks/    # Custom hooks
│   │   ├── store/    # Zustand stores
│   │   └── pages/
│   └── package.json
└── docker-compose.yml
```

## 🏗️ Tech Stack

### Frontend
- **React 19** with **Vite**
- **TailwindCSS** for styling
- **Framer Motion** for smooth animations
- **D3.js** for complex data structure layouts
- **Zustand** for state management
- **Monaco Editor** for code input

### Backend
- **FastAPI** (Python)
- **WebSockets** for real-time streaming
- **Pydantic** for robust data validation
- **SQLAlchemy** & **PostgreSQL** (or SQLite) for data persistence
- **Redis** for caching (optional)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- Docker (optional)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/algorithm-visualizer.git
   cd algorithm-visualizer
   ```

2. **Start Backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # or venv\Scripts\activate on Windows
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

3. **Start Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Open Browser**
   Navigate to `http://localhost:5173`

### Docker Setup
```bash
docker-compose up --build
```

## 🧪 Example Algorithms

Try these in the editor:

### Bubble Sort
```python
arr = [64, 34, 25, 12, 22, 11, 90]
n = len(arr)
for i in range(n):
    for j in range(0, n-i-1):
        if arr[j] > arr[j+1]:
            arr[j], arr[j+1] = arr[j+1], arr[j]
```

### Binary Tree
```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

root = TreeNode(1)
root.left = TreeNode(2)
root.right = TreeNode(3)
```

## 🗺️ Roadmap

- [x] Core Execution Engine
- [x] Array Visualization
- [x] Tree & Graph Visualization
- [ ] Linked List Visualization
- [ ] Step-by-step Explanations
- [ ] User Accounts & Saved Algorithms

Backend will be available at `http://localhost:8000`
- API Docs: `http://localhost:8000/docs`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at `http://localhost:5173`

### Docker Setup (Recommended)

```bash
# Start both frontend and backend
docker-compose up

# Backend: http://localhost:8000
# Frontend: http://localhost:5173
```

## 📖 Usage

1. **Write Code** - Enter your Python algorithm in the editor
2. **Run** - Click "Run / Visualize" to execute
3. **Watch** - See your code execute step-by-step
4. **Control** - Use play/pause, speed controls, or keyboard shortcuts
5. **Analyze** - View variables, call stack, and loop iterations

### Keyboard Shortcuts
- `Space` - Play/Pause
- `→` - Next frame
- `←` - Previous frame
- `R` - Reset

## 🎨 Features in Development

- [x] Backend API with FastAPI
- [x] Code execution and tracing
- [x] Modern UI with dark/light theme
- [x] Animation controls
- [ ] Array visualizer
- [ ] Tree visualizer
- [ ] Graph visualizer
- [ ] Algorithm library
- [ ] User authentication
- [ ] Share algorithms

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
