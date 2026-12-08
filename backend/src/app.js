import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import studentRoutes from "./routes/studentRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistDir = path.resolve(__dirname, "../../frontend/dist");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", studentRoutes);

if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(frontendDistDir, "index.html"));
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      service: "Full Stack Student Management System API",
      status: "running",
    });
  });
}

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled API error:", err.message);
  res.status(500).json({ error: "Internal server error." });
});

export default app;
