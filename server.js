const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const db = new sqlite3.Database("./tasks.db");

db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Pending'
  )
`);

// Get all tasks
app.get("/api/tasks", (req, res) => {
  db.all("SELECT * FROM tasks ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a task
app.post("/api/tasks", (req, res) => {
  const { title, description } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Task title is required." });
  }

  db.run(
    "INSERT INTO tasks (title, description) VALUES (?, ?)",
    [title.trim(), description || ""],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      db.get("SELECT * FROM tasks WHERE id = ?", [this.lastID], (error, task) => {
        if (error) return res.status(500).json({ error: error.message });
        res.status(201).json(task);
      });
    }
  );
});

// Update a task
app.put("/api/tasks/:id", (req, res) => {
  const { title, description, status } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Task title is required." });
  }

  db.run(
    "UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?",
    [title.trim(), description || "", status || "Pending", req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: "Task not found." });

      db.get("SELECT * FROM tasks WHERE id = ?", [req.params.id], (error, task) => {
        if (error) return res.status(500).json({ error: error.message });
        res.json(task);
      });
    }
  );
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  db.run("DELETE FROM tasks WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: "Task not found." });
    res.json({ message: "Task deleted successfully." });
  });
});

app.listen(PORT, () => {
  console.log(`Task Manager is running at http://localhost:${PORT}`);
});