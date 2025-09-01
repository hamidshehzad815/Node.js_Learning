const express = require("express");
const _ = require("lodash");
const { validate: isUuid } = require("uuid");
const { UserImage, validate } = require("../models/userImage");
const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error || !isUuid(req.body.userId))
    return res.status(400).send("Bad Request");

  let image = new UserImage(_.pick(req.body, ["userId", "image"]));
  image = await image.save();
  res.status(201).send(image);
});
router.get("/~/api/v1/users/images/:faceProfileId", async (req, res) => {
  const images = await UserImage.find({
    userId: req.params.faceProfileId,
  }).select("image");
  if (!images.length) return res.status(200).send("No picture for this user");

  return res.status(200).send(images);
});

router.get("/~/userimages", async (req, res) => {
  const images = await UserImage.find();
  if (!images.length) return res.status(200).send("No picture for this user");

  return res.status(200).send(images);
});

module.exports = router;
