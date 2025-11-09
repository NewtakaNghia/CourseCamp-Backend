import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const reviewRouter = express.Router();

reviewRouter.use(checkAuth);
reviewRouter.use(checkRole('STUDENT'));

reviewRouter.post("/courses/:courseId", ()=>{});

export default reviewRouter;