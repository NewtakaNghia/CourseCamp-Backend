import express from "express";
import { checkAuth } from "../middleware/checkAuth";

const adminRouter = express.Router();

adminRouter.use(checkAuth);
adminRouter.use(checkRole('ADMIN'));

adminRouter.get("/courses/pending");
adminRouter.post("/course/:courseId/approve");
adminRouter.post("/courses/:courseId/reject");
export default adminRouter;