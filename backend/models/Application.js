const mongoose = require("mongoose");
const applicationSchema = require("../schema/ApplicationSchema");

const Application = mongoose.model(
  "Application",
  applicationSchema
);

module.exports = Application;