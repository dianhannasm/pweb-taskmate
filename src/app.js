import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

import taskRoutes from "./routes/task.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware untuk membaca request body dalam format JSON
app.use(express.json());

// Menampilkan file frontend dari folder public
app.use(express.static(path.join(__dirname, "../public")));

// Menggunakan route tasks
app.use("/api/tasks", taskRoutes);

export default app;