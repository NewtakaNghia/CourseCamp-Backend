import express from "express";
import instructorController from "../controllers/instructor.controller.js";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const instructorRouter = express.Router();
// CheckAUTH để gán user vào req.user
instructorRouter.use(checkAuth);
instructorRouter.use(checkRole(['instructor']));

instructorRouter.get("/profile", instructorController.getProfile);
instructorRouter.put("/profile", instructorController.updateProfile);
instructorRouter.get("/courses", instructorController.getCourses);
instructorRouter.post("/courses", instructorController.createCourse);
instructorRouter.get("/courses/stats", instructorController.getStats);
instructorRouter.get("/courses/students", instructorController.getStudents);


instructorRouter.get("/courses/:courseId", instructorController.getCourseById);
instructorRouter.delete("/courses/:courseId", instructorController.deleteCourseById);
instructorRouter.post("/courses/:courseId/modules", instructorController.createModule);
instructorRouter.get("/courses/:courseId/students", instructorController.getStudentByCourse);
instructorRouter.delete("/courses/:courseId/students/:studentId", instructorController.deleteStudent);

instructorRouter.put("/modules/:moduleId", instructorController.updateModule);
instructorRouter.delete("/modules/:moduleId", instructorController.deleteModule);
instructorRouter.post("/modules/:moduleId/lessons", instructorController.createLesson);
instructorRouter.put("/lessons/:lessonId", instructorController.updateLesson);
instructorRouter.delete("/lessons/:lessonId", instructorController.deleteLesson);
export default instructorRouter;