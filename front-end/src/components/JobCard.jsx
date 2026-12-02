import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function JobCard({ job }) {
  const navigate = useNavigate();

  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  // Check whether this job is already saved
  useEffect(() => {
    const checkSavedJob = async () => {
      if (!token || !job.id) return;

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/saved-jobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        const savedJobs = Array.isArray(data)
          ? data
          : data.savedJobs || [];

        const alreadySaved = savedJobs.some((item) => {
          const savedJobId = item.jobId?._id || item.jobId;
          return String(savedJobId) === String(job.id);
        });

        setIsSaved(alreadySaved);
      } catch (error) {
        console.error("Check saved job error:", error);
      }
    };

    checkSavedJob();
  }, [job.id, token]);

  // Save or Unsave Job
  const handleSaveJob = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs/${job.id}`,
        {
          method: isSaved ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update saved job.");
      }

      setIsSaved(!isSaved);
      setMessage(isSaved ? "Job removed" : "Job saved");
    } catch (error) {
      console.error("Save job error:", error);
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const skills = Array.isArray(job.skills) ? job.skills : [];

  return (
    <div className="job-card">
      <div className="company-logo">
        {job.logo || job.company?.charAt(0)?.toUpperCase() || "J"}
      </div>

      <div className="job-info">
        <h3>{job.title}</h3>

        <p className="company-name">
          {job.company}
        </p>

        <div className="job-meta">
          <span>📍 {job.location}</span>
          <span>💼 {job.type}</span>
          <span>💰 {job.salary || "Not disclosed"}</span>
        </div>

        <div className="skills">
          {skills.map((skill, index) => (
            <span key={`${skill}-${index}`}>
              {skill}
            </span>
          ))}
        </div>

        {message && (
          <p role="status" aria-live="polite">
            {message}
          </p>
        )}
      </div>

      <div className="job-card-actions">
        <button
          type="button"
          onClick={handleSaveJob}
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : isSaved
              ? "♥ Saved"
              : "♡ Save Job"}
        </button>

        <Link
          to={`/jobs/${job.id}`}
          className="apply-btn"
        >
          View Job
        </Link>
      </div>
    </div>
  );
}

export default JobCard;
