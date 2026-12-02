const mongoose = require("mongoose");
const jobSchema = require("../schema/JobSchema");

const Job = mongoose.model(
  "Job",
  jobSchema
);

module.exports = Job;