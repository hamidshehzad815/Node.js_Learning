const jwt = require("jsonwebtoken");
const config = require("config");

module.exports = function (req, res, next) {
  const token = req.header("x-auth-token");
  if (!token)
    return res.status(401).send({ message: "Access denied, no token" });

  try {
    const decoded = jwt.verify(token, config.get("jwtPrivateKey"));
    req.customer = decoded;
    next();
  } catch (err) {
    res.status(400).send("Invalid Token");
  }
};
