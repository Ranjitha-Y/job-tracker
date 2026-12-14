require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", require("./routes/auth"));

app.use("/api/applications", require("./routes/applications"));

app.use((err, req, res, next) => {
  console.error(err);
  const status = ["ValidationError", "CastError"].includes(err.name) ? 400 : err.status || 500;
  res.status(status).json({ message: status === 500 ? "Something went wrong" : "Invalid request" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});