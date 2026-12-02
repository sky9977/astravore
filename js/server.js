const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Show the Swipit website
app.get("/", (req, res) => {
  res.sendFile(
    path.resolve(__dirname, "../Swipit_fixed_7.html")
  );
});

// Check the backend
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Swipit backend is working!"
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});