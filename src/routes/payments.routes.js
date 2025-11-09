import express from "express";

const paymentRouter = express.Router();

paymentRouter.post("/create-checkout-session", () => {});
paymentRouter.post("/webhook", () => {});
export default paymentRouter;