const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ MongoDB Connection
mongoose
  .connect("your-mongodb-atlas-url-here", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Schema
const TaskSchema = new mongoose.Schema({
  subject: String,
  hours: Number,
  deadline: Date,
  completed: { type: Boolean, default: false },
  perDay: Number, // ✅ AI scheduler
});

const Task = mongoose.model("Task", TaskSchema);

// ✅ Add Task with AI scheduling
app.post("/tasks", async (req, res) => {
  try {
    const { subject, hours, deadline } = req.body;

    const today = new Date();
    const endDate = new Date(deadline);
    const diffDays = Math.max(
      1,
      Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))
    );
    const perDay = (hours / diffDays).toFixed(2);

    const newTask = new Task({
      subject,
      hours,
      deadline,
      perDay,
    });

    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Get All Tasks
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Mark Complete
app.put("/tasks/:id/complete", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { completed: true },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Serve frontend
app.use(express.static(path.join(__dirname, "public")));

app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
