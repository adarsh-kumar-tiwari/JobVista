const express = require("express");
const mongoose = require("mongoose");

const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// SAVE JOB - Jobseeker Only
router.post(
  "/:jobId",
  authMiddleware,
  roleMiddleware("jobseeker"),
  async (req, res) => {
    try {
      const { jobId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({
          message: "Invalid job ID"
        });
      }

      const job = await Job.findById(jobId);

      if (!job) {
        return res.status(404).json({
          message: "Job not found"
        });
      }

      const savedJob = await SavedJob.create({
        userId: req.user.id,
        jobId: job._id
      });

      return res.status(201).json({
        message: "Job saved successfully",
        savedJob
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Job already saved"
        });
      }

      console.error("Save job error:", error);

      return res.status(500).json({
        message: "Failed to save job"
      });
    }
  }
);

// GET MY SAVED JOBS - Jobseeker Only
router.get(
  "/",
  authMiddleware,
  roleMiddleware("jobseeker"),
  async (req, res) => {
    try {
      const savedJobs = await SavedJob.find({
        userId: req.user.id
      })
        .populate("jobId")
        .sort({ createdAt: -1 });

      // Find invalid saved job references
      const invalidSavedJobs = savedJobs.filter(
        savedJob => !savedJob.jobId
      );

      // Clean invalid references
      if (invalidSavedJobs.length > 0) {
        await SavedJob.deleteMany({
          _id: {
            $in: invalidSavedJobs.map(savedJob => savedJob._id)
          }
        });
      }

      // Return only valid saved jobs
      const validSavedJobs = savedJobs.filter(
        savedJob => savedJob.jobId
      );

      return res.status(200).json(validSavedJobs);
    } catch (error) {
      console.error("Fetch saved jobs error:", error);

      return res.status(500).json({
        message: "Failed to fetch saved jobs"
      });
    }
  }
);

// REMOVE SAVED JOB - Jobseeker Only
router.delete(
  "/:jobId",
  authMiddleware,
  roleMiddleware("jobseeker"),
  async (req, res) => {
    try {
      const { jobId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({
          message: "Invalid job ID"
        });
      }

      const result = await SavedJob.findOneAndDelete({
        userId: req.user.id,
        jobId
      });

      if (!result) {
        return res.status(404).json({
          message: "Saved job not found"
        });
      }

      return res.status(200).json({
        message: "Job removed from saved jobs"
      });
    } catch (error) {
      console.error("Remove saved job error:", error);

      return res.status(500).json({
        message: "Failed to remove saved job"
      });
    }
  }
);

module.exports = router;
