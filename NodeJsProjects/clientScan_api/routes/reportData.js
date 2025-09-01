const { ReportData, validate } = require("../models/reportData");
const _ = require("lodash");
const express = require("express");
const router = express.Router();

router.post("/~", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let result = new ReportData(_.pick(req.body, ["CS_ID"]));

  result = await result.save();
  res.status(201).send(result);
});

router.get("/~/api/v1/reportdata/:csId", async (req, res) => {
  const reports = await ReportData.find({ CS_ID: req.params.csId });
  if (!reports.length) return res.status(200).send("No report found");

  return res.status(200).send(reports);
});

router.get("/~/reportdata", async (req, res) => {
  const reports = await ReportData.find();
  if (!reports.length) return res.status(200).send("No report found");

  return res.status(200).send(reports);
});
module.exports = router;
