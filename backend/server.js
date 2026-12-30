
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware - routes se pehle hona chahiye
app.use(cors());
app.use(express.json({ limit: "10mb" }));

console.log(
    "Gemini API Key Loaded:",
    Boolean(process.env.GEMINI_API_KEY)
);

// Import Routes
const foodRoutes = require("./routes/foodRoutes");
const mealRoutes = require("./routes/mealRoutes");
const aiRoutes = require("./routes/aiRoutes");

// Home API
app.get("/", (req, res) => {
    res.send("NutriTrack API is running!");
});

// API Routes
app.use("/api/foods", foodRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/ai", aiRoutes);

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
