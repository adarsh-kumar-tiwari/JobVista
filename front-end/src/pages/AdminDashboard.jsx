import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/stats`, { headers }),
        fetch(`${API_BASE_URL}/api/admin/users`, { headers }),
        fetch(`${API_BASE_URL}/api/admin/jobs`, { headers })
      ]);

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();
      const jobsData = await jobsRes.json();

      if (!statsRes.ok) {
        throw new Error(statsData.message || "Admin access failed");
      }

      if (!usersRes.ok) {
        throw new Error(usersData.message || "Users loading failed");
      }

      if (!jobsRes.ok) {
        throw new Error(jobsData.message || "Jobs loading failed");
      }

      setStats(statsData);
      setUsers(usersData);
      setJobs(jobsData);
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/users/${id}`,
        {
          method: "DELETE",
          headers
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "User deletion failed");
      }

      await fetchAdminData();
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/jobs/${id}`,
        {
          method: "DELETE",
          headers
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Job deletion failed");
      }

      await fetchAdminData();
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <div className="admin-message">
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-message admin-error">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button onClick={() => {
          setLoading(true);
          fetchAdminData();
        }}>
          Try Again
        </button>
      </div>
    );
  }

  if (!stats) {
    return <div className="admin-message">Dashboard data unavailable.</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <span className="admin-label">JOBVISTA CONTROL PANEL</span>
          <h1>Admin Dashboard</h1>
          <p>Manage users, recruiters and job postings.</p>
        </div>

        <button className="admin-refresh-btn" onClick={() => {
          setLoading(true);
          fetchAdminData();
        }}>
          ↻ Refresh Data
        </button>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon users-icon">👥</div>
          <h3>Total Users</h3>
          <p>{stats.totalUsers ?? 0}</p>
          <span>Registered users</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon recruiter-icon">🏢</div>
          <h3>Recruiters</h3>
          <p>{stats.totalRecruiters ?? 0}</p>
          <span>Recruiter accounts</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon seeker-icon">🎓</div>
          <h3>Job Seekers</h3>
          <p>{stats.totalJobSeekers ?? 0}</p>
          <span>Job seeker accounts</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon jobs-icon">💼</div>
          <h3>Total Jobs</h3>
          <p>{stats.totalJobs ?? 0}</p>
          <span>Published jobs</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon applications-icon">📄</div>
          <h3>Applications</h3>
          <p>{stats.totalApplications ?? 0}</p>
          <span>Total applications</span>
        </div>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>All Users</h2>
            <p>Manage registered users and their accounts.</p>
          </div>
          <span className="admin-count">{users.length} Users</span>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user._id}>
                    <td className="admin-user-name">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`admin-role ${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      {user.role !== "admin" ? (
                        <button
                          className="admin-delete-btn"
                          onClick={() => deleteUser(user._id)}
                        >
                          Delete
                        </button>
                      ) : (
                        <span className="admin-protected">Protected</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="admin-empty">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>All Jobs</h2>
            <p>Monitor and manage all posted jobs.</p>
          </div>
          <span className="admin-count">{jobs.length} Jobs</span>
        </div>

        <div className="admin-jobs-grid">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div className="admin-job-card" key={job._id}>
                <div className="admin-job-top">
                  <div className="admin-job-icon">💼</div>
                  <span className="admin-job-status">Published</span>
                </div>

                <h3>{job.title}</h3>
                <p className="admin-job-company">{job.company}</p>

                <div className="admin-job-location">
                  <span>📍</span> {job.location}
                </div>

                <button
                  className="admin-delete-btn admin-job-delete"
                  onClick={() => deleteJob(job._id)}
                >
                  Delete Job
                </button>
              </div>
            ))
          ) : (
            <p className="admin-empty">No jobs found.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
