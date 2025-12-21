import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";
import studentController from "../controllers/student.controller.js";

const studentRouter = express.Router();

studentRouter.use(checkAuth);
studentRouter.use(checkRole(['student']));

studentRouter.get("/my-courses", studentController.getCourses);
studentRouter.patch("/progress", studentController.updateProgress);
studentRouter.post("/reviews", studentController.reviewCourse);
studentRouter.post("/enrollments", studentController.createEnrollment);
studentRouter.get("/enrollments/:courseId", studentController.getEnrollments);
studentRouter.put("/profile", studentController.updateProfile);
studentRouter.get("/profile", studentController.getProfile);
studentRouter.delete("/courses/:courseId", studentController.deleteCourse);
// studentRouter.get("/my-courses/:courseId/content", (req, res) => {});
// studentRouter.put("/profile",(req, res) => {});
// studentRouter.post("/lessons/:lessionId/complete", (req, res) => {});
// studentRouter.get("/my-courses/:enrollmentsId/certificate", (req, res) => {});
// studentRouter.post("/lessions/:lessionId/submit", (req, res) => {});
export default studentRouter;