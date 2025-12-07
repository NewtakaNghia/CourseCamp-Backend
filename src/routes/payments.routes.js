import express from "express";
import paymentController from "../controllers/payment.controller.js";
import { checkAuth }  from "../middleware/checkAuth.js";
import { checkRole } from "../middleware/checkRole.js";

const paymentRouter = express.Router();
// req body chứa: courseId, price
paymentRouter.post("/create-url", checkAuth, checkRole(["student"]),paymentController.createPaymentUrl);
paymentRouter.get("/vnpay_return", paymentController.vnpayReturn);
export default paymentRouter;