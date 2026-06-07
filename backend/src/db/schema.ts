import { pgTable, serial, text, varchar, timestamp, integer, primaryKey, pgEnum } from 'drizzle-orm/pg-core';

// 1. Simplify the global roles
// Users are now just 'users' globally. We keep 'admin' for platform-wide administration.
export const roleEnum = pgEnum('user_role', ['admin', 'user']);

// 2. Core users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  password: text('password').notNull(),
  email: text('email').notNull().unique(),
  role: roleEnum('role').default('user').notNull(), // Default is now a standard 'user'
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Courses table (This defines the "Teacher" context)
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  // The user who creates the course is the teacher. 
  // Any standard 'user' can be dropped into this column.
  teacherId: integer('teacher_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Enrollments table (This defines the "Student" context)
export const enrollments = pgTable('enrollments', {
  // Renamed from studentId to userId for better semantic accuracy, 
  // since anyone can be enrolled here.
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  enrolledAt: timestamp('enrolled_at').defaultNow(),
}, (table) => ({
  pk: primaryKey({ columns: [table.userId, table.courseId] })
}));