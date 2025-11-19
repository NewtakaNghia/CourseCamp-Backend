import express from "express";
import authRouter from "./auth.routes.js";
import adminRouter from "./admin.routes";
import courseRouter from "./courses.routes.js";
// import discussionRouter from "./discussion.routes.js";
// import enrollmentRouter from "./enrollments.routes.js";
import instructorRouter from "./instructor.routes.js";
import paymentRouter from "./payments.routes.js";
import reviewRouter from "./reviews.routes.js";
import studentRouter from "./student.routes.js";

const rootRouter = express.Router();

rootRouter.use("/auth",authRouter);
rootRouter.use("/admin", adminRouter);
rootRouter.use("/instructor", instructorRouter);
rootRouter.use("/student", studentRouter);
rootRouter.use("/courses", courseRouter);
// rootRouter.use("/discussions", discussionRouter);
// rootRouter.use("/enrollments", enrollmentRouter);
rootRouter.use("/payments", paymentRouter);
rootRouter.use("/reviews", reviewRouter);


export default rootRouter;