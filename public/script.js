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
    loadTasks(); // refresh tasks after adding
  } catch (error) {
    alert("❌ Error adding task: " + error.message);
  }
});

async function loadTasks() {
  try {
    const res = await fetch(`${API_URL}/tasks`);
    const tasks = await res.json();
    taskList.innerHTML = "";
    tasks.forEach((task) => {
      const div = document.createElement("div");
      div.className = "bg-white p-4 rounded shadow";
      div.innerHTML = `
        <p>Subject: ${task.subject}</p>
        <p>Total Hours: ${task.hours}</p>
        <p>Deadline: ${new Date(task.deadline).toLocaleDateString()}</p>
      `;
      taskList.appendChild(div);
    });
  } catch (error) {
    taskList.innerHTML = "<p>Error loading tasks</p>";
  }
}

