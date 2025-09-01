const {
  CleintScanInstance,
  validate,
} = require("../models/clientScanInstacne");
const { Customer } = require("../models/customer");
const { Zone } = require("../models/zone");
const express = require("express");
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  const customer = await Customer.find({ _id: req.body.customerId });
  if (!customer) return res.status(401).send("Invalid customerID");

  const zone = await Zone.find({ _id: req.body.zoneId });
  if (!zone) return res.status(401).send("Invalid zone id");

  let csInstance = new CleintScanInstance(
    _.pick(req.body, ["customerId", "zoneId", "name", "description"])
  );
  csInstance._id = uuidv4();

  csInstance = await csInstance.save();
  res.status(201).send(csInstance);
});

router.get("/~/csinstances", async (req, res) => {
  const csInstances = await CleintScanInstance.find();
  if (!csInstances.length) return res.status(404).send("No instance Found");

  res.status(200).send(csInstances);
});
module.exports = router;
