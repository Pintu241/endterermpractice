import { useEffect, useState } from 'react';

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/todos');
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      setError('Failed to load todos.');
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(event) {
    event.preventDefault();
    if (!text.trim()) return;

    const res = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    if (!res.ok) {
      setError('Could not add todo.');
      return;
    }

    const newTodo = await res.json();
    setTodos((prev) => [...prev, newTodo]);
    setText('');
  }

  async function toggleTodo(id) {
    const res = await fetch(`/api/todos/${id}`, {
      method: 'PATCH'
    });
    if (!res.ok) {
      setError('Could not update todo.');
      return;
    }
    const updated = await res.json();
    setTodos((prev) => prev.map((todo) => (todo.id === updated.id ? updated : todo)));
  }

  async function removeTodo(id) {
    const res = await fetch(`/api/todos/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      setError('Could not delete todo.');
      return;
    }
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  return (
    <div className="app-shell">
      <h1>Todo App</h1>
      <form onSubmit={addTodo} className="todo-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter a task"
        />
        <button type="submit">Add</button>
      </form>

      {error && <div className="error">{error}</div>}
      {loading ? (
        <p>Loading todos...</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={todo.done ? 'done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggleTodo(todo.id)}
                />
                {todo.text}
              </label>
              <button onClick={() => removeTodo(todo.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
