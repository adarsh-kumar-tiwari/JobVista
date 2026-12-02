const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    jobTitle: {
      type: String,
      required: true,
      trim: true
    },

    company: {
      type: String,
      required: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    resume: {
      type: String,
      required: true,
      trim: true
    },

    coverLetter: {
      type: String,
      default: "",
      trim: true
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Reviewed",
        "Shortlisted",
        "Rejected",
        "Hired"
      ],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

// One user can apply only once for one job
applicationSchema.index(
  { jobId: 1, userId: 1 },
  { unique: true }
);

module.exports = applicationSchema;
