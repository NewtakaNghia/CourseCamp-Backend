import express from "express";
import { checkAuth } from "../middleware/checkAuth";

const instructorRouter = express.Router();

instructorRouter.use(checkAuth);
instructorRouter.use(checkRole('INSTRUCTOR'));

instructorRouter.get("/my-courses", ()=>{});
instructorRouter.post("/courses");
instructorRouter.put("/courses/:courseId");
instructorRouter.post("/courses/:courseId/modules");
instructorRouter.post("/modules/:moduleId/lessons");
instructorRouter.put("/lessons/:lessonId");
instructorRouter.get("/courses/:courseId/students");
instructorRouter.get("/courses/:courseId/submissions");
instructorRouter.get("/courses/analytics");

export default instructorRouter;