import express from "express";
import { router as authRoutes } from "./routes/auth-routes.js";
import { router as profileRoutes } from "./routes/profile-routes.js";
import run from "./config/passport-setup.js";
import cookieSession from "cookie-session";
import passport from "passport";

const app = express();
app.set("view engine", "ejs");

app.use(
  cookieSession({
    maxAge: 24 * 60 * 60 * 1000,
    keys: [process.env.COOKIE_KEY],
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/auth", authRoutes);
app.use("/profile", profileRoutes);
app.get("/", (req, res) => {
  res.render("home", { user: req.user });
});

app.listen(8000, () => {
  console.log("Server is running");
});
