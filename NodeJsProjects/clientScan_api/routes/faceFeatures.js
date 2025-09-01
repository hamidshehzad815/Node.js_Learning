const { FaceFeature, validate } = require("../models/faceFeature");
const _ = require("lodash");
const express = require("express");
const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let faceFeature = new FaceFeature(
    _.pick(req.body, ["customerId", "modifyingCSId"])
  );

  faceFeature = await faceFeature.save();
  res.status(201).send(faceFeature);
});

router.get("/~/api/v1/facefeatures/:customerId", async (req, res) => {
  const faceFeature = await FaceFeature.find({
    customerId: req.params.customerId,
  });
  if (!faceFeature) return res.status(404).send("Not found");

  return res.status(200).send(faceFeature);
});

router.put("/~/api/v1/facefeatures/:customerId", async (req, res) => {
  let facefeature = await FaceFeature.find({
    customerId: req.params.customerId,
  });

  if (!facefeature) return res.status(401).send("Not found");

  res.status(200).send(facefeature);
});

router.get("/~/facefeatures", async (req, res) => {
  const facefeatures = await FaceFeature.find();
  if (!facefeatures.length) return res.send("No facefeature Found");

  res.status(200).send(facefeatures);
});
module.exports = router;
