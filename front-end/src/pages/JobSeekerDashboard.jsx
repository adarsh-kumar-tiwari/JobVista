import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function JobSeekerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingJobId, setSavingJobId] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    try {
      const storedUser = JSON.parse(
        localStorage.getItem("user") || "null"
      );
      setUser(storedUser);
    } catch {
      setUser(null);
    }

    const fetchDashboardData = async () => {
      try {
        if (!token) {
          navigate("/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [jobsResponse, applicationsResponse, savedResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/jobs`),
            fetch(`${API_BASE_URL}/api/applications`, { headers }),
            fetch(`${API_BASE_URL}/api/saved-jobs`, { headers }),
          ]);

        if (!jobsResponse.ok) {
          throw new Error("Unable to load jobs.");
        }

        if (!applicationsResponse.ok) {
          throw new Error("Unable to load applications.");
        }

        if (!savedResponse.ok) {
          throw new Error("Unable to load saved jobs.");
        }

        const jobsData = await jobsResponse.json();
        const applicationsData = await applicationsResponse.json();
        const savedData = await savedResponse.json();

        setJobs(
          Array.isArray(jobsData)
            ? jobsData
            : jobsData.jobs || []
        );

        setApplications(
          Array.isArray(applicationsData)
            ? applicationsData
            : applicationsData.applications || []
        );

        setSavedJobs(
          Array.isArray(savedData)
            ? savedData
            : savedData.savedJobs || []
        );
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.message || "Could not load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate, token]);

  const currentUserId = user?.id || user?._id;

  const userApplications = applications.filter((application) => {
    const applicationUserId =
      application.userId?._id || application.userId;

    if (!applicationUserId) {
      return (
        application.email?.trim().toLowerCase() ===
        user?.email?.trim().toLowerCase()
      );
    }

    return (
      currentUserId &&
      String(applicationUserId) === String(currentUserId)
    );
  });

  const appliedJobIds = userApplications.map((application) =>
    String(application.jobId?._id || application.jobId)
  );

  const savedJobIds = savedJobs
    .map((item) => String(item.jobId?._id || item.jobId))
    .filter(Boolean);

  const recommendedJobs = jobs
    .filter((job) => !appliedJobIds.includes(String(job._id)))
    .slice(0, 3);

  const toggleSavedJob = async (jobId) => {
    try {
      setSavingJobId(String(jobId));

      const alreadySaved = savedJobIds.includes(String(jobId));

      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs/${jobId}`,
        {
          method: alreadySaved ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update saved job.");
      }

      if (alreadySaved) {
        setSavedJobs((previous) =>
          previous.filter(
            (item) =>
              String(item.jobId?._id || item.jobId) !== String(jobId)
          )
        );
      } else {
        // Saved job list ko server se refresh karo
        const savedResponse = await fetch(
          `${API_BASE_URL}/api/saved-jobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const savedData = await savedResponse.json();

        if (!savedResponse.ok) {
          throw new Error("Could not refresh saved jobs.");
        }

        setSavedJobs(
          Array.isArray(savedData)
            ? savedData
            : savedData.savedJobs || []
        );
      }
    } catch (err) {
      console.error("Save job error:", err);
      setError(err.message || "Could not update saved job.");
    } finally {
      setSavingJobId(null);
    }
  };

  const displayName = user?.name || "Job Seeker";

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <h2>◈ JobVista</h2>

        <button
          type="button"
          className="active"
          onClick={() =>
            window.scrollTo({ top: 0, behavior: "smooth" })
          }
        >
          Dashboard
        </button>

        <button
          type="button"
          onClick={() => navigate("/profile")}
        >
          My Profile
        </button>

        <button
          type="button"
          onClick={() => navigate("/jobs")}
        >
          Browse Jobs
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("applied-jobs")}
        >
          Applied Jobs
        </button>

        <button
          type="button"
          onClick={() => navigate("/saved-jobs")}
        >
          Saved Jobs
        </button>

        <button
          type="button"
          onClick={() => navigate("/jobs")}
        >
          AI Tools
        </button>

        <button
          type="button"
          onClick={() => navigate("/settings")}
        >
          Settings
        </button>
      </aside>

      <section className="dashboard-content">
        <p className="section-label">JOB SEEKER</p>

        <h1>Welcome back, {displayName} 👋</h1>

        <p>
          Track your applications and discover your next opportunity.
        </p>

        {error && <p role="alert">{error}</p>}

        <div className="dashboard-cards">
          <div>
            <span>Applied Jobs</span>
            <h2>{loading ? "..." : userApplications.length}</h2>
          </div>

          <div>
            <span>Saved Jobs</span>
            <h2>{loading ? "..." : savedJobIds.length}</h2>
          </div>

          <div>
            <span>Available Jobs</span>
            <h2>{loading ? "..." : jobs.length}</h2>
          </div>
        </div>

        <section
          className="dashboard-section"
          id="seeker-profile"
        >
          <h2>My Profile</h2>

          <p>
            <strong>Name:</strong> {user?.name || "Not available"}
          </p>

          <p>
            <strong>Email:</strong> {user?.email || "Please log in"}
          </p>

          <p>
            <strong>Account Type:</strong> Job Seeker
          </p>

          <button
            type="button"
            onClick={() => navigate("/profile")}
          >
            Edit Profile
          </button>
        </section>

        <section
          className="dashboard-section"
          id="applied-jobs"
        >
          <h2>My Applied Jobs</h2>

          {loading ? (
            <p>Loading applications...</p>
          ) : userApplications.length === 0 ? (
            <p>You haven't applied for any jobs yet.</p>
          ) : (
            userApplications.map((application) => (
              <div
                className="recommend-job"
                key={application._id}
              >
                <div>
                  <h3>{application.jobTitle || "Job Application"}</h3>
                  <p>{application.company || "Company"}</p>
                  <p>Application email: {application.email}</p>
                  <p>
                    Status: {application.status || "Pending"}
                  </p>
                </div>

                <span>Applied</span>
              </div>
            ))
          )}
        </section>

        <section className="dashboard-section">
          <h2>Recommended Jobs</h2>

          {loading ? (
            <p>Loading jobs...</p>
          ) : recommendedJobs.length === 0 ? (
            <p>No new jobs available right now.</p>
          ) : (
            recommendedJobs.map((job) => {
              const isSaved = savedJobIds.includes(String(job._id));

              return (
                <div className="recommend-job" key={job._id}>
                  <div>
                    <h3>{job.title}</h3>

                    <p>
                      {job.company} • {job.location}
                    </p>

                    <p>
                      {job.salary} • {job.type}
                    </p>
                  </div>

                  <div className="seeker-job-actions">
                    <button
                      type="button"
                      disabled={savingJobId === String(job._id)}
                      onClick={() => toggleSavedJob(job._id)}
                    >
                      {savingJobId === String(job._id)
                        ? "Please wait..."
                        : isSaved
                          ? "Unsave"
                          : "Save"}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/jobs/${job._id}`)}
                    >
                      View Job
                    </button>
                  </div>
                </div>
              );
            })
          )}

          <Link to="/jobs">Browse all jobs →</Link>
        </section>

        <section
          className="dashboard-section"
          id="saved-jobs"
        >
          <h2>Saved Jobs</h2>

          {loading ? (
            <p>Loading saved jobs...</p>
          ) : savedJobs.length === 0 ? (
            <p>No saved jobs yet. Save a job to see it here.</p>
          ) : (
            savedJobs.map((item) => {
              const job = item.jobId;

              if (!job || typeof job !== "object") {
                return null;
              }

              return (
                <div className="recommend-job" key={item._id}>
                  <div>
                    <h3>{job.title}</h3>
                    <p>
                      {job.company} • {job.location}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/jobs/${job._id}`)}
                  >
                    View Job
                  </button>
                </div>
              );
            })
          )}
        </section>
      </section>
    </main>
  );
}

export default JobSeekerDashboard;
