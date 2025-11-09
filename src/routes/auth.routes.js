import express from "express";

const authRouter = express.Router();

authRouter.post("/register", ()=>{});
authRouter.post("/login", ()=>{});
authRouter.get("/google", ()=>{});
authRouter.get("/google/callback", ()=>{});
export default authRouter;