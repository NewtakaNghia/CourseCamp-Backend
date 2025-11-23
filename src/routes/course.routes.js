import courseController from "../controllers/course.controller.js";
import express from "express";

const courseRouter = express.Router();


courseRouter.get("/categories", courseController.getCategories);
courseRouter.get("/:courseId/reviews", courseController.getReviewByCourseId)
courseRouter.get("/:courseId", courseController.getCourseById);
courseRouter.get("/",courseController.getCourses);

export default courseRouter;