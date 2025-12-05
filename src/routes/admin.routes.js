import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";
import adminController from "../controllers/admin.controller.js";

const adminRouter = express.Router();

// adminRouter.use(checkAuth);
// adminRouter.use(checkRole(['admin']));

adminRouter.get("/courses/pending", adminController.getPendingCourses);
adminRouter.post("/courses/:courseId/approve", adminController.approveCourse);
adminRouter.post("/courses/:courseId/reject", adminController.rejectCourse);
export default adminRouter;