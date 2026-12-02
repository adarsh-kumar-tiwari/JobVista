const express = require("express");
const mongoose = require("mongoose");

const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// APPLY FOR JOB - Jobseeker Only
router.post(
  "/",
  authMiddleware,
  roleMiddleware("jobseeker"),
  async (req, res) => {
    try {
      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          message: "Invalid request data"
        });
      }

      const {
        jobId,
        phone,
        resume,
        coverLetter = ""
      } = req.body;

      // Validate required fields
      if (
        typeof jobId !== "string" ||
        typeof phone !== "string" ||
        !phone.trim() ||
        typeof resume !== "string" ||
        !resume.trim()
      ) {
        return res.status(400).json({
          message: "Job ID, phone and resume are required"
        });
      }

      // Validate phone
      const cleanPhone = phone.trim();

      if (!/^\+?[0-9\s()-]{7,20}$/.test(cleanPhone)) {
        return res.status(400).json({
          message: "Please enter a valid phone number"
        });
      }

      // Validate resume URL
      const cleanResume = resume.trim();

      try {
        const resumeUrl = new URL(cleanResume);

        if (!["http:", "https:"].includes(resumeUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          message: "Please provide a valid resume URL"
        });
      }

      if (typeof coverLetter !== "string") {
        return res.status(400).json({
          message: "Cover letter must be a string"
        });
      }

      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({
          message: "Invalid job ID"
        });
      }

      // Find job
      const job = await Job.findById(jobId);

      if (!job) {
        return res.status(404).json({
          message: "Job not found"
        });
      }

      // Find logged-in user
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      // Check duplicate application
      const existingApplication = await Application.findOne({
        jobId: job._id,
        userId: user._id
      });

      if (existingApplication) {
        return res.status(409).json({
          message: "You have already applied for this job"
        });
      }

      // Create application
      const application = await Application.create({
        jobId: job._id,
        userId: user._id,
        jobTitle: job.title,
        company: job.company,
        name: user.name,
        email: user.email,
        phone: cleanPhone,
        resume: cleanResume,
        coverLetter: coverLetter.trim()
      });

      return res.status(201).json({
        message: "Application submitted successfully",
        application
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "You have already applied for this job"
        });
      }

      console.error("Application error:", error);

      return res.status(500).json({
        message: "Failed to submit application"
      });
    }
  }
);

// GET APPLICATIONS
// Jobseeker: Own applications
// Recruiter: Applications for own jobs
router.get(
  "/",
  authMiddleware,
  async (req, res) => {
    try {
      let applications;

      if (req.user.role === "jobseeker") {
        applications = await Application.find({
          userId: req.user.id
        })
          .populate("jobId")
          .sort({ createdAt: -1 });

      } else if (req.user.role === "recruiter") {
        const jobs = await Job.find({
          recruiterId: req.user.id
        }).select("_id");

        const jobIds = jobs.map(job => job._id);

        applications = await Application.find({
          jobId: { $in: jobIds }
        })
          .populate("jobId")
          .sort({ createdAt: -1 });

      } else {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      // Remove applications whose job reference no longer exists
      const validApplications = applications.filter(
        application => application.jobId !== null
      );

      return res.status(200).json(validApplications);
    } catch (error) {
      console.error("Fetch applications error:", error);

      return res.status(500).json({
        message: "Failed to fetch applications"
      });
    }
  }
);

// UPDATE APPLICATION STATUS - Recruiter Only
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("recruiter"),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          message: "Invalid request data"
        });
      }

      const { status } = req.body;

      const allowedStatuses = [
        "Pending",
        "Reviewed",
        "Shortlisted",
        "Rejected",
        "Hired"
      ];

      if (
        typeof status !== "string" ||
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          message: "Invalid application status"
        });
      }

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid application ID"
        });
      }

      // Find application
      const application = await Application.findById(id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found"
        });
      }

      // Verify job ownership
      const job = await Job.findOne({
        _id: application.jobId,
        recruiterId: req.user.id
      });

      if (!job) {
        return res.status(403).json({
          message: "You cannot update this application"
        });
      }

      // Update status
      application.status = status;

      await application.save();

      return res.status(200).json({
        message: "Application status updated successfully",
        application
      });
    } catch (error) {
      console.error("Update status error:", error);

      return res.status(500).json({
        message: "Failed to update application status"
      });
    }
  }
);

module.exports = router;
