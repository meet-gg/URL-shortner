import express from 'express';
import { signUp,login, shorten, redirection, getUserUrls } from '../controller/user.controller.js';
import {authmiddleware} from "../middleware/auth.middleware.js"

const router = express.Router();

router.route("/sign-up").post(signUp);
router.route("/login").post(login);
router.route("/shorten").post(authmiddleware,shorten)
router.route("/urls").get(authmiddleware,getUserUrls)
router.route("/:shortCode").get(redirection)

export default router;