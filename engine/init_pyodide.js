
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.mjs";

async function initializePyodide() {
  const pyodide = await loadPyodide();
  await pyodide.loadPackage([]);

  // Fetch and write the tracer and runner scripts to the virtual file system
  const tracerCode = await (await fetch('./engine/tracer.py')).text();
  const runnerCode = await (await fetch('./engine/runner.py')).text();

  pyodide.FS.writeFile('/home/pyodide/tracer.py', tracerCode);
  pyodide.FS.writeFile('/home/pyodide/runner.py', runnerCode);

  return pyodide;
}

let pyodidePromise = initializePyodide();

export async function runPythonCode(code) {
  const pyodide = await pyodidePromise;

  // Import and run the runner script
  const runner = pyodide.pyimport('runner');

  // Call the run_and_trace function with the user's code
  const frames = runner.run_and_trace(code);

  return JSON.parse(frames);
}
