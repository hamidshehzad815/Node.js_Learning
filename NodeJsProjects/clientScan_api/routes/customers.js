const { Customer, validate, validateLogin } = require("../models/customer");
const express = require("express");
const _ = require("lodash");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const router = express.Router();

router.post("/~/register", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let customer = await Customer.findOne({ email: req.body.email });
  if (customer) return res.status(400).send("Email already Exists");

  customer = new Customer(
    _.pick(req.body, [
      "customerName",
      "email",
      "password",
      "description",
      "contactNumber",
      "address",
    ])
  );

  const salt = await bcrypt.genSalt(15);
  customer.password = await bcrypt.hash(customer.password, salt);

  customer = await customer.save();
  res.status(201).send(_.omit(customer, ["password"]));
});

router.post("/~/login", async (req, res) => {
  const { error } = validateLogin(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let customer = await Customer.findOne({ email: req.body.email });
  if (!customer) return res.status(401).send("Email Incorrect");

  let validPassword = await bcrypt.compare(
    req.body.password,
    customer.password
  );
  if (!validPassword) return res.status(401).send("Password Incorrect");

  const auth_token = customer.generateAuthToken();
  const expiresIn = jwt.decode(auth_token).exp - Math.floor(Date.now() / 1000);
  const result = {
    auth_token,
    tokenType: typeof auth_token,
    expiresIn,
    customerId: customer._id,
    email: customer.email,
  };

  return res.status(200).header("x-auth-token", auth_token).send(result);
});

router.get("/~/customers", async (req, res) => {
  const customers = await Customer.find();
  if (!customers.length) return res.status(200).send("No Customer Found");

  res.status(200).send(customers);
});
module.exports = router;
