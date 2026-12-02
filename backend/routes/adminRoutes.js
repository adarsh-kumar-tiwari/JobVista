const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Company = require("../models/Company");
const SavedJob = require("../models/SavedJob");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// ADMIN DASHBOARD STATISTICS
router.get(
  "/stats",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const [
        totalUsers,
        totalRecruiters,
        totalJobSeekers,
        totalJobs,
        totalApplications
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "recruiter" }),
        User.countDocuments({ role: "jobseeker" }),
        Job.countDocuments(),
        Application.countDocuments()
      ]);

      return res.status(200).json({
        totalUsers,
        totalRecruiters,
        totalJobSeekers,
        totalJobs,
        totalApplications
      });
    } catch (error) {
      console.error("Admin stats error:", error);

      return res.status(500).json({
        message: "Failed to fetch admin statistics"
      });
    }
  }
);

// GET ALL USERS
router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const users = await User.find()
        .select("-password")
        .sort({ createdAt: -1 });

      return res.status(200).json(users);
    } catch (error) {
      console.error("Admin users error:", error);

      return res.status(500).json({
        message: "Failed to fetch users"
      });
    }
  }
);

// GET ALL JOBS
router.get(
  "/jobs",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const jobs = await Job.find()
        .sort({ createdAt: -1 });

      return res.status(200).json(jobs);
    } catch (error) {
      console.error("Admin jobs error:", error);

      return res.status(500).json({
        message: "Failed to fetch jobs"
      });
    }
  }
);

// GET ALL APPLICATIONS
router.get(
  "/applications",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const applications = await Application.find()
        .populate("jobId")
        .populate("userId", "name email")
        .sort({ createdAt: -1 });

      return res.status(200).json(applications);
    } catch (error) {
      console.error("Admin applications error:", error);

      return res.status(500).json({
        message: "Failed to fetch applications"
      });
    }
  }
);

// DELETE USER
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const userId = req.params.id;

      // Validate user ID
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          message: "Invalid user ID"
        });
      }

      // Prevent deleting own admin account
      if (userId === req.user.id) {
        return res.status(400).json({
          message: "You cannot delete your own admin account"
        });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      // Prevent deleting another admin
      if (user.role === "admin") {
        return res.status(403).json({
          message: "Deleting another admin is not allowed"
        });
      }

      // Allow deletion only for supported roles
      if (!["recruiter", "jobseeker"].includes(user.role)) {
        return res.status(400).json({
          message: "Invalid user role"
        });
      }

      // DELETE RECRUITER RELATED DATA
      if (user.role === "recruiter") {
        const jobs = await Job.find({
          recruiterId: user._id
        }).select("_id");

        const jobIds = jobs.map((job) => job._id);

        // Delete applications for recruiter's jobs
        await Application.deleteMany({
          jobId: { $in: jobIds }
        });

        // Delete saved job references from ALL users
        await SavedJob.deleteMany({
          jobId: { $in: jobIds }
        });

        // Delete recruiter's jobs
        await Job.deleteMany({
          recruiterId: user._id
        });

        // Delete company profile
        await Company.deleteOne({
          userId: user._id
        });

        // Delete saved jobs created by recruiter
        await SavedJob.deleteMany({
          userId: user._id
        });
      }

      // DELETE JOBSEEKER RELATED DATA
      if (user.role === "jobseeker") {
        await Application.deleteMany({
          userId: user._id
        });

        await SavedJob.deleteMany({
          userId: user._id
        });
      }

      // Delete user
      await User.findByIdAndDelete(userId);

      return res.status(200).json({
        message: "User and related records deleted successfully"
      });
    } catch (error) {
      console.error("Delete user error:", error);

      return res.status(500).json({
        message: "Failed to delete user"
      });
    }
  }
);

// DELETE JOB
router.delete(
  "/jobs/:id",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const jobId = req.params.id;

      // Validate job ID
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

      // Delete related applications
      await Application.deleteMany({
        jobId: job._id
      });

      // Delete saved job references
      await SavedJob.deleteMany({
        jobId: job._id
      });

      // Delete job
      await Job.findByIdAndDelete(jobId);

      return res.status(200).json({
        message: "Job and related records deleted successfully"
      });
    } catch (error) {
      console.error("Delete job error:", error);

      return res.status(500).json({
        message: "Failed to delete job"
      });
    }
  }
);

module.exports = router;
