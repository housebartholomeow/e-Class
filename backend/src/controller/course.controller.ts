import type { Request, Response } from "express";
import { db } from "../db/db.ts";
import { courses } from "../db/schema.ts";

export const createCourse = async (req: Request, res: Response) => {
    try {
        const { title, description } = req.body;
        
        // Extract the userId from the JWT payload attached by the middleware
        const teacherId = (req as any).user.userId;

        // 1. Validate input
        if (!title) {
            return res.status(400).json({ error: "Please provide a course title." });
        }

        // 2. Insert the new course into the database
        const [newCourse] = await db.insert(courses)
            .values({
                title,
                description,
                teacherId, // The user creating it is automatically the teacher
            })
            .returning();

        // 3. Send success response
        return res.status(201).json({
            message: "Course created successfully.",
            course: newCourse
        });

    } catch (error: any) {
        console.error('Error creating course:', error);
        return res.status(500).json({ error: "Internal server error." });
    }
}