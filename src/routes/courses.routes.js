import express from "express";

const courseRouter = express.Router();
//Hiển thị Courses trên trang chủ
courseRouter.get("/courses",() => {});
// Hiển thị chi tiết thông tin một course
courseRouter.get("/courses/:courseId",() => {});
// Lấy đánh giá từ một course
courseRouter.get("/courses/reviews",() => {});
// Đăng ký một course
courseRouter.post("/:courseId/enroll", () => {});

export default courseRouter;