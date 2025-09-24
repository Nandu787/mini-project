const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const app = express();

app.use(cors());
app.use(express.json());

// Secret key for JWT (in production use environment variable)
const JWT_SECRET = "your_jwt_secret_key";

// Serve static files from 'public' folder
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Connection
mongoose.connect(
  "mongodb+srv://nandu:nandu121217@cluster0.ywyu4jq.mongodb.net/ai-based-study-planner?retryWrites=true&w=majority&appName=Cluster0"
).then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// User Schema and Model (for authentication)
const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
});
const User = mongoose.model("User", UserSchema);

// Task Schema and Model
const TaskSchema = new mongoose.Schema({
  subject: String,
  hours: Number,
  deadline: Date,
  userId: String,  // Associate tasks with user
});
const Task = mongoose.model("Task", TaskSchema);

// Register route (optional, for creating users)
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: "Invalid email or password" });

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Middleware to authenticate token
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: "Access token missing" });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

// POST route - add new task (protected)
app.post("/tasks", authenticateToken, async (req, res) => {
  try {
    const newTask = new Task({ ...req.body, userId: req.user.userId });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET route - fetch all tasks for logged-in user (protected)
app.get("/tasks", authenticateToken, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.userId });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Serve newindex.html at root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, "public", "newindex.html"));
});

// Start server (use environment port or 5000)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
