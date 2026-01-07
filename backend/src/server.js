import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";

import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import chatRoutes from "./routes/chat.route.js";

import { connectDB } from "./lib/db.js";

const app = express();
const PORT = process.env.PORT || 5002;
const __dirname = path.resolve();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true, //to send cookies
  })
);
app.use(express.json()); //middleware to parse json body
app.use(cookieParser()); //coolieParser

//middelware for /api/auth
app.use("/api/auth", authRoutes);

//middelware for /api/users
app.use("/api/users", userRoutes);

//middelware for /api/chat
app.use("/api/chat", chatRoutes);

//what this does----after all routes in backend addressed ---- we  take dist from frontend and make it static
if (process.env.NODE_ENV == "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
}

//
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
});

app.listen(PORT, (req, res) => {
  console.log("Server is running on port 5001");
  connectDB();
  console.log("Database connected successfully");
});
