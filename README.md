# Student Task Manager

A simple student-level full-stack CRUD project.

## Technologies
- HTML, CSS and JavaScript
- Node.js and Express
- SQLite database
- Fetch API with async/await

## Requirements
Install Node.js on your computer.

## How to run
1. Extract this project folder.
2. Open the folder in VS Code.
3. Open Terminal in VS Code.
4. Run:

   ```bash
   npm install
   ```

5. After installation, run:

   ```bash
   npm start
   ```

6. Open this address in your browser:

   http://localhost:3000

The database file `tasks.db` is created automatically when the server starts.

## CRUD operations
- Create: Add a new task.
- Read: Display all saved tasks.
- Update: Edit task details or change its status.
- Delete: Remove a task.

The frontend uses `fetch()` with `async/await` to communicate with the Express API.
