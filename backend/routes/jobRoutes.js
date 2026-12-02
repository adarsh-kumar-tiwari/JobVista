const express = require("express");
const mongoose = require("mongoose");

const Job = require("../models/Job");
const Application = require("../models/Application");
const SavedJob = require("../models/SavedJob");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// GET ALL JOBS - Public
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    return res.status(200).json(jobs);
  } catch (error) {
    console.error("Fetch jobs error:", error);

    return res.status(500).json({
      message: "Failed to fetch jobs"
    });
  }
});

// GET SINGLE JOB - Public
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    return res.status(200).json(job);
  } catch (error) {
    console.error("Fetch single job error:", error);

    return res.status(500).json({
      message: "Failed to fetch job"
    });
  }
});

// POST JOB - Recruiter Only
router.post(
  "/",
  authMiddleware,
  roleMiddleware("recruiter"),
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
        title,
        company,
        location,
        type,
        salary,
        experience,
        description,
        skills
      } = req.body;

      const textFields = {
        title,
        company,
        location,
        type,
        salary,
        experience,
        description
      };

      for (const [field, value] of Object.entries(textFields)) {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            message: `${field} is required`
          });
        }
      }

      if (
        !Array.isArray(skills) ||
        !skills.every(skill => typeof skill === "string")
      ) {
        return res.status(400).json({
          message: "Skills must be an array of strings"
        });
      }

      const cleanSkills = [
        ...new Set(
          skills.map(skill => skill.trim()).filter(Boolean)
        )
      ];

      if (cleanSkills.length === 0) {
        return res.status(400).json({
          message: "Please provide at least one skill"
        });
      }

      const job = await Job.create({
        title: title.trim(),
        company: company.trim(),
        location: location.trim(),
        type: type.trim(),
        salary: salary.trim(),
        experience: experience.trim(),
        description: description.trim(),
        skills: cleanSkills,
        recruiterId: req.user.id
      });

      return res.status(201).json({
        message: "Job posted successfully",
        job
      });
    } catch (error) {
      console.error("Post job error:", error);

      return res.status(500).json({
        message: "Failed to post job"
      });
    }
  }
);

// UPDATE JOB - Owner Recruiter Only
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("recruiter"),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid job ID"
        });
      }

      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          message: "Invalid request data"
        });
      }

      const allowedFields = [
        "title",
        "company",
        "location",
        "type",
        "salary",
        "experience",
        "description",
        "skills"
      ];

      const updates = {};

      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No valid fields provided for update"
        });
      }

      const textFields = [
        "title",
        "company",
        "location",
        "type",
        "salary",
        "experience",
        "description"
      ];

      for (const field of textFields) {
        if (field in updates) {
          if (
            typeof updates[field] !== "string" ||
            !updates[field].trim()
          ) {
            return res.status(400).json({
              message: `${field} cannot be empty`
            });
          }

          updates[field] = updates[field].trim();
        }
      }

      if ("skills" in updates) {
        if (
          !Array.isArray(updates.skills) ||
          !updates.skills.every(skill => typeof skill === "string")
        ) {
          return res.status(400).json({
            message: "Skills must be an array of strings"
          });
        }

        updates.skills = [
          ...new Set(
            updates.skills.map(skill => skill.trim()).filter(Boolean)
          )
        ];

        if (updates.skills.length === 0) {
          return res.status(400).json({
            message: "Please provide at least one skill"
          });
        }
      }

      const job = await Job.findOneAndUpdate(
        {
          _id: id,
          recruiterId: req.user.id
        },
        {
          $set: updates
        },
        {
          new: true,
          runValidators: true
        }
      );

      if (!job) {
        return res.status(404).json({
          message: "Job not found or you do not own this job"
        });
      }

      return res.status(200).json({
        message: "Job updated successfully",
        job
      });
    } catch (error) {
      console.error("Update job error:", error);

      return res.status(500).json({
        message: "Failed to update job"
      });
    }
  }
);

// DELETE JOB - Owner Recruiter Only
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("recruiter"),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid job ID"
        });
      }

      // Check job ownership
      const job = await Job.findOne({
        _id: id,
        recruiterId: req.user.id
      });

      if (!job) {
        return res.status(404).json({
          message: "Job not found or you do not own this job"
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

      // Delete the job
      await Job.findByIdAndDelete(job._id);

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
