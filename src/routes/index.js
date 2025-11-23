import express from "express";
import authRouter from "./auth.routes.js";
import adminRouter from "./admin.routes.js";
import courseRouter from "./course.routes.js";
import instructorRouter from "./instructor.routes.js";
import paymentRouter from "./payments.routes.js";
import studentRouter from "./student.routes.js";

const rootRouter = express.Router();

rootRouter.use("/auth",authRouter);
rootRouter.use("/admin", adminRouter);
rootRouter.use("/instructor", instructorRouter);
rootRouter.use("/student", studentRouter);
rootRouter.use("/payments", paymentRouter);
rootRouter.use("/courses", courseRouter);


export default rootRouter;