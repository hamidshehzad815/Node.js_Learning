import express from "express";
import session from "express-session";
import passport from "passport";
import dotenv from "dotenv";

import initializePassport from "./config/passport.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

app.use(
  session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: false,
  })
);

initializePassport();

app.use(passport.initialize());
app.use(passport.session());

// Mount the auth routes at root to keep same URLs (/auth/google, /profile, etc)
app.use("/", authRoutes);

app.get("/", (req, res) => {
  res.send(`<a href="/auth/google">Login with Google</a>`);
});

export default app;
