import express from 'express';
import cors from 'cors';
import { createUser, loginUser } from "./controller/user.controller.ts";
import { 
  createCourse, 
  getUserCourses, 
  getCourse, 
  enrollInCourse, 
  deleteCourse, 
  leaveCourse, 
  createMaterial, 
  getCourseMaterials 
} from "./controller/course.controller.ts";
import { requireAuth } from "./middleware/auth.ts";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Public Routes
app.post("/api/createUser", createUser);
app.post("/api/loginUser", loginUser);

// Protected Routes
app.get("/api/courses", requireAuth, getUserCourses);
app.post("/api/courses", requireAuth, createCourse);
app.post("/api/courses/join", requireAuth, enrollInCourse);

app.get("/api/courses/:courseId", requireAuth, getCourse);
app.delete("/api/courses/:courseId", requireAuth, deleteCourse);
app.delete("/api/courses/:courseId/leave", requireAuth, leaveCourse);

app.post("/api/courses/:courseId/materials", requireAuth, createMaterial);
app.get("/api/courses/:courseId/materials", requireAuth, getCourseMaterials);

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});