import type { Request, Response } from "express";
import { db } from "../db/db.ts";
import { courses, materials, enrollments, users } from "../db/schema.ts";
import { eq, desc, and } from "drizzle-orm";

// Interface to fix TypeScript errors with req.user
interface AuthRequest<P = any> extends Request<P> {
    user?: {
        userId: number;
    };
}

// Random 6 character code generator for joining classes
const generateClassCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

// 1. Create a new course (Teacher action)
export const createCourse = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description } = req.body;
        const teacherId = req.user!.userId;

        if (!title) return res.status(400).json({ error: "Please provide a course title." });

        const classCode = generateClassCode();

        const [newCourse] = await db.insert(courses)
            .values({ title, description, teacherId, classCode })
            .returning();

        return res.status(201).json({ message: "Course created successfully.", course: newCourse });
    } catch (error) { 
        console.error('Error creating course:', error);
        return res.status(500).json({ error: "Internal server error." });
    }
}

// 2. Get all courses for the logged-in user (Teaching & Enrolled)
export const getUserCourses = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;

        // Courses where user is the teacher
        const teaching = await db.select({
            id: courses.id,
            title: courses.title,
            description: courses.description,
            classCode: courses.classCode,
            teacherId: courses.teacherId,
            createdAt: courses.createdAt,
            teacherName: users.name
        })
        .from(courses)
        .innerJoin(users, eq(courses.teacherId, users.id))
        .where(eq(courses.teacherId, userId));

        // Courses where user is enrolled as a student
        const enrolled = await db.select({
            id: courses.id,
            title: courses.title,
            description: courses.description,
            classCode: courses.classCode,
            teacherId: courses.teacherId,
            createdAt: courses.createdAt,
            teacherName: users.name
        })
        .from(enrollments)
        .innerJoin(courses, eq(enrollments.courseId, courses.id))
        .innerJoin(users, eq(courses.teacherId, users.id))
        .where(eq(enrollments.userId, userId));

        return res.status(200).json({ teaching, enrolled });
    } catch (error) {
        console.error('Error fetching user courses:', error);
        return res.status(500).json({ error: "Internal server error." });
    }
}

// 3. Join a class using a class code (Student action)
export const enrollInCourse = async (req: AuthRequest, res: Response) => {
    try {
        const { classCode } = req.body;
        const userId = req.user!.userId;

        if (!classCode) return res.status(400).json({ error: "Class code is required." });

        const [course] = await db.select().from(courses).where(eq(courses.classCode, classCode));
        if (!course) return res.status(404).json({ error: "Invalid class code." });

        if (course.teacherId === userId) {
            return res.status(400).json({ error: "You are the teacher of this course." });
        }

        const [existingEnrollment] = await db.select()
            .from(enrollments)
            .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, course.id)));
            
        if (existingEnrollment) {
            return res.status(400).json({ error: "You are already enrolled in this class." });
        }

        await db.insert(enrollments).values({ userId, courseId: course.id });
        return res.status(200).json({ message: "Successfully enrolled in the course!", course });
    } catch (error) {
        console.error('Error enrolling:', error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

// 4. Delete a course (Teacher only)
export const deleteCourse = async (req: AuthRequest<{ courseId: string }>, res: Response) => {
    try {
        const courseId = parseInt(req.params.courseId, 10);
        const userId = req.user!.userId;

        const [course] = await db.select().from(courses).where(eq(courses.id, courseId));
        if (!course) return res.status(404).json({ error: "Course not found" });

        if (course.teacherId !== userId) {
            return res.status(403).json({ error: "Only the teacher can delete this course." });
        }

        await db.delete(courses).where(eq(courses.id, courseId));
        return res.status(200).json({ message: "Course deleted successfully." });
    } catch (error) {
        console.error('Error deleting course:', error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

// 5. Leave a course (Student only)
export const leaveCourse = async (req: AuthRequest<{ courseId: string }>, res: Response) => {
    try {
        const courseId = parseInt(req.params.courseId, 10);
        const userId = req.user!.userId;

        await db.delete(enrollments).where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
        return res.status(200).json({ message: "Successfully left the course." });
    } catch (error) {
        console.error('Error leaving course:', error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

// 6. Get specific course details
export const getCourse = async (req: AuthRequest<{ courseId: string }>, res: Response) => {
    try {
        const courseId = parseInt(req.params.courseId, 10);
        const [course] = await db.select().from(courses).where(eq(courses.id, courseId));
        if (!course) return res.status(404).json({ error: "Course not found" });
        return res.status(200).json(course);
    } catch (error) {
        return res.status(500).json({ error: "Internal server error." });
    }
}

// 7. Post Material to timeline
export const createMaterial = async (req: AuthRequest<{ courseId: string }>, res: Response) => {
    try {
        const courseId = parseInt(req.params.courseId, 10);
        const { title, content } = req.body;
        const userId = req.user!.userId;

        if (!title) return res.status(400).json({ error: "Title is required." });

        const [course] = await db.select().from(courses).where(eq(courses.id, courseId));
        if (!course) return res.status(404).json({ error: "Course not found" });
        if (course.teacherId !== userId) return res.status(403).json({ error: "Only the teacher can post materials." });

        // Insert into database, allowing content to be empty
        const [newMaterial] = await db.insert(materials).values({ 
            courseId, 
            title, 
            content: content || "" 
        }).returning();
        
        return res.status(201).json(newMaterial);
    } catch (error) {
        // WE CAN NOW SEE THE ERROR IN THE TERMINAL!
        console.error("Database error posting material:", error); 
        return res.status(500).json({ error: "Internal server error." });
    }
}

// 8. Fetch Timeline
export const getCourseMaterials = async (req: AuthRequest<{ courseId: string }>, res: Response) => {
    try {
        const courseId = parseInt(req.params.courseId, 10);
        const timeline = await db.select()
            .from(materials)
            .where(eq(materials.courseId, courseId))
            .orderBy(desc(materials.createdAt));
            
        return res.status(200).json(timeline);
    } catch (error) {
        return res.status(500).json({ error: "Internal server error." });
    }
}