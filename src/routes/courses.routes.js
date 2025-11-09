import express from "express";

const courseRouter = express.Router();

courseRouter.get("/courses",() => {});
courseRouter.get("/courses/:courseId",() => {});
courseRouter.get("/courses/reviews",() => {});
courseRouter.post("/:courseId/enroll", () => {});

export default courseRouter;