
const API_URL = "/tasks";

async function loadCompletedTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load tasks");
        }

        const tasks = await response.json();

        const completed = tasks.filter(task => task.completed);
        const pending = tasks.filter(task => !task.completed);

        const rate = tasks.length === 0
            ? 0
            : Math.round((completed.length / tasks.length) * 100);

        document.getElementById("completedCount").textContent = completed.length;
        document.getElementById("pendingCount").textContent = pending.length;
        document.getElementById("completionRate").textContent = rate + "%";
        document.getElementById("progressLabel").textContent = rate + "%";
        document.getElementById("progressBar").style.width = rate + "%";

        displayCompletedTasks(completed);

    } catch (error) {
        alert("Unable to connect to the server. Please restart Spring Boot.");
    }
}

function displayCompletedTasks(tasks) {
    const list = document.getElementById("completedList");

    list.innerHTML = "";

    document.getElementById("emptyMessage").hidden = tasks.length !== 0;

    tasks.forEach(task => {
        const div = document.createElement("div");
        div.className = "task-item completed";

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = true;

        checkbox.addEventListener("change", () => {
            updateTask(task, false);
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        label.append(checkbox, title);

        const restoreButton = document.createElement("button");
        restoreButton.textContent = "↶ Restore";
        restoreButton.className = "edit-btn";

        restoreButton.addEventListener("click", () => {
            updateTask(task, false);
        });

        div.append(label, restoreButton);
        list.appendChild(div);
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

        await loadCompletedTasks();

    } catch (error) {
        alert("Unable to update task.");
    }
}

loadCompletedTasks();
