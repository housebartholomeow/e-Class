import express from 'express';
import cors from 'cors';
import { createUser, loginUser } from "./controller/user.controller.ts";
import { createCourse } from "./controller/course.controller.ts";
import { requireAuth } from "./middleware/auth.ts";

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Public Routes
app.post("/api/createUser", createUser);
app.post("/api/loginUser", loginUser);

// Protected Routes
app.post("/api/createCourse", requireAuth, createCourse);

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});