import express from "express";

const discussionRouter = express.Router();

discussionRouter.get("courses/:courseId", () => {});
discussionRouter.post("courses/:courseId", () => {});
discussionRouter.post("/:topicId/comments", () => {});

export default discussionRouter;