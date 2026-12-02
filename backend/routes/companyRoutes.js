const express = require("express");

const Company = require("../models/Company");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// GET MY COMPANY PROFILE
router.get(
  "/",
  authMiddleware,
  roleMiddleware("recruiter"),
  async (req, res) => {
    try {
      const company = await Company.findOne({
        userId: req.user.id
      });

      return res.status(200).json(company);
    } catch (error) {
      console.error("Fetch company error:", error);

      return res.status(500).json({
        message: "Failed to fetch company profile"
      });
    }
  }
);

// CREATE OR UPDATE MY COMPANY PROFILE
router.put(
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
          message: "Invalid request body"
        });
      }

      const {
        name,
        location,
        website = "",
        email = "",
        description = ""
      } = req.body;

      // Validate required fields
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof location !== "string" ||
        !location.trim()
      ) {
        return res.status(400).json({
          message: "Company name and location are required"
        });
      }

      // Validate optional fields
      if (
        typeof website !== "string" ||
        typeof email !== "string" ||
        typeof description !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid company profile details"
        });
      }

      const cleanEmail = email.trim().toLowerCase();

      // Validate email format
      if (
        cleanEmail &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
      ) {
        return res.status(400).json({
          message: "Please enter a valid company email"
        });
      }

      const company = await Company.findOneAndUpdate(
        {
          userId: req.user.id
        },
        {
          $set: {
            name: name.trim(),
            location: location.trim(),
            website: website.trim(),
            email: cleanEmail,
            description: description.trim()
          }
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      return res.status(200).json({
        message: "Company profile saved successfully",
        company
      });
    } catch (error) {
      console.error("Company update error:", error);

      return res.status(500).json({
        message: "Failed to save company profile"
      });
    }
  }
);

module.exports = router;
