const APIURL = window.location.origin;

// Login form handler
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(`${APIURL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) throw new Error("Login failed");

      const data = await response.json();
      localStorage.setItem("token", data.token);
      alert("Login successful!");
      // Redirect or reload page to update UI based on login
      window.location.href = "/dashboard.html"; // or another protected route
    } catch (err) {
      alert("Error: " + err.message);
    }
  });
}

// Add task form handler (if on task page)
const taskForm = document.getElementById("taskForm");
if (taskForm) {
  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const subject = document.getElementById("subject").value;
    const hours = document.getElementById("hours").value;
    const deadline = document.getElementById("deadline").value;
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please log in first.");
      window.location.href = "/"; // redirect to login page
      return;
    }

    try {
      const response = await fetch(`${APIURL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, hours, deadline }),
      });

      if (!response.ok) throw new Error("Failed to add task");

      alert("Task Added!");
      taskForm.reset();
    } catch (err) {
      alert("Error adding task: " + err.message);
    }
  });
}

// Load tasks into taskList (if on dashboard or tasks page)
const taskList = document.getElementById("taskList");
if (taskList) {
  async function loadTasks() {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in first.");
      window.location.href = "/";
      return;
    }
    try {
      const res = await fetch(`${APIURL}/tasks`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const tasks = await res.json();

      if (tasks.length === 0) {
        taskList.innerHTML = `<p>No tasks yet!</p>`;
        return;
      }

      taskList.innerHTML = tasks
        .map(t => `<div><strong>${t.subject}</strong> - ${t.hours} hours, deadline: ${new Date(t.deadline).toLocaleDateString()}</div>`)
        .join("");
    } catch (err) {
      alert("Error loading tasks: " + err.message);
    }
  }
  loadTasks();
}

