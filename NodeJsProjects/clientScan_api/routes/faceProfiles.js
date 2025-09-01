const { Customer } = require("../models/customer");
const { Zone } = require("../models/zone");
const {
  FaceProfile,
  validate,
  validate_IDs,
} = require("../models/faceProfile");
const auth = require("../middleware/auth");
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");
const express = require("express");
const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let faceProfile = new FaceProfile(
    _.pick(req.body, [
      "name",
      "Date",
      "clientNotes",
      "selfExclusionPeriodStartDate",
      "selfExclusionPeriodEndDate",
      "email",
      "mobilePhoneNumber",
      "address",
      "userSource",
      "featureSaved",
      "dateCreated",
      "dateModified",
    ])
  );
  faceProfile._id = uuidv4();

  faceProfile = await faceProfile.save();
  return res.status(200).send(faceProfile);
});

router.get("/~/api/v1/faceProfiles", auth, async (req, res) => {
  const { valid, message } = validate_IDs(req.body);
  if (!valid) return res.status(400).send(message);

  let customer = await Customer.findById(req.customer._id);
  if (!customer) return res.status(401).send("Invalid customer Id");

  let zone = await Zone.findById(req.body.zoneId);
  if (!zone) return res.status(401).send("Invalid zone Id");

  const faceProfiles = await FaceProfile.find().select("_id");
  if (!faceProfiles.length)
    return res.status(200).send("No face profile found");

  return res.status(200).send({ faceProfiles: faceProfiles });
});

router.get("/~/api/v1/faceProfiles/:faceProfileId", async (req, res) => {
  const faceProfile = await FaceProfile.findById(req.params.faceProfileId);
  if (!faceProfile) return res.status(404).send("Invalid ID");

  return res.status(200).send(faceProfile);
});

router.get("/~/faceProfiles", async (req, res) => {
  const faceProfiles = await FaceProfile.find();
  if (!faceProfiles.length)
    return res.status(200).send("No face profile found");

  return res.status(200).send({ faceProfiles: faceProfiles });
});
module.exports = router;
