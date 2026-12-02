const express = require("express");

const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// GET MY PROFILE
router.get(
  "/",
  authMiddleware,
  roleMiddleware("jobseeker" , "recruiter"),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id)
        .select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      return res.status(200).json(user);
    } catch (error) {
      console.error("Fetch profile error:", error);

      return res.status(500).json({
        message: "Failed to fetch profile"
      });
    }
  }
);

// UPDATE MY PROFILE
router.put(
  "/",
  authMiddleware,
  roleMiddleware("jobseeker", "recruiter"),
  async (req, res) => {
    try {
      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          message: "Invalid request body"
        });
      }

      const allowedFields = [
        "name",
        "phone",
        "location",
        "skills",
        "education",
        "experience",
        "resume",
        "bio",
        "linkedin",
        "portfolio"
      ];

      const updates = {};

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      });

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No valid profile fields provided"
        });
      }

      // Validate text fields
      const textFields = [
        "name",
        "phone",
        "location",
        "education",
        "experience",
        "resume",
        "bio",
        "linkedin",
        "portfolio"
      ];

      for (const field of textFields) {
        if (updates[field] !== undefined) {
          if (typeof updates[field] !== "string") {
            return res.status(400).json({
              message: `${field} must be a string`
            });
          }

          updates[field] = updates[field].trim();

          if (field === "name") {
            if (updates[field].length < 2) {
              return res.status(400).json({
                message: "Name must contain at least 2 characters"
              });
            }
          }
        }
      }

      // Validate skills
      if (updates.skills !== undefined) {
        if (
          !Array.isArray(updates.skills) ||
          !updates.skills.every(
            (skill) => typeof skill === "string"
          )
        ) {
          return res.status(400).json({
            message: "Skills must be an array of strings"
          });
        }

        updates.skills = [
          ...new Set(
            updates.skills
              .map((skill) => skill.trim())
              .filter(Boolean)
          )
        ];
      }

      const user = await User.findByIdAndUpdate(
        req.user.id,
        {
          $set: updates
        },
        {
          new: true,
          runValidators: true
        }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      return res.status(200).json({
        message: "Profile updated successfully",
        user
      });
    } catch (error) {
      console.error("Update profile error:", error);

      return res.status(500).json({
        message: "Failed to update profile"
      });
    }
  }
);

module.exports = router;
