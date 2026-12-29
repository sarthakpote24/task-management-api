
const API_URL = "/tasks";

let allTasks = [];

async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load tasks");
        }

        allTasks = await response.json();

        updateStatistics();
        displayTasks();

    } catch (error) {
        alert("Could not connect to the server. Please restart Spring Boot.");
    }
}

function updateStatistics() {
    const completed = allTasks.filter(task => task.completed).length;
    const pending = allTasks.length - completed;

    document.getElementById("totalTasks").textContent = allTasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
}

function displayTasks() {
    const taskList = document.getElementById("taskList");
    const search = document.getElementById("searchInput").value.toLowerCase();
    const filter = document.getElementById("filterSelect").value;

    taskList.innerHTML = "";

    const filteredTasks = allTasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search);

        const matchesFilter =
            filter === "all" ||
            (filter === "completed" && task.completed) ||
            (filter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    document.getElementById("emptyMessage").hidden = filteredTasks.length !== 0;

    filteredTasks.forEach(task => {
        const div = document.createElement("div");

        div.className = `task-item ${task.completed ? "completed" : ""}`;

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            updateTask(task, checkbox.checked);
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        label.append(checkbox, title);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editTask(task));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.append(editButton, deleteButton);
        div.append(label, actions);

        taskList.appendChild(div);
    });
}

async function updateTask(task, completed) {
    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: task.title,
                completed: completed
            })
        });

        if (!response.ok) {
            throw new Error("Update failed");
        }

        await loadTasks();

    } catch (error) {
        alert("Unable to update task.");
        loadTasks();
    }
}

async function editTask(task) {
    const newTitle = prompt("Edit your task:", task.title);

    if (newTitle === null) return;

    if (!newTitle.trim()) {
        alert("Task title cannot be empty.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                completed: task.completed
            })
        });

        if (!response.ok) {
            throw new Error("Edit failed");
        }

        await loadTasks();

    } catch (error) {
        alert("Unable to edit task.");
    }
}

async function deleteTask(id) {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        await loadTasks();

    } catch (error) {
        alert("Unable to delete task.");
    }
}

document.getElementById("searchInput").addEventListener("input", displayTasks);
document.getElementById("filterSelect").addEventListener("change", displayTasks);

loadTasks();
