import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const studentRouter = express.Router();

studentRouter.use(checkAuth);
studentRouter.use(checkRole('STUDENT'));

studentRouter.get("/my-courses", () => {});
studentRouter.get("/my-courses/:courseId/content", () => {});
studentRouter.put("/profile",() => {});
studentRouter.post("/lessons/:lessionId/complete", () => {});
studentRouter.get("/my-courses/:enrollmentsId/certificate", () => {});
studentRouter.post("/lessions/:lessionId/submit", () => {});
export default studentRouter;