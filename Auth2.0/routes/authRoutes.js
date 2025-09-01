import express from "express";
import passport from "passport";
import {
  googleCallback,
  profile,
  logout,
} from "../controllers/authController.js";

const router = express.Router();

const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/");
};

// Google OAuth login route
router.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// OAuth callback route
router.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  googleCallback
);

// Profile route
router.get("/profile", isLoggedIn, profile);

// Logout route
router.get("/logout", logout);

export default router;
