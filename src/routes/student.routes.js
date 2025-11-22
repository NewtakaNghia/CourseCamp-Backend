import express from "express";
import { checkAuth } from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const studentRouter = express.Router();

studentRouter.use(checkAuth);
studentRouter.use(checkRole(['STUDENT']));

studentRouter.get("/my-courses", (req, res) => {});
studentRouter.get("/my-courses/:courseId/content", (req, res) => {});
studentRouter.put("/profile",(req, res) => {});
studentRouter.post("/lessons/:lessionId/complete", (req, res) => {});
studentRouter.get("/my-courses/:enrollmentsId/certificate", (req, res) => {});
studentRouter.post("/lessions/:lessionId/submit", (req, res) => {});
export default studentRouter;