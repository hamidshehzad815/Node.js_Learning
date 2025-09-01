export const googleCallback = (req, res) => {
  // After successful login, redirect to profile
  res.redirect("/profile");
};

export const profile = (req, res) => {
  const user = req.user;
  if (!user) return res.redirect("/");

  const name = user.displayName || "User";
  const email = user.emails?.[0]?.value || "N/A";

  res.send(`
    <h1>Welcome, ${name}!</h1>
    <p>Email: ${email}</p>
    <a href="/logout">Logout</a>
  `);
};

export const logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect("/");
  });
};
