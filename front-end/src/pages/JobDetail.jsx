import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // Fetch single job
  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/jobs/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Job not found");
        }

        setJob(data.job || data);
      } catch (err) {
        setError(err.message);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  // Check whether job is already saved
  useEffect(() => {
    const checkSavedJob = async () => {
      if (!token) {
        setIsSaved(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/saved-jobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        const savedJobs = Array.isArray(data)
          ? data
          : data.savedJobs || [];

        const alreadySaved = savedJobs.some(
          (item) => {
            const savedJobId =
              item.jobId?._id || item.jobId;

            return String(savedJobId) === String(id);
          }
        );

        setIsSaved(alreadySaved);
      } catch (err) {
        console.error("Saved job check error:", err);
      }
    };

    checkSavedJob();
  }, [id, token]);

  // Save Job Function
  const saveJob = async () => {
    if (!token) {
      alert("Please login first to save this job.");
      return;
    }

    if (isSaved || saving) return;

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs/${id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save job");
      }

      setIsSaved(true);
      alert("Job saved successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="page">
        <h1>Loading Job...</h1>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="page">
        <h1>Job Not Found</h1>
        <p>{error || "The job you are looking for does not exist."}</p>

        <Link to="/" className="primary-btn">
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="job-details">

        {/* Job Header */}
        <div className="job-details-header">

          <div className="big-logo">
            {job.company
              ? job.company.charAt(0).toUpperCase()
              : "J"}
          </div>

          <div>
            <p className="section-label">
              JOB DETAILS
            </p>

            <h1>{job.title}</h1>

            <p>
              {job.company} • {job.location}
            </p>
          </div>

          <Link
            to={`/apply?job=${job._id}`}
            className="primary-btn"
          >
            Apply Now
          </Link>

        </div>

        {/* Save Job Button */}
        <div style={{ margin: "20px 0" }}>
          <button
            type="button"
            onClick={saveJob}
            disabled={saving || isSaved}
            className="primary-btn"
          >
            {saving
              ? "Saving..."
              : isSaved
                ? "✓ Saved"
                : "♡ Save Job"}
          </button>
        </div>

        {/* Job Details */}
        <div className="details-grid">

          {/* Main Content */}
          <div>
            <h2>About The Job</h2>

            <p>{job.description}</p>

            <h2>Key Responsibilities</h2>

            <ul>
              <li>Develop and maintain applications</li>
              <li>Work with the development team</li>
              <li>Write clean and efficient code</li>
              <li>Improve application performance</li>
            </ul>

            <h2>Requirements</h2>

            <ul>
              {Array.isArray(job.skills) &&
                job.skills.map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
            </ul>
          </div>

          {/* Job Summary */}
          <aside className="job-summary">

            <h3>Job Summary</h3>

            <p>💼 {job.type}</p>
            <p>📍 {job.location}</p>
            <p>💰 {job.salary}</p>
            <p>🕒 {job.experience}</p>

            <Link
              to={`/apply?job=${job._id}`}
              className="primary-btn"
            >
              Apply Now
            </Link>

          </aside>

        </div>
      </div>
    </main>
  );
}

export default JobDetails;
