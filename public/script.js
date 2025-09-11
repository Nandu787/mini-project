const API_URL = "https://mini-project-mqpx.onrender.com";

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


