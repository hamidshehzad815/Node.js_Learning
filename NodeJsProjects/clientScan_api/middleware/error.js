module.exports = (err, _, res, next) => {
  res.status(400).send(err.message);
  next();
};
