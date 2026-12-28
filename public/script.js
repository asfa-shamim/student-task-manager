const taskForm = document.getElementById("taskForm");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const taskList = document.getElementById("taskList");
const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");
const formHeading = document.getElementById("formHeading");
const message = document.getElementById("message");

let editingId = null;

// Get tasks from the backend
async function loadTasks() {
  try {
    const response = await fetch("/api/tasks");
    const tasks = await response.json();

    document.getElementById("totalCount").textContent = tasks.length;
    document.getElementById("pendingCount").textContent =
      tasks.filter(task => task.status !== "Completed").length;
    document.getElementById("completedCount").textContent =
      tasks.filter(task => task.status === "Completed").length;

    taskList.innerHTML = "";

    if (tasks.length === 0) {
      taskList.innerHTML = '<p class="empty-message">No tasks yet. Add your first task!</p>';
      return;
    }

    tasks.forEach(task => {
      const card = document.createElement("div");
      card.className = "task-card";

      const info = document.createElement("div");
      info.className = "task-info";

      const heading = document.createElement("h3");
      heading.textContent = task.title;

      const description = document.createElement("p");
      description.textContent = task.description || "No description";

      const status = document.createElement("span");
      status.className = task.status === "Completed" ? "status completed" : "status";
      status.textContent = task.status;

      info.append(heading, description, status);

      const actions = document.createElement("div");
      actions.className = "actions";

      const editButton = document.createElement("button");
      editButton.textContent = "Edit";
      editButton.className = "secondary";
      editButton.addEventListener("click", () => editTask(task));

      const statusButton = document.createElement("button");
      statusButton.textContent = task.status === "Completed" ? "Undo" : "Complete";
      statusButton.addEventListener("click", () => toggleTask(task));

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete-button";
      deleteButton.addEventListener("click", () => deleteTask(task.id));

      actions.append(editButton, statusButton, deleteButton);
      card.append(info, actions);
      taskList.appendChild(card);
    });
  } catch (error) {
    showMessage("Could not load tasks. Please check the server.");
  }
}

// Add or update a task
taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const task = {
    title: titleInput.value,
    description: descriptionInput.value,
    status: "Pending"
  };

  const url = editingId ? `/api/tasks/${editingId}` : "/api/tasks";
  const method = editingId ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error);

    showMessage(editingId ? "Task updated!" : "Task added!");
    resetForm();
    loadTasks();
  } catch (error) {
    showMessage(error.message || "Something went wrong.");
  }
});

// Put task details in the form for editing
function editTask(task) {
  editingId = task.id;
  titleInput.value = task.title;
  descriptionInput.value = task.description || "";
  formHeading.textContent = "Edit Task";
  saveButton.textContent = "Update Task";
  cancelButton.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Change task status
async function toggleTask(task) {
  const newStatus = task.status === "Completed" ? "Pending" : "Completed";

  try {
    await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        status: newStatus
      })
    });
    loadTasks();
  } catch (error) {
    showMessage("Could not update task status.");
  }
}

// Delete a task
async function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  try {
    const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Could not delete task.");
    showMessage("Task deleted!");
    loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
}

// Reset the form
function resetForm() {
  editingId = null;
  taskForm.reset();
  formHeading.textContent = "Add a New Task";
  saveButton.textContent = "Add Task";
  cancelButton.classList.add("hidden");
}

function showMessage(text) {
  message.textContent = text;
  setTimeout(() => message.textContent = "", 2500);
}

cancelButton.addEventListener("click", resetForm);
document.getElementById("refreshButton").addEventListener("click", loadTasks);

loadTasks();