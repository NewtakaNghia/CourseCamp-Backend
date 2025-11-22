import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const instructorRouter = express.Router();

instructorRouter.use(checkAuth);
instructorRouter.use(checkRole(['INSTRUCTOR']));

instructorRouter.get("/my-courses", ()=>{});
instructorRouter.post("/courses", (req, res) => {});
instructorRouter.put("/courses/:courseId", (req, res) => {});
instructorRouter.post("/courses/:courseId/modules", (req, res) => {});
instructorRouter.post("/modules/:moduleId/lessons", (req, res) => {});
instructorRouter.put("/lessons/:lessonId", (req, res) => {});
instructorRouter.get("/courses/:courseId/students", (req, res) => {});
instructorRouter.get("/courses/:courseId/submissions", (req, res) => {});
instructorRouter.get("/courses/analytics", (req, res) => {});

export default instructorRouter;