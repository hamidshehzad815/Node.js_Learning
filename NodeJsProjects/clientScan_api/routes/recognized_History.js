const { RecognizedHistory, validate } = require("../models/recognizedHistory");
const { UserImage } = require("../models/userImage");
//const { CleintScanInstance } = require("../models/clientScanInstacne");
const express = require("express");
const _ = require("lodash");
const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  const user = await UserImage.findOne({ userId: req.body.userId });
  if (!user) return res.status(401).send("Invalid UserID");

  let rHistory = new RecognizedHistory(_.pick(req.body, ["csId", "userId"]));
  rHistory.faceImageName = user.image;

  rHistory = await rHistory.save();
  res.status(201).send(rHistory);
});

router.get("/~/api/v1/recognizedhistory/:csId", async (req, res) => {
  const history = await RecognizedHistory.find({ csId: req.params.csId });
  if (!history.length) return res.status(401).send("Not found");

  res.status(200).send({ RecognizedHistory: history });
});

router.get("/~/recognizedhistory", async (req, res) => {
  const history = await RecognizedHistory.find();
  if (!history.length) return res.status(401).send("Not found");

  res.status(200).send({ RecognizedHistory: history });
});
module.exports = router;
