const express = require("express");
const customers = require("../routes/customers");
const faceProfile = require("../routes/faceProfiles");
const zone = require("../routes/zones");
const userImage = require("../routes/userimages");
const csInstance = require("../routes/clientScanInstances");
const recognizedHistory = require("../routes/recognized_History");
const reportData = require("../routes/reportData");
const faceFeature = require("../routes/faceFeatures");
const error = require("../middleware/error");

module.exports = function (app) {
  app.use(express.json());
  app.use("/api/customers", customers);
  app.use("/api/faceProfile", faceProfile);
  app.use("/api/zones", zone);
  app.use("/api/userimage", userImage);
  app.use("/api/csInstance", csInstance);
  app.use("/api/rHistory", recognizedHistory);
  app.use("/api/reportdata", reportData);
  app.use("/api/facefeature", faceFeature);
  app.use(error);
};
