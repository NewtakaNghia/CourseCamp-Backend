import express from "express";

const paymentRouter = express.Router();

paymentRouter.post("/create-checkout-session", (req, res) => {});
paymentRouter.post("/webhook", (req, res) => {});
export default paymentRouter;