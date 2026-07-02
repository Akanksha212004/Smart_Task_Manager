import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";
import taskRoutes from './routes/task.routes';

import { notFound, errorHandler } from "./middleware/error.middleware";

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Health Check
app.get("/health", (_, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api/auth", authRoutes);

app.use("/api/tasks", taskRoutes);

// Error Handlers (Always LAST)
app.use(notFound);
app.use(errorHandler);

export default app;