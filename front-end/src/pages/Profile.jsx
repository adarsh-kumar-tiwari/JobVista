import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

function Profile() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    skills: "",
    education: "",
    experience: "",
    resume: "",
    bio: "",
    linkedin: "",
    portfolio: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const token = localStorage.getItem("token");

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!token) {
          throw new Error("Please login to view your profile.");
        }

        const response = await fetch(
          `${API_BASE_URL}/api/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Profile loading failed"
          );
        }

        setForm({
          name: data.name || "",
          phone: data.phone || "",
          location: data.location || "",
          skills: Array.isArray(data.skills)
            ? data.skills.join(", ")
            : "",
          education: data.education || "",
          experience: data.experience || "",
          resume: data.resume || "",
          bio: data.bio || "",
          linkedin: data.linkedin || "",
          portfolio: data.portfolio || ""
        });

      } catch (err) {
        setError(true);
        setMessage(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError(false);

      if (!token) {
        throw new Error("Please login first.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...form,
            skills: form.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Profile update failed"
        );
      }

      setMessage("Profile updated successfully!");

    } catch (err) {
      setError(true);
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2>Loading profile...</h2>;
  }

  return (
    <div className="profile-container">

      <h2>My Profile</h2>

      <p>Manage your JobVista profile information.</p>

      {message && (
        <p
          style={{
            color: error ? "red" : "green",
            marginBottom: "15px"
          }}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>

        <div className="profile-form-group">
          <label>Full Name</label>
          <input
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="profile-form-group">
          <label>Phone Number</label>
          <input
            name="phone"
            type="tel"
            placeholder="Enter phone number"
            value={form.phone}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Location</label>
          <input
            name="location"
            placeholder="Enter your location"
            value={form.location}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Skills</label>
          <input
            name="skills"
            placeholder="React, JavaScript, Node.js"
            value={form.skills}
            onChange={handleChange}
          />
          <small>Separate skills using commas.</small>
        </div>

        <div className="profile-form-group">
          <label>Education</label>
          <input
            name="education"
            placeholder="Enter your education"
            value={form.education}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Experience</label>
          <input
            name="experience"
            placeholder="Fresher / 1 year / 2 years"
            value={form.experience}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Resume URL</label>
          <input
            name="resume"
            type="url"
            placeholder="Paste your resume link"
            value={form.resume}
            onChange={handleChange}
          />

          {form.resume && (
            <a
              href={form.resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Current Resume
            </a>
          )}
        </div>

        <div className="profile-form-group">
          <label>LinkedIn URL</label>
          <input
            name="linkedin"
            type="url"
            placeholder="Enter LinkedIn profile URL"
            value={form.linkedin}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Portfolio URL</label>
          <input
            name="portfolio"
            type="url"
            placeholder="Enter portfolio website"
            value={form.portfolio}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>About Me</label>
          <textarea
            name="bio"
            placeholder="Write something about yourself..."
            value={form.bio}
            onChange={handleChange}
            rows="5"
          />
        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update Profile"}
        </button>

      </form>
    </div>
  );
}

export default Profile;
