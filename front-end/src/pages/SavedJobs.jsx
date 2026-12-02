import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // Fetch saved jobs
  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please login to view saved jobs.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch saved jobs"
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid saved jobs data received");
      }

      setSavedJobs(data);

    } catch (err) {
      console.error("Saved jobs error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  // Remove saved job
  const removeSavedJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this saved job?"
    );

    if (!confirmed) return;

    try {
      setRemovingId(jobId);

      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs/${jobId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to remove job"
        );
      }

      setSavedJobs((previous) =>
        previous.filter(
          (item) => item.jobId?._id !== jobId
        )
      );

      alert("Saved job removed successfully!");

    } catch (err) {
      alert(err.message);
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return <h2>Loading saved jobs...</h2>;
  }

  if (error) {
    return (
      <div className="saved-jobs-container">
        <h2>My Saved Jobs</h2>
        <p style={{ color: "red" }}>{error}</p>

        <button onClick={fetchSavedJobs}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="saved-jobs-container">

      <h2>My Saved Jobs</h2>

      <p>Total Saved Jobs: {savedJobs.length}</p>

      {savedJobs.length === 0 ? (
        <div>
          <p>You have not saved any jobs yet.</p>

          <button onClick={() => navigate("/jobs")}>
            Explore Jobs
          </button>
        </div>
      ) : (
        savedJobs.map((item) => {
          const job = item.jobId;

          if (!job || typeof job !== "object") {
            return null;
          }

          return (
            <div className="job-card" key={item._id}>

              <h3>{job.title}</h3>

              <p>
                <strong>Company:</strong>{" "}
                {job.company || "N/A"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {job.location || "N/A"}
              </p>

              <p>
                <strong>Job Type:</strong>{" "}
                {job.type || "N/A"}
              </p>

              <p>
                <strong>Salary:</strong>{" "}
                {job.salary || "Not specified"}
              </p>

              <p>
                <strong>Experience:</strong>{" "}
                {job.experience || "Not specified"}
              </p>

              <div className="saved-job-actions">

                <button
                  onClick={() =>
                    navigate(`/job/${job._id}`)
                  }
                >
                  View Job
                </button>

                <button
                  onClick={() => removeSavedJob(job._id)}
                  disabled={removingId === job._id}
                  style={{
                    backgroundColor: "#dc3545",
                    color: "white"
                  }}
                >
                  {removingId === job._id
                    ? "Removing..."
                    : "Remove Saved Job"}
                </button>

              </div>

            </div>
          );
        })
      )}

    </div>
  );
}

export default SavedJobs;
