import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // Fetch recruiter jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please login to manage your jobs.");
      }

      const response = await fetch(`${API_BASE_URL}/api/jobs`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch jobs");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid jobs data received from server");
      }

      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user.id || user._id;

      const myJobs = data.filter((job) => {
        const recruiterId =
          typeof job.recruiterId === "object"
            ? job.recruiterId?._id
            : job.recruiterId;

        return recruiterId && userId &&
          recruiterId.toString() === userId.toString();
      });

      setJobs(myJobs);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Delete job
  const deleteJob = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/jobs/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete job");
      }

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job._id !== id)
      );

      alert("Job deleted successfully!");

    } catch (err) {
      alert(err.message);
    }
  };

  // Edit job
  const editJob = (id) => {
    navigate(`/edit-job/${id}`);
  };

  if (loading) {
    return <h2>Loading jobs...</h2>;
  }

  if (error) {
    return (
      <div className="manage-jobs-container">
        <h2>Manage Jobs</h2>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={fetchJobs}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="manage-jobs-container">

      <h2>Manage Jobs</h2>

      <p>Total Jobs Posted: {jobs.length}</p>

      {jobs.length === 0 ? (
        <div>
          <p>You have not posted any jobs yet.</p>
          <button onClick={() => navigate("/post-job")}>
            Post a Job
          </button>
        </div>
      ) : (
        jobs.map((job) => (
          <div className="job-card" key={job._id}>

            <h3>{job.title}</h3>

            <p>
              <strong>Company:</strong> {job.company}
            </p>

            <p>
              <strong>Location:</strong> {job.location}
            </p>

            <p>
              <strong>Type:</strong> {job.type}
            </p>

            <p>
              <strong>Salary:</strong> {job.salary || "Not specified"}
            </p>

            <div className="job-actions">

              <button onClick={() => editJob(job._id)}>
                Edit Job
              </button>

              <button
                onClick={() => deleteJob(job._id)}
                style={{ backgroundColor: "#dc3545", color: "white" }}
              >
                Delete Job
              </button>

            </div>

          </div>
        ))
      )}

    </div>
  );
}

export default ManageJobs;
