import passport from "../config/passport/passport.js";
import authController from "../controllers/auth.controller.js";
import express from "express";

const authRouter = express.Router();

authRouter.post("/register", authController.register);
authRouter.post("/login", authController.login);
authRouter.get("/logout", authController.logout);
authRouter.get("/google", passport.authenticate("google"));
authRouter.get("/google/callback", 
    passport.authenticate("google", { session: false, failureRedirect: "/login" }),
    authController.googleCallback);
export default authRouter;