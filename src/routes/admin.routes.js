import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const adminRouter = express.Router();

adminRouter.use(checkAuth);
adminRouter.use(checkRole(['ADMIN']));

adminRouter.get("/courses/pending", (req, res) => {});
adminRouter.post("/course/:courseId/approve", (req, res) => {});
adminRouter.post("/courses/:courseId/reject", (req, res) => {});
export default adminRouter;