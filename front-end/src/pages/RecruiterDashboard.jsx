import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        if (!token) {
          throw new Error("Please login to access recruiter dashboard.");
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [jobsResponse, applicationsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/jobs`, { headers }),
          fetch(`${API_BASE_URL}/api/applications`, { headers })
        ]);

        const jobsData = await jobsResponse.json();
        const applicationsData = await applicationsResponse.json();

        if (!jobsResponse.ok) {
          throw new Error(jobsData.message || "Failed to fetch jobs");
        }

        if (!applicationsResponse.ok) {
          throw new Error(
            applicationsData.message || "Failed to fetch applications"
          );
        }

        if (!Array.isArray(jobsData) || !Array.isArray(applicationsData)) {
          throw new Error("Invalid dashboard data received");
        }

        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const userId = user.id || user._id;

        const myJobs = jobsData.filter((job) => {
          const recruiterId =
            typeof job.recruiterId === "object"
              ? job.recruiterId?._id
              : job.recruiterId;

          return recruiterId && userId &&
            recruiterId.toString() === userId.toString();
        });

        setJobs(myJobs);
        setApplications(applicationsData);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  if (loading) {
    return (
      <div className="recruiter-message">
        <h2>Loading Recruiter Dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="recruiter-message recruiter-error">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  const pendingApplications = applications.filter(
    (application) => application.status === "Pending"
  ).length;

  const shortlistedApplications = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  const reviewedApplications = applications.filter(
    (application) => application.status === "Reviewed"
  ).length;

  const rejectedApplications = applications.filter(
    (application) => application.status === "Rejected"
  ).length;

  return (
    <div className="recruiter-dashboard">

      <div className="recruiter-header">
        <div>
          <span className="recruiter-label">JOBVISTA RECRUITER PANEL</span>
          <h1>Recruiter Dashboard</h1>
          <p>Manage your jobs and track candidate applications.</p>
        </div>

        <button
          className="recruiter-post-btn"
          onClick={() => navigate("/post-job")}
        >
          + Post New Job
        </button>
      </div>

      <div className="recruiter-stats-grid">

        <div className="recruiter-stat-card">
          <div className="recruiter-stat-icon purple">💼</div>
          <h3>Total Jobs</h3>
          <p>{jobs.length}</p>
          <span>Your published jobs</span>
        </div>

        <div className="recruiter-stat-card">
          <div className="recruiter-stat-icon blue">👥</div>
          <h3>Total Applicants</h3>
          <p>{applications.length}</p>
          <span>Received applications</span>
        </div>

        <div className="recruiter-stat-card">
          <div className="recruiter-stat-icon orange">⏳</div>
          <h3>Pending</h3>
          <p>{pendingApplications}</p>
          <span>Awaiting review</span>
        </div>

        <div className="recruiter-stat-card">
          <div className="recruiter-stat-icon green">⭐</div>
          <h3>Shortlisted</h3>
          <p>{shortlistedApplications}</p>
          <span>Selected candidates</span>
        </div>

        <div className="recruiter-stat-card">
          <div className="recruiter-stat-icon cyan">📋</div>
          <h3>Reviewed</h3>
          <p>{reviewedApplications}</p>
          <span>Reviewed applications</span>
        </div>

        <div className="recruiter-stat-card">
          <div className="recruiter-stat-icon red">✕</div>
          <h3>Rejected</h3>
          <p>{rejectedApplications}</p>
          <span>Rejected applications</span>
        </div>

      </div>

      <section className="recruiter-section">
        <div className="recruiter-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Manage your recruitment activities.</p>
          </div>
        </div>

        <div className="recruiter-actions-grid">
          <button onClick={() => navigate("/post-job")}>
            <span>＋</span>
            <div>
              <strong>Post New Job</strong>
              <small>Create a new job listing</small>
            </div>
          </button>

          <button onClick={() => navigate("/manage-jobs")}>
            <span>💼</span>
            <div>
              <strong>Manage Jobs</strong>
              <small>Edit or remove job posts</small>
            </div>
          </button>

          <button onClick={() => navigate("/applicants")}>
            <span>👥</span>
            <div>
              <strong>View Applicants</strong>
              <small>Review candidate applications</small>
            </div>
          </button>

          <button onClick={() => navigate("/company-profile")}>
            <span>🏢</span>
            <div>
              <strong>Company Profile</strong>
              <small>Update company information</small>
            </div>
          </button>
        </div>
      </section>

      <section className="recruiter-section">
        <div className="recruiter-section-heading">
          <div>
            <h2>Recent Jobs</h2>
            <p>Your latest job postings.</p>
          </div>
          <button
            className="recruiter-view-btn"
            onClick={() => navigate("/manage-jobs")}
          >
            View All
          </button>
        </div>

        {jobs.length === 0 ? (
          <div className="recruiter-empty">
            <span>💼</span>
            <p>You have not posted any jobs yet.</p>
            <button onClick={() => navigate("/post-job")}>
              Post Your First Job
            </button>
          </div>
        ) : (
          <div className="recruiter-list">
            {jobs.slice(0, 5).map((job) => (
              <div className="recruiter-job-item" key={job._id}>
                <div className="recruiter-item-icon">💼</div>
                <div className="recruiter-item-info">
                  <h3>{job.title}</h3>
                  <p>{job.company} · {job.location}</p>
                  <span>{job.type}</span>
                </div>
                <button
                  onClick={() => navigate(`/edit-job/${job._id}`)}
                >
                  Edit Job
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="recruiter-section">
        <div className="recruiter-section-heading">
          <div>
            <h2>Recent Applications</h2>
            <p>Latest candidates who applied for your jobs.</p>
          </div>
          <button
            className="recruiter-view-btn"
            onClick={() => navigate("/applicants")}
          >
            View All
          </button>
        </div>

        {applications.length === 0 ? (
          <div className="recruiter-empty">
            <span>📄</span>
            <p>No applications received yet.</p>
          </div>
        ) : (
          <div className="recruiter-list">
            {applications.slice(0, 5).map((application) => (
              <div className="recruiter-applicant-item" key={application._id}>
                <div className="recruiter-avatar">
                  {(application.name || "A").charAt(0).toUpperCase()}
                </div>

                <div className="recruiter-item-info">
                  <h3>{application.name}</h3>
                  <p>
                    {application.jobTitle ||
                      application.jobId?.title ||
                      "Job"}
                  </p>
                  <small>{application.email}</small>
                </div>

                <span className={`recruiter-status ${(application.status || "Pending").toLowerCase()
                  }`}>
                  {application.status || "Pending"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default RecruiterDashboard;
