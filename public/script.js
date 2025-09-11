// ✅ Auto-detect API URL (works locally + on Render)
const API_URL = window.location.origin;

const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

// -------------------
// Add Task (index.html)
// -------------------
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const subject = document.getElementById("subject").value;
    const hours = document.getElementById("hours").value;
    const deadline = document.getElementById("deadline").value;

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, hours, deadline }),
      });

      if (!response.ok) throw new Error("Failed to add task");

      alert("✅ Task Added!");
      form.reset();
    } catch (error) {
      alert("❌ Error adding task: " + error.message);
    }
  });
}

// -------------------
// Show Tasks (dashboard.html)
// -------------------
if (taskList) {
  async function loadTasks() {
    try {
      const res = await fetch(`${API_URL}/tasks`);
      const tasks = await res.json();

      taskList.innerHTML = "";
      if (tasks.length === 0) {
        taskList.innerHTML = "<p>No tasks yet!</p>";
        return;
      }

      tasks.forEach((task) => {
        const div = document.createElement("div");
        div.className = "bg-white p-4 rounded shadow";
        div.innerHTML = `
          <h2 class="font-bold">${task.subject}</h2>
          <p>Total Hours: ${task.hours}</p>
          <p>Deadline: ${new Date(task.deadline).toLocaleDateString()}</p>
          <p>Daily Plan: ${task.perDay} hrs/day</p>
          <p>Status: ${task.completed ? "✅ Completed" : "❌ Pending"}</p>
          ${!task.completed
            ? `<button onclick="markComplete('${task._id}')" class="mt-2 bg-green-500 text-white px-3 py-1 rounded">Mark Complete</button>`
            : ""}
        `;
        taskList.appendChild(div);
      });
    } catch (error) {
      taskList.innerHTML = "<p>❌ Error loading tasks</p>";
      console.error(error);
    }
  }

  loadTasks();

  // ✅ Mark Complete function
  window.markComplete = async function (id) {
    try {
      const res = await fetch(`${API_URL}/tasks/${id}/complete`, {
        method: "PUT",
      });
      if (!res.ok) throw new Error("Failed to complete task");
      loadTasks();
    } catch (err) {
      console.error(err);
      alert("❌ Could not update task");
    }
  };
}

