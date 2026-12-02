import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function PostJob() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [salary, setSalary] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Job post karne ke liye pehle login karein.");
      return;
    }

    const skillsArray = skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (skillsArray.length === 0) {
      setError("Please enter at least one skill.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/jobs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: title.trim(),
            company: company.trim(),
            location: location.trim(),
            type: type.trim(),
            salary: salary.trim(),
            experience: experience.trim(),
            description: description.trim(),
            skills: skillsArray
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to post job");
      }

      setMessage("Job posted successfully!");

      setTitle("");
      setCompany("");
      setLocation("");
      setType("");
      setSalary("");
      setExperience("");
      setSkills("");
      setDescription("");

      // 1.5 second baad Manage Jobs page par jayega
      setTimeout(() => {
        navigate("/manage-jobs");
      }, 1500);

    } catch (err) {
      console.error("Post job error:", err);
      setError(err.message || "Server se connect nahi ho pa raha.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page">
      <div className="form-page">
        <p className="section-label">RECRUITER</p>

        <h1>Post a New Job</h1>
        <p>Find the right candidate for your company.</p>

        {message && (
          <p style={{ color: "green" }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <form className="job-form" onSubmit={handleSubmit}>
          <label>Job Title</label>
          <input
            type="text"
            placeholder="Frontend Developer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Company</label>
          <input
            type="text"
            placeholder="Google"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
          />

          <label>Location</label>
          <input
            type="text"
            placeholder="Bangalore, India"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <label>Job Type</label>
          <input
            type="text"
            placeholder="Full Time"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          />

          <label>Salary</label>
          <input
            type="text"
            placeholder="₹10L - ₹15L"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            required
          />

          <label>Experience</label>
          <input
            type="text"
            placeholder="0-2 Years"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            required
          />

          <label>Skills</label>
          <input
            type="text"
            placeholder="React, JavaScript, HTML, CSS"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            required
          />

          <label>Job Description</label>
          <textarea
            rows="7"
            placeholder="Write job description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <button
            type="submit"
            className="primary-btn"
            disabled={submitting}
          >
            {submitting ? "Publishing..." : "Publish Job"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default PostJob;
