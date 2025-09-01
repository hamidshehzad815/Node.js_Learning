const { Zone, validate } = require("../models/zone");
const { v4: uuidv4 } = require("uuid");
const express = require("express");
const _ = require("lodash");
const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let zone = new Zone(_.pick(req.body, ["zoneName", "description", "address"]));
  zone._id = uuidv4();

  zone = await zone.save();
  res.status(201).send(zone);
});

router.get("/~/zones", async (req, res) => {
  const zones = await Zone.find();
  if (!zones.length) return res.send("NO zone Found");

  res.status(200).send(zones);
});
module.exports = router;
