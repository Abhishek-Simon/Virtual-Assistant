import express from "express";
import { askAssistant, getCurrentUser, updateAssistant } from "../controllers/user.controllers.js";
import isAuth from "../middlewares/isAuth.js";
import upload from "../middlewares/multer.js";

const userRouter = express.Router();

userRouter.get("/currentUser", isAuth, getCurrentUser);
userRouter.post("/updateAssistant", isAuth, upload.single("assistantImage"), updateAssistant);
userRouter.post("/askassistant", isAuth, askAssistant);

export default userRouter;
